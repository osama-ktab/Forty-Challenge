import { CalendarDays } from 'lucide-react'
import { challengeProgress } from '../utils/progressUtils.js'
import { addCalendarDays, formatDate } from '../utils/dateUtils.js'

function ProgressOverview({ challenge, dayNumber, dayLabel }) {
  const progress = challengeProgress(challenge)
  const endDate = addCalendarDays(challenge.startDate, challenge.duration - 1)

  return (
    <section className="overview-card" aria-label="ملخص تقدم التحدي">
      <div className="overview-top">
        <div>
          <p className="day-label">{dayLabel}</p>
          <div className="overview-dates">
            <CalendarDays size={14} aria-hidden="true" /> يبدأ {formatDate(challenge.startDate)} · ينتهي {formatDate(endDate)}
          </div>
        </div>
        <div className="total-progress">
          <div
            className="progress-ring"
            style={{ '--progress': `${progress.percentage}%` }}
            role="img"
            aria-label={`اكتمل ${progress.percentage} بالمئة من التحدي`}
          >
            <span>{progress.percentage}٪</span>
          </div>
          <div className="progress-total-label">
            <strong>التقدم الكلي</strong>
            من إجمالي المهام المتوقعة
          </div>
        </div>
      </div>

      <div className="overview-stats">
        <div className="overview-stat">
          <span>الأيام المكتملة</span>
          <strong>{progress.completedDays}<small> / {challenge.duration}</small></strong>
        </div>
        <div className="overview-stat">
          <span>المهام المنجزة</span>
          <strong>{progress.completedTasks}</strong>
        </div>
        <div className="overview-stat">
          <span>اليوم الحالي</span>
          <strong>{dayNumber > 0 && dayNumber <= challenge.duration ? dayNumber : '—'}<small> / {challenge.duration}</small></strong>
        </div>
      </div>
      <div
        className="overall-bar"
        role="progressbar"
        aria-label="التقدم الكلي"
        aria-valuenow={progress.percentage}
        aria-valuemin="0"
        aria-valuemax="100"
      >
        <span style={{ width: `${progress.percentage}%` }} />
      </div>
    </section>
  )
}

export default ProgressOverview
