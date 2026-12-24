import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Send, RotateCcw, Target, Clock, FileText, Headphones, BookOpen, Award, ChevronDown, ChevronUp, History, GraduationCap } from 'lucide-react'
import { QUESTION_TYPES } from '../../data/schema'
import { listeningTests } from '../../data/listeningQuestions'
import { checkAnswer, flattenTest, scoreTest, bandLabel, countQuestions } from '../../utils/scoring'
import { addAttempt } from '../../utils/storage'
import ConfirmDialog from '../ConfirmDialog'
import QuestionCard from '../QuestionCard'
import LevelBadge from '../LevelBadge'
import Timer from '../Timer'
import AudioPlayer from './AudioPlayer'
import ExamAudio from './ExamAudio'
import PassageHighlighter from './PassageHighlighter'
import QuestionNavigator from './QuestionNavigator'
import { useAppState } from '../../hooks/useAppState'
import { saveSettings } from '../../utils/storage'
import { sessionKey, loadSession, saveSession, clearSession, secondsLeft, countFilled } from '../../utils/testSession'
import { REVIEW_SECONDS, transcriptOf as findTranscript } from '../../utils/listeningExam'
import { formatTime } from '../../utils/timer'

const BASE = import.meta.env.BASE_URL
const BLANK = /\{\{(\d+)\}\}/g
const MODULE_LABEL = { academic: 'Academic', general: 'General Training', both: 'Academic & General' }

/* ---------- Template (form / note / summary) ---------- */

/** Baris teks satu blok template (paket mock test): sel tabel diawali label barisnya. */
function blockLines(b) {
  if (b.table) return b.table.rows.flatMap((r) => r.map((c, i) => (i ? `${r[0]} · ${b.table.head?.[i] ? `${b.table.head[i]}: ` : ''}${c}` : c)))
  if (b.text) return b.text.split(/(?<=[.!?])\s+/)
  return b.lines ?? b.steps ?? []
}

/** Semua baris teks template beserta label (untuk form). */
function templateLines(t) {
  if (!t) return []
  if (t.rows) return t.rows.map(([label, value]) => `${label}: ${value}`)
  if (t.lines) return t.lines
  if (t.headings) return t.headings.flatMap((h) => h.lines)
  if (t.blocks) return t.blocks.flatMap(blockLines)
  if (t.text) return t.text.split(/(?<=[.!?])\s+/)
  return []
}

/** Prompt soal isian yang tidak punya prompt: ambil baris template yang memuat {{n}}. */
function derivePrompt(group, q) {
  if (q.prompt) return q.prompt
  const line = templateLines(group.template).find((l) => l.includes(`{{${q.number}}}`))
  if (!line) return `Isian nomor ${q.number}`
  return line.replace(BLANK, (_, n) => (Number(n) === q.number ? '_____' : '…'))
}

function Blanked({ text }) {
  const parts = String(text).split(BLANK)
  return parts.map((p, i) =>
    i % 2 ? (
      <span key={i} className="mx-0.5 inline-block min-w-12 rounded border-b-2 border-brand-400 bg-brand-50 px-1.5 text-center text-xs font-bold text-brand-700 dark:bg-brand-500/15 dark:text-brand-100">
        {p}
      </span>
    ) : (
      <span key={i}>{p}</span>
    ),
  )
}

