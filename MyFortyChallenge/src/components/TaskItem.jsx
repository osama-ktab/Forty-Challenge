import {
  BookOpen,
  Check,
  Heart,
  Moon,
  Sparkles,
  Sun,
} from 'lucide-react'

const taskIcons = {
  tahajjud: Moon,
  charity: Heart,
  duha: Sun,
  memorization: BookOpen,
  dhikr: Sparkles,
  quranReading1: BookOpen,
  quranReading2: BookOpen,
  nightPrayer: Moon,
}

function TaskItem({ task, completed, disabled = false, onToggle }) {
  const Icon = taskIcons[task.id] || Sparkles
  const classes = [
    'task-item',
    completed ? 'task-complete' : '',
    disabled ? 'task-disabled' : '',
  ].filter(Boolean).join(' ')

  return (
    <button
      className={classes}
      type="button"
      role="checkbox"
      aria-checked={completed}
      disabled={disabled}
      onClick={() => onToggle(!completed)}
    >
      <span className="task-icon"><Icon aria-hidden="true" /></span>
      <span className="task-name">{task.name}</span>
      <span className="task-check" aria-hidden="true">
        {completed && <Check />}
      </span>
    </button>
  )
}

export default TaskItem
