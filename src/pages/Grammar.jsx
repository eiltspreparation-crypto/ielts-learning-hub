import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, BookOpenCheck, CheckCircle2, Circle, ListChecks, Target, PencilLine } from 'lucide-react'
import { grammarModules } from '../data/grammar'
import { LEVELS } from '../data/schema'
import { useAppState } from '../hooks/useAppState'
import { saveLessonResult } from '../utils/storage'
import LevelBadge from '../components/LevelBadge'
import ExerciseRunner from '../components/exercise/ExerciseRunner'

const countQuestions = (m) => m.exercises.reduce((n, g) => n + g.questions.length, 0)

function ProgressBar({ value }) {
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
      <div className="h-full rounded-full bg-brand-600 transition-all" style={{ width: `${Math.round(value * 100)}%` }} />
    </div>
  )
}

function ModuleList() {
  const { lessons } = useAppState()
  const done = grammarModules.filter((m) => lessons[m.id]?.completed).length
  const next = grammarModules.find((m) => !lessons[m.id]?.completed)
  const levels = Object.keys(LEVELS).filter((l) => grammarModules.some((m) => m.level === l))

  return (
    <div className="space-y-6">
      <section className="card flex flex-col gap-4 md:flex-row md:items-center">
        <div className="flex-1">
          <h2 className="text-lg font-bold">Basic Grammar untuk IELTS</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            13 modul berurutan dari Beginner sampai Advanced. Setiap modul berisi tujuan pembelajaran, materi singkat, dan 15 soal dengan pembahasan.
            Modul dianggap selesai bila benar minimal 13 dari 15 soal.
          </p>
          <div className="mt-4 max-w-md">
            <div className="mb-1 flex justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>{done} dari {grammarModules.length} modul selesai</span>
              <span>{Math.round((done / grammarModules.length) * 100)}%</span>
            </div>
            <ProgressBar value={done / grammarModules.length} />
          </div>
        </div>
        {next && (
          <Link to={`/grammar/${next.id}`} className="btn-primary self-start md:self-center">
            {done ? 'Lanjutkan' : 'Mulai'} {next.id} <ArrowRight size={16} />
          </Link>
        )}
      </section>

      {levels.map((level) => (
        <section key={level}>
          <div className="mb-3 flex items-center gap-2">
            <LevelBadge level={level} showBand />
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {grammarModules.filter((m) => m.level === level).map((m) => {
              const p = lessons[m.id]
              return (
                <Link key={m.id} to={`/grammar/${m.id}`} className="card group flex gap-4 transition hover:border-brand-500">
                  <span className="text-brand-600 dark:text-brand-100">
                    {p?.completed ? <CheckCircle2 size={22} /> : <Circle size={22} className="text-slate-300 dark:text-slate-600" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{m.id}</span>
                    <span className="block font-semibold">{m.title}</span>
                    <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">{m.summary}</span>
                    <span className="mt-2 block text-xs text-slate-500 dark:text-slate-400">
                      {countQuestions(m)} soal
                      {p?.attempts ? ` · Skor terbaik ${p.bestScore}/${p.total}` : ''}
                    </span>
                  </span>
                  <ArrowRight size={16} className="mt-1 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-brand-600" />
                </Link>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}

function ModuleDetail({ mod }) {
  const { lessons } = useAppState()
  const [tab, setTab] = useState('materi')
  const p = lessons[mod.id]
  const idx = grammarModules.findIndex((m) => m.id === mod.id)
  const next = grammarModules[idx + 1]
  const tabs = [
    { key: 'materi', label: 'Materi', icon: BookOpenCheck },
    { key: 'latihan', label: `Latihan (${countQuestions(mod)} soal)`, icon: PencilLine },
  ]

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link to="/grammar" className="btn-ghost -ml-3"><ArrowLeft size={16} /> Semua modul</Link>

      <header className="card">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-brand-600 dark:text-brand-100">{mod.id}</span>
          <LevelBadge level={mod.level} showBand />
          {p?.completed && <span className="badge gap-1 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"><CheckCircle2 size={12} /> Selesai</span>}
        </div>
        <h2 className="mt-2 text-xl font-bold">{mod.title}</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{mod.summary}</p>
        <div className="mt-4 rounded-xl bg-brand-50 p-4 dark:bg-brand-500/10">
          <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-brand-700 dark:text-brand-100"><Target size={16} /> Tujuan pembelajaran</p>
          <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-200">
            {mod.objectives.map((o) => <li key={o}>{o}</li>)}
          </ul>
        </div>
      </header>

      <div className="flex gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800" role="tablist">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button key={key} role="tab" aria-selected={tab === key} onClick={() => setTab(key)}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${tab === key ? 'bg-white text-brand-700 shadow-sm dark:bg-slate-900 dark:text-brand-100' : 'text-slate-600 dark:text-slate-300'}`}>
            <Icon size={16} /> {label}
          </button>
        ))}
      </div>

      {tab === 'materi' ? (
        <div className="space-y-4">
          {mod.lesson.map((sec, i) => (
            <article key={sec.heading} className="card">
              <h3 className="font-semibold"><span className="mr-2 text-brand-600">{i + 1}.</span>{sec.heading}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-200">{sec.body}</p>
              {sec.examples?.length > 0 && (
                <ul className="mt-3 space-y-1.5">
                  {sec.examples.map((ex) => (
                    <li key={ex} className="rounded-lg border-l-4 border-brand-500 bg-slate-50 px-3 py-2 text-sm italic dark:bg-slate-800/60">{ex}</li>
                  ))}
                </ul>
              )}
            </article>
          ))}
          <button className="btn-primary w-full" onClick={() => { setTab('latihan'); window.scrollTo({ top: 0 }) }}>
            <ListChecks size={16} /> Kerjakan latihan
          </button>
        </div>
      ) : (
        <>
          <ExerciseRunner key={mod.id} groups={mod.exercises} passMark={mod.passMark}
            onResult={(r, opts) => saveLessonResult(mod.id, r, opts)} />
          {p?.completed && next && (
            <Link to={`/grammar/${next.id}`} onClick={() => setTab('materi')} className="btn-primary w-full">
              Lanjut ke {next.id}: {next.title} <ArrowRight size={16} />
            </Link>
          )}
        </>
      )}
    </div>
  )
}

export default function Grammar() {
  const { moduleId } = useParams()
  if (!moduleId) return <ModuleList />
  const mod = grammarModules.find((m) => m.id === moduleId)
  if (!mod) return <Navigate to="/grammar" replace />
  return <ModuleDetail key={mod.id} mod={mod} />
}