function TemplateBlock({ block: b }) {
  if (b.heading) return <p className="font-medium text-brand-700 dark:text-brand-200">{b.heading}</p>
  if (b.text) return <p><Blanked text={b.text} /></p>
  if (b.lines) return <ul className="list-disc space-y-1 pl-5">{b.lines.map((l) => <li key={l}><Blanked text={l} /></li>)}</ul>
  if (b.steps) {
    return (
      <ol className="space-y-1">
        {b.steps.map((s, i) => (
          <li key={s}>
            {i > 0 && <span className="block text-center text-slate-400" aria-hidden="true">↓</span>}
            <span className="block rounded-lg border border-slate-200 bg-white px-3 py-2 text-center dark:border-slate-700 dark:bg-slate-900"><Blanked text={s} /></span>
          </li>
        ))}
      </ol>
    )
  }
  if (!b.table) return null
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        {b.table.head && <thead><tr className="border-b-2 border-slate-200 dark:border-slate-700">{b.table.head.map((h, i) => <th key={i} className="py-1.5 pr-3 font-semibold">{h}</th>)}</tr></thead>}
        <tbody>
          {b.table.rows.map((r, i) => (
            <tr key={i} className="border-t border-slate-200 align-top first:border-0 dark:border-slate-700">{r.map((c, j) => <td key={j} className="py-1.5 pr-3"><Blanked text={c} /></td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function TemplateView({ template }) {
  if (!template) return null
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-sm leading-relaxed dark:border-slate-700 dark:bg-slate-800/40">
      {template.title && <p className="mb-2 font-semibold">{template.title}</p>}
      {template.rows && (
        <table className="w-full text-left">
          <tbody>
            {template.rows.map(([label, value]) => (
              <tr key={label} className="border-t border-slate-200 first:border-0 dark:border-slate-700">
                <th className="w-2/5 py-1.5 pr-3 font-medium text-slate-600 dark:text-slate-300">{label}</th>
                <td className="py-1.5"><Blanked text={value} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {template.lines && (
        <ul className="list-disc space-y-1 pl-5">{template.lines.map((l) => <li key={l}><Blanked text={l} /></li>)}</ul>
      )}
      {template.headings?.map((h) => (
        <div key={h.text} className="mt-2 first:mt-0">
          <p className="font-medium text-brand-700 dark:text-brand-200">{h.text}</p>
          <ul className="list-disc space-y-1 pl-5">{h.lines.map((l) => <li key={l}><Blanked text={l} /></li>)}</ul>
        </div>
      ))}
      {template.text && <p><Blanked text={template.text} /></p>}
      {template.blocks && <div className="space-y-2">{template.blocks.map((b, i) => <TemplateBlock key={i} block={b} />)}</div>}
    </div>
  )
}

function HotspotImage({ image }) {
  return (
    <figure className="relative mx-auto max-w-md overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700">
      <img src={BASE + image.src} alt={image.alt ?? ''} className="block w-full" />
      {image.hotspots?.map((h) => (
        <span key={h.key} style={{ left: `${h.x}%`, top: `${h.y}%` }}
          className="absolute grid h-6 w-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-brand-600 text-xs font-bold text-white shadow ring-2 ring-white">
          {h.key}
        </span>
      ))}
    </figure>
  )
}

function SharedOptions({ group }) {
  if (!group.options || !['matching', 'matching_headings'].includes(group.type)) return null
  if (group.options.every((o) => o.key === o.text)) return null
  return (
    <ul className="grid gap-1 rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-700 sm:grid-cols-2">
      {group.options.map((o) => (
        <li key={o.key}><span className="mr-2 font-semibold text-brand-700 dark:text-brand-200">{o.key}</span>{o.text}</li>
      ))}
    </ul>
  )
}

function GroupView({ group, answers, setAnswer, results, flags, toggleFlag }) {
  const first = group.questions[0]?.number
  const lastQ = group.questions.at(-1)
  const last = lastQ?.numbers?.at(-1) ?? lastQ?.number
  return (
    <section className="space-y-3">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-600 dark:text-brand-300">
          Questions {first}{last !== first && `–${last}`} · {QUESTION_TYPES[group.type]?.label}
        </p>
        <p className="mt-1 text-sm font-medium">{group.instruction}</p>
      </div>
      {group.image && <HotspotImage image={group.image} />}
      {group.description && <p className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-sm leading-relaxed dark:border-slate-700 dark:bg-slate-800/40">{group.description}</p>}
      <TemplateView template={group.template} />
      <SharedOptions group={group} />
      {group.questions.map((q) => (
        <QuestionCard key={q.id} group={group} question={{ ...q, prompt: derivePrompt(group, q) }}
          value={answers[q.id]} onChange={(v) => setAnswer(q.id, v)} result={results?.[q.id]}
          flagged={flags?.has(q.id)} onFlag={toggleFlag && (() => toggleFlag(q.id))} />
      ))}
    </section>
  )
}

/* ---------- Bagian (passage / part) ---------- */

/** Transkrip: pakai milik bagian, atau milik bagian lain yang memakai audio yang sama. */
const transcriptOf = (section) => findTranscript(section, listeningTests)

function Transcript({ lines, highlight }) {
  return (
    <div className="max-h-96 space-y-1.5 overflow-auto rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-700">
      {lines.map((l, i) => (
        <p key={i} className={`rounded px-1 ${i === highlight ? 'bg-brand-100 dark:bg-brand-500/20' : ''}`}>
          <span className="font-semibold text-brand-700 dark:text-brand-200">{l.speaker}:</span> {l.text}
        </p>
      ))}
    </div>
  )
}

function ListeningSection({ section, submitted }) {
  const [showScript, setShowScript] = useState(false)
  const [line, setLine] = useState(-1)
  const lines = transcriptOf(section)
  return (
    <div className="space-y-3">
      {section.context && <p className="text-sm text-slate-600 dark:text-slate-300">{section.context}</p>}
      <AudioPlayer key={section.id} src={section.audio} transcript={lines} onLine={setLine} voiceHints={section.voices} />
      {submitted ? (
        <>
          <button type="button" className="btn-ghost -ml-2 px-2 py-1 text-sm" onClick={() => setShowScript((v) => !v)}>
            {showScript ? <ChevronUp size={16} /> : <ChevronDown size={16} />} {showScript ? 'Sembunyikan' : 'Tampilkan'} transkrip
          </button>
          {showScript && <Transcript lines={lines} highlight={line} />}
        </>
      ) : (
        <p className="text-xs text-slate-500 dark:text-slate-400">Transkrip dapat dibuka setelah jawaban dikirim. Dengarkan sekali saja seperti ujian sungguhan.</p>
      )}
    </div>
  )
}

/* ---------- Hasil ---------- */

function ResultSummary({ test, score, onRetry }) {
  const pct = Math.round((score.raw / score.max) * 100)
  const types = Object.entries(score.byType)
  return (
    <div className="card space-y-4">
      <div className="flex flex-wrap items-center gap-6">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">Skor</p>
          <p className="text-3xl font-bold tabular-nums">{score.raw}<span className="text-lg text-slate-400">/{score.max}</span></p>
        </div>
        {score.band != null ? (
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">Estimasi band</p>
            <p className="text-3xl font-bold tabular-nums text-brand-700 dark:text-brand-200">{score.band.toFixed(1)}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{bandLabel(score.band)}</p>
          </div>
        ) : (
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">Akurasi</p>
            <p className="text-3xl font-bold tabular-nums text-brand-700 dark:text-brand-200">{pct}%</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Band hanya dihitung untuk tes penuh 40 soal.</p>
          </div>
        )}
        {onRetry && <button type="button" className="btn-ghost ml-auto" onClick={onRetry}><RotateCcw size={16} /> Ulangi tes</button>}
      </div>
      <p className="rounded-xl bg-brand-50 px-3 py-2 text-xs text-brand-800 dark:bg-brand-500/10 dark:text-brand-100">
        Band di atas adalah <strong>estimasi</strong> dari tabel konversi umum, <strong>bukan skor resmi IELTS</strong>.
        {test.module === 'general' && ' Tabel General Training memakai batas yang lebih tinggi.'}
      </p>
      <div>
        <p className="mb-2 text-sm font-semibold">Akurasi per tipe soal</p>
        <ul className="space-y-2">
          {types.map(([key, v]) => {
            const [type, variant] = key.split(':')
            const p = Math.round((v.correct / v.total) * 100)
            return (
              <li key={key} className="text-sm">
                <div className="flex justify-between gap-2">
                  <span>{QUESTION_TYPES[type]?.label}{variant && <span className="text-slate-500 dark:text-slate-400"> · {variant.replace('_', ' ')}</span>}</span>
                  <span className="tabular-nums text-slate-600 dark:text-slate-300">{v.correct}/{v.total}</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div className={`h-full rounded-full ${p >= 70 ? 'bg-brand-600' : p >= 50 ? 'bg-sky-400' : 'bg-rose-400'}`} style={{ width: `${p}%` }} />
                </div>
              </li>
            )
          })}
        </ul>
      </div>
      <p className="text-sm text-slate-600 dark:text-slate-300">Gulir ke bawah untuk pembahasan setiap soal: kunci, penjelasan, bukti di teks dan jebakan.</p>
    </div>
  )
}

/* ---------- Tawaran melanjutkan tes ---------- */

function ResumeOffer({ saved, isFull, total, onResume, onRestart }) {
  const filled = countFilled(saved.answers)
  const expired = saved.endAt != null && secondsLeft(saved.endAt) === 0
  const reviewExpired = saved.exam?.phase === 'review' && secondsLeft(saved.exam.reviewEndAt) === 0
  const when = new Date(saved.savedAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
  let status
  if (expired || reviewExpired) status = 'Waktu tes sudah habis. Jawaban yang tersimpan akan langsung dinilai.'
  else if (saved.exam?.phase === 'audio') status = `Audio akan dilanjutkan dari Part ${saved.exam.part + 1}.`
  else if (saved.exam?.phase === 'review') status = `Sisa waktu cek jawaban ${formatTime(secondsLeft(saved.exam.reviewEndAt))}.`
  else if (saved.endAt != null) status = `Sisa waktu ${formatTime(secondsLeft(saved.endAt))}. Timer tes penuh tetap berjalan selama halaman ditutup.`
  else status = `Sisa waktu ${formatTime(saved.left ?? 0)}.`
  return (
    <div className="space-y-3 rounded-xl border border-brand-500 bg-brand-50/60 p-4 dark:border-brand-500/40 dark:bg-brand-500/10">
      <p className="flex items-center gap-2 font-semibold"><History size={18} className="text-brand-600" /> Ada tes yang belum selesai</p>
      <p className="text-sm text-slate-700 dark:text-slate-200">{filled} dari {total} soal sudah diisi · disimpan {when}. {status}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn-primary" onClick={onResume}>{expired || reviewExpired ? 'Lihat hasil' : 'Lanjutkan tes'}</button>
        <button type="button" className="btn-ghost" onClick={onRestart}><RotateCcw size={16} /> Mulai ulang{isFull ? ' dari awal' : ''}</button>
      </div>
    </div>
  )
}

/* ---------- Runner ---------- */

/** Nilai semua soal: { [questionId]: hasil checkAnswer }. */
const gradeAll = (items, answers) => Object.fromEntries(items.map(({ group, question }) => [question.id, checkAnswer(group, question, answers[question.id])]))

/**
 * Menjalankan satu tes Listening/Reading (skema bank soal).
 * Reading: teks di kiri, soal di kanan. Listening: audio per part, transkrip setelah kirim.
 * review: jawaban tersimpan untuk membuka pembahasan tanpa mengerjakan ulang (mock test).
 * Kirim dijaga dengan ref sehingga klik ganda / waktu habis hanya menyimpan satu percobaan.
 */
export default function TestRunner({ test, skill, backTo, onComplete, review = null }) {
  const blocks = test.sections ?? test.passages
  const items = useMemo(() => flattenTest(test), [test])
  const totalQuestions = useMemo(() => countQuestions(test), [test])
  const weight = (question) => question.numbers?.length ?? 1
  const [stage, setStage] = useState(review ? 'done' : 'intro') // intro | running | done
  const [runId, setRunId] = useState(0)
  const [active, setActive] = useState(0)
  const [answers, setAnswers] = useState(review ?? {})
  const [score, setScore] = useState(() => (review ? scoreTest(test, review, skill) : null))
  const [results, setResults] = useState(() => (review ? gradeAll(items, review) : null))
  const submittingRef = useRef(false)
  const isFull = test.mode === 'full_test'
  const isMock = Boolean(onComplete)
  const duration = test.durationMin * 60
  // Tes yang sedang dikerjakan disimpan di perangkat agar tidak hilang saat halaman dimuat ulang
  const storeKey = sessionKey(test.id, { mock: isMock })
  const [saved, setSaved] = useState(() => loadSession(storeKey, test.id))
  const [endAt, setEndAt] = useState(null) // tes penuh/mock: jam selesai yang terkunci
  const [practiceLeft, setPracticeLeft] = useState(duration) // latihan: sisa waktu awal timer
  const leftRef = useRef(null)
  const startedAtRef = useRef(null)
  // Listening mode ujian: audio sekali jalan + 2 menit cek jawaban. Selalu aktif di mock test.
  const canExam = skill === 'listening' && isFull
  const [examChoice, setExamChoice] = useState(isMock)
  const [exam, setExam] = useState(null) // { part, line, time, phase: 'audio' | 'review', reviewEndAt }
  // Fitur ala computer-delivered IELTS: highlight teks, tandai soal, navigasi nomor soal
  const [highlights, setHighlights] = useState({}) // { [passageId]: { [paraIdx]: [[start, end]] } }
  const [flags, setFlags] = useState(() => new Set())
  const { settings } = useAppState()
  const reader = settings.reader ?? { fontSize: 1, autoHighlight: false }
  const setReader = (patch) => saveSettings({ reader: { ...reader, ...patch } })
  const toggleFlag = (id) => setFlags((f) => {
    const next = new Set(f)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    return next
  })
  // Reading di layar kecil: teks dan soal ditampilkan bergantian, masing-masing mengingat posisi gulirnya
  const [pane, setPane] = useState(review ? 'questions' : 'text') // text | questions
  const paneScroll = useRef({})
  const paneRef = useRef(null)
  const switchPane = (next) => {
    if (next === pane) return
    paneScroll.current[pane] = window.scrollY
    setPane(next)
  }
  const openBlock = (i, nextPane = pane) => {
    if (i !== active) paneScroll.current = {}
    setActive(i)
    setPane(nextPane)
  }
  useLayoutEffect(() => {
    if (!paneRef.current || window.matchMedia('(min-width: 1024px)').matches) return
    const y = paneScroll.current[pane]
    if (y != null) window.scrollTo(0, y)
    // Pertama kali dibuka: mulai dari awal panel bila layar sudah digulir melewatinya
    else if (paneRef.current.getBoundingClientRect().top < 0) paneRef.current.scrollIntoView()
  }, [pane])
  const [confirming, setConfirming] = useState(false)
  const goTo = (blockIndex, qid) => {
    openBlock(blockIndex, 'questions')
    // tunggu render bagian baru, lalu gulir ke soal
    setTimeout(() => {
      const el = document.getElementById(`q-${qid}`)
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      el?.querySelector('input, button:not([title])')?.focus({ preventScroll: true })
    }, 50)
  }

  const setAnswer = (id, v) => setAnswers((a) => ({ ...a, [id]: v }))
  const answered = items.reduce((n, { question }) => {
    const v = answers[question.id]
    const filled = Array.isArray(v) ? Math.min(v.length, weight(question)) : String(v ?? '').trim() ? weight(question) : 0
    return n + filled
  }, 0)

  /** Mulai tes baru, atau lanjutkan sesi tersimpan (resume). */
  const start = (resume = null) => {
    submittingRef.current = false
    setScore(null)
    setResults(null)
    setConfirming(false)
    setPane('text')
    paneScroll.current = {}
    if (resume) {
      setAnswers(resume.answers)
      setActive(Math.min(resume.active, blocks.length - 1))
      setHighlights(resume.highlights)
      setFlags(new Set(resume.flags))
      setExam(resume.exam ?? null)
      setEndAt(resume.endAt ?? null)
      setPracticeLeft(Math.max(0, resume.left ?? duration))
      startedAtRef.current = resume.startedAt ?? Date.now()
    } else {
      clearSession(storeKey)
      const examMode = canExam && (isMock || examChoice)
      setAnswers({})
      setActive(0)
      setHighlights({})
      setFlags(new Set())
      setExam(examMode ? { part: 0, line: 0, time: 0, phase: 'audio' } : null)
      // Mode ujian Listening: waktu mengikuti audio, bukan timer 30 menit
      setEndAt(isFull && !examMode ? Date.now() + duration * 1000 : null)
      setPracticeLeft(duration)
      startedAtRef.current = Date.now()
    }
    leftRef.current = null
    setSaved(null)
    setRunId((n) => n + 1)
    setStage('running')
    window.scrollTo(0, 0)
  }

  const submit = () => {
    if (submittingRef.current) return
    submittingRef.current = true
    clearSession(storeKey)
    const s = scoreTest(test, answers, skill)
    const r = gradeAll(items, answers)
    const durationSec = startedAtRef.current ? Math.round((Date.now() - startedAtRef.current) / 1000) : undefined
    addAttempt({ skill, module: test.title, testId: test.id, mode: onComplete ? 'mock' : test.mode, score: s.raw, total: s.max, band: s.band, byType: s.byType, durationSec, ...(exam ? { examMode: true } : {}) })
    // Mode mock test: hasil tidak ditampilkan dulu, langsung lanjut ke bagian berikutnya
    if (onComplete) return onComplete({ band: s.band, score: s.raw, total: s.max, answers })
    setScore(s)
    setResults(r)
    setStage('done')
    setExam(null)
    setActive(0)
    setPane('questions')
    paneScroll.current = {}
    window.scrollTo(0, 0)
  }

  // Tombol kirim: tes penuh/mock atau soal yang masih kosong dikonfirmasi dulu. Waktu habis langsung mengirim.
  const unanswered = totalQuestions - answered
  const askSubmit = () => (isFull || isMock || unanswered > 0 ? setConfirming(true) : submit())

  /* ---------- Penyimpanan sesi ---------- */
  const running = stage === 'running'
  const snapshot = useRef(null)
  useEffect(() => {
    snapshot.current = running ? { testId: test.id, startedAt: startedAtRef.current, endAt, practiceLeft, answers, flags: [...flags], highlights, active, exam } : null
  })
  const persist = useCallback(() => {
    // Jangan simpan lagi setelah jawaban dikirim (mis. waktu habis tepat saat tes dilanjutkan)
    if (!snapshot.current || submittingRef.current) return
    const { practiceLeft: initial, ...rest } = snapshot.current
    saveSession(storeKey, { ...rest, left: leftRef.current ?? initial })
  }, [storeKey])

  // Simpan setiap kali jawaban, tanda, highlight, bagian aktif, atau posisi audio berubah
  useEffect(() => { if (running) persist() }, [running, persist, answers, flags, highlights, active, exam, endAt])

  // Simpan saat tab disembunyikan/ditutup, dan minta konfirmasi sebelum meninggalkan halaman
  useEffect(() => {
    if (!running) return undefined
    const onHide = () => { if (document.visibilityState === 'hidden') persist() }
    const onLeave = (e) => {
      persist()
      e.preventDefault()
      e.returnValue = ''
    }
    document.addEventListener('visibilitychange', onHide)
    window.addEventListener('pagehide', persist)
    window.addEventListener('beforeunload', onLeave)
    return () => {
      document.removeEventListener('visibilitychange', onHide)
      window.removeEventListener('pagehide', persist)
      window.removeEventListener('beforeunload', onLeave)
    }
  }, [running, persist])

  // Timer latihan: catat sisa waktu (disimpan tiap 10 detik)
  const onTick = useCallback((left) => {
    leftRef.current = left
    if (left % 10 === 0) persist()
  }, [persist])

  // Listening mode ujian
  const onExamPosition = useCallback((pos) => setExam((e) => (e ? { ...e, ...pos } : e)), [])
  const onExamPart = useCallback((part) => {
    setActive(part)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])
  const onExamFinished = useCallback(() => setExam((e) => (e ? { ...e, phase: 'review', reviewEndAt: Date.now() + REVIEW_SECONDS * 1000 } : e)), [])

  const Icon = skill === 'listening' ? Headphones : BookOpen
  const header = (
    <div className="flex flex-wrap items-center gap-3">
      {!onComplete && !review && <Link to={backTo} className="btn-ghost -ml-2 px-2 py-1 text-sm"><ArrowLeft size={16} /> Daftar tes</Link>}
      <h2 className="flex items-center gap-2 text-lg font-bold"><Icon size={20} className="text-brand-600" /> {test.title}</h2>
      <LevelBadge level={test.level} />
    </div>
  )

  if (stage === 'intro') {
    return (
      <div className="space-y-4">
        {header}
        <div className="card space-y-4">
          {saved && <ResumeOffer saved={saved} isFull={isFull} total={totalQuestions} onResume={() => start(saved)} onRestart={() => start()} />}
          <div className="flex flex-wrap gap-2 text-sm">
            <span className="badge bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-100">{isFull ? 'Tes penuh' : 'Latihan'}</span>
            <span className="badge bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">{MODULE_LABEL[test.module]}</span>
            <span className="badge bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"><Clock size={12} className="mr-1 inline" />{test.durationMin} menit</span>
            <span className="badge bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"><FileText size={12} className="mr-1 inline" />{totalQuestions} soal</span>
          </div>
          {test.objectives?.length > 0 && (
            <div>
              <p className="mb-2 flex items-center gap-2 font-semibold"><Target size={18} className="text-brand-600" /> Tujuan pembelajaran</p>
              <ul className="list-disc space-y-1 pl-6 text-sm text-slate-700 dark:text-slate-200">{test.objectives.map((o) => <li key={o}>{o}</li>)}</ul>
            </div>
          )}
          <ul className="space-y-1 text-sm text-slate-600 dark:text-slate-300">
            {skill === 'listening' ? (
              <>
                <li>• Audio diputar per part. Bila file MP3 belum tersedia, transkrip dibacakan oleh suara browser.</li>
                <li>• Baca soal sebelum audio diputar dan perhatikan batas kata pada setiap instruksi.</li>
                {canExam && (isMock || examChoice) && <li>• <strong>Mode ujian</strong>: audio Part 1–4 diputar satu kali tanpa jeda, ada waktu membaca soal sesuai arahan narator, lalu 2 menit mengecek jawaban sebelum dikirim otomatis.</li>}
              </>
            ) : (
              <>
                <li>• Teks bacaan tampil di kiri dan soal di kanan. Di ponsel, pindah lewat tombol <strong>Teks</strong> dan <strong>Soal</strong> di atas layar.</li>
                <li>• Seperti IELTS di komputer: blok teks lalu tekan <strong>Highlight</strong>, tandai soal yang ragu dengan ikon bendera, dan lompat antar nomor lewat bar navigasi soal.</li>
                <li>• Untuk soal isian, gunakan kata persis dari teks dan patuhi batas kata.</li>
              </>
            )}
            <li>• {isFull ? 'Timer tidak bisa dijeda dan tetap berjalan walau halaman ditutup. Jawaban otomatis dikirim saat waktu habis.' : 'Timer hanya sebagai panduan; Anda dapat mengirim kapan saja.'}</li>
            <li>• Jawaban tersimpan otomatis di perangkat ini. Bila halaman tertutup atau dimuat ulang, Anda bisa melanjutkan tes.</li>
            {isFull && <li>• Hasil tes penuh 40 soal menghasilkan <strong>estimasi band</strong> (bukan skor resmi).</li>}
          </ul>
          {canExam && !isMock && !saved && (
            <label className="flex items-start gap-2 rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-700">
              <input type="checkbox" className="mt-0.5 h-4 w-4 accent-brand-600" checked={examChoice} onChange={(e) => setExamChoice(e.target.checked)} />
              <span><span className="flex items-center gap-1.5 font-medium"><GraduationCap size={16} className="text-brand-600" /> Mode ujian</span>
                <span className="text-slate-600 dark:text-slate-300">Audio diputar sekali tanpa henti seperti tes sungguhan. Matikan untuk latihan dengan tombol putar per part.</span></span>
            </label>
          )}
          {!saved && <button type="button" className="btn-primary" onClick={() => start()}>Mulai tes</button>}
        </div>
      </div>
    )
  }

  const done = stage === 'done'
  const block = blocks[active]
  const tabs = blocks.length > 1 && (
    <div className="flex flex-wrap gap-2" role="tablist">
      {blocks.map((b, i) => {
        const total = b.groups.reduce((n, g) => n + g.questions.reduce((m, q) => m + weight(q), 0), 0)
        const filled = b.groups.reduce((n, g) => n + g.questions.reduce((m, q) => {
          const v = answers[q.id]
          return m + (Array.isArray(v) ? Math.min(v.length, weight(q)) : String(v ?? '').trim() ? weight(q) : 0)
        }, 0), 0)
        return (
          <button key={b.id} type="button" role="tab" aria-selected={i === active} onClick={() => openBlock(i)}
            className={`rounded-xl border px-3 py-1.5 text-sm font-medium ${i === active ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800'}`}>
            {skill === 'listening' ? `Part ${b.part}` : `${test.module === 'general' ? 'Section' : 'Passage'} ${b.number}`}
            <span className={`ml-2 text-xs ${i === active ? 'text-brand-100' : 'text-slate-500'}`}>{filled}/{total}</span>
          </button>
        )
      })}
    </div>
  )

  const groups = (
    <div className="space-y-6">
      {block.groups.map((g) => <GroupView key={g.id} group={g} answers={answers} setAnswer={setAnswer} results={results} flags={flags} toggleFlag={done ? null : toggleFlag} />)}
    </div>
  )

  return (
    <div className="space-y-4">
      {header}
      <div className="sticky top-16 z-10 flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white/95 px-4 py-2 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
        {!done && exam?.phase === 'review' && (
          <span className="flex items-center gap-1.5 text-sm font-medium text-brand-800 dark:text-brand-100">Cek jawaban
            <Timer key={`review-${runId}`} endAt={exam.reviewEndAt} compact onComplete={submit} />
          </span>
        )}
        {!done && exam?.phase === 'audio' && (
          <span className="flex items-center gap-1.5 text-sm font-medium text-brand-800 dark:text-brand-100"><GraduationCap size={16} /> Mode ujian · Part {blocks[exam.part]?.part}</span>
        )}
        {!done && !exam && (endAt != null ? (
          <Timer key={runId} endAt={endAt} compact onComplete={submit} />
        ) : (
          <Timer key={runId} seconds={practiceLeft} autoStart compact allowReset onTick={onTick} />
        ))}
        <span className="text-sm text-slate-600 dark:text-slate-300">{done ? `Skor ${score.raw}/${score.max}` : `${answered}/${totalQuestions} terjawab`}</span>
        {!done && (
          <button type="button" className="btn-primary ml-auto" onClick={askSubmit}><Send size={16} /> Kirim jawaban</button>
        )}
        {done && score.band != null && (
          <span className="ml-auto flex items-center gap-1.5 text-sm font-semibold text-brand-700 dark:text-brand-200"><Award size={16} /> Estimasi band {score.band.toFixed(1)}</span>
        )}
        {skill === 'reading' && (
          <div className="grid w-full grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800 lg:hidden" role="group" aria-label="Tampilan">
            {[['text', 'Teks'], ['questions', 'Soal']].map(([id, label]) => (
              <button key={id} type="button" aria-pressed={pane === id} onClick={() => switchPane(id)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium ${pane === id ? 'bg-white text-brand-700 shadow-sm dark:bg-slate-700 dark:text-brand-100' : 'text-slate-600 dark:text-slate-300'}`}>
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {!done && confirming && (
        <ConfirmDialog title="Kirim jawaban sekarang?" confirmLabel="Ya, kirim" cancelLabel="Kembali ke soal" onConfirm={submit} onCancel={() => setConfirming(false)}>
          <p>{unanswered > 0 ? <><strong>{unanswered} dari {totalQuestions} soal</strong> belum dijawab dan akan dihitung salah.</> : 'Semua soal sudah dijawab.'}</p>
          {exam?.phase === 'audio' && <p>Audio belum selesai diputar.</p>}
          <p>Jawaban tidak bisa diubah lagi setelah dikirim.</p>
        </ConfirmDialog>
      )}

      {done && <ResultSummary test={test} score={score} onRetry={review ? null : () => start()} />}
      {tabs}

      {skill === 'reading' ? (
        <div ref={paneRef} className="grid scroll-mt-52 gap-4 lg:grid-cols-2">
          <div className={`card ${pane === 'text' ? '' : 'max-lg:hidden'} lg:sticky lg:top-32 lg:max-h-[calc(100vh-17rem)] lg:overflow-auto`}>
            <PassageHighlighter passage={block} highlights={highlights[block.id]} onChange={(h) => setHighlights((x) => ({ ...x, [block.id]: h }))}
              fontSize={reader.fontSize} onFontSize={(fontSize) => setReader({ fontSize })} auto={reader.autoHighlight} onAuto={(autoHighlight) => setReader({ autoHighlight })} />
          </div>
          <div className={`card ${pane === 'questions' ? '' : 'max-lg:hidden'}`}>{groups}</div>
        </div>
      ) : (
        <div className="card space-y-6">
          {exam ? (
            <>
              {exam.phase === 'audio' ? (
                <ExamAudio key={runId} sections={blocks} position={exam} onPosition={onExamPosition} onPartStart={onExamPart} onFinished={onExamFinished} />
              ) : (
                <p className="rounded-xl bg-brand-50 p-3 text-sm text-brand-800 dark:bg-brand-500/10 dark:text-brand-100">Audio sudah selesai. Periksa kembali jawaban Anda; jawaban dikirim otomatis saat waktu cek habis.</p>
              )}
              {blocks[exam.part]?.id !== block.id && exam.phase === 'audio' && (
                <p className="text-xs text-slate-500 dark:text-slate-400">Anda sedang melihat Part {block.part}, sementara audio memutar Part {blocks[exam.part]?.part}.</p>
              )}
            </>
          ) : (
            <ListeningSection key={block.id} section={block} submitted={done} />
          )}
          {groups}
        </div>
      )}

      <QuestionNavigator blocks={blocks} active={active} answers={answers} results={results} flags={flags} onGo={goTo} skill={skill} />

      {blocks.length > 1 && active < blocks.length - 1 && (
        <div className="flex justify-end">
          <button type="button" className="btn-ghost" onClick={() => { openBlock(active + 1, 'text'); window.scrollTo(0, 0) }}>
            Lanjut ke {skill === 'listening' ? `Part ${blocks[active + 1].part}` : `${test.module === 'general' ? 'Section' : 'Passage'} ${blocks[active + 1].number}`} →
          </button>
        </div>
      )}
    </div>
  )
}
