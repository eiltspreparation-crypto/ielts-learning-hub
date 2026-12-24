import { lazy, useMemo, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, BookOpenText, CheckCircle2, Clock, KeyRound, Layers, ListChecks, PencilLine, Target } from 'lucide-react'
import { courseParts, courseUnits } from '../data/course/units'
import { vocabSets } from '../data/vocabulary'
import { useAppState } from '../hooks/useAppState'
import { getState, markLesson, saveLessonChecks, saveLessonResult } from '../utils/storage'
import { PASS, checksKey, exerciseKey, nextUnit, unitName, unitProgress } from '../utils/course'
import LevelBadge from '../components/LevelBadge'
import Markdown, { Inline } from '../components/course/Markdown'
import CourseExercise, { CourseImage, SampleAnswer } from '../components/course/CourseExercise'
import CourseTrack from '../components/course/CourseTrack'

// Isi setiap unit dimuat saat unitnya dibuka
const files = import.meta.glob('../data/course/u*.json')
const views = Object.fromEntries(courseUnits.map((u) => {
  const load = files[`../data/course/${u.id.toLowerCase()}.json`]
  return [u.id, lazy(() => load().then(({ default: content }) => ({ default: () => <UnitView unit={u} content={content} /> })))]
}))

const TABS = [
  { key: 'materi', label: 'Materi', icon: BookOpenText, steps: [1, 9] },
  { key: 'latihan', label: 'Latihan', icon: PencilLine, steps: [10, 11] },
  { key: 'kunci', label: 'Kunci', icon: KeyRound, steps: [12, 13] },
  { key: 'ringkasan', label: 'Ringkasan', icon: ListChecks, steps: [14, 15] },
]

function ProgressBar({ value, total, className = '' }) {
  return (
    <div className={`h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800 ${className}`}>
      <div className="h-full rounded-full bg-brand-600" style={{ width: `${total ? (value / total) * 100 : 0}%` }} />
    </div>
  )
}

function Section({ section, unit, content, lessons, checks }) {
  const save = (exId) => (grade, opts) => {
    saveLessonResult(exerciseKey(exId), { score: grade.score, total: grade.total, passed: false }, opts)
    const p = unitProgress(unit, getState().lessons)
    if (!p.completed && p.total && p.score / p.total >= PASS) markLesson(unit.id)
  }
  return (
    <section id={`step-${section.step}`} className="scroll-mt-24 space-y-4">
      <h3 className="border-b border-slate-200 pb-2 text-lg font-bold dark:border-slate-800">{section.title}</h3>
      {section.blocks.map((b, i) => {
        if (typeof b === 'string') return <div key={i} lang={unit.no ? 'en' : undefined} className="space-y-3 leading-relaxed"><Markdown text={b} checks={checks} /></div>
        if (b.ex) return <CourseExercise key={b.ex} exercise={b} tracks={content.tracks} best={lessons[exerciseKey(b.ex)]} onResult={save(b.ex)} checks={checks} />
        if (b.img) return <CourseImage key={i} block={b} />
        if (b.audio) return <CourseTrack key={i} id={b.audio} track={content.tracks[b.audio]} />
        return <SampleAnswer key={i} text={b.sample} />
      })}
    </section>
  )
}

