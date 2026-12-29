import { Lightbulb } from 'lucide-react'

function DailyQuote({ quote }) {
  if (!quote) return null

  return (
    <aside className="daily-quote-card" aria-label="تذكير اليوم">
      <span className="quote-icon"><Lightbulb aria-hidden="true" /></span>
      <div>
        <span className="eyebrow">تذكير اليوم</span>
        <p>{quote.text}</p>
        <span className="quote-source">{quote.source === 'custom' ? 'تذكيرك الخاص' : 'تذكير يومي'}</span>
      </div>
    </aside>
  )
}

export default DailyQuote
