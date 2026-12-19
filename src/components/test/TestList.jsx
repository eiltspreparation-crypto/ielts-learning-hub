import { Link } from 'react-router-dom'
import { Clock, FileText, Trophy, Target } from 'lucide-react'
import { LEVELS } from '../../data/schema'
import { flattenTest } from '../../utils/scoring'
import LevelBadge from '../LevelBadge'

const MODULE_LABEL = { academic: 'Academic', general: 'General Training', both: 'Academic & General' }

/** Daftar tes Listening/Reading, diurutkan dari level Beginner ke Advanced. */
export default function TestList({ tests, basePath, attempts, examType, intro, objectives }) {
  const sorted = [...tests].sort((a, b) => LEVELS[a.level].order - LEVELS[b.level].order || a.title.localeCompare(b.title))
  const best = (id) => {
    const list = attempts.filter((a) => a.testId === id)
    if (!list.length) return null
    return list.reduce((m, a) => (a.score / a.total > m.score / m.total ? a : m))
  }
  return (
    <div className="space-y-5">
      <div className="card space-y-3">
        <p className="text-sm text-slate-600 dark:text-slate-300">{intro}</p>
        <div>
          <p className="mb-1 flex items-center gap-2 text-sm font-semibold"><Target size={16} className="text-brand-600" /> Tujuan pembelajaran modul</p>
          <ul className="list-disc space-y-0.5 pl-6 text-sm text-slate-700 dark:text-slate-200">{objectives.map((o) => <li key={o}>{o}</li>)}</ul>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {sorted.map((t) => {
          const b = best(t.id)
          const relevant = t.module === 'both' || t.module === examType
          return (
            <Link key={t.id} to={`${basePath}/${t.id}`}
              className={`card block transition hover:-translate-y-0.5 hover:shadow-md ${relevant ? '' : 'opacity-80'}`}>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <LevelBadge level={t.level} showBand />
                <span className={`badge ${relevant ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}`}>{MODULE_LABEL[t.module]}</span>
                <span className="badge bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">{t.mode === 'full_test' ? 'Tes penuh' : 'Latihan'}</span>
              </div>
              <h3 className="font-semibold">{t.title}</h3>
              {t.objectives?.[0] && <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{t.objectives[0]}</p>}
              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1"><Clock size={14} /> {t.durationMin} menit</span>
                <span className="flex items-center gap-1"><FileText size={14} /> {flattenTest(t).length} soal</span>
                {b && (
                  <span className="flex items-center gap-1 font-medium text-brand-700 dark:text-brand-200">
                    <Trophy size={14} /> Terbaik {b.score}/{b.total}{b.band != null && ` · estimasi band ${b.band.toFixed(1)}`}
                  </span>
                )}
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
