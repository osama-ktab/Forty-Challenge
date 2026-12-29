import { useState } from 'react'
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react'
import builtInQuotes from '../data/dailyQuotes.json'
import { createId } from '../utils/storage.js'

function DailyQuoteSettings({ settings, onChange }) {
  const [newQuote, setNewQuote] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editingText, setEditingText] = useState('')
  const [error, setError] = useState('')

  function addQuote(event) {
    event.preventDefault()
    const text = newQuote.trim()
    if (!text) {
      setError('اكتب نص التذكير أولاً.')
      return
    }
    onChange({ ...settings, customQuotes: [...settings.customQuotes, { id: createId('quote'), text }] })
    setNewQuote('')
    setError('')
  }

  function saveEdit(quoteId) {
    const text = editingText.trim()
    if (!text) {
      setError('لا يمكن حفظ تذكير فارغ.')
      return
    }
    onChange({
      ...settings,
      customQuotes: settings.customQuotes.map((quote) => quote.id === quoteId ? { ...quote, text } : quote),
    })
    setEditingId(null)
    setEditingText('')
    setError('')
  }

  return (
    <section className="management-panel quote-settings-panel">
      <div className="panel-heading">
        <div><h2>التذكير اليومي</h2><span>يُعرض التذكير نفسه طوال اليوم.</span></div>
      </div>
      <label className="quote-enabled-toggle">
        <input
          type="checkbox"
          checked={settings.enabled}
          onChange={(event) => onChange({ ...settings, enabled: event.target.checked })}
        />
        تفعيل تذكير اليوم
      </label>

      <form className="quote-form" onSubmit={addQuote}>
        <label htmlFor="new-custom-quote">إضافة تذكير خاص</label>
        <textarea
          id="new-custom-quote"
          value={newQuote}
          onChange={(event) => setNewQuote(event.target.value)}
          rows="2"
          placeholder="اكتب تذكيراً قصيراً..."
        />
        <button className="small-button add-button" type="submit"><Plus aria-hidden="true" /> إضافة التذكير</button>
      </form>
      {error && <p className="form-error" role="alert">{error}</p>}

      <div className="custom-quote-list">
        <h3>تذكيراتك الخاصة <span>{settings.customQuotes.length}</span></h3>
        {settings.customQuotes.length === 0 && <p className="quote-empty">لم تضف تذكيرات خاصة بعد.</p>}
        {settings.customQuotes.map((quote) => (
          <div className="custom-quote-row" key={quote.id}>
            {editingId === quote.id ? (
              <textarea
                aria-label="تعديل التذكير الخاص"
                value={editingText}
                onChange={(event) => setEditingText(event.target.value)}
                rows="2"
              />
            ) : (
              <p>{quote.text}</p>
            )}
            <div className="management-actions">
              {editingId === quote.id ? (
                <>
                  <button className="icon-button" type="button" aria-label="حفظ التذكير" onClick={() => saveEdit(quote.id)}><Check aria-hidden="true" /></button>
                  <button className="icon-button" type="button" aria-label="إلغاء التعديل" onClick={() => { setEditingId(null); setError('') }}><X aria-hidden="true" /></button>
                </>
              ) : (
                <button className="icon-button" type="button" aria-label="تعديل التذكير" onClick={() => { setEditingId(quote.id); setEditingText(quote.text); setError('') }}><Pencil aria-hidden="true" /></button>
              )}
              <button
                className="icon-button danger"
                type="button"
                aria-label="حذف التذكير"
                onClick={() => onChange({ ...settings, customQuotes: settings.customQuotes.filter((item) => item.id !== quote.id) })}
              >
                <Trash2 aria-hidden="true" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <details className="built-in-quote-list">
        <summary>التذكيرات المضمنة <span>{builtInQuotes.length}</span></summary>
        <ul>
          {builtInQuotes.map((quote) => <li key={quote.id}>{quote.text}<span>مضمن</span></li>)}
        </ul>
      </details>
    </section>
  )
}

export default DailyQuoteSettings
