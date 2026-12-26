import { test, expect, type Page } from '@playwright/test'
import { deviceIdFor, withDeviceId, cleanupDevice } from './helpers'

/**
 * Offline-first behaviour: what happens to entries saved while the API is
 * unreachable. Only /api/transactions is cut off, by aborting the request
 * the way a dropped connection does; /api/extract is mocked because these
 * tests are about saving, not extraction.
 */
async function goOffline(page: Page) {
  await page.route('**/api/transactions**', (route) => route.abort('internetdisconnected'))
}

/** Reloading is one of the two moments the app flushes its queue (the other is the browser's 'online' event). */
async function reconnect(page: Page) {
  await page.unroute('**/api/transactions**')
  await page.reload()
}

async function saveEntry(page: Page) {
  await page.getByRole('button', { name: 'Or type instead' }).click()
  await page.getByPlaceholder('Type what happened…').fill('Nimeuza mchele kwa 10000')
  await page.getByRole('button', { name: 'Send' }).click()
  await expect(page.getByRole('button', { name: 'Undo' })).toBeVisible()
}

/** What the server holds for this device, as [amount, currency] pairs. */
async function savedOnServer(page: Page, deviceId: string) {
  const response = await page.request.get('/api/transactions', {
    headers: { 'X-Device-Id': deviceId },
  })
  const rows = (await response.json()) as { amount: number; currency: string }[]
  return rows.map((tx) => [tx.amount, tx.currency])
}

test.describe('offline entries', () => {
  let deviceId: string

  test.beforeEach(async ({ page }, testInfo) => {
    deviceId = deviceIdFor(testInfo.title)
    await withDeviceId(page, deviceId, { language: 'en' })
    await page.route('**/api/extract', (route) =>
      route.fulfill({
        json: {
          transactions: [
            {
              type: 'INCOME',
              amount: 10000,
              category: 'Sales',
              description: 'Mchele',
              confidence: 0.95,
              needsClarification: false,
            },
          ],
        },
      }),
    )
    await page.goto('/miamala')
    await expect(page.getByText('No transactions yet.')).toBeVisible()
  })

  test.afterEach(async () => {
    await cleanupDevice(deviceId)
  })

  test('an entry is sent only once when two syncs overlap', async ({ page }) => {
    await goOffline(page)
    await saveEntry(page)

    // Slow the save down so the second sync starts while the first is
    // still waiting on it.
    await page.unroute('**/api/transactions**')
    let posts = 0
    await page.route('**/api/transactions', async (route) => {
      if (route.request().method() === 'POST') {
        posts++
        await new Promise((resolve) => setTimeout(resolve, 500))
      }
      await route.continue()
    })
    const flapConnection = () => {
      window.dispatchEvent(new Event('offline'))
      setTimeout(() => window.dispatchEvent(new Event('online')), 50)
    }
    await page.evaluate(flapConnection)
    await page.waitForTimeout(200)
    await page.evaluate(flapConnection)

    await expect.poll(() => savedOnServer(page, deviceId)).toEqual([[10000, 'TZS']])
    await page.waitForTimeout(800)
    expect(posts).toBe(1)
    expect(await savedOnServer(page, deviceId)).toEqual([[10000, 'TZS']])
  })

  test('an entry edited before it syncs still reaches the server', async ({ page }) => {
    await goOffline(page)
    await saveEntry(page)
    await expect(page.getByRole('button', { name: 'Undo' })).toBeHidden({ timeout: 6000 })

    await page.getByText('Sales · Mchele').click()
    await page.getByRole('dialog').getByRole('button', { name: '+ TSh 10,000' }).click()
    await page.getByRole('spinbutton').fill('12000')
    await page.keyboard.press('Enter')
    await expect(page.getByText('TSh 12,000', { exact: true }).first()).toBeVisible()

    await reconnect(page)
    await expect(page.getByText('+ TSh 12,000').first()).toBeVisible()
    await expect.poll(() => savedOnServer(page, deviceId)).toEqual([[12000, 'TZS']])
  })

  test('entries survive the server failing, both when saved and when synced', async ({ page }) => {
    const serverDown = () =>
      page.route('**/api/transactions**', (route) =>
        route.fulfill({ status: 503, json: { error: 'Unavailable' } }),
      )

    await serverDown()
    await saveEntry(page)

    // Restart while the server is still failing: the queued entry has to
    // outlive that attempt too.
    const failedSync = page.waitForResponse(
      (response) => response.request().method() === 'POST' && response.status() === 503,
    )
    await page.reload()
    await failedSync
    await expect(page.getByText('+ TSh 10,000').first()).toBeVisible()

    await reconnect(page)
    await expect.poll(() => savedOnServer(page, deviceId)).toEqual([[10000, 'TZS']])
  })
})
