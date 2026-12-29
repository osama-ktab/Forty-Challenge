import { BarChart3, BookOpenCheck, House, ListChecks, Moon, Settings2, Sparkles, Sun } from 'lucide-react'

function Header({ activePage, onNavigate, theme, onToggleTheme }) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <a className="brand" href="#" onClick={(event) => {
          event.preventDefault()
          onNavigate('dashboard')
        }}>
          <span className="brand-emblem"><Sparkles aria-hidden="true" /></span>
          <span>تحدي شخصي</span>
        </a>
        <nav className="main-nav" aria-label="التنقل الرئيسي">
          <button
            className={`nav-link ${activePage === 'dashboard' ? 'active' : ''}`}
            type="button"
            onClick={() => onNavigate('dashboard')}
          >
            <House aria-hidden="true" />
            الرئيسية
          </button>
          <button
            className={`nav-link ${activePage === 'history' ? 'active' : ''}`}
            type="button"
            onClick={() => onNavigate('history')}
          >
            <BookOpenCheck aria-hidden="true" />
            سجل التحدي
          </button>
          <button className={`nav-link ${activePage === 'tasks' ? 'active' : ''}`} type="button" onClick={() => onNavigate('tasks')}>
            <ListChecks aria-hidden="true" /> إدارة المهام
          </button>
          <button className={`nav-link ${activePage === 'statistics' ? 'active' : ''}`} type="button" onClick={() => onNavigate('statistics')}>
            <BarChart3 aria-hidden="true" /> الإحصائيات
          </button>
          <button className={`nav-link ${activePage === 'settings' ? 'active' : ''}`} type="button" onClick={() => onNavigate('settings')}>
            <Settings2 aria-hidden="true" /> الإعدادات
          </button>
        </nav>
        <button
          className="theme-toggle"
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن'}
          title={theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}
        >
          {theme === 'dark' ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
        </button>
      </div>
    </header>
  )
}

export default Header
