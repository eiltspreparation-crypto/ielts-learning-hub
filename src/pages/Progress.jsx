import { lazy, Suspense, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Headphones, BookOpen, PenLine, Mic, Award, CalendarDays, Target, Lightbulb, History, ListChecks, ArrowRight } from 'lucide-react'
import { useAppState } from '../hooks/useAppState'
import { MOCK_EXAM_TYPES } from '../data/modules'
import { WRITING_CRITERIA, SPEAKING_CRITERIA } from '../data/schema'
import { grammarModules } from '../data/grammar'
import { writingLessons } from '../data/writingTopics'
import { speakingLessons } from '../data/speakingTopics'
import { overallBand, partialBand, bandLabel } from '../utils/scoring'
import { skillSummary, typeAccuracy, criteriaAverages, studyCalendar, SKILL_KEYS } from '../utils/progress'
import { getStreak } from '../utils/storage'
import { applyReviews, sourceOf } from '../utils/assessment'
import SourceBadge from '../components/SourceBadge'

const BandChart = lazy(() => import('../components/BandChart'))
const MockChart = lazy(() => import('../components/progress/MockChart'))

const SKILLS = {
  listening: { label: 'Listening', icon: Headphones, to: '/listening' },
  reading: { label: 'Reading', icon: BookOpen, to: '/reading' },
  writing: { label: 'Writing', icon: PenLine, to: '/writing' },
  speaking: { label: 'Speaking', icon: Mic, to: '/speaking' },
}
const fmt = (b) => (typeof b === 'number' ? b.toFixed(1) : '–')
const fmtDate = (iso) => new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
const HEAT = ['bg-slate-100 dark:bg-slate-800', 'bg-brand-100 dark:bg-brand-500/35', 'bg-brand-500 dark:bg-brand-500/70', 'bg-brand-700 dark:bg-brand-500']
const heatLevel = (d) => (!d.studied ? 0 : d.count >= 3 ? 3 : d.count === 2 ? 2 : 1)

function Section({ icon: Icon, title, children, aside }) {
  return (
    <section className="card">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-semibold"><Icon size={18} className="text-brand-600" /> {title}</h2>
        {aside}
      </div>
      {children}
    </section>
  )
}

function Bar({ label, value, max, text, href }) {
  const inner = (
    <>
      <div className="flex justify-between gap-2 text-sm"><span className="truncate">{label}</span><span className="shrink-0 font-semibold tabular-nums">{text}</span></div>
      <div className="mt-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-2 rounded-full bg-brand-600" style={{ width: `${Math.max(2, (value / max) * 100)}%` }} /></div>
    </>
  )
  return <li>{href ? <Link to={href} className="block rounded-lg p-1 hover:bg-slate-50 dark:hover:bg-slate-800/60">{inner}</Link> : <div className="p-1">{inner}</div>}</li>
}

function Criteria({ skill, labels }) {
  const { attempts } = useAppState()
  const avg = criteriaAverages(attempts, skill)
  if (!avg) return <p className="text-sm text-slate-500">Belum ada latihan {SKILLS[skill].label} yang dinilai.</p>
  return (
    <>
      <ul className="space-y-1">{Object.entries(avg.criteria).map(([c, b]) => <Bar key={c} label={labels[c].label} value={b} max={9} text={b.toFixed(1)} />)}</ul>
      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Rata-rata {avg.count} latihan terakhir.</p>
    </>
  )
}

