import { test, expect } from '@playwright/test'
test('the loaded app and visited font faces work offline', async ({ page, context }) => {
  await page.goto('/')
  await page.waitForSelector('.paper')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
    await document.fonts.ready
  })
  await expect
    .poll(() =>
      page.evaluate(
        async () =>
          !!(await caches.match(
            performance.getEntriesByType('resource').find((e) => e.name.includes('playfair-display-latin-'))!
              .name,
            { ignoreVary: true },
          )),
      ),
    )
    .toBe(true)
  await context.setOffline(true)
  await page.reload()
  await expect(page.locator('.paper h1')).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  expect(
    await page.evaluate(() =>
      [...document.fonts].some((f) => f.family.includes('playfair') && f.status === 'loaded'),
    ),
  ).toBe(true)
})
