import { useState } from 'react'
import { Save } from 'lucide-react'

function formattedTimestamp(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('ar', { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

function DailyNote({ dayNumber, note, editable, onSave }) {
  const savedText = note?.text || ''
  const [draft, setDraft] = useState(savedText)
  const isDirty = draft !== savedText
  const timestamp = formattedTimestamp(note?.updatedAt)

  function saveNote(event) {
    event.preventDefault()
    const text = draft.trim() ? draft : ''
    onSave(dayNumber, text)
    if (!text) setDraft('')
  }

  return (
    <section className="daily-note-panel" aria-labelledby={`daily-note-title-${dayNumber}`}>
      <div className="section-title-row">
        <div>
          <h2 id={`daily-note-title-${dayNumber}`}>ملاحظات اليوم</h2>
          <p className="page-subtitle">مساحة خاصة لأفكارك وانطباعاتك عن هذا اليوم.</p>
        </div>
        {timestamp && <span className="note-timestamp">آخر حفظ: {timestamp}</span>}
      </div>
      <form onSubmit={saveNote}>
        <label className="visually-hidden" htmlFor={`daily-note-${dayNumber}`}>ملاحظة اليوم {dayNumber}</label>
        <textarea
          id={`daily-note-${dayNumber}`}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="اكتب ما تود تذكره عن هذا اليوم..."
          rows="4"
          disabled={!editable}
        />
        <div className="note-actions">
          {!editable && <span className="note-timestamp">لا يمكن تعديل ملاحظات الأيام القادمة.</span>}
          {editable && (
            <button className="small-button add-button" type="submit" disabled={!isDirty}>
              <Save aria-hidden="true" /> {isDirty ? 'حفظ الملاحظة' : 'تم الحفظ'}
            </button>
          )}
        </div>
      </form>
    </section>
  )
}

export default DailyNote
