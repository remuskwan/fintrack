export function formatCurrency(
  amount: number,
  currency = 'USD',
  locale = 'en-US',
): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function formatCompact(amount: number, currency = 'USD', locale = 'en-US'): string {
  const abs = Math.abs(amount)
  if (abs >= 1_000_000) {
    return `${formatCurrency(amount / 1_000_000, currency, locale).replace(/\.00$/, '')}M`
  }
  if (abs >= 1_000) {
    return `${formatCurrency(amount / 1_000, currency, locale).replace(/\.00$/, '')}K`
  }
  return formatCurrency(amount, currency, locale)
}

export function parseAmount(input: string): number {
  const cleaned = input.replace(/[^0-9.-]/g, '')
  const parsed = parseFloat(cleaned)
  return isNaN(parsed) ? 0 : parsed
}
