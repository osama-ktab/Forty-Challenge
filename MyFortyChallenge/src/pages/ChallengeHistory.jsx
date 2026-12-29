import { useState } from 'react'
import DayCard from '../components/DayCard.jsx'
import TaskItem from '../components/TaskItem.jsx'
import DailyNote from '../components/DailyNote.jsx'
import { addCalendarDays, dayNumberForDate, formatDate, localDateString } from '../utils/dateUtils.js'
import { activeTasks, completedTaskCount, dayPercentage } from '../utils/progressUtils.js'

function ChallengeHistory({ challenge, initialSelectedDay, onUpdateTask, onUpdateNote }) {
  const currentDay = dayNumberForDate(challenge.startDate, localDateString())
  const lastEditableDay = Math.min(Math.max(currentDay || 0, 0), challenge.duration)
  const [selectedDayState, setSelectedDay] = useState(initialSelectedDay || lastEditableDay || 1)
  const selectedDay = Math.min(selectedDayState, challenge.duration)
  const day = challenge.days[selectedDay] || { tasks: {} }
  const selectedDate = addCalendarDays(challenge.startDate, selectedDay - 1)
  const tasks = activeTasks(challenge, selectedDay)
  const count = completedTaskCount(challenge, selectedDay)
  const editable = selectedDay >= 1 && selectedDay <= lastEditableDay

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">أيامك، إنجازاتك</span>
          <h1>سجل التحدي</h1>
          <p className="page-subtitle">راجع تقدمك اليومي وعدّل مهام الأيام السابقة متى شئت.</p>
        </div>
      </div>
      <div className="history-layout">
        <section className="history-panel" aria-label="أيام التحدي">
          <div className="panel-heading">
            <h2>أيام التحدي</h2>
            <span>{lastEditableDay} من {challenge.duration} يوماً</span>
          </div>
          <div className="day-grid">
            {Array.from({ length: challenge.duration }, (_, index) => {
              const dayNumber = index + 1
              return (
                <DayCard
                  key={dayNumber}
                  challenge={challenge}
                  dayNumber={dayNumber}
                  date={addCalendarDays(challenge.startDate, index)}
                  currentDay={currentDay}
                  selected={selectedDay === dayNumber}
                  onSelect={() => setSelectedDay(dayNumber)}
                />
              )
            })}
          </div>
          <div className="history-legend" aria-label="دليل الحالات">
            <span className="legend-item"><i className="legend-dot complete" /> مكتمل</span>
            <span className="legend-item"><i className="legend-dot partial" /> جزئي</span>
            <span className="legend-item"><i className="legend-dot" /> لم يبدأ</span>
            <span className="legend-item"><i className="legend-dot future" /> يوم قادم</span>
          </div>
        </section>

        <section className="day-detail-panel" aria-label={`تفاصيل اليوم ${selectedDay}`}>
          <div className="day-detail-heading">
            <h2>اليوم {selectedDay} من {challenge.duration}</h2>
            <span className="daily-progress-label"><strong>{dayPercentage(challenge, selectedDay)}٪</strong></span>
          </div>
          <div className="day-detail-date">{formatDate(selectedDate)}</div>
          <div className="detail-progress">
            <span>{editable ? 'إنجاز هذا اليوم' : 'المهام المكتملة'}</span>
            <strong>{count} من {tasks.length} مهام</strong>
          </div>
          <div className="daily-progress-track">
            <span style={{ width: `${dayPercentage(challenge, selectedDay)}%` }} />
          </div>
          <div className="history-task-list" style={{ marginTop: 13 }}>
            {tasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                completed={day.tasks[task.id] === true}
                disabled={!editable}
                onToggle={(completed) => onUpdateTask(selectedDay, task.id, completed)}
              />
            ))}
          </div>
          {tasks.length > 0 && count === tasks.length && (
            <div className="day-complete-banner"><span>ما شاء الله، اكتملت مهام هذا اليوم.</span></div>
          )}
          {!editable && <div className="notice-banner"><span>هذا يوم قادم، وستتمكن من تسجيل مهامه عند حلول موعده.</span></div>}
          <DailyNote
            key={selectedDay}
            dayNumber={selectedDay}
            note={challenge.notes?.[selectedDay]}
            editable={editable}
            onSave={onUpdateNote}
          />
        </section>
      </div>
    </>
  )
}

export default ChallengeHistory
