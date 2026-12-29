import { CircleCheck } from 'lucide-react'
import { activeTasks, completedTaskCount, dayPercentage } from '../utils/progressUtils.js'
import TaskItem from './TaskItem.jsx'

function DailyTasks({ challenge, day, dayNumber, editable, onUpdateTask }) {
  const tasks = activeTasks(challenge, dayNumber)
  const completedCount = completedTaskCount(challenge, dayNumber)
  const percentage = dayPercentage(challenge, dayNumber)
  const isComplete = tasks.length > 0 && completedCount === tasks.length

  return (
    <section aria-labelledby="daily-tasks-title">
      <div className="section-title-row">
        <h2 id="daily-tasks-title">مهام اليوم</h2>
        <span className="daily-progress-label">
          <strong>{percentage}٪</strong> · {completedCount} من {tasks.length} مهام
        </span>
      </div>
      <div className="daily-progress-track" aria-label={`إنجاز اليوم ${percentage} بالمئة`}>
        <span style={{ width: `${percentage}%` }} />
      </div>
      <div className="task-grid" style={{ marginTop: 13 }}>
        {tasks.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            completed={day.tasks[task.id]}
            disabled={!editable}
            onToggle={(completed) => onUpdateTask(dayNumber, task.id, completed)}
          />
        ))}
      </div>
      {isComplete && (
        <div className="day-complete-banner" role="status">
          <CircleCheck aria-hidden="true" />
          <span>أحسنت! أتممت جميع مهام هذا اليوم. بارك الله في سعيك.</span>
        </div>
      )}
    </section>
  )
}

export default DailyTasks
