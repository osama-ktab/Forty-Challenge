import { shortDate } from '../utils/dateUtils.js'
import { activeTasks, completedTaskCount, dayPercentage } from '../utils/progressUtils.js'

function DayCard({ challenge, dayNumber, date, currentDay, selected, onSelect }) {
  const future = currentDay === null || dayNumber > currentDay
  const tasks = activeTasks(challenge, dayNumber)
  const count = completedTaskCount(challenge, dayNumber)
  const status = future ? 'future' : tasks.length > 0 && count === tasks.length ? 'complete' : count > 0 ? 'partial' : 'empty'

  return (
    <button
      className={`day-card status-${status} ${selected ? 'selected' : ''}`}
      type="button"
      disabled={future}
      aria-pressed={selected}
      aria-label={`اليوم ${dayNumber}، ${shortDate(date)}، ${future ? 'قادم' : `${count} من ${tasks.length} مهام`}`}
      onClick={onSelect}
    >
      <span className="day-card-number">
        <span className="day-card-status" />
        اليوم {dayNumber}
      </span>
      <span className="day-card-date">{shortDate(date)}</span>
      <span className="day-card-progress">{future ? 'قادم' : `${dayPercentage(challenge, dayNumber)}٪ · ${count}/${tasks.length}`}</span>
    </button>
  )
}

export default DayCard