function UnitView({ unit, content }) {
  const { lessons } = useAppState()
  const tabs = TABS.map((t) => ({ ...t, sections: content.sections.filter((s) => s.step >= t.steps[0] && s.step <= t.steps[1] && !(s.step === 1 && content.objectives.length)) }))
    .filter((t) => t.sections.length)
  const [tab, setTab] = useState(tabs[0].key)
  const p = unitProgress(unit, lessons)
  const inLesson = content.sections.filter((s) => s.step < 10).flatMap((s) => s.blocks).filter((b) => b.questions).length
  const index = courseUnits.indexOf(unit)
  const next = courseUnits[index + 1]
  const vocabSet = vocabSets.find((s) => s.unit === unit.id)
  const values = lessons[checksKey(unit.id)]?.checks
  const checks = useMemo(() => ({ values: values ?? {}, onChange: (text, on) => saveLessonChecks(checksKey(unit.id), text, on) }), [values, unit.id])
  const openTab = (key) => {
    setTab(key)
    document.getElementById('unit-tabs')?.scrollIntoView({ block: 'start' })
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link to="/materi" className="btn-ghost -ml-3"><ArrowLeft size={16} /> Semua unit</Link>
      <header className="card space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-brand-600 dark:text-brand-100">{unitName(unit)}</span>
          <LevelBadge level={unit.level} />
          {unit.hours && <span className="badge gap-1 bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"><Clock size={12} /> sekitar {unit.hours} jam</span>}
          {p.completed && <span className="badge gap-1 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"><CheckCircle2 size={12} /> Selesai</span>}
        </div>
        <h2 className="text-xl font-bold">{unit.title}</h2>
        {content.lead.map((t) => <div key={t} lang="en" className="text-sm text-slate-600 dark:text-slate-300"><Markdown text={t} /></div>)}
        {content.objectives.length > 0 && (
          <div className="rounded-xl bg-brand-50 p-4 text-sm dark:bg-brand-500/10">
            <p className="flex items-center gap-2 font-semibold"><Target size={16} className="text-brand-600" /> Tujuan pembelajaran</p>
            <ul lang="en" className="mt-2 list-disc space-y-1 pl-6">{content.objectives.map((o) => <li key={o}><Inline text={o} /></li>)}</ul>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
          {p.total > 0 ? (
            <>
              <span>Skor latihan {p.score}/{p.total}</span>
              <ProgressBar value={p.score} total={p.total} className="min-w-32 flex-1" />
              <span className="text-xs">Unit selesai bila skor mencapai {Math.ceil(p.total * PASS)}.</span>
            </>
          ) : <span className="flex-1">Unit ini berisi tugas terbuka. Tandai selesai setelah Anda mengerjakannya.</span>}
        </div>
        <div className="flex flex-wrap gap-2">
          {vocabSet && <Link to={`/vocabulary/${vocabSet.id}`} className="btn border border-slate-300 dark:border-slate-700"><Layers size={16} /> Flashcard unit ini</Link>}
          <button type="button" className="btn border border-slate-300 dark:border-slate-700" onClick={() => markLesson(unit.id, !p.completed)}>
            <CheckCircle2 size={16} /> {p.completed ? 'Batalkan tanda selesai' : 'Tandai selesai'}
          </button>
        </div>
      </header>

      <div id="unit-tabs" className="flex scroll-mt-20 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800" role="tablist">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => setTab(key)}
            className={`flex min-w-0 flex-1 items-center justify-center gap-2 rounded-lg px-2 py-2 text-xs font-medium transition sm:text-sm ${tab === key ? 'bg-white text-brand-700 shadow-sm dark:bg-slate-900 dark:text-brand-100' : 'text-slate-600 dark:text-slate-300'}`}>
            <Icon size={16} className="hidden sm:block" /> {label}
          </button>
        ))}
      </div>

      {/* Tab yang tidak aktif disembunyikan, bukan dilepas, agar jawaban yang sedang diisi tidak hilang */}
      {tabs.map((t) => (
        <div key={t.key} role="tabpanel" hidden={tab !== t.key} className="space-y-8">
          {t.key === 'materi' && t.sections.length > 2 && (
            <nav aria-label="Isi materi" className="flex flex-wrap gap-2">
              {t.sections.map((s) => (
                <button key={s.step} type="button" onClick={() => document.getElementById(`step-${s.step}`)?.scrollIntoView({ behavior: 'smooth' })}
                  className="rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-600 hover:border-brand-500 dark:border-slate-700 dark:text-slate-300">{s.title}</button>
              ))}
            </nav>
          )}
          {t.key === 'latihan' && inLesson > 0 && (
            <p className="rounded-xl bg-brand-50 p-3 text-sm dark:bg-brand-500/10">
              {inLesson} latihan lain ada di sela penjelasan pada tab <button type="button" className="font-semibold text-brand-700 underline dark:text-brand-100" onClick={() => openTab('materi')}>Materi</button> dan ikut dihitung dalam skor unit.
            </p>
          )}
          {t.key === 'kunci' && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-500/10 dark:text-amber-100">Kerjakan latihan dulu, baru buka halaman ini. Setiap jawaban juga dijelaskan langsung setelah latihannya diperiksa.</p>}
          {t.sections.map((s) => <Section key={s.step} section={s} unit={unit} content={content} lessons={lessons} checks={checks} />)}
        </div>
      ))}

      <div className="flex flex-wrap justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
        {tab === 'materi' && tabs.some((t) => t.key === 'latihan')
          ? <button type="button" className="btn-primary" onClick={() => openTab('latihan')}><PencilLine size={16} /> Kerjakan latihan</button> : <span />}
        {next && <Link to={`/materi/${next.id}`} className="btn-ghost">{unitName(next)} <ArrowRight size={16} /></Link>}
      </div>
    </div>
  )
}

function UnitList() {
  const { lessons } = useAppState()
  const done = courseUnits.filter((u) => lessons[u.id]?.completed).length
  const next = nextUnit(lessons)
  return (
    <div className="space-y-6">
      <section className="card">
        <h2 className="text-lg font-bold">Basic IELTS: A Complete Foundation Course</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          32 unit dari dasar bahasa Inggris sampai latihan ujian, lengkap dengan latihan yang diperiksa otomatis, kunci, dan pembahasan.
          Kerjakan berurutan; satu unit selesai bila skor latihannya 70% atau lebih.
        </p>
        <div className="mt-4 flex items-center gap-3">
          <ProgressBar value={done} total={courseUnits.length} className="max-w-md flex-1" />
          <span className="text-xs text-slate-500 dark:text-slate-400">{done} / {courseUnits.length} selesai</span>
        </div>
        {next && <Link to={`/materi/${next.id}`} className="btn-primary mt-4">{done ? 'Lanjutkan' : 'Mulai'}: {next.title} <ArrowRight size={16} /></Link>}
      </section>
      {courseParts.map((part) => (
        <section key={part.no}>
          <h3 className="mb-3 font-semibold">{part.no ? `Bagian ${part.no}: ` : ''}{part.title}</h3>
          <div className="grid gap-3 md:grid-cols-2">
            {courseUnits.filter((u) => u.part === part.no).map((u) => {
              const p = unitProgress(u, lessons)
              return (
                <Link key={u.id} to={`/materi/${u.id}`} className="card group flex flex-col transition hover:border-brand-500">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{unitName(u)}</span>
                    <LevelBadge level={u.level} />
                    {p.completed && <CheckCircle2 size={18} className="ml-auto text-emerald-600 dark:text-emerald-400" aria-label="Selesai" />}
                  </div>
                  <p className="mt-1 flex-1 font-semibold">{u.title}</p>
                  <ProgressBar value={p.score} total={p.total} className="mt-3" />
                  <p className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>{p.total ? `Skor latihan ${p.score}/${p.total}` : 'Tugas terbuka'}{u.hours ? ` · sekitar ${u.hours} jam` : ''}</span>
                    <ArrowRight size={14} className="transition group-hover:translate-x-0.5 group-hover:text-brand-600" />
                  </p>
                </Link>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}

export default function Course() {
  const { unitId } = useParams()
  if (!unitId) return <UnitList />
  const View = views[unitId]
  return View ? <View key={unitId} /> : <Navigate to="/materi" replace />
}
