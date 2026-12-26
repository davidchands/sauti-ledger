import type { Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { eq } from 'drizzle-orm'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { getDb } from '../../src/db/client'
import { users } from '../../src/db/schema'
import { app } from '../app'

// Integration test over HTTP. Like src/db/queries/transactions.test.ts, it
// needs the database configured via DATABASE_URL.
describe('transactions API input checks', () => {
  const deviceId = `test-${crypto.randomUUID()}`
  let server: Server
  let baseUrl: string

  beforeAll(async () => {
    server = app.listen(0)
    await new Promise((resolve) => server.once('listening', resolve))
    baseUrl = `http://localhost:${(server.address() as AddressInfo).port}/api/transactions`
  })

  afterAll(async () => {
    await new Promise((resolve) => server.close(resolve))
    await getDb().delete(users).where(eq(users.deviceId, deviceId))
  })

  function send(method: string, path: string, body?: unknown) {
    return fetch(baseUrl + path, {
      method,
      headers: { 'Content-Type': 'application/json', 'X-Device-Id': deviceId },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  }

  const valid = { type: 'INCOME', amount: 7.25, currency: 'TZS', category: 'Sales', quantity: 2 }

  it('answers 404 for an id that is not a uuid', async () => {
    expect((await send('GET', '/temp-123')).status).toBe(404)
    expect((await send('PATCH', '/temp-123', { amount: 5 })).status).toBe(404)
    expect((await send('DELETE', '/temp-123')).status).toBe(404)
  })

  it('answers 400 for numbers that cannot be stored', async () => {
    expect((await send('POST', '', { ...valid, amount: 0.001 })).status).toBe(400)
    expect((await send('POST', '', { ...valid, amount: 1e39 })).status).toBe(400)
    expect((await send('POST', '', { ...valid, quantity: 3_000_000_000 })).status).toBe(400)
  })

  it('still saves, edits and deletes a valid transaction', async () => {
    const response = await send('POST', '', valid)
    expect(response.status).toBe(201)
    const created = (await response.json()) as { id: string; amount: number; quantity: number }
    expect(created).toMatchObject({ amount: 7.25, quantity: 2 })

    const edited = await send('PATCH', `/${created.id}`, { amount: 9.999, quantity: null })
    expect(await edited.json()).toMatchObject({ amount: 10, quantity: null })

    expect((await send('DELETE', `/${created.id}`)).status).toBe(204)
    expect((await send('GET', `/${created.id}`)).status).toBe(404)
  })
})
