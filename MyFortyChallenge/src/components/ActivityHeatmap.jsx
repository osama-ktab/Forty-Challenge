import { useState } from 'react'
import { addCalendarDays, dayNumberForDate, formatDate, localDateString } from '../utils/dateUtils.js'
import { activeTasks, completedTaskCount, dayPercentage } from '../utils/progressUtils.js'

function heatLevel(percentage) {
  if (percentage === 100) return 5
  if (percentage >= 76) return 4
  if (percentage >= 51) return 3
  if (percentage >= 26) return 2
  if (percentage > 0) return 1
  return 0
}

function ActivityHeatmap({ challenge, onOpenDay }) {
  const currentDay = dayNumberForDate(challenge.startDate, localDateString())
  const defaultDay = currentDay >= 1 && currentDay <= challenge.duration
    ? currentDay
    : Math.max(1, Math.min(currentDay || 1, challenge.duration))
  const [selectedDay, setSelectedDay] = useState(defaultDay)
  const selectedDate = addCalendarDays(challenge.startDate, selectedDay - 1)
  const selectedTasks = activeTasks(challenge, selectedDay)
  const selectedCompleted = completedTaskCount(challenge, selectedDay)
  const selectedPercentage = dayPercentage(challenge, selectedDay)
  const selectedFuture = currentDay === null || selectedDay > currentDay

  return (
    <section className="heatmap-panel" aria-labelledby="heatmap-title">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">نظرة على الإنجاز</span>
          <h2 id="heatmap-title">خريطة النشاط</h2>
        </div>
        <span>{challenge.duration} يوماً</span>
      </div>
      <div className="heatmap-grid" role="group" aria-label="أيام التحدي ونسبة الإنجاز">
        {Array.from({ length: challenge.duration }, (_, index) => {
          const dayNumber = index + 1
          const date = addCalendarDays(challenge.startDate, index)
          const percentage = dayPercentage(challenge, dayNumber)
          const completed = completedTaskCount(challenge, dayNumber)
          const future = currentDay === null || dayNumber > currentDay
          return (
            <button
              key={dayNumber}
              className={`heatmap-day ${future ? 'future' : ''} ${selectedDay === dayNumber ? 'selected' : ''}`}
              type="button"
              data-level={heatLevel(percentage)}
              aria-label={`اليوم ${dayNumber}، ${formatDate(date)}، ${completed} من ${activeTasks(challenge, dayNumber).length} مهام، ${percentage}٪${future ? '، يوم قادم' : ''}`}
              aria-pressed={selectedDay === dayNumber}
              title={`اليوم ${dayNumber} · ${formatDate(date)} · ${percentage}٪`}
              onMouseEnter={() => setSelectedDay(dayNumber)}
              onFocus={() => setSelectedDay(dayNumber)}
              onClick={() => {
                setSelectedDay(dayNumber)
                onOpenDay(dayNumber)
              }}
            >
              <span>{dayNumber}</span>
            </button>
          )
        })}
      </div>
      <div className="heatmap-legend" aria-label="مستويات الإنجاز">
        <span>0٪</span>
        <i className="heat-legend" data-level="0" />
        <i className="heat-legend" data-level="1" />
        <i className="heat-legend" data-level="2" />
        <i className="heat-legend" data-level="3" />
        <i className="heat-legend" data-level="4" />
        <i className="heat-legend" data-level="5" />
        <span>100٪</span>
        <i className="heat-future-key" /> <span>قادم</span>
      </div>
      <div className="heatmap-detail" aria-live="polite">
        <strong>اليوم {selectedDay}</strong>
        <span>{formatDate(selectedDate)} · {selectedFuture ? 'يوم قادم' : selectedDay === currentDay ? 'اليوم الحالي' : 'يوم سابق'}</span>
        <span>{selectedCompleted} من {selectedTasks.length} مهام · {selectedPercentage}٪</span>
        <button className="small-button ghost" type="button" onClick={() => onOpenDay(selectedDay)}>عرض تفاصيل اليوم</button>
      </div>
    </section>
  )
}

export default ActivityHeatmap
