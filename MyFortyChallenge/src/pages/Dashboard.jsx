import { CalendarDays, CircleCheck, Clock3, PartyPopper } from 'lucide-react'
import ProgressOverview from '../components/ProgressOverview.jsx'
import DailyTasks from '../components/DailyTasks.jsx'
import ActivityHeatmap from '../components/ActivityHeatmap.jsx'
import DailyNote from '../components/DailyNote.jsx'
import DailyQuote from '../components/DailyQuote.jsx'
import { challengeProgress } from '../utils/progressUtils.js'
import { addCalendarDays, dayNumberForDate, formatDate, localDateString } from '../utils/dateUtils.js'

function Dashboard({ challenge, dailyQuote, onUpdateTask, onUpdateNote, onOpenHistoryDay }) {
  const today = localDateString()
  const currentDay = dayNumberForDate(challenge.startDate, today)
  const endDate = addCalendarDays(challenge.startDate, challenge.duration - 1)
  const inChallenge = currentDay >= 1 && currentDay <= challenge.duration
  const beforeStart = currentDay < 1
  const complete = currentDay > challenge.duration
  const day = inChallenge ? challenge.days[currentDay] : { tasks: {} }
  const progress = challengeProgress(challenge)
  const dayLabel = inChallenge ? `اليوم ${currentDay} من ${challenge.duration}` : beforeStart ? 'الاستعداد للتحدي' : 'رحلة اكتملت'

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">رحلتك نحو عادات أجمل</span>
          <h1>{challenge.name}</h1>
          <p className="page-subtitle">كل يوم جديد هو فرصة لتقترب مما تطمح إليه.</p>
        </div>
        <div className="date-chip"><CalendarDays aria-hidden="true" />{formatDate(today)}</div>
      </div>

      <ProgressOverview challenge={challenge} dayNumber={currentDay} dayLabel={dayLabel} />
      <DailyQuote quote={dailyQuote} />
      <ActivityHeatmap challenge={challenge} onOpenDay={onOpenHistoryDay} />

      {beforeStart && (
        <div className="state-panel">
          <div className="state-icon"><Clock3 aria-hidden="true" /></div>
          <h2>موعد البداية يقترب</h2>
          <p>سيبدأ تحديك في {formatDate(challenge.startDate)}. يمكنك الاستعداد، وستظهر مهام اليوم الأول في موعدها.</p>
        </div>
      )}

      {inChallenge && (
        <>
          <DailyTasks
            challenge={challenge}
            day={day}
            dayNumber={currentDay}
            editable
            onUpdateTask={onUpdateTask}
          />
          <DailyNote
            key={currentDay}
            dayNumber={currentDay}
            note={challenge.notes?.[currentDay]}
            editable
            onSave={onUpdateNote}
          />
        </>
      )}

      {complete && (
        <section className="completion-screen">
          <div className="state-icon"><PartyPopper aria-hidden="true" /></div>
          <span className="eyebrow">ما شاء الله</span>
          <h1>أتممت رحلة الأربعين يوماً</h1>
          <p>استمريت في رحلتك حتى {formatDate(endDate)}. أنجزت {progress.completedTasks} مهمة، وأكملت {progress.completedDays} يوماً بالكامل.</p>
          {progress.completedDays === challenge.duration && (
            <div className="day-complete-banner" style={{ justifyContent: 'center' }}>
              <CircleCheck aria-hidden="true" /> أكملت جميع أيام التحدي!
            </div>
          )}
        </section>
      )}
    </>
  )
}

export default Dashboard
