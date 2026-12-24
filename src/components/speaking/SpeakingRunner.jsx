import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Mic, Square, Volume2, RotateCcw, ChevronRight, Target, CheckCircle2, XCircle, Lock, Send, Award, AlertTriangle, Info, ChevronDown, ChevronUp, History } from 'lucide-react'
import { SPEAKING_CRITERIA } from '../../data/schema'
import { speakingConfig, speakingTopics, speakingChecklist, part3Frame } from '../../data/speakingTopics'
import { grammarRules } from '../../data/writingTopics'
import { buildTurns, analyzeSpeaking, resolveSpeakingChecklist, estimateSpeakingBands, missingText, fillTranscripts, OFF_TOPIC_CAP } from '../../utils/speaking'
import { bandLabel } from '../../utils/scoring'
import { addAttempt } from '../../utils/storage'
import { speak, say, stopSpeaking, canSpeak, examinerVoice } from '../../utils/speech'
import { spokenCard } from '../../utils/tts'
import ExaminerAvatar, { AvatarToggle } from './ExaminerAvatar'
import VoicePicker from './VoicePicker'
import { formatTime } from '../../utils/timer'
import { useSpeechRecorder, sttReason } from '../../hooks/useSpeechRecorder'
import LevelBadge from '../LevelBadge'
import AudioPlayer from '../test/AudioPlayer'
import EvidenceItem from '../EvidenceItem'
import SourceBadge from '../SourceBadge'
import TopicMatchNotice from '../TopicMatchNotice'
import TeacherRequest from '../review/TeacherRequest'
import MicCheck, { LevelBar } from './MicLevel'
import AiFeedbackPanel from '../writing/AiFeedbackPanel'
import { micErrorText } from '../../utils/mic'
import { keepRecordings } from '../../utils/recordings'
import { speakingKey, loadSpeaking, saveSpeaking, clearSpeaking } from '../../utils/speakingSession'

const KIND_LABEL = { part1: 'Part 1', part2: 'Part 2', part3: 'Part 3', test: 'Tes penuh' }

function SayButton({ text, label = 'Dengarkan' }) {
  if (!canSpeak()) return null
  return <button type="button" className="btn-ghost px-2 py-1 text-xs" onClick={() => speak(text)}><Volume2 size={14} /> {label}</button>
}

const askAs = (text, opts) => say(text, examinerVoice(), opts)

/** Tombol yang memutar suara penguji (audio AI). */
function ExaminerButton({ text, label }) {
  return <button type="button" className="btn-ghost px-2 py-1 text-xs" onClick={() => askAs(text)}><Volume2 size={14} /> {label}</button>
}

function CueCard({ card }) {
  return (
    <div className="rounded-xl border-2 border-brand-200 bg-white p-4 text-sm dark:border-brand-500/40 dark:bg-slate-900">
      <p className="font-semibold">{card.title}</p>
      <p className="mt-2 text-slate-600 dark:text-slate-300">You should say:</p>
      <ul className="list-disc pl-6">{card.bullets.map((b) => <li key={b}>{b}</li>)}</ul>
      <p className="mt-1">{card.explain}</p>
    </div>
  )
}

