import { useEffect, useState } from 'react'
import { localDateString } from '../utils/dateUtils.js'
import { normalizeQuoteSettings, readQuoteSettings, saveQuoteSettings } from '../utils/storage.js'
import { quoteForDate } from '../utils/quoteUtils.js'

export function useDailyQuotes() {
  const [settings, setSettings] = useState(() => readQuoteSettings())

  useEffect(() => {
    const now = new Date()
    const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
    const timeout = window.setTimeout(() => setSettings(readQuoteSettings()), nextMidnight.getTime() - now.getTime() + 50)
    return () => window.clearTimeout(timeout)
  }, [settings])

  function updateSettings(nextSettings) {
    const normalized = normalizeQuoteSettings(nextSettings)
    const dailyQuote = quoteForDate(
      { ...normalized, dailyQuote: settings.dailyQuote },
      localDateString(),
    )
    const next = { ...normalized, dailyQuote }
    saveQuoteSettings(next)
    setSettings(next)
  }

  return {
    settings,
    dailyQuote: settings.enabled ? quoteForDate(settings, localDateString()) : null,
    updateSettings,
  }
}
