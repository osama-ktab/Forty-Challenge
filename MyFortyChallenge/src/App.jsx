import { useEffect, useState } from 'react'
import Header from './components/Header.jsx'
import Setup from './pages/Setup.jsx'
import Dashboard from './pages/Dashboard.jsx'
import ChallengeHistory from './pages/ChallengeHistory.jsx'
import TaskManagement from './pages/TaskManagement.jsx'
import Statistics from './pages/Statistics.jsx'
import Settings from './pages/Settings.jsx'
import { useChallenge } from './hooks/useChallenge.js'
import { useDailyQuotes } from './hooks/useDailyQuotes.js'
import './App.css'

function App() {
  const {
    challenge,
    startChallenge,
    replaceChallenge,
    updateTask,
    updateNote,
    addTask,
    editTask,
    archiveTask,
    reorderTasks,
    changeChallengeDuration,
    updateChallengeName,
  } = useChallenge()
  const { settings: quoteSettings, dailyQuote, updateSettings: updateQuoteSettings } = useDailyQuotes()
  const [page, setPage] = useState('dashboard')
  const [historyDay, setHistoryDay] = useState(null)
  const [resetSetup, setResetSetup] = useState(false)
  const [theme, setTheme] = useState(() => {
    try {
      return window.localStorage.getItem('forty-day-theme') === 'dark' ? 'dark' : 'light'
    } catch (error) {
      console.error('Unable to read the saved theme preference.', error)
      return 'light'
    }
  })
  const toggleTheme = () => setTheme((current) => current === 'light' ? 'dark' : 'light')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      window.localStorage.setItem('forty-day-theme', theme)
    } catch (error) {
      console.error('Unable to save the theme preference.', error)
    }
  }, [theme])

  if (resetSetup) {
    return (
      <Setup
        mode="reset"
        theme={theme}
        onToggleTheme={toggleTheme}
        onStart={(setup) => {
          startChallenge(setup)
          setResetSetup(false)
          setPage('dashboard')
        }}
        onCancel={() => setResetSetup(false)}
      />
    )
  }
  if (!challenge) {
    return (
      <Setup
        onStart={startChallenge}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
    )
  }

  return (
    <div className="app-shell" dir="rtl">
      <Header
        activePage={page}
        onNavigate={(nextPage) => {
          setHistoryDay(null)
          setPage(nextPage)
        }}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
      <main className="page-container">
        {page === 'dashboard' && (
          <Dashboard
            challenge={challenge}
            dailyQuote={dailyQuote}
            onUpdateTask={updateTask}
            onUpdateNote={updateNote}
            onOpenHistoryDay={(dayNumber) => {
              setHistoryDay(dayNumber)
              setPage('history')
            }}
          />
        )}
        {page === 'history' && (
          <ChallengeHistory
            challenge={challenge}
            initialSelectedDay={historyDay}
            onUpdateTask={updateTask}
            onUpdateNote={updateNote}
          />
        )}
        {page === 'tasks' && (
          <TaskManagement
            challenge={challenge}
            onAddTask={addTask}
            onEditTask={editTask}
            onArchiveTask={archiveTask}
            onReorderTasks={reorderTasks}
          />
        )}
        {page === 'statistics' && <Statistics challenge={challenge} />}
        {page === 'settings' && (
          <Settings
            challenge={challenge}
            onReplaceChallenge={replaceChallenge}
            onChangeDuration={changeChallengeDuration}
            onUpdateName={updateChallengeName}
            onBeginReset={() => setResetSetup(true)}
            quoteSettings={quoteSettings}
            onUpdateQuoteSettings={updateQuoteSettings}
          />
        )}
      </main>
      <footer className="site-footer">
        <span className="footer-mark">✦</span>
        <span>خطوة صغيرة كل يوم، تصنع فرقاً كبيراً</span>
      </footer>
    </div>
  )
}

export default App
