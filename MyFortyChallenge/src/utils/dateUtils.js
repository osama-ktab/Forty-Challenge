export function localDateString(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function parseLocalDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return null
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null
  }
  return date
}

export function addCalendarDays(value, amount) {
  const date = parseLocalDate(value)
  if (!date) return ''
  date.setDate(date.getDate() + amount)
  return localDateString(date)
}

export function dayNumberForDate(startDate, date = localDateString()) {
  const start = parseLocalDate(startDate)
  const current = parseLocalDate(date)
  if (!start || !current) return null
  const startUtc = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate())
  const currentUtc = Date.UTC(current.getFullYear(), current.getMonth(), current.getDate())
  return Math.floor((currentUtc - startUtc) / 86400000) + 1
}

export function formatDate(value, options = {}) {
  const date = parseLocalDate(value)
  if (!date) return ''
  return new Intl.DateTimeFormat('ar', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    ...options,
  }).format(date)
}

export function shortDate(value) {
  const date = parseLocalDate(value)
  if (!date) return ''
  return new Intl.DateTimeFormat('ar', { day: 'numeric', month: 'short' }).format(date)
}
