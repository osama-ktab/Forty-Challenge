import { useState } from 'react'
import { Plus, ArrowUp, ArrowDown, Pencil, Trash2 } from 'lucide-react'

function TaskManagement({ challenge, onAddTask, onEditTask, onArchiveTask, onReorderTasks }) {
  const activeTasks = challenge.tasks.filter((task) => !task.archived)
  const [name, setName] = useState('')
  const [activeFrom, setActiveFrom] = useState('current')
  const [editingId, setEditingId] = useState(null)
  const [editingName, setEditingName] = useState('')
  const [error, setError] = useState('')

  function getCurrentDay() {
    const today = new Date()
    const [year, month, day] = challenge.startDate.split('-').map(Number)
    const start = new Date(year, month - 1, day)
    const utcStart = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate())
    const utcToday = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())
    return Math.floor((utcToday - utcStart) / 86400000) + 1
  }

  function addTask(event) {
    event.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) {
      setError('اسم المهمة لا يمكن أن يكون فارغاً.')
      return
    }
    if (activeTasks.some((task) => task.name.trim().toLowerCase() === trimmed.toLowerCase())) {
      setError('هذه المهمة موجودة بالفعل.')
      return
    }
    const current = Math.max(1, getCurrentDay())
    onAddTask(trimmed, activeFrom === 'beginning' ? 1 : Math.min(current, challenge.duration))
    setName('')
    setError('')
  }

  function move(index, direction) {
    const nextIndex = index + direction
    if (nextIndex < 0 || nextIndex >= activeTasks.length) return
    const reordered = [...activeTasks]
    ;[reordered[index], reordered[nextIndex]] = [reordered[nextIndex], reordered[index]]
    onReorderTasks(reordered.map((task) => task.id))
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">إدارة مهامك</span>
          <h1>مهام التحدي</h1>
          <p className="page-subtitle">أضف وعدّل ورتب المهام دون فقدان سجلات الإنجاز السابقة.</p>
        </div>
      </div>

      <section className="management-panel">
        <div className="panel-heading"><h2>المهام الحالية</h2><span>{activeTasks.length} مهام نشطة</span></div>
        <div className="task-management-list">
          {activeTasks.map((task, index) => (
            <div className="management-row" key={task.id}>
              <div className="management-task-main">
                {editingId === task.id ? (
                  <input
                    className="inline-edit"
                    value={editingName}
                    onChange={(event) => setEditingName(event.target.value)}
                  />
                ) : (
                  <strong>{task.name}</strong>
                )}
                <span>تبدأ من اليوم {task.activeFromDay}</span>
              </div>
              <div className="management-actions">
                {editingId === task.id ? (
                  <>
                    <button className="small-button" type="button" onClick={() => {
                      if (editingName.trim()) {
                        onEditTask(task.id, editingName)
                        setEditingId(null)
                      }
                    }}>حفظ</button>
                    <button className="small-button ghost" type="button" onClick={() => setEditingId(null)}>إلغاء</button>
                  </>
                ) : (
                  <button className="icon-button" type="button" aria-label="تعديل المهمة" onClick={() => { setEditingId(task.id); setEditingName(task.name) }}>
                    <Pencil aria-hidden="true" />
                  </button>
                )}
                <button className="icon-button" type="button" disabled={index === 0} onClick={() => move(index, -1)} aria-label="رفع المهمة"><ArrowUp /></button>
                <button className="icon-button" type="button" disabled={index === activeTasks.length - 1} onClick={() => move(index, 1)} aria-label="خفض المهمة"><ArrowDown /></button>
                <button className="icon-button danger" type="button" aria-label="أرشفة المهمة" onClick={() => {
                  if (window.confirm('هل تريد أرشفة هذه المهمة؟ سيبقى سجلها السابق محفوظاً وتختفي من الأيام اللاحقة.')) onArchiveTask(task.id)
                }}><Trash2 aria-hidden="true" /></button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="management-panel add-task-panel">
        <div className="panel-heading"><h2>إضافة مهمة جديدة</h2></div>
        <form onSubmit={addTask}>
          <label htmlFor="new-task-name">اسم المهمة</label>
          <input id="new-task-name" value={name} onChange={(event) => setName(event.target.value)} />
          <fieldset className="start-choice">
            <legend>متى يبدأ تتبعها؟</legend>
            <label><input type="radio" name="active-from" value="beginning" checked={activeFrom === 'beginning'} onChange={() => setActiveFrom('beginning')} /> من بداية التحدي</label>
            <label><input type="radio" name="active-from" value="current" checked={activeFrom === 'current'} onChange={() => setActiveFrom('current')} /> من اليوم الحالي</label>
          </fieldset>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="small-button add-button" type="submit"><Plus aria-hidden="true" /> إضافة المهمة</button>
        </form>
      </section>
    </>
  )
}

export default TaskManagement
