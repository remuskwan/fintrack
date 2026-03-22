import { createHash } from 'crypto'

/**
 * Produces a stable hash for LLM categorization cache lookups.
 * Amount is bucketed (10s) so "$49.99 coffee" and "$51.23 coffee" share a cache entry.
 */
export function hashCategorizationInput(params: {
  description: string
  merchant?: string
  amountBucket?: number // Math.round(Math.abs(amount) / 10) * 10
}): string {
  const normalized = [
    params.description.toLowerCase().trim().replace(/\s+/g, ' '),
    (params.merchant ?? '').toLowerCase().trim(),
    String(params.amountBucket ?? ''),
  ].join('|')

  return createHash('sha256').update(normalized).digest('hex').slice(0, 32)
}

export function bucketAmount(amount: number): number {
  return Math.round(Math.abs(amount) / 10) * 10
}