export default function Progress() {
  const { attempts, studyDays, mocks = [], teacherReviews, profile, lessons } = useAppState()
  const [filter, setFilter] = useState('all')
  const [showAll, setShowAll] = useState(false)
  const summary = useMemo(() => skillSummary(attempts), [attempts])
  const types = useMemo(() => typeAccuracy(attempts), [attempts])
  const reviewed = useMemo(() => mocks.map((m) => applyReviews(m, teacherReviews)), [mocks, teacherReviews])
  const cal = useMemo(() => studyCalendar(studyDays, attempts), [studyDays, attempts])
  const latest = Object.fromEntries(SKILL_KEYS.map((k) => [k, summary[k].latest]))
  const overall = overallBand(latest)
  const partial = partialBand(latest)
  const target = profile.targetBand

  const recs = []
  const scored = SKILL_KEYS.filter((k) => latest[k] != null)
  const missing = SKILL_KEYS.filter((k) => latest[k] == null)
  if (missing.length) recs.push({ to: SKILLS[missing[0]].to, text: `Belum ada estimasi band ${SKILLS[missing[0]].label}. Kerjakan satu tes atau latihan penuh untuk melengkapi overall band.` })
  if (scored.length) {
    const weak = [...scored].sort((a, b) => latest[a] - latest[b])[0]
    if (latest[weak] < target) recs.push({ to: SKILLS[weak].to, text: `${SKILLS[weak].label} (${fmt(latest[weak])}) paling jauh dari target ${target}.` })
  }
  if (types[0] && types[0].pct < 70) recs.push({ to: `/${types[0].skill}`, text: `Tipe soal terlemah: ${types[0].label} di ${SKILLS[types[0].skill].label} (${types[0].pct}% benar).` })
  const nextLesson = [...grammarModules, ...writingLessons, ...speakingLessons].find((l) => !lessons[l.id]?.completed)
  if (nextLesson) {
    const to = nextLesson.id.startsWith('W-') ? `/writing/lesson/${nextLesson.id}` : nextLesson.id.startsWith('S-') ? `/speaking/lesson/${nextLesson.id}` : `/grammar/${nextLesson.id}`
    recs.push({ to, text: `Materi berikutnya: ${nextLesson.title}.` })
  }
  if (MOCK_EXAM_TYPES.includes(profile.examType) && !mocks.length && scored.length >= 2) recs.push({ to: '/mock-test', text: 'Coba satu mock test lengkap untuk melatih stamina dan manajemen waktu.' })

  const history = [...attempts].reverse().filter((a) => filter === 'all' || a.skill === filter)
  const shown = showAll ? history : history.slice(0, 15)

  return (
    <div className="space-y-5">
      {/* Ringkasan band */}
      <div className="grid gap-4 lg:grid-cols-[1fr_2fr]">
        <div className="card flex items-center gap-4">
          <div className="grid h-24 w-24 shrink-0 place-items-center rounded-2xl bg-brand-600 text-white"><div className="text-center"><Award size={20} className="mx-auto" /><p className="text-3xl font-bold">{fmt(overall ?? partial)}</p></div></div>
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">{overall != null ? 'Estimasi overall band' : 'Rata-rata sementara'}</p>
            <p className="text-lg font-semibold">{overall != null ? bandLabel(overall) : partial != null ? `${scored.length} dari 4 skill` : 'Belum ada data'}</p>
            <p className="text-sm">Target {target} · {getStreak()} hari beruntun</p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Dari band terbaru tiap skill; nilai guru didahulukan. Estimasi latihan, bukan skor resmi.</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {SKILL_KEYS.map((k) => {
            const { icon: Icon, label } = SKILLS[k]
            const s = summary[k]
            return (
              <div key={k} className="card p-4">
                <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"><Icon size={14} /> {label}</p>
                <p className="text-2xl font-bold tabular-nums">{fmt(s.latest)}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">terbaik {fmt(s.best)} · {s.count} latihan</p>
                {s.source && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400"><SourceBadge source={s.source} />{s.note && <span className="mt-0.5 block">{s.note}</span>}</p>}
                <div className="mt-2 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-1.5 rounded-full bg-brand-600" style={{ width: `${Math.min(100, ((s.latest ?? 0) / target) * 100)}%` }} /></div>
              </div>
            )
          })}
        </div>
      </div>

      <Section icon={Lightbulb} title="Rekomendasi">
        {recs.length ? (
          <ul className="space-y-2">{recs.slice(0, 4).map((r) => (
            <li key={r.text}><Link to={r.to} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 text-sm hover:border-brand-300 dark:border-slate-700">{r.text}<ArrowRight size={16} className="shrink-0 text-brand-600" /></Link></li>
          ))}</ul>
        ) : <p className="text-sm text-slate-500">Semua skill sudah di atas target. Pertahankan dengan mock test rutin.</p>}
      </Section>

      <div className="grid gap-5 lg:grid-cols-2">
        <Section icon={Target} title="Perkembangan band per skill">
          <Suspense fallback={<div className="h-64" />}><BandChart attempts={attempts} target={target} /></Suspense>
        </Section>
        <Section icon={Award} title="Overall band mock test">
          <Suspense fallback={<div className="h-64" />}><MockChart mocks={reviewed} target={target} /></Suspense>
        </Section>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Section icon={ListChecks} title="Akurasi per tipe soal (L & R)">
          {types.length ? (
            <>
              <ul className="space-y-1">{types.slice(0, 8).map((t) => <Bar key={`${t.skill}${t.key}`} label={`${t.label} · ${SKILLS[t.skill].label}`} value={t.pct} max={100} text={`${t.pct}% (${t.correct}/${t.total})`} href={`/${t.skill}`} />)}</ul>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Terlemah di atas. Hanya tipe dengan minimal 3 soal.</p>
            </>
          ) : <p className="text-sm text-slate-500">Kerjakan latihan Listening atau Reading untuk melihat akurasi per tipe soal.</p>}
        </Section>
        <Section icon={PenLine} title="Kriteria Writing"><Criteria skill="writing" labels={WRITING_CRITERIA} /></Section>
        <Section icon={Mic} title="Kriteria Speaking"><Criteria skill="speaking" labels={SPEAKING_CRITERIA} /></Section>
      </div>

      <Section icon={CalendarDays} title="Kalender belajar (12 minggu)" aside={<span className="text-sm text-slate-500 dark:text-slate-400">{cal.activeDays} hari aktif</span>}>
        <div className="overflow-x-auto">
          <div className="flex gap-1" role="img" aria-label={`Kalender belajar: ${cal.activeDays} hari aktif dalam 12 minggu terakhir`}>
            <div className="mr-1 grid grid-rows-7 gap-1 text-[10px] text-slate-500 dark:text-slate-400">{['Sen', '', 'Rab', '', 'Jum', '', 'Min'].map((d, i) => <span key={i} className="h-3.5 leading-[14px]">{d}</span>)}</div>
            {cal.weeks.map((w) => (
              <div key={w[0].date} className="grid grid-rows-7 gap-1">
                {w.map((d) => <span key={d.date} title={`${fmtDate(d.date)}: ${d.count} latihan`} className={`h-3.5 w-3.5 rounded-sm ${d.future ? 'opacity-0' : HEAT[heatLevel(d)]}`} />)}
              </div>
            ))}
          </div>
        </div>
        <div className="mt-2 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">Sedikit {HEAT.map((c) => <span key={c} className={`h-3 w-3 rounded-sm ${c}`} />)} Banyak</div>
      </Section>

      <Section icon={History} title="Riwayat latihan" aside={
        <select value={filter} onChange={(e) => { setFilter(e.target.value); setShowAll(false) }} className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-900" aria-label="Filter skill">
          <option value="all">Semua skill</option>
          {SKILL_KEYS.map((k) => <option key={k} value={k}>{SKILLS[k].label}</option>)}
        </select>
      }>
        {history.length === 0 ? <p className="text-sm text-slate-500">Belum ada riwayat.</p> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-max text-left text-sm">
              <thead><tr className="border-b-2 border-slate-200 dark:border-slate-700"><th className="px-3 py-2">Tanggal</th><th className="px-3 py-2">Skill</th><th className="px-3 py-2">Latihan</th><th className="px-3 py-2 text-right">Skor</th><th className="px-3 py-2 text-right">Estimasi band</th></tr></thead>
              <tbody>
                {shown.map((a) => (
                  <tr key={a.id} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="px-3 py-2">{fmtDate(a.date)}</td>
                    <td className="px-3 py-2">{SKILLS[a.skill]?.label ?? a.skill}</td>
                    <td className="px-3 py-2">{a.module}{a.mode === 'mock' && <span className="ml-1 badge bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-100">mock</span>}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{a.total ? `${a.score}/${a.total}` : '–'}</td>
                    <td className="px-3 py-2 text-right font-semibold tabular-nums">{fmt(a.band)}{sourceOf(a) && <span className="block font-normal"><SourceBadge source={sourceOf(a)} /></span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {history.length > shown.length && <button type="button" className="btn-ghost mt-2" onClick={() => setShowAll(true)}>Tampilkan semua ({history.length})</button>}
          </div>
        )}
      </Section>
    </div>
  )
}