/* ---------- Satu giliran ---------- */
function TurnView({ turn, index, total, onDone, autoStart }) {
  const rec = useSpeechRecorder({ longPauseSec: speakingConfig.autoMetrics.longPauseSec })
  const [phase, setPhase] = useState(turn.prepSec ? 'prep' : 'ready') // prep | ready | recording | recorded
  const [prepLeft, setPrepLeft] = useState(turn.prepSec ?? 0)
  const [notes, setNotes] = useState('')
  const [result, setResult] = useState(null)
  const stoppingRef = useRef(false)
  const phaseRef = useRef(phase)
  useEffect(() => { phaseRef.current = phase }, [phase])

  const begin = async () => {
    stoppingRef.current = false
    phaseRef.current = 'recording'
    stopSpeaking() // suara examiner jangan ikut terekam
    setPhase('recording')
    await rec.start()
  }
  const finish = async () => {
    if (stoppingRef.current) return
    stoppingRef.current = true
    const res = await rec.stop()
    setResult(res); setPhase('recorded')
  }

  // Examiner membacakan pertanyaan; dalam tes, rekaman mulai otomatis setelah pertanyaan selesai dibacakan
  useEffect(() => {
    const auto = () => { if (autoStart && phaseRef.current === 'ready') begin() }
    askAs(turn.say, { onEnd: () => setTimeout(auto, 300) })
    return stopSpeaking
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // hitung mundur persiapan Part 2 lalu mulai merekam
  useEffect(() => {
    if (phase !== 'prep') return
    if (prepLeft <= 0) { begin(); return } // eslint-disable-line
    const id = setTimeout(() => setPrepLeft((t) => t - 1), 1000)
    return () => clearTimeout(id)
  }, [phase, prepLeft]) // eslint-disable-line react-hooks/exhaustive-deps

  // berhenti otomatis di batas waktu
  useEffect(() => {
    if (phase === 'recording' && rec.elapsed >= turn.maxSec) finish()
  }, [phase, rec.elapsed, turn.maxSec]) // eslint-disable-line react-hooks/exhaustive-deps

  const pct = Math.min(100, (rec.elapsed / turn.maxSec) * 100)
  const minReached = !turn.minSec || rec.elapsed >= turn.minSec
  return (
    <div className="card space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="badge bg-brand-600 text-white">Part {turn.part} · {index + 1}/{total}</span>
        {phase !== 'recording' && <div className="flex flex-wrap gap-1">
          <ExaminerButton text={turn.say} label="Ulangi pertanyaan" />
          {turn.cueCard && <ExaminerButton text={spokenCard(turn.cueCard)} label="Bacakan cue card" />}
          <AvatarToggle />
        </div>}
      </div>
      <div className="flex flex-col gap-4 sm:flex-row">
        <ExaminerAvatar listening={phase === 'recording'} className="w-56 sm:w-64" />
        <div className="min-w-0 flex-1 space-y-3">
          {turn.cueCard ? <CueCard card={turn.cueCard} /> : <p className="text-lg font-semibold">{turn.prompt}</p>}
          {turn.part === 3 && <p className="text-xs text-slate-500 dark:text-slate-400">Kerangka: {part3Frame.join(' → ')}</p>}
        </div>
      </div>

      {phase === 'prep' && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">Waktu persiapan</p>
            <span className="font-mono text-xl font-bold tabular-nums" role="timer">{formatTime(prepLeft)}</span>
          </div>
          <label htmlFor="notes" className="text-sm text-slate-600 dark:text-slate-300">Catatan kata kunci (tidak dinilai)</label>
          <textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={4} className="w-full rounded-xl border border-slate-300 bg-white p-2 text-sm dark:border-slate-700 dark:bg-slate-900" placeholder={turn.ideaPrompts?.join(' · ')} />
          <button type="button" className="btn-primary" onClick={() => setPrepLeft(0)}><Mic size={16} /> Mulai bicara sekarang</button>
        </div>
      )}

      {phase === 'ready' && (
        <button type="button" className="btn-primary" onClick={begin}><Mic size={16} /> Mulai menjawab</button>
      )}

      {phase === 'recording' && (
        <div className="space-y-3">
          {notes && <p className="whitespace-pre-wrap rounded-lg bg-slate-50 p-2 text-xs dark:bg-slate-800/60">{notes}</p>}
          <div className="flex items-center gap-3">
            <span className="relative flex h-3 w-3"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" /><span className="relative inline-flex h-3 w-3 rounded-full bg-rose-600" /></span>
            <span className="text-sm font-medium">{rec.status === 'starting' ? 'Menyiapkan mikrofon… tunggu sebentar sebelum berbicara' : rec.error ? 'Berlatih tanpa rekaman' : 'Merekam'}</span>
            <span className="ml-auto font-mono text-lg font-bold tabular-nums" role="timer">{formatTime(rec.elapsed)} / {formatTime(turn.maxSec)}</span>
          </div>
          <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-700"><div className={`h-1.5 rounded-full ${minReached ? 'bg-brand-600' : 'bg-amber-500'}`} style={{ width: `${pct}%` }} /></div>
          {rec.status === 'recording' && !rec.error && rec.support.media && (
            <div className="space-y-1">
              <LevelBar level={rec.mic.level} />
              {rec.mic.label && <p className="text-xs text-slate-500 dark:text-slate-400">Mikrofon: {rec.mic.label}</p>}
              {rec.mic.lost ? <p role="alert" className="text-sm font-medium text-rose-700 dark:text-rose-300">Mikrofon terputus. Tekan Selesai menjawab, sambungkan lagi mikrofonnya, lalu rekam ulang.</p>
                : rec.mic.quiet && <p role="alert" className="text-sm font-medium text-rose-700 dark:text-rose-300">Suara Anda belum terdengar. Bila memakai headset, lepaskan atau periksa mikrofonnya, lalu rekam ulang.</p>}
            </div>
          )}
          {turn.minSec && <p className="text-xs text-slate-500 dark:text-slate-400">{minReached ? 'Sudah lebih dari 1 menit. Lanjutkan sampai mendekati 2 menit.' : `Usahakan bicara minimal ${turn.minSec / 60} menit.`}</p>}
          <p className="min-h-12 rounded-lg border border-dashed border-slate-300 p-2 text-sm text-slate-600 dark:border-slate-700 dark:text-slate-300" aria-live="polite">
            {rec.liveText || (rec.sttError ? `Transkrip belum berjalan: ${sttReason(rec.sttError)}. Rekaman suara tetap berjalan, jadi lanjutkan saja berbicara. Setelah selesai, AI bisa menilai dari rekaman.` : rec.support.sttWhileRecording ? 'Transkrip akan muncul di sini…' : rec.support.stt ? 'Suara Anda sedang direkam. Di Android, transkrip dibuat AI dari rekaman setelah semua pertanyaan selesai.' : 'Browser ini tidak mendukung transkrip otomatis; rekaman tetap berjalan.')}
          </p>
          <button type="button" className="btn-primary" onClick={finish} disabled={rec.status !== 'recording'}><Square size={16} /> Selesai menjawab</button>
        </div>
      )}

      {phase === 'recorded' && result && (
        <div className="space-y-3">
          {result.blobUrl ? <audio controls src={result.blobUrl} className="w-full" /> : <p className="text-sm text-slate-500">Tidak ada rekaman audio.</p>}
          {(result.silent || result.interrupted || (!result.blob && !rec.error && rec.support.media)) && (
            <p role="alert" className="flex items-start gap-1.5 rounded-lg bg-rose-50 p-2 text-sm text-rose-800 dark:bg-rose-500/10 dark:text-rose-200"><AlertTriangle size={16} className="mt-0.5 shrink-0" />
              <span>{result.silent ? 'Rekaman ini hening, jadi tidak bisa dinilai AI atau guru.' : result.interrupted ? 'Mikrofon terputus saat merekam, jadi rekaman ini mungkin tidak lengkap.' : 'Suara tidak terekam.'}{result.micLabel && ` Mikrofon yang dipakai: ${result.micLabel}.`} Lepas headset atau periksa mikrofonnya, lalu tekan Rekam ulang.</span></p>
          )}
          {(result.transcript || result.sttError || !result.blob) && <p className="rounded-lg bg-slate-50 p-2 text-sm dark:bg-slate-800/60">
            <span className="font-medium">Transkrip ({formatTime(Math.round(result.durationSec))}): </span>
            {result.transcript || <span className="text-slate-500">— tidak ada transkrip —</span>}
          </p>}
          {!result.transcript && !result.sttError && result.blob && !result.silent && <p className="text-sm text-slate-600 dark:text-slate-300">Rekaman {formatTime(Math.round(result.durationSec))} tersimpan. Transkrip bisa dibuat AI dari rekaman setelah semua pertanyaan selesai.</p>}
          {!result.transcript && result.sttError && !result.silent && <p className="flex items-start gap-1.5 text-sm text-amber-700 dark:text-amber-300"><AlertTriangle size={16} className="mt-0.5 shrink-0" /> <span>Transkrip gagal karena {sttReason(result.sttError)} (kode: {result.sttError}). {result.blob ? 'Jawaban Anda tetap bisa dinilai AI atau guru dari rekaman ini.' : 'Periksa izin mikrofon, lalu rekam ulang.'}</span></p>}
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-primary" onClick={() => onDone({ ...turn, ...result, notes })}>
              {index + 1 < total ? <>Lanjut <ChevronRight size={16} /></> : <>Selesai, lihat hasil <ChevronRight size={16} /></>}
            </button>
            <button type="button" className="btn-ghost" onClick={() => { if (result.blobUrl) URL.revokeObjectURL(result.blobUrl); setResult(null); setPhase('ready') }}><RotateCcw size={16} /> Rekam ulang</button>
          </div>
        </div>
      )}
      {rec.error && <p role="alert" className="flex items-start gap-1.5 text-sm text-amber-700 dark:text-amber-300"><AlertTriangle size={16} className="mt-0.5 shrink-0" /> {micErrorText(rec.error)}</p>}
    </div>
  )
}

/* ---------- Ulasan & hasil ---------- */
function MetricTile({ label, value }) {
  return <div className="rounded-xl bg-slate-50 p-2 text-center dark:bg-slate-800/60"><p className="text-lg font-bold tabular-nums">{value}</p><p className="text-xs text-slate-500 dark:text-slate-400">{label}</p></div>
}

function TurnReview({ t, i }) {
  const [open, setOpen] = useState(false)
  return (
    <li className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
      <p className="text-sm font-semibold">{i + 1}. Part {t.part}: {t.prompt}</p>
      {t.blobUrl && <audio controls src={t.blobUrl} className="mt-2 h-9 w-full" />}
      <p className="mt-2 text-sm text-slate-700 dark:text-slate-200">{t.transcript || <span className="text-slate-500">{t.blob && !t.silent ? 'Transkrip muncul di sini setelah Anda menekan Minta AI Feedback.' : `— tidak ada transkrip — (${Math.round(t.durationSec)} detik)`}</span>}</p>
      {t.sample && (
        <div className="mt-2">
          <button type="button" className="flex items-center gap-1 text-xs font-medium text-brand-700 dark:text-brand-200" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
            Contoh jawaban (band {t.sampleBand ?? 7}) {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
          {open && (
            <div className="mt-1 space-y-2 rounded-lg bg-brand-50/70 p-2 text-sm dark:bg-slate-800/60">
              {t.sampleAudio ? <AudioPlayer src={t.sampleAudio} transcript={[{ speaker: 'Candidate', text: t.sample }]} /> : <SayButton text={t.sample} />}
              <p>{t.sample}</p>
            </div>
          )}
        </div>
      )}
    </li>
  )
}

/** Data giliran yang dikirim ke AI dan guru, dan disimpan di hasil mock test. */
const toTurnData = (recorded) => recorded.map((t) => ({ part: t.part, prompt: t.prompt, bullets: t.cueCard?.bullets ?? [], transcript: t.transcript ?? '', durationSec: Math.round(t.durationSec || 0) }))

function Review({ recorded, onSubmit, topic, ai, onAi }) {
  const analysis = useMemo(() => analyzeSpeaking(recorded, { config: speakingConfig, grammarRules }), [recorded])
  const [manual, setManual] = useState({})
  const resolved = resolveSpeakingChecklist(speakingChecklist, analysis, manual)
  const units = recorded.map((t, i) => ({
    id: i, label: `${i + 1}. Part ${t.part}: ${t.prompt}`, audio: t.blobUrl, sample: t.sample, sampleBand: t.sampleBand,
    text: t.transcript || `Rekaman ${Math.round(t.durationSec)} detik (tanpa transkrip)`,
  }))
  const modelFor = (u) => (u.sample ? { label: `Contoh jawaban band ${u.sampleBand ?? 7}`, text: u.sample } : null)
  const aiRef = useRef(null)
  const byAi = recorded.some((t) => t.transcriptBy === 'ai')
  const needsAi = (!analysis.stt || ai) && recorded.some((t) => t.blob)
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {needsAi && (
        <div ref={aiRef} className="scroll-mt-28 space-y-2 lg:col-span-2">
          {!analysis.stt && <p className="flex items-start gap-1.5 rounded-xl bg-brand-50 p-3 text-sm text-brand-800 dark:bg-brand-500/10 dark:text-brand-100"><Info size={16} className="mt-0.5 shrink-0" /> Rekaman tersimpan, tetapi transkripnya belum dibuat. Centang persetujuan, lalu tekan Minta AI Feedback: AI membuat transkrip dan estimasi sekaligus. Tanpa AI, isi penilaian diri di bawah atau minta penilaian guru setelahnya.</p>}
          <AiFeedbackPanel topic={topic} turns={toTurnData(recorded)} recordings={recorded.map((t) => t.blob ?? null)} initial={ai} onResult={onAi} />
        </div>
      )}
      <div className="space-y-4">
        <div className="card space-y-3">
          <p className="font-semibold">1. Cek otomatis</p>
          {byAi && <p className="text-sm text-slate-600 dark:text-slate-300">Dihitung dari transkrip yang dibuat AI, yang bisa salah dengar. Jeda dan “um/uh” tidak tercatat, jadi nilai sendiri dari rekaman.</p>}
          {!analysis.stt && <p className="flex items-start gap-1.5 rounded-lg bg-amber-50 p-2 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-200"><Info size={16} className="mt-0.5 shrink-0" /> {needsAi
            ? <span>Transkrip belum dibuat, jadi baru durasi yang dicek. <button type="button" className="font-medium underline" onClick={() => aiRef.current?.scrollIntoView({ behavior: 'smooth' })}>Buat transkrip dengan AI</button></span>
            : 'Transkrip tidak tersedia, jadi hanya durasi yang bisa dicek otomatis. Pilih bukti minimal satu poin untuk setiap kriteria.'}</p>}
          <TopicMatchNotice match={analysis.topicMatch} criterion={SPEAKING_CRITERIA.FC.label} cap={OFF_TOPIC_CAP} />
          <div className="grid grid-cols-3 gap-2">
            <MetricTile label="Durasi bicara" value={formatTime(Math.round(analysis.speakSec))} />
            <MetricTile label="Kata" value={analysis.stt ? analysis.words : '–'} />
            <MetricTile label="Kata/menit" value={analysis.stt ? analysis.wpm : '–'} />
          </div>
          {analysis.stt && analysis.grammar.length > 0 && (
            <div>
              <p className="mb-1 text-sm font-semibold">Grammar ({analysis.grammar.length})</p>
              <ul className="space-y-1 text-sm">
                {analysis.grammar.map((h, i) => (
                  <li key={i}><mark className="rounded bg-rose-100 px-0.5 text-rose-800 dark:bg-rose-500/25 dark:text-rose-100">{h.match}</mark> {h.rule.message} <span className="text-xs text-slate-500">({h.rule.suggestion}{h.rule.moduleRef && <>, <Link className="underline" to={`/materi/${h.rule.moduleRef}`}>Unit {Number(h.rule.moduleRef.slice(1))}</Link></>})</span></li>
                ))}
              </ul>
            </div>
          )}
          {analysis.stt && analysis.linkers.length > 0 && <p className="text-sm">Penghubung: {analysis.linkers.join(', ')}</p>}
        </div>
        <div className="card">
          <p className="mb-2 font-semibold">Rekaman dan transkrip</p>
          <ol className="space-y-2">{recorded.map((t, i) => <TurnReview key={t.id} t={t} i={i} />)}</ol>
        </div>
      </div>
      <div className="card h-fit space-y-3">
        <p className="font-semibold">2. Penilaian diri (4 kriteria)</p>
        <p className="text-sm text-slate-600 dark:text-slate-300">Untuk setiap poin, pilih jawaban Anda sebagai bukti, dengarkan lagi, bandingkan dengan contoh, lalu putuskan. Item bergembok dinilai otomatis.</p>
        {Object.entries(resolved).map(([crit, items]) => (
          <fieldset key={crit} className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
            <legend className="px-1 text-sm font-semibold">{SPEAKING_CRITERIA[crit].label}</legend>
            <ul className="space-y-1.5">
              {items.map((it) => {
                const key = `${crit}.${it.id}`
                return (
                  <li key={key} className="text-sm">
                    {it.isAuto ? (
                      <div className="flex items-start gap-2">
                        {it.checked ? <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-600" /> : <XCircle size={18} className="mt-0.5 shrink-0 text-rose-600" />}
                        <span>{it.text} <span className="text-xs text-slate-500 dark:text-slate-400"><Lock size={11} className="inline" /> {it.detail}</span>{it.cap && !it.checked && <span className="ml-1 text-xs font-medium text-rose-700 dark:text-rose-300">(maks. {it.cap})</span>}</span>
                      </div>
                    ) : (
                      <EvidenceItem item={it} units={units} unitName="jawaban" modelFor={modelFor} value={manual[key]} onChange={(v) => setManual((m) => ({ ...m, [key]: v }))} />
                    )}
                  </li>
                )
              })}
            </ul>
          </fieldset>
        ))}
        <button type="button" className="btn-primary" onClick={() => onSubmit(estimateSpeakingBands(resolved, { topicStatus: analysis.topicMatch?.status }), analysis)}><Send size={16} /> Lihat estimasi band</button>
      </div>
    </div>
  )
}

/** Contoh jawaban untuk setiap pertanyaan (pembahasan mock test). */
export function SampleAnswers({ item }) {
  const turns = buildTurns('full', item, item.bank ?? speakingTopics, speakingConfig)
  return (
    <ol className="space-y-3">
      {turns.map((t, i) => (
        <li key={t.id} className="rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-700">
          <p className="font-semibold">{i + 1}. Part {t.part}: {t.prompt}</p>
          {t.cueCard && <div className="mt-2"><CueCard card={t.cueCard} /></div>}
          {t.sample && <><p className="mt-2 leading-relaxed">{t.sample}</p><div className="mt-1"><SayButton text={t.sample} label="Dengarkan contoh" /></div></>}
        </li>
      ))}
    </ol>
  )
}

function SampleAudio({ item, kind }) {
  if (kind !== 'test' || !item.sampleAudio) return null
  const turns = buildTurns('full', item, item.bank ?? speakingTopics, speakingConfig)
  const script = (part) => turns.filter((t) => t.part === part && t.sample).flatMap((t) => (part === 2 ? [{ speaker: 'Candidate', text: t.sample }] : [{ speaker: 'Examiner', text: t.say }, { speaker: 'Candidate', text: t.sample }]))
  return (
    <div className="card space-y-3">
      <p className="font-semibold">Contoh jawaban lengkap (band 7)</p>
      {[1, 2, 3].map((p) => (
        <div key={p}><p className="mb-1 text-sm font-medium">Part {p}</p><AudioPlayer src={item.sampleAudio[`part${p}`]} transcript={script(p)} /></div>
      ))}
    </div>
  )
}

/** Alur latihan Speaking: intro → giliran (rekam) → ulasan + checklist → estimasi band. */
export default function SpeakingRunner({ kind, item, title, objectives, backTo, onComplete }) {
  const turns = useMemo(() => buildTurns(kind === 'test' ? 'full' : kind, item, item.bank ?? speakingTopics, speakingConfig), [kind, item])
  const [stage, setStage] = useState('intro') // intro | turns | review | done
  const [recorded, setRecorded] = useState([])
  const [result, setResult] = useState(null)
  const [ai, setAi] = useState(null) // hasil AI dari rekaman, dipakai di ulasan dan halaman hasil
  const submittingRef = useRef(false)
  const urlsRef = useRef([])
  const rec = useSpeechRecorder()
  // Jawaban yang sudah direkam disimpan di perangkat agar tidak hilang saat halaman dimuat ulang atau ditutup
  const storeKey = speakingKey(kind, item.id, { mock: Boolean(onComplete) })
  const [saved, setSaved] = useState(null)
  useEffect(() => {
    let alive = true
    loadSpeaking(storeKey, turns).then((s) => { if (alive) setSaved(s) })
    return () => { alive = false }
  }, [storeKey, turns])

  const unfinished = stage === 'turns' || stage === 'review'
  useEffect(() => {
    if (!unfinished) return undefined
    const onLeave = (e) => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', onLeave)
    return () => window.removeEventListener('beforeunload', onLeave)
  }, [unfinished])

  useEffect(() => () => { urlsRef.current.forEach((u) => URL.revokeObjectURL(u)); stopSpeaking() }, [])

  const onTurnDone = (res) => {
    if (res.blobUrl) urlsRef.current.push(res.blobUrl)
    const next = [...recorded, res]
    setRecorded(next)
    saveSpeaking(storeKey, { turns, recorded: next })
    if (next.length >= turns.length) setStage('review')
  }

  const begin = () => { clearSpeaking(storeKey); setSaved(null); setStage('turns') }
  const resume = () => {
    const list = saved.recorded.map((t) => ({ ...t, blobUrl: t.blob ? URL.createObjectURL(t.blob) : null }))
    urlsRef.current.push(...list.map((t) => t.blobUrl).filter(Boolean))
    setRecorded(list); setAi(saved.ai); setSaved(null)
    setStage(list.length >= turns.length ? 'review' : 'turns')
  }

  const submit = (bands, analysis) => {
    if (submittingRef.current) return
    submittingRef.current = true
    clearSpeaking(storeKey)
    const turnData = toTurnData(recorded)
    const { id } = addAttempt({
      skill: 'speaking', module: `${KIND_LABEL[kind]} · ${title}`, testId: item.id, mode: onComplete ? 'mock' : kind,
      band: bands.overall, criteria: bands.criteria, words: analysis.words, durationSec: Math.round(analysis.speakSec),
    })
    if (onComplete) keepRecordings(item.id, recorded.map((t) => t.blob ?? null))
    if (onComplete) return onComplete({ band: bands.overall, criteria: bands.criteria, words: analysis.words, attemptId: id, submission: { turns: turnData, bands, ...(ai && { ai }) } })
    setResult({ ...bands, turnData, attemptId: id })
    setStage('done')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const aiTopic = { id: item.id, title: `${KIND_LABEL[kind]}: ${title}` }
  const onAi = (fb) => {
    const next = fillTranscripts(recorded, fb.transcripts)
    setAi(fb); setRecorded(next)
    if (stage === 'review') saveSpeaking(storeKey, { turns, recorded: next, ai: fb })
  }

  const restart = () => {
    urlsRef.current.forEach((u) => URL.revokeObjectURL(u)); urlsRef.current = []
    submittingRef.current = false
    setRecorded([]); setResult(null); setAi(null); setStage('intro')
  }

  return (
    <div className="space-y-4">
      {!onComplete && <Link to={backTo} className="btn-ghost -ml-2 px-2"><ArrowLeft size={16} /> Kembali ke Speaking</Link>}
      <div className="card space-y-2">
        <div className="flex flex-wrap items-center gap-2"><LevelBadge level={item.level} showBand /><span className="badge bg-brand-600 text-white">{KIND_LABEL[kind]}</span></div>
        <h1 className="text-xl font-bold">{title}</h1>
        <div>
          <p className="mb-1 flex items-center gap-2 text-sm font-semibold"><Target size={16} className="text-brand-600" /> Tujuan pembelajaran</p>
          <ul className="list-disc space-y-0.5 pl-6 text-sm">{objectives.map((o) => <li key={o}>{o}</li>)}</ul>
        </div>
      </div>

      {stage === 'intro' && (
        <div className="card space-y-3">
          {saved && (
            <div className="space-y-3 rounded-xl border border-brand-500 bg-brand-50/60 p-4 dark:border-brand-500/40 dark:bg-brand-500/10">
              <p className="flex items-center gap-2 font-semibold"><History size={18} className="text-brand-600" /> Ada latihan yang belum selesai</p>
              <p className="text-sm text-slate-700 dark:text-slate-200">{saved.recorded.length} dari {turns.length} jawaban sudah direkam · disimpan {new Date(saved.savedAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}.</p>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn-primary" onClick={resume}>Lanjutkan</button>
                <button type="button" className="btn-ghost" onClick={begin}><RotateCcw size={16} /> Mulai ulang dari awal</button>
              </div>
            </div>
          )}
          <p className="text-sm">{turns.length} pertanyaan. Examiner membacakan setiap pertanyaan dengan suara AI, lalu Anda menjawab dan rekaman berhenti otomatis di batas waktu{kind === 'part2' || kind === 'test' ? '; Part 2 diawali 1 menit persiapan' : ''}.</p>
          <ul className="list-disc space-y-0.5 pl-6 text-sm text-slate-600 dark:text-slate-300">
            <li>Rekaman hanya disimpan di perangkat ini supaya latihan bisa dilanjutkan bila halaman tertutup, dan dihapus setelah Anda melihat estimasi band atau saat aplikasi dibuka lagi setelah 24 jam. Rekaman baru dikirim ke Google Gemini bila Anda memilih penilaian AI dari rekaman dan menyetujuinya.</li>
            {rec.support.stt && !rec.support.sttWhileRecording
              ? <li>Android tidak bisa merekam dan membuat transkrip bersamaan. Setelah latihan selesai, AI bisa membuat transkrip dan estimasi dari rekaman, bila Anda setuju.</li>
              : <li>Transkrip dibuat oleh fitur pengenalan suara bawaan browser{rec.support.stt ? ' (di Chrome diproses oleh server Google)' : ''}.</li>}
            {!rec.support.stt && <li className="text-amber-700 dark:text-amber-300">Browser ini tidak mendukung transkrip otomatis. Coba Chrome atau Edge untuk metrik kecepatan bicara, filler dan kosakata.</li>}
          </ul>
          <VoicePicker />
          <MicCheck />
          {!saved && <button type="button" className="btn-primary" onClick={begin}>Mulai</button>}
        </div>
      )}

      {stage === 'turns' && recorded.length < turns.length && (
        <TurnView key={turns[recorded.length].id} turn={turns[recorded.length]} index={recorded.length} total={turns.length} onDone={onTurnDone} autoStart={recorded.length > 0 && !turns[recorded.length].prepSec} />
      )}

      {stage === 'review' && <Review recorded={recorded} onSubmit={submit} topic={aiTopic} ai={ai} onAi={onAi} />}

      {stage === 'done' && result && (
        <>
          <div className="card space-y-3">
            <div className="flex flex-wrap items-center gap-4">
              <div className="grid h-20 w-20 place-items-center rounded-2xl bg-brand-600 text-white"><div className="text-center"><Award size={18} className="mx-auto" /><p className="text-2xl font-bold">{result.overall?.toFixed(1) ?? '–'}</p></div></div>
              <div>
                {result.overall == null ? (
                  <>
                    <p className="text-lg font-semibold">Belum bisa dinilai</p>
                    <p className="text-sm text-slate-600 dark:text-slate-300">Belum ada bukti untuk {missingText(result.missing)}. Minta AI Feedback atau penilaian guru di bawah, atau ulangi latihan dan pilih bukti untuk setiap kriteria.</p>
                  </>
                ) : (
                  <>
                    <p className="text-lg font-semibold">Estimasi band Speaking: {result.overall.toFixed(1)} · {bandLabel(result.overall)}</p>
                    <p className="my-1"><SourceBadge source="self" /></p>
                    <p className="text-sm text-slate-600 dark:text-slate-300">Estimasi dari metrik otomatis + penilaian diri, bukan skor resmi IELTS. Batas atas estimasi ini 8.0.{result.missing.length > 0 && ` ${missingText(result.missing)} belum punya bukti, jadi tidak ikut dihitung.`}</p>
                  </>
                )}
              </div>
            </div>
            <div className="grid gap-2 sm:grid-cols-4">
              {Object.entries(result.criteria).map(([c, b]) => (
                <div key={c} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                  <p className="text-xs text-slate-500 dark:text-slate-400">{SPEAKING_CRITERIA[c].label}</p>
                  <p className="text-xl font-bold tabular-nums">{b.toFixed(1)}</p>
                  <div className="mt-1 h-1.5 rounded-full bg-slate-200 dark:bg-slate-700"><div className="h-1.5 rounded-full bg-brand-600" style={{ width: `${(b / 9) * 100}%` }} /></div>
                </div>
              ))}
            </div>
          </div>
          <AiFeedbackPanel topic={aiTopic} initial={ai} onResult={onAi} turns={result.turnData} recordings={recorded.map((t) => t.blob ?? null)} />
          <TeacherRequest skill="speaking" topicId={item.id} title={`${KIND_LABEL[kind]}: ${title}`} turns={result.turnData} selfBands={result.overall == null ? undefined : { overall: result.overall, criteria: result.criteria }} refInfo={{ attemptId: result.attemptId }} recordings={recorded.map((t) => t.blob).filter(Boolean)} />
          <SampleAudio item={item} kind={kind} />
          <div className="card"><p className="mb-2 font-semibold">Rekaman Anda dan contoh jawaban</p><ol className="space-y-2">{recorded.map((t, i) => <TurnReview key={t.id} t={t} i={i} />)}</ol></div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-primary" onClick={restart}><RotateCcw size={16} /> Ulangi latihan</button>
            <Link to={backTo} className="btn-ghost">Pilih latihan lain</Link>
          </div>
        </>
      )}
    </div>
  )
}
