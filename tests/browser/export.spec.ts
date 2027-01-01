import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'

test('share links omit private copy and restore a public pairing', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/?heading=Geist&body=Inter')
  await expect(page.getByLabel('Heading', { exact: true })).toHaveValue('geist')
  await page.locator('.paper h1').fill('Private project')
  await page.locator('.paper h1').press('Tab')
  await page.getByLabel('Configuration name').fill('Personal notes')
  await page.getByTitle('Export', { exact: true }).click()
  await page.getByText('Copy share link').click()
  await expect(page.getByRole('status')).toHaveText('Copied to clipboard')
  const url = await page.evaluate(() => navigator.clipboard.readText())
  const design = JSON.parse(new URL(url).searchParams.get('design')!)
  expect(design.copy).toEqual({})
  expect(design.name).toEqual('Shared pairing')
  await page.goto(url)
  await expect(page.getByLabel('Body', { exact: true })).toHaveValue('inter')
  await expect(page.locator('.paper h1')).not.toHaveText('Private project')
})

test('apply a fluid scale and inspect CSS declarations in the browser', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Type Scale', exact: true }).click()
  await page.getByLabel('Ratio preset').selectOption('Perfect Fourth')
  await page.getByLabel('Base size value').fill('18')
  await page.getByLabel('Base size value').press('Enter')
  await page.getByLabel('Heading 2 value').fill('40')
  await page.getByLabel('Heading 2 value').press('Enter')
  await page.getByText('Source code').click()
  await expect(page.locator('.cm-content')).toContainText('@font-face')
  await page.getByTitle('Export', { exact: true }).click()
  for (const format of ['CSS', 'CSS properties', 'Tailwind theme']) {
    await page.getByLabel('File format').selectOption(format)
    const pending = page.waitForEvent('download')
    await page.getByText('Download file').click()
    const content = await readFile(await (await pending).path(), 'utf8')
    expect(content).toContain('clamp(')
    expect(content).toContain('40px')
    if (format === 'Tailwind theme') expect(content).toContain('@theme')
    else {
      const result = await page.evaluate((css) => {
        const sheet = new CSSStyleSheet()
        sheet.replaceSync(css)
        return Array.from(sheet.cssRules, (r) => r.cssText)
      }, content)
      expect(result.join(' ')).toContain('40px')
    }
  }
})
