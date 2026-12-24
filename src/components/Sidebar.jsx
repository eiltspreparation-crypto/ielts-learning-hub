import { NavLink } from 'react-router-dom'
import { X, GraduationCap, Download } from 'lucide-react'
import { modulesFor, MENU_GROUPS } from '../data/modules'
import { usePwa } from '../hooks/usePwa'
import { useAppState } from '../hooks/useAppState'

export default function Sidebar({ open, onClose }) {
  const { profile } = useAppState()
  const modules = modulesFor(profile.examType)
  const { installable, installed, install } = usePwa()
  return (
    <>
      {/* Latar gelap di layar kecil */}
      <div
        className={`fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-sm transition-opacity lg:hidden ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform dark:border-slate-800 dark:bg-slate-900 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Menu utama"
      >
        <div className="flex h-16 items-center justify-between px-5">
          <NavLink to="/" className="flex items-center gap-2.5" onClick={onClose}>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white">
              <GraduationCap size={20} />
            </span>
            <span className="leading-tight">
              <span className="block text-sm font-bold">IELTS Learning Hub</span>
              <span className="block text-xs text-slate-500 dark:text-slate-400">Beginner → Advanced</span>
            </span>
          </NavLink>
          <button className="btn-ghost p-2 lg:hidden" onClick={onClose} aria-label="Tutup menu">
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4 short:space-y-3 short:py-2">
          {MENU_GROUPS.map((group) => (
            <div key={group.key}>
              {group.label && (
                <p className="mb-1.5 px-3 text-[11px] short:mb-0.5 font-semibold uppercase tracking-wider text-slate-400">
                  {group.label}
                </p>
              )}
              <ul className="space-y-0.5">
                {modules.filter((m) => m.group === group.key).map(({ path, label, icon: Icon }) => (
                  <li key={path}>
                    <NavLink
                      to={path}
                      end={path === '/'}
                      onClick={onClose}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-xl px-3 py-2 text-sm short:py-1.5 font-medium transition ${
                          isActive
                            ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-100'
                            : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                        }`
                      }
                    >
                      <Icon size={18} />
                      {label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className={`m-3 rounded-2xl bg-gradient-to-br from-brand-600 to-sky-500 p-4 text-white short:m-2 short:p-2 ${installable && !installed ? '' : 'short:hidden'}`}>
          <p className="text-sm font-semibold short:hidden">100% gratis & offline</p>
          <p className="mt-1 text-xs text-white/80 short:hidden">Progres tersimpan di perangkat Anda. Backup lewat menu Pengaturan.</p>
          {installable && !installed && (
            <button type="button" onClick={install} className="mt-3 inline-flex items-center gap-1.5 short:mt-0 short:w-full short:justify-center rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-50">
              <Download size={14} /> Instal aplikasi
            </button>
          )}
        </div>
      </aside>
    </>
  )
}
