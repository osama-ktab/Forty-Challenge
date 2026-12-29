import { useRef, useState } from 'react'
import { CalendarPlus, Download, RotateCcw, Upload } from 'lucide-react'
import { addCalendarDays, dayNumberForDate, formatDate, parseLocalDate } from '../utils/dateUtils.js'
import { validateBackup } from '../utils/storage.js'
import DailyQuoteSettings from '../components/DailyQuoteSettings.jsx'

function Settings({
  challenge,
  onReplaceChallenge,
  onChangeDuration,
  onUpdateName,
  onBeginReset,
  quoteSettings,
  onUpdateQuoteSettings,
}) {
  const fileInput = useRef(null)
  const [name, setName] = useState(challenge.name)
  const [durationMode, setDurationMode] = useState('days')
  const [durationValue, setDurationValue] = useState('10')
  const [showResetConfirmation, setShowResetConfirmation] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  function exportBackup() {
    const blob = new Blob([JSON.stringify(challenge, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${challenge.name || 'challenge'}-backup.json`
    link.click()
    URL.revokeObjectURL(url)
    setMessage('تم تصدير النسخة الاحتياطية بنجاح.')
  }

  async function importBackup(event) {
    const file = event.target.files?.[0]
    if (!file) return
    setMessage('')
    setError('')
    try {
      const text = await file.text()
      const data = JSON.parse(text)
      const restored = validateBackup(data)
      if (!window.confirm('استيراد هذه النسخة سيستبدل التحدي الحالي وسجلاته. هل تريد المتابعة؟')) return
      onReplaceChallenge(restored)
      setMessage('تم استيراد النسخة الاحتياطية بنجاح.')
    } catch (importError) {
      setError(importError instanceof Error ? importError.message : 'تعذر استيراد الملف.')
    } finally {
      event.target.value = ''
    }
  }

  function changeDuration(event) {
    event.preventDefault()
    let nextDuration
    if (durationMode === 'days') {
      const adjustment = Number(durationValue)
      if (!Number.isInteger(adjustment) || adjustment === 0) {
        setError('أدخل عدداً صحيحاً موجباً أو سالباً لتغيير المدة.')
        return
      }
      nextDuration = challenge.duration + adjustment
    } else {
      const date = parseLocalDate(durationValue)
      if (!date) {
        setError('يرجى اختيار تاريخ نهاية صحيح.')
        return
      }
      const [year, month, day] = challenge.startDate.split('-').map(Number)
      const start = new Date(year, month - 1, day)
      const utcStart = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate())
      const utcEnd = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
      nextDuration = Math.floor((utcEnd - utcStart) / 86400000) + 1
    }
    if (!Number.isInteger(nextDuration) || nextDuration < 1) {
      setError('يجب أن تبقى مدة التحدي يوماً واحداً على الأقل.')
      return
    }
    if (nextDuration === challenge.duration) {
      setError('المدة الجديدة مطابقة للمدة الحالية.')
      return
    }

    if (nextDuration < challenge.duration) {
      const currentDay = dayNumberForDate(challenge.startDate)
      const hasCompletionsOutsideNewDuration = Object.entries(challenge.days).some(
        ([dayNumber, day]) => Number(dayNumber) > nextDuration && Object.values(day.tasks || {}).some(Boolean),
      )
      const reducesBelowCurrentDay = currentDay > nextDuration
      if (hasCompletionsOutsideNewDuration || reducesBelowCurrentDay) {
        const consequences = [
          hasCompletionsOutsideNewDuration
            ? 'توجد سجلات إنجاز بعد تاريخ النهاية الجديد؛ ستظل محفوظة ولن تظهر ضمن مدة التحدي.'
            : '',
          reducesBelowCurrentDay
            ? 'تاريخ النهاية الجديد يقع قبل اليوم الحالي من التحدي.'
            : '',
          'يمكن استعادة الأيام وسجلاتها بزيادة المدة لاحقاً. هل تريد المتابعة؟',
        ].filter(Boolean).join('\n\n')
        if (!window.confirm(consequences)) return
      }
    }

    onChangeDuration(nextDuration)
    setError('')
    const endDate = formatDate(addCalendarDays(challenge.startDate, nextDuration - 1))
    setMessage(`تم تحديث مدة التحدي إلى ${nextDuration} يوماً، حتى ${endDate}.`)
  }

  return (
    <>
      <div className="page-heading">
        <div><span className="eyebrow">تخصيص وحماية</span><h1>الإعدادات والنسخ الاحتياطي</h1></div>
      </div>

      {message && <div className="success-banner" role="status">{message}</div>}
      {error && <div className="form-error settings-error" role="alert">{error}</div>}

      <section className="settings-grid">
        <div className="management-panel">
          <div className="panel-heading"><h2>بيانات التحدي</h2></div>
          <label htmlFor="challenge-name-setting">اسم التحدي</label>
          <input id="challenge-name-setting" value={name} onChange={(event) => setName(event.target.value)} />
          <button className="small-button add-button" type="button" onClick={() => {
            if (name.trim()) {
              onUpdateName(name)
              setMessage('تم تحديث اسم التحدي.')
            } else setError('اسم التحدي مطلوب.')
          }}>حفظ الاسم</button>
        </div>

        <div className="management-panel">
          <div className="panel-heading"><h2>النسخ الاحتياطي</h2></div>
          <div className="backup-actions">
            <button className="small-button" type="button" onClick={exportBackup}><Download aria-hidden="true" /> تصدير نسخة JSON</button>
            <button className="small-button ghost" type="button" onClick={() => fileInput.current?.click()}><Upload aria-hidden="true" /> استيراد نسخة JSON</button>
            <input ref={fileInput} type="file" accept=".json,application/json" hidden onChange={importBackup} />
          </div>
        </div>

        <div className="management-panel settings-wide">
          <div className="panel-heading"><h2>تغيير مدة التحدي</h2><span>الحالة الحالية: {challenge.duration} يوماً</span></div>
          <form onSubmit={changeDuration} className="extend-form">
            <fieldset className="start-choice">
              <label>
                <input
                  type="radio"
                  name="duration-mode"
                  checked={durationMode === 'days'}
                  onChange={() => {
                    setDurationMode('days')
                    setDurationValue('10')
                  }}
                />
                عدد الأيام المضافة أو المحذوفة
              </label>
              <label>
                <input
                  type="radio"
                  name="duration-mode"
                  checked={durationMode === 'date'}
                  onChange={() => {
                    setDurationMode('date')
                    setDurationValue(addCalendarDays(challenge.startDate, challenge.duration - 1))
                  }}
                />
                تاريخ نهاية جديد
              </label>
            </fieldset>
            {durationMode === 'days' ? (
              <input
                type="number"
                step="1"
                value={durationValue}
                onChange={(event) => setDurationValue(event.target.value)}
                aria-label="عدد الأيام المضافة أو المحذوفة، استخدم السالب للتقليل"
              />
            ) : (
              <input
                type="date"
                value={durationValue}
                onChange={(event) => setDurationValue(event.target.value)}
                aria-label="تاريخ النهاية الجديد"
              />
            )}
            <button className="small-button add-button" type="submit"><CalendarPlus aria-hidden="true" /> تحديث المدة</button>
          </form>
        </div>

        <div className="management-panel settings-wide reset-panel">
          <div>
            <div className="panel-heading"><h2>إعادة تعيين التحدي</h2></div>
            <p>ابدأ تحدياً جديداً بتاريخ ومدة واسم ومهام مختلفة. لن تتغير البيانات الحالية قبل تأكيد الاستبدال.</p>
          </div>
          <button className="small-button danger-button" type="button" onClick={() => setShowResetConfirmation(true)}>
            <RotateCcw aria-hidden="true" /> إعادة تعيين التحدي
          </button>
        </div>
        <DailyQuoteSettings settings={quoteSettings} onChange={onUpdateQuoteSettings} />
      </section>

      {showResetConfirmation && (
        <div className="dialog-backdrop">
          <section className="confirmation-dialog" role="alertdialog" aria-modal="true" aria-labelledby="reset-title" aria-describedby="reset-warning">
            <h2 id="reset-title">تأكيد إعادة تعيين التحدي</h2>
            <p id="reset-warning">
              سيؤدي هذا إلى استبدال جميع بيانات التحدي الحالي، بما فيها المهام والتقدم وسجلات الإنجاز التاريخية، بشكل دائم.
              لن يتم استبدالها إلا بعد إعداد التحدي الجديد وتأكيد البدء.
            </p>
            <div className="dialog-actions">
              <button className="small-button ghost" type="button" onClick={() => setShowResetConfirmation(false)}>إلغاء</button>
              <button className="small-button danger-button" type="button" onClick={onBeginReset}>متابعة لإعداد تحدٍ جديد</button>
            </div>
          </section>
        </div>
      )}
    </>
  )
}

export default Settings
