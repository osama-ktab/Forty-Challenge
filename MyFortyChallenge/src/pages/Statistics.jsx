import { CalendarDays, CircleCheck, Clock3, Target } from 'lucide-react'
import { challengeProgress, taskStatistics } from '../utils/progressUtils.js'
import { dayNumberForDate, localDateString } from '../utils/dateUtils.js'

function Statistics({ challenge }) {
  const progress = challengeProgress(challenge)
  const currentDay = dayNumberForDate(challenge.startDate, localDateString())
  const taskStats = taskStatistics(challenge)

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">قراءة تقدّمك</span>
          <h1>الإحصائيات والتقارير</h1>
          <p className="page-subtitle">ملخص دقيق مبني على سجلات التحدي الفعلية.</p>
        </div>
      </div>
      <section className="statistics-grid">
        <div className="stat-card"><CalendarDays /><span>إجمالي الأيام</span><strong>{challenge.duration}</strong></div>
        <div className="stat-card"><Clock3 /><span>اليوم الحالي</span><strong>{currentDay > 0 ? Math.min(currentDay, challenge.duration) : 0}</strong></div>
        <div className="stat-card"><Target /><span>الأيام المتبقية</span><strong>{progress.remainingDays}</strong></div>
        <div className="stat-card"><CircleCheck /><span>الأيام المكتملة بالكامل</span><strong>{progress.completedDays}</strong></div>
        <div className="stat-card"><CircleCheck /><span>إجمالي المهام المنجزة</span><strong>{progress.completedTasks}</strong></div>
        <div className="stat-card"><Target /><span>نسبة الإنجاز</span><strong>{progress.percentage}٪</strong></div>
        <div className="stat-card wide-stat"><Clock3 /><span>متوسط الإنجاز اليومي</span><strong>{progress.dailyAverage}٪</strong></div>
      </section>

      <section className="management-panel" style={{ marginTop: 20 }}>
        <div className="panel-heading"><h2>إحصائيات المهام</h2><span>تحسب فقط أيام نشاط المهمة</span></div>
        <div className="task-stats-list">
          {taskStats.map(({ task, completed, expected, percentage }) => (
            <div className="task-stat-row" key={task.id}>
              <div className="task-stat-label"><strong>{task.name}</strong><span>{completed} من {expected} يوماً</span></div>
              <div className="task-stat-bar"><span style={{ width: `${percentage}%` }} /></div>
              <strong>{percentage}٪</strong>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}

export default Statistics
