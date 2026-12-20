import { useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { Target, Clock, Headphones, BookOpen, PenLine, Mic, Trophy, AlertTriangle, CheckCircle2, Circle, Play, LogOut, RotateCcw, Award, ArrowLeft } from 'lucide-react'
import { mockTests, MOCK_STEPS } from '../data/mockTests'
import { listeningTests } from '../data/listeningQuestions'
import { readingTests } from '../data/readingQuestions'
import { writingTopics } from '../data/writingTopics'
import { speakingFullTests } from '../data/speakingTopics'
import { useAppState } from '../hooks/useAppState'
import { resolveMock, mockReport } from '../utils/mock'
import { bandLabel } from '../utils/scoring'
import { startMockSession, saveMockStep, cancelMockSession, finishMock } from '../utils/storage'
import { hasSession } from '../utils/testSession'
import LevelBadge from '../components/LevelBadge'
import TestRunner from '../components/test/TestRunner'
import WritingEditor from '../components/writing/WritingEditor'
import SpeakingRunner from '../components/speaking/SpeakingRunner'

const BANKS = { listeningTests, readingTests, writingTopics, speakingFullTests }
const EXAM_LABEL = { academic: 'Academic', general: 'General Training' }
const SKILLS = [
  { key: 'listening', label: 'Listening', icon: Headphones, to: '/listening' },
  { key: 'reading', label: 'Reading', icon: BookOpen, to: '/reading' },
  { key: 'writing', label: 'Writing', icon: PenLine, to: '/writing' },
  { key: 'speaking', label: 'Speaking', icon: Mic, to: '/speaking' },
]
const OBJECTIVES = [
  'Mengerjakan keempat skill berurutan seperti hari ujian (±2 jam 45 menit)',
  'Melatih manajemen waktu dan stamina',
  'Mendapat estimasi band per skill dan overall band untuk dibandingkan dengan target',
]
const SPEAKING_OBJECTIVES = ['Menyelesaikan Part 1, 2 dan 3 tanpa berhenti', 'Menjaga kualitas jawaban sampai akhir']
const fmtDate = (iso) => new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
const fmtBand = (b) => (typeof b === 'number' ? b.toFixed(1) : '–')

/* ---------- Daftar paket + riwayat ---------- */
function Hub({ profile, mocks, session }) {
  const exam = profile.examType
  const running = session && mockTests.find((m) => m.id === session.mockId)
  const best = (id) => mocks.filter((r) => r.mockId === id && typeof r.overall === 'number').reduce((m, r) => Math.max(m, r.overall), -1)
  return (
    <div className="space-y-6">
      <div className="card space-y-3">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Simulasi ujian lengkap: Listening 30 menit, Reading 60 menit, Writing 60 menit (Task 1 + Task 2) dan Speaking 11–14 menit. Hasil setiap bagian disimpan otomatis, jadi Anda bisa berhenti di antara bagian dan melanjutkannya nanti.
        </p>
        <div>
          <p className="mb-1 flex items-center gap-2 text-sm font-semibold"><Target size={16} className="text-brand-600" /> Tujuan pembelajaran</p>
          <ul className="list-disc space-y-0.5 pl-6 text-sm">{OBJECTIVES.map((o) => <li key={o}>{o}</li>)}</ul>
        </div>
        <p className="text-sm">Tipe ujian: <strong>{EXAM_LABEL[exam]}</strong> · <Link to="/settings" className="text-brand-700 underline dark:text-brand-200">ubah di Pengaturan</Link></p>
        {exam === 'general' && (
          <p className="flex items-start gap-1.5 rounded-lg bg-amber-50 p-2 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-200">
            <AlertTriangle size={16} className="mt-0.5 shrink-0" /> Tes penuh Reading General Training belum tersedia. Bagian Reading memakai teks Academic dengan tabel konversi Academic, dan ditandai di rapor.
          </p>
        )}
      </div>

      {running && (
        <div className="card flex flex-wrap items-center justify-between gap-3 border-brand-300 dark:border-brand-500/50">
          <div>
            <p className="font-semibold">{running.title} sedang berjalan</p>
            <p className="text-sm text-slate-600 dark:text-slate-300">{Object.keys(session.results).length} dari {MOCK_STEPS.length} bagian selesai · dimulai {fmtDate(session.startedAt)}</p>
          </div>
          <div className="flex gap-2">
            <Link to={`/mock-test/${running.id}`} className="btn-primary"><Play size={16} /> Lanjutkan</Link>
            <button type="button" className="btn-ghost" onClick={cancelMockSession}>Batalkan sesi</button>
          </div>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {mockTests.map((m) => {
          const r = resolveMock(m, exam, BANKS)
          const b = best(m.id)
          return (
            <div key={m.id} className="card space-y-3">
              <div className="flex flex-wrap items-center gap-2"><LevelBadge level={m.level} showBand />{b >= 0 && <span className="badge bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-100"><Trophy size={12} className="mr-1" />Terbaik {b.toFixed(1)}</span>}</div>
              <h3 className="text-lg font-semibold">{m.title}</h3>
              <ul className="space-y-1 text-sm text-slate-600 dark:text-slate-300">
                <li><Headphones size={14} className="mr-1.5 inline text-brand-600" />{r.listening.title}</li>
                <li><BookOpen size={14} className="mr-1.5 inline text-brand-600" />{r.reading.title}{r.readingFallback && <span className="text-amber-700 dark:text-amber-300"> (Academic)</span>}</li>
                <li><PenLine size={14} className="mr-1.5 inline text-brand-600" />{r.writing1.title} · {r.writing2.title}</li>
                <li><Mic size={14} className="mr-1.5 inline text-brand-600" />{r.speaking.title}</li>
              </ul>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400"><Clock size={14} /> ±2 jam 45 menit</span>
                <Link to={`/mock-test/${m.id}`} className="btn-primary">{session?.mockId === m.id ? 'Lanjutkan' : 'Mulai'}</Link>
              </div>
            </div>
          )
        })}
      </div>

      <section className="card">
        <h2 className="mb-3 font-semibold">Riwayat mock test</h2>
        {mocks.length === 0 ? <p className="text-sm text-slate-500">Belum ada mock test yang selesai.</p> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-max text-left text-sm">
              <thead><tr className="border-b-2 border-slate-200 dark:border-slate-700">
                <th className="px-3 py-2">Tanggal</th><th className="px-3 py-2">Paket</th>
                {SKILLS.map((s) => <th key={s.key} className="px-3 py-2 text-right">{s.label}</th>)}
                <th className="px-3 py-2 text-right">Overall</th><th className="px-3 py-2 text-right">vs target {profile.targetBand}</th>
              </tr></thead>
              <tbody>
                {[...mocks].reverse().map((r) => {
                  const diff = typeof r.overall === 'number' ? r.overall - profile.targetBand : null
                  return (
                    <tr key={r.id} className="border-b border-slate-100 dark:border-slate-800">
                      <td className="px-3 py-2">{fmtDate(r.date)}</td>
                      <td className="px-3 py-2">{mockTests.find((m) => m.id === r.mockId)?.title ?? r.mockId} <span className="text-xs text-slate-500">{EXAM_LABEL[r.examType]}</span></td>
                      {SKILLS.map((s) => <td key={s.key} className="px-3 py-2 text-right tabular-nums">{fmtBand(r.bands[s.key])}</td>)}
                      <td className="px-3 py-2 text-right font-semibold tabular-nums">{fmtBand(r.overall)}</td>
                      <td className={`px-3 py-2 text-right tabular-nums ${diff == null ? '' : diff >= 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}`}>{diff == null ? '–' : `${diff >= 0 ? '+' : ''}${diff.toFixed(1)}`}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Semua angka adalah estimasi latihan, bukan skor resmi IELTS.</p>
          </div>
        )}
      </section>
    </div>
  )
}

/* ---------- Rapor ---------- */
function Report({ mock, record, profile }) {
  const weakest = SKILLS.filter((s) => typeof record.bands[s.key] === 'number').sort((a, b) => record.bands[a.key] - record.bands[b.key])[0]
  const diff = typeof record.overall === 'number' ? record.overall - profile.targetBand : null
  return (
    <div className="space-y-4">
      <div className="card space-y-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="grid h-24 w-24 place-items-center rounded-2xl bg-brand-600 text-white"><div className="text-center"><Award size={20} className="mx-auto" /><p className="text-3xl font-bold">{fmtBand(record.overall)}</p></div></div>
          <div>
            <p className="text-lg font-semibold">{mock.title} · Estimasi overall band {fmtBand(record.overall)} ({bandLabel(record.overall)})</p>
            <p className="text-sm text-slate-600 dark:text-slate-300">Rata-rata 4 skill, dibulatkan ke 0.5 terdekat (.25 naik ke .5, .75 naik ke bilangan bulat). Estimasi latihan, <strong>bukan skor resmi IELTS</strong>.</p>
            {diff != null && <p className={`mt-1 text-sm font-medium ${diff >= 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}`}>{diff >= 0 ? `Sudah mencapai target ${profile.targetBand}.` : `${Math.abs(diff).toFixed(1)} di bawah target ${profile.targetBand}.`}</p>}
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-4">
          {SKILLS.map(({ key, label, icon: Icon }) => {
            const b = record.bands[key]
            return (
              <div key={key} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"><Icon size={14} /> {label}</p>
                <p className="text-2xl font-bold tabular-nums">{fmtBand(b)}</p>
                <div className="mt-1 h-1.5 rounded-full bg-slate-200 dark:bg-slate-700"><div className="h-1.5 rounded-full bg-brand-600" style={{ width: `${((b ?? 0) / 9) * 100}%` }} /></div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{record.detail[key]}</p>
              </div>
            )
          })}
        </div>
        {record.readingFallback && <p className="flex items-start gap-1.5 text-sm text-amber-700 dark:text-amber-300"><AlertTriangle size={16} className="mt-0.5 shrink-0" /> Reading memakai tes Academic karena tes penuh General Training belum tersedia.</p>}
      </div>
      {weakest && (
        <div className="card text-sm">
          <p className="font-semibold">Langkah berikutnya</p>
          <p className="mt-1">Skill terendah: <strong>{weakest.label}</strong> ({fmtBand(record.bands[weakest.key])}). Fokuskan latihan minggu ini di sana, lalu ulangi mock test dengan paket lain.</p>
          <Link to={weakest.to} className="btn-primary mt-3">Latihan {weakest.label}</Link>
        </div>
      )}
      <Link to="/mock-test" className="btn-ghost"><ArrowLeft size={16} /> Kembali ke daftar mock test</Link>
    </div>
  )
}

/* ---------- Jalannya mock test ---------- */
function Runner({ mock, profile, session }) {
  const navigate = useNavigate()
  const own = session?.mockId === mock.id ? session : null
  const exam = own?.examType ?? profile.examType
  const parts = resolveMock(mock, exam, BANKS)
  const results = own?.results ?? {}
  const [record, setRecord] = useState(null)
  const finishingRef = useRef(false)
  const nextIndex = MOCK_STEPS.findIndex((s) => !results[s.key])
  const step = MOCK_STEPS[nextIndex]
  // Bagian yang sedang dikerjakan saat halaman dimuat ulang langsung dibuka lagi
  const [running, setRunning] = useState(() => Boolean(own && step && parts[step.key] && hasSession(parts[step.key].id, { mock: true })))

  if (record) return <Report mock={mock} record={record} profile={profile} />

  const complete = (key) => (res) => {
    const updated = saveMockStep(key, res)
    setRunning(false)
    window.scrollTo(0, 0)
    if (MOCK_STEPS.every((s) => updated?.results[s.key]) && !finishingRef.current) {
      finishingRef.current = true
      const rep = mockReport(updated.results)
      const r = updated.results
      const detail = {
        listening: `${r.listening.score}/${r.listening.total} benar`,
        reading: `${r.reading.score}/${r.reading.total} benar`,
        writing: `Task 1 ${r.writing1.band.toFixed(1)} · Task 2 ${r.writing2.band.toFixed(1)}`,
        speaking: `${Math.round((r.speaking.words ?? 0))} kata ditranskrip`,
      }
      setRecord(finishMock({ mockId: mock.id, examType: exam, bands: rep.bands, overall: rep.overall, readingFallback: parts.readingFallback, detail }))
    }
  }

  const begin = () => {
    if (!own) startMockSession(mock.id, exam)
    setRunning(true)
    window.scrollTo(0, 0)
  }

  if (running && step) {
    return (
      <div className="space-y-3">
        <Stepper results={results} current={nextIndex} />
        {step.key === 'listening' && <TestRunner key="L" test={parts.listening} skill="listening" backTo="/mock-test" onComplete={complete('listening')} />}
        {step.key === 'reading' && <TestRunner key="R" test={parts.reading} skill="reading" backTo="/mock-test" onComplete={complete('reading')} />}
        {step.key === 'writing1' && <WritingEditor key="W1" topic={parts.writing1} onComplete={complete('writing1')} />}
        {step.key === 'writing2' && <WritingEditor key="W2" topic={parts.writing2} onComplete={complete('writing2')} />}
        {step.key === 'speaking' && <SpeakingRunner key="S" kind="test" item={parts.speaking} title={parts.speaking.title} objectives={SPEAKING_OBJECTIVES} backTo="/mock-test" onComplete={complete('speaking')} />}
      </div>
    )
  }

  const started = Object.keys(results).length > 0
  return (
    <div className="space-y-4">
      <Link to="/mock-test" className="btn-ghost -ml-2 px-2"><ArrowLeft size={16} /> Daftar mock test</Link>
      <div className="card space-y-4">
        <div className="flex flex-wrap items-center gap-2"><LevelBadge level={mock.level} showBand /><span className="badge bg-brand-600 text-white">{EXAM_LABEL[exam]}</span></div>
        <h1 className="text-xl font-bold">{mock.title}</h1>
        <Stepper results={results} current={nextIndex} />
        {session && session.mockId !== mock.id && (
          <p className="flex items-start gap-1.5 rounded-lg bg-amber-50 p-2 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-200"><AlertTriangle size={16} className="mt-0.5 shrink-0" /> Ada sesi mock test lain yang belum selesai. Memulai paket ini akan menggantikan sesi tersebut.</p>
        )}
        {parts.readingFallback && <p className="text-sm text-amber-700 dark:text-amber-300">Reading memakai tes Academic (tes penuh General Training belum tersedia).</p>}
        <ul className="space-y-1 text-sm text-slate-600 dark:text-slate-300">
          <li>• Hasil Listening dan Reading tidak ditampilkan sampai semua bagian selesai, seperti ujian asli.</li>
          <li>• Writing dinilai dengan cek otomatis + checklist, Speaking dengan rekaman + checklist. Isi checklist dengan jujur.</li>
          <li>• Anda bisa berhenti setelah satu bagian selesai dan melanjutkannya nanti dari halaman ini.</li>
        </ul>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-primary" onClick={begin}><Play size={16} /> {started ? `Lanjut ke ${step?.label}` : `Mulai dari ${MOCK_STEPS[0].label}`}</button>
          {started && <button type="button" className="btn-ghost" onClick={() => navigate('/mock-test')}><LogOut size={16} /> Simpan & keluar</button>}
          {started && <button type="button" className="btn-ghost" onClick={() => startMockSession(mock.id, exam)}><RotateCcw size={16} /> Ulang dari awal</button>}
        </div>
      </div>
    </div>
  )
}

function Stepper({ results, current }) {
  return (
    <ol className="flex flex-wrap gap-2" aria-label="Bagian mock test">
      {MOCK_STEPS.map((s, i) => {
        const done = Boolean(results[s.key])
        return (
          <li key={s.key} aria-current={i === current ? 'step' : undefined}
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${done ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200' : i === current ? 'border-brand-300 bg-brand-50 text-brand-800 dark:border-brand-500/40 dark:bg-brand-500/15 dark:text-brand-100' : 'border-slate-200 text-slate-500 dark:border-slate-700 dark:text-slate-400'}`}>
            {done ? <CheckCircle2 size={14} /> : <Circle size={14} />} {s.label} · {s.minutes} mnt
          </li>
        )
      })}
    </ol>
  )
}

export default function MockTest() {
  const { mockId } = useParams()
  const { profile, mocks, mockSession } = useAppState()
  if (mockId) {
    const mock = mockTests.find((m) => m.id === mockId)
    if (!mock) return <Navigate to="/mock-test" replace />
    return <Runner key={mock.id} mock={mock} profile={profile} session={mockSession} />
  }
  return <Hub profile={profile} mocks={mocks ?? []} session={mockSession} />
}
