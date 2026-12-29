import builtInQuotes from '../data/dailyQuotes.json'
import { parseLocalDate } from './dateUtils.js'

export function quoteForDate(settings, date) {
  if (settings.dailyQuote?.date === date) return settings.dailyQuote

  const quotes = [
    ...builtInQuotes.map((quote) => ({ ...quote, source: 'built-in' })),
    ...settings.customQuotes.map((quote) => ({ ...quote, source: 'custom' })),
  ]
  if (!quotes.length) return null

  const parsedDate = parseLocalDate(date)
  if (!parsedDate) return null
  const dayIndex = Math.floor(Date.UTC(parsedDate.getFullYear(), parsedDate.getMonth(), parsedDate.getDate()) / 86400000)
  const selectedIndex = ((dayIndex % quotes.length) + quotes.length) % quotes.length
  const previousQuote = settings.dailyQuote
  const nextIndex = previousQuote?.date < date &&
    quotes.length > 1 &&
    quotes[selectedIndex].id === previousQuote.id
    ? (selectedIndex + 1) % quotes.length
    : selectedIndex
  const quote = quotes[nextIndex]
  return { id: quote.id, text: quote.text, source: quote.source, date }
}
