import { useState } from 'react'
import { BookHeart, CalendarDays, Moon, Plus, GripVertical, Sun, Trash2 } from 'lucide-react'
import defaultTasks from '../data/tasks.json'
import { localDateString, parseLocalDate } from '../utils/dateUtils.js'

function Setup({ onStart, mode = 'start', onCancel, theme, onToggleTheme }) {
  const isReset = mode === 'reset'
  const [name, setName] = useState(isReset ? '' : 'تحدي الأربعين يوماً')
  const [startDate, setStartDate] = useState(localDateString())
  const [duration, setDuration] = useState('40')
  const [taskNames, setTaskNames] = useState(defaultTasks.map((task) => task.name))
  const [error, setError] = useState('')

  function validate() {
    if (!name.trim()) return 'اسم التحدي مطلوب.'
    if (!parseLocalDate(startDate)) return 'يرجى اختيار تاريخ صحيح لبدء التحدي.'
    if (!/^\d+$/.test(duration) || Number(duration) < 1) return 'مدة التحدي يجب أن تكون رقماً صحيحاً موجباً.'
    if (!taskNames.length) return 'يجب إضافة مهمة واحدة على الأقل.'
    if (taskNames.some((task) => !task.trim())) return 'لا يمكن أن يحتوي اسم المهمة على فراغ فقط.'
    const normalized = taskNames.map((task) => task.trim().toLowerCase())
    if (new Set(normalized).size !== normalized.length) return 'لا يجوز تكرار أسماء المهام.'
    return ''
  }

  function handleSubmit(event) {
    event.preventDefault()
    const validationError = validate()
    if (validationError) {
      setError(validationError)
      return
    }
    if (isReset && !window.confirm('سيؤدي هذا إلى استبدال جميع بيانات التحدي الحالي وسجلات الإنجاز نهائياً. هل تريد المتابعة؟')) {
      return
    }
    setError('')
    onStart({ name, startDate, duration: Number(duration), taskNames: taskNames.map((task) => task.trim()) })
  }

  function moveTask(index, direction) {
    const nextIndex = index + direction
    if (nextIndex < 0 || nextIndex >= taskNames.length) return
    setTaskNames((current) => {
      const next = [...current]
      ;[next[index], next[nextIndex]] = [next[nextIndex], next[index]]
      return next
    })
  }

  return (
    <main className="setup-screen setup-screen-wide" dir="rtl">
      <section className="setup-card setup-card-wide">
        <button
          className="theme-toggle setup-theme-toggle"
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن'}
        >
          {theme === 'dark' ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
        </button>
        <div className="setup-emblem"><BookHeart aria-hidden="true" /></div>
        <span className="eyebrow">نية طيبة · التزام يومي</span>
        <div className="setup-content">
          <h1>{isReset ? 'إعداد تحدٍ جديد' : 'إعداد تحديك'}</h1>
          <p className="setup-description">
            {isReset
              ? 'سيتم استبدال التحدي الحالي وسجلاته نهائياً عند بدء التحدي الجديد.'
              : 'خصص الاسم والمدّة والمهام، ثم ابدأ رحلتك من اليوم الذي تختاره.'}
          </p>
        </div>
        <form className="setup-form" onSubmit={handleSubmit}>
          <div className="form-grid">
            <div>
              <label htmlFor="challenge-name">اسم التحدي</label>
              <input id="challenge-name" value={name} onChange={(event) => setName(event.target.value)} />
            </div>
            <div>
              <label htmlFor="start-date">تاريخ البداية</label>
              <input id="start-date" type="date" required value={startDate} onChange={(event) => setStartDate(event.target.value)} />
            </div>
            <div>
              <label htmlFor="duration">المدة بالأيام</label>
              <input id="duration" type="number" min="1" step="1" value={duration} onChange={(event) => setDuration(event.target.value)} />
            </div>
          </div>

          <div className="setup-task-heading">
            <label>المهام اليومية</label>
            <button className="small-button" type="button" onClick={() => setTaskNames((current) => [...current, ''])}>
              <Plus aria-hidden="true" /> إضافة مهمة
            </button>
          </div>
          <div className="setup-task-list">
            {taskNames.map((taskName, index) => (
              <div className="setup-task-row" key={index}>
                <GripVertical aria-hidden="true" />
                <input
                  aria-label={`اسم المهمة ${index + 1}`}
                  value={taskName}
                  onChange={(event) => setTaskNames((current) => current.map((task, taskIndex) => taskIndex === index ? event.target.value : task))}
                />
                <button type="button" className="icon-button" disabled={index === 0} onClick={() => moveTask(index, -1)} aria-label="رفع المهمة">↑</button>
                <button type="button" className="icon-button" disabled={index === taskNames.length - 1} onClick={() => moveTask(index, 1)} aria-label="خفض المهمة">↓</button>
                <button type="button" className="icon-button danger" onClick={() => setTaskNames((current) => current.filter((_, taskIndex) => taskIndex !== index))} aria-label="حذف المهمة">
                  <Trash2 aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="primary-button" type="submit">
            <CalendarDays size={17} aria-hidden="true" /> {isReset ? 'استبدال التحدي وبدء من جديد' : 'ابدأ التحدي'}
          </button>
          {isReset && <button className="small-button ghost setup-cancel" type="button" onClick={onCancel}>إلغاء والعودة للإعدادات</button>}
        </form>
      </section>
    </main>
  )
}

export default Setup
