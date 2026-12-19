import { Menu, Moon, Sun, Flame } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { findModule } from '../data/modules'

export default function Navbar({ onMenu, theme, onToggleTheme, profile, streak }) {
  const { pathname } = useLocation()
  const current = findModule(pathname)
  const initials = (profile.name || 'Learner').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/80 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80 sm:px-6">
      <button className="btn-ghost p-2 lg:hidden" onClick={onMenu} aria-label="Buka menu">
        <Menu size={20} />
      </button>
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-lg font-semibold">{current.label}</h1>
        <p className="hidden truncate text-xs text-slate-500 dark:text-slate-400 sm:block">{current.description}</p>
      </div>

      <span className="badge hidden gap-1 bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-100 sm:inline-flex">
        {profile.examType === 'general' ? 'General Training' : 'Academic'}
      </span>
      <span className="badge gap-1 bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300" title="Streak belajar">
        <Flame size={14} /> {streak} hari
      </span>
      <button
        className="btn-ghost p-2"
        onClick={onToggleTheme}
        aria-label={theme === 'dark' ? 'Mode terang' : 'Mode gelap'}
      >
        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      </button>
      <div className="grid h-9 w-9 place-items-center rounded-full bg-brand-600 text-sm font-semibold text-white" title={profile.name || 'Learner'}>
        {initials}
      </div>
    </header>
  )
}
