export function toISODate(date: Date): string {
  return date.toISOString().split('T')[0]
}

export function today(): string {
  return toISODate(new Date())
}

export function getPeriodBounds(
  period: 'weekly' | 'monthly' | 'yearly',
  referenceDate = new Date(),
): { startDate: string; endDate: string } {
  const d = new Date(referenceDate)

  if (period === 'weekly') {
    const day = d.getDay()
    const start = new Date(d)
    start.setDate(d.getDate() - day)
    const end = new Date(start)
    end.setDate(start.getDate() + 6)
    return { startDate: toISODate(start), endDate: toISODate(end) }
  }

  if (period === 'monthly') {
    const start = new Date(d.getFullYear(), d.getMonth(), 1)
    const end = new Date(d.getFullYear(), d.getMonth() + 1, 0)
    return { startDate: toISODate(start), endDate: toISODate(end) }
  }

  // yearly
  const start = new Date(d.getFullYear(), 0, 1)
  const end = new Date(d.getFullYear(), 11, 31)
  return { startDate: toISODate(start), endDate: toISODate(end) }
}

export function formatDate(isoDate: string, format = 'MMM D, YYYY'): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

  return format
    .replace('YYYY', String(year))
    .replace('MMM', months[month - 1])
    .replace('MM', String(month).padStart(2, '0'))
    .replace('D', String(day))
    .replace('DD', String(day).padStart(2, '0'))
}

export function daysAgo(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return toISODate(d)
}
