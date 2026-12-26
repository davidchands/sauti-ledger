import { Router } from 'express'
import { z } from 'zod'
import {
  createTransaction,
  listTransactions,
  getTransaction,
  updateTransaction,
  deleteTransaction,
} from '../../src/db/queries/transactions'
import { fetchExchangeRates } from '../lib/exchangeRates'
import type { AuthedRequest } from '../resolveUser'

export const transactionsRouter = Router()

const categoryEnum = z.enum(['Sales', 'Inventory', 'Rent', 'Operational', 'Other'])
const typeEnum = z.enum(['INCOME', 'EXPENSE'])
const currencyEnum = z.enum(['TZS', 'USD', 'EUR'])

// The largest values the Postgres `real` and `integer` columns can hold.
// Anything bigger is the client's mistake (400), not a database error (500).
const MAX_REAL = 3.4e38
const MAX_INTEGER = 2_147_483_647

// A plain number, up to 2 decimal places (cents) — never more precision
// than that, whole floating-point noise from client input included.
// Checked again after rounding: 0.001 is positive but would be saved as 0.
const amountSchema = z
  .number()
  .max(MAX_REAL)
  .transform((v) => Math.round(v * 100) / 100)
  .pipe(z.number().positive())

const quantitySchema = z.number().int().positive().max(MAX_INTEGER).nullable().optional()

const createSchema = z.object({
  type: typeEnum,
  amount: amountSchema,
  // Whatever the app's currency setting was at the moment of recording
  // (client-sent, not detected from speech — AI_SPEC.md § 3a). The
  // server fetches a live rate snapshot for it below and freezes that
  // onto the transaction forever.
  currency: currencyEnum,
  category: categoryEnum,
  description: z.string().max(280).optional(),
  quantity: quantitySchema,
  unit: z.string().max(40).nullable().optional(),
  // Voice-sourced transactions carry provenance (AI_SPEC.md); manual
  // entries omit these and default to MANUAL.
  source: z.enum(['MANUAL', 'VOICE']).optional(),
  rawTranscript: z.string().max(2000).optional(),
  language: z.enum(['sw', 'en']).optional(),
  confidence: z.number().min(0).max(1).optional(),
  // Only set when the client is backdating an entry to a day it's
  // browsing via the calendar, never today's — "now" (the column
  // default) covers the normal case. A 1-minute buffer absorbs clock
  // skew between client and server without allowing genuinely future
  // entries.
  createdAt: z
    .string()
    .datetime()
    .refine((value) => new Date(value).getTime() <= Date.now() + 60_000, {
      message: 'createdAt cannot be in the future',
    })
    .optional(),
})

const updateSchema = z.object({
  type: typeEnum.optional(),
  amount: amountSchema.optional(),
  category: categoryEnum.optional(),
  description: z.string().max(280).optional(),
  quantity: quantitySchema,
  unit: z.string().max(40).nullable().optional(),
})

// Ids are uuids, and Postgres throws on anything else. An id that can't
// exist is simply not found.
transactionsRouter.param('id', (_req, res, next, id) => {
  if (!z.guid().safeParse(id).success) {
    res.status(404).json({ error: 'Not found' })
    return
  }
  next()
})

transactionsRouter.get('/', async (req, res) => {
  const { userId } = req as unknown as AuthedRequest
  const transactions = await listTransactions(userId)
  res.json(transactions)
})

transactionsRouter.post('/', async (req, res) => {
  const { userId } = req as unknown as AuthedRequest
  const parsed = createSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() })
    return
  }

  const rates = await fetchExchangeRates()
  const { createdAt, ...rest } = parsed.data

  const created = await createTransaction({
    userId,
    ...rest,
    ...rates,
    source: parsed.data.source ?? 'MANUAL',
    ...(createdAt ? { createdAt: new Date(createdAt) } : {}),
  })
  res.status(201).json(created)
})

transactionsRouter.get('/:id', async (req, res) => {
  const { userId } = req as unknown as AuthedRequest
  const transaction = await getTransaction(userId, req.params.id)
  if (!transaction) {
    res.status(404).json({ error: 'Not found' })
    return
  }
  res.json(transaction)
})

transactionsRouter.patch('/:id', async (req, res) => {
  const { userId } = req as unknown as AuthedRequest
  const parsed = updateSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() })
    return
  }

  const updated = await updateTransaction(userId, req.params.id, parsed.data)
  if (!updated) {
    res.status(404).json({ error: 'Not found' })
    return
  }
  res.json(updated)
})

transactionsRouter.delete('/:id', async (req, res) => {
  const { userId } = req as unknown as AuthedRequest
  const deleted = await deleteTransaction(userId, req.params.id)
  if (!deleted) {
    res.status(404).json({ error: 'Not found' })
    return
  }
  res.status(204).end()
})
