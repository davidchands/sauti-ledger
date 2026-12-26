import { ApiError } from './apiClient'

/**
 * ApiError means the server was reached and rejected the request (bad
 * data, not found, etc) — retrying won't help. Anything else thrown by
 * fetch (offline, DNS, connection refused) is a network failure, and per
 * AGENTS.md § 9 we must never discard a transaction because of one.
 */
export function isNetworkError(error: unknown): boolean {
  return !(error instanceof ApiError)
}

const RETRYABLE_STATUSES = new Set([408, 429])

/**
 * Whether the same request could succeed later: the network was down, or
 * the server was reached but is failing (5xx) or busy. A queued
 * transaction must survive those exactly like being offline. Any other
 * ApiError is a real rejection of the data itself.
 */
export function isRetryableError(error: unknown): boolean {
  if (!(error instanceof ApiError)) return true
  return error.status >= 500 || RETRYABLE_STATUSES.has(error.status)
}
