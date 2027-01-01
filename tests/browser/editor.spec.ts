import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import JSZip from 'jszip'
import { templates } from '../../src/types/config'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await page.waitForSelector('.paper')
})
test('real fonts, glyphs and axes', async ({ page }) => {
  await page.getByLabel('Heading', { exact: true }).selectOption('geist')
  for (const language of ['Czech', 'Slovak']) {
    await page.getByLabel('Sample', { exact: true }).selectOption(language)
    await expect(page.getByText('All sample characters are in the font’s character map.')).toBeVisible()
  }
  await page.getByLabel('Test characters').fill('中')
  await expect(page.getByText(/Missing in Geist/)).toBeVisible()
  await page.getByLabel('Heading', { exact: true }).selectOption('roboto-flex')
  await page.getByText('Variable axes', { exact: true }).click()
  const axis = page
    .locator('details')
    .filter({ hasText: 'Variable axes' })
    .getByLabel('Width value', { exact: true })
  await axis.fill('85')
  await axis.press('Enter')
  await expect(page.locator('.paper h1')).toHaveCSS('font-variation-settings', /"wdth" 85/)
  await page.getByLabel('Weight value', { exact: true }).first().fill('700')
  await page.getByLabel('Weight value', { exact: true }).first().press('Enter')
  await expect(page.locator('.paper h1')).toHaveCSS('font-weight', '700')
})
test('locks, generation, undo, keyboard shortcuts and persistence', async ({ page }) => {
  await page.getByTitle('Lock Heading').click()
  await page.getByTitle('Generate pairing').click()
  await expect(page.getByLabel('Heading', { exact: true })).toHaveValue('playfair-display')
  await expect(page.getByLabel('Body', { exact: true })).not.toHaveValue('dm-sans')
  await page.keyboard.press('Control+z')
  await expect(page.getByLabel('Body', { exact: true })).toHaveValue('dm-sans')
  await page.keyboard.press('Control+Shift+z')
  await page.keyboard.press('Control+s')
  await expect(page.getByRole('status')).toHaveText('Pairing saved locally')
  await page.keyboard.press('Control+k')
  await expect(page.getByLabel('Search fonts')).toBeFocused()
  await page.getByLabel('Search fonts').fill('Geist')
  await expect(page.locator('.font-card')).toHaveCount(2)
  await page.reload()
  await page.getByRole('button', { name: 'Collections', exact: true }).click()
  await expect(page.locator('.pair-card')).toHaveCount(1)
})
test('import a private local font and restore it from IndexedDB', async ({ page }) => {
  await page
    .locator('input[type=file]')
    .setInputFiles('node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2')
  await expect(page.getByLabel('Heading', { exact: true })).toHaveValue(/^local-/)
  const id = await page.getByLabel('Heading', { exact: true }).inputValue()
  await page.reload()
  await expect(page.getByLabel('Heading', { exact: true })).toHaveValue(id)
  await page.getByTitle('Export', { exact: true }).click()
  await expect(page.getByLabel('Include licensed local fonts')).not.toBeChecked()
  const pending = page.waitForEvent('download')
  await page.getByText('Download starter ZIP').click()
  const zip = await JSZip.loadAsync(await readFile(await (await pending).path()))
  expect(Object.keys(zip.files).every((name) => !name.includes(id))).toBe(true)
})
test('edit text and round-trip JSON', async ({ page }) => {
  const hero = page.locator('.paper h1')
  await hero.fill('Česká typografie')
  await hero.press('Tab')
  await page.getByTitle('Export', { exact: true }).click()
  await page.getByLabel('File format').selectOption('JSON configuration')
  const pending = page.waitForEvent('download')
  await page.getByText('Download file').click()
  const body = await readFile(await (await pending).path())
  expect(JSON.parse(body.toString()).copy.hero).toBe('Česká typografie')
  await page.getByTitle('Close', { exact: true }).click()
  await page.getByTitle('Reset preview text').click()
  await page.getByRole('button', { name: 'Settings', exact: true }).click()
  await page
    .locator('input[type=file]')
    .setInputFiles({ name: 'pair.json', mimeType: 'application/json', buffer: body })
  await expect(hero).toHaveText('Česká typografie')
})
test('preview all templates and mobile layout', async ({ page }) => {
  for (const t of templates) {
    await page.getByLabel('Template', { exact: true }).selectOption(t)
    await expect(page.locator('.paper [data-role="Display"]')).toBeVisible()
  }
  await page.getByLabel('Device', { exact: true }).selectOption('Mobile')
  await expect(page.locator('.paper')).toHaveCSS('width', '390px')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByTitle('Open properties').click()
  await expect(page.locator('.right')).toBeVisible()
  await page.getByTitle('Close properties').click()
  await page.getByTitle('Compare', { exact: true }).click()
  await page.getByLabel('Add pairing').selectOption('Geist')
  await expect(page.locator('.compare-paper')).toHaveCount(2)
  await page.getByLabel('Overlay glyphs').check()
  await expect(page.locator('.overlay span')).toHaveCount(2)
})
test('download starter and render CSS on a separate page', async ({ page }) => {
  await page.getByTitle('Export', { exact: true }).click()
  const pending = page.waitForEvent('download')
  await page.getByText('Download starter ZIP').click()
  const zip = await JSZip.loadAsync(await readFile(await (await pending).path()))
  const css = await zip.file('style.css')!.async('string')
  for (const match of css.matchAll(/url\("\.\/([^"]+)"\)/g)) expect(zip.file(match[1])).toBeTruthy()
  await page.route('**/starter/**', async (route) => {
    const name = route.request().url().split('/starter/')[1]
    await route.fulfill({
      body: await zip.file(name)!.async('nodebuffer'),
      contentType: name.endsWith('html') ? 'text/html' : name.endsWith('css') ? 'text/css' : 'font/woff2',
    })
  })
  await page.goto('/starter/index.html')
  await expect(page.locator('h1')).toHaveCSS('font-family', /FP-playfair-display/)
  await expect(page.locator('p').first()).toHaveCSS('font-family', /FP-dm-sans/)
  await expect(page.locator('pre')).toHaveCSS('font-family', /FP-geist-mono/)
  await page.evaluate(() => document.fonts.ready)
  expect(
    await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').length),
  ).toBeGreaterThanOrEqual(3)
})
test('generate actual specimen PNG and PDF', async ({ page }) => {
  await page.getByTitle('Export', { exact: true }).click()
  for (const kind of ['PNG', 'PDF']) {
    const pending = page.waitForEvent('download', { timeout: 10000 })
    await page.getByText('Specimen ' + kind).click()
    const file = await readFile(await (await pending).path())
    expect(file.length).toBeGreaterThan(10000)
    expect(file.subarray(0, 4).toString('hex')).toBe(kind === 'PNG' ? '89504e47' : '25504446')
  }
})
