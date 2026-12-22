import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertTriangle, ArrowLeft, ArrowRight, Loader2, MessagesSquare, Mic, RotateCcw, Send, Square, Target, Volume2 } from 'lucide-react'
import { speakingConfig, speakingTopics } from '../../data/speakingTopics'
import { useAppState } from '../../hooks/useAppState'
import { useAuth } from '../../hooks/useAuth'
import { useSpeechRecorder } from '../../hooks/useSpeechRecorder'
import { getGeminiKey, needsAdult, resolveProvider } from '../../utils/aiFeedback'
import { MAX_REPLIES, askExaminer } from '../../utils/aiChat'
import { CHAT_DAILY_LIMIT, remainingToday } from '../../utils/aiQuota'
import { friendlyError, getAiQuota, signInWithGoogle } from '../../utils/cloud'
import { sayLive, warmUpLiveVoice } from '../../utils/liveVoice'
import { micErrorText } from '../../utils/mic'
import { examinerVoice, say, stopSpeaking } from '../../utils/speech'
import { saveSettings } from '../../utils/storage'
import { formatTime } from '../../utils/timer'
import ApiKeyGuideLink from '../settings/ApiKeyGuideLink'
import MicCheck, { LevelBar } from './MicLevel'
import ExaminerAvatar, { AvatarToggle } from './ExaminerAvatar'
import VoicePicker from './VoicePicker'

const MAX_SEC = speakingConfig.part3.maxSec
const note = 'rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-800/60'

/** Syarat memulai: penyedia Gemini, login (kuota bersama), jatah, dan persetujuan. children tampil bila semua terpenuhi. */
function Gate({ provider, children }) {
  const { settings } = useAppState()
  const { status, user } = useAuth()
  const [quota, setQuota] = useState(null)
  const [error, setError] = useState('')
  const shared = provider?.id === 'firebase'
  const uid = user?.uid
  useEffect(() => {
    if (!shared || !uid) return undefined
    let live = true
    getAiQuota('aiChatUsage').then((q) => live && setQuota({ ...q, uid }), (err) => live && setError(err.message))
    return () => { live = false }
  }, [shared, uid])

  if (!provider) return <p className="text-sm text-slate-500">Memeriksa AI…</p>
  if (!needsAdult(provider.id)) return (
    <div className={note}>
      <p>Percakapan ini memakai Gemini, karena penguji perlu mendengar jawaban Anda. Pilih Gemini di Pengaturan untuk memulai.</p>
      <Link to="/settings" className="btn-ghost -ml-2 mt-1 px-2">Buka Pengaturan <ArrowRight size={14} /></Link>
    </div>
  )
  if (shared && status === 'loading') return <p className="text-sm text-slate-500">Memeriksa status login…</p>
  if (shared && status !== 'signedIn') return (
    <div className={`${note} space-y-2`}>
      <p>Masuk dulu untuk memulai. Jatahnya {CHAT_DAILY_LIMIT} percakapan sehari per akun, terpisah dari AI Feedback.</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn-primary" onClick={() => { setError(''); signInWithGoogle().catch((err) => setError(friendlyError(err))) }}>Masuk dengan Google</button>
        <Link to="/akun" className="btn-ghost">Masuk dengan email</Link>
      </div>
      {error && <p role="alert" className="text-rose-700 dark:text-rose-300">{error}</p>}
    </div>
  )
  const known = !shared || quota?.uid === uid
  if (!known) return error ? <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">{error}</p> : <p className="text-sm text-slate-500">Memeriksa jatah hari ini…</p>
  const left = shared ? remainingToday(quota, CHAT_DAILY_LIMIT) : Infinity
  if (left <= 0) return (
    <div className={note}>
      <p>Jatah {CHAT_DAILY_LIMIT} percakapan hari ini sudah dipakai dan kembali pukul 00.00 WIB. Latihan Speaking lain tetap bisa dipakai tanpa batas.</p>
      <ApiKeyGuideLink />
    </div>
  )
  const { ai } = settings
  if (!(ai.adult && ai.audio)) return (
    <label className={`flex cursor-pointer items-start gap-2 ${note}`}>
      <input type="checkbox" className="mt-0.5 h-4 w-4 accent-brand-600" checked={false} onChange={() => saveSettings({ ai: { ...ai, adult: true, audio: true } })} />
      <span>Saya berusia 18 tahun ke atas dan setuju rekaman suara saya dikirim ke Google Gemini. Google mewajibkan batas usia ini, dan pada layanan gratis isinya bisa didengar peninjau Google.</span>
    </label>
  )
  return children(left)
}

/** Percakapan Part 3: penguji AI mendengar jawaban lalu menanggapi dan bertanya lagi. */
export default function ExaminerChat({ item }) {
  const { settings } = useAppState()
  const navigate = useNavigate()
  const [provider, setProvider] = useState(null)
  const [stage, setStage] = useState('intro') // intro | chat | done
  const [messages, setMessages] = useState([])
  const [pending, setPending] = useState(null) // jawaban yang belum berhasil dikirim
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [quotaOut, setQuotaOut] = useState(false)
  const [tips, setTips] = useState([])
  const rec = useSpeechRecorder()
  const abortRef = useRef(null)
  const stoppingRef = useRef(false)
  const endRef = useRef(null)
  const opening = item.questions[0]
  const answered = messages.filter((m) => m.who === 'candidate').length

  useEffect(() => {
    let live = true
    resolveProvider(settings.ai.provider).then((p) => live && setProvider(p))
    return () => { live = false }
  }, [settings.ai.provider])
  useEffect(() => () => { abortRef.current?.abort(); stopSpeaking() }, [])
  useEffect(() => { if (messages.length > 1) endRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' }) }, [messages.length])

  const start = () => {
    setMessages([{ who: 'examiner', text: opening }]); setStage('chat')
    warmUpLiveVoice()
    say(opening, examinerVoice()) // pertanyaan pembuka sudah punya audio jadi
  }
  const replay = (text) => (text === opening ? say(text, examinerVoice()) : sayLive(text, examinerVoice()))

  const send = async (answer) => {
    setSending(true); setError(''); setQuotaOut(false); setPending(answer)
    const ctrl = new AbortController()
    abortRef.current = ctrl
    const final = answered + 1 >= MAX_REPLIES
    try {
      const res = await askExaminer({ theme: item.theme, history: messages, answer, first: answered === 0, final, provider: provider.id, apiKey: getGeminiKey(), model: settings.ai.model, signal: ctrl.signal })
      if (ctrl.signal.aborted) return
      setMessages((m) => [...m, { who: 'candidate', text: res.transcript }, { who: 'examiner', text: res.reply }])
      setPending(null)
      if (final) { setTips(res.tips); setStage('done') }
      sayLive(res.reply, examinerVoice())
    } catch (err) {
      if (err.name === 'AbortError') return
      if (err.code === 'no-speech') setPending(null)
      setQuotaOut(err.code === 'quota')
      setError(err.message || 'Penguji AI gagal menanggapi. Coba kirim lagi.')
    } finally { if (!ctrl.signal.aborted) setSending(false) }
  }

  const record = () => { stoppingRef.current = false; stopSpeaking(); setError(''); setPending(null); rec.start() }
  const finish = async () => {
    if (stoppingRef.current) return
    stoppingRef.current = true
    const res = await rec.stop()
    if (res.blobUrl) URL.revokeObjectURL(res.blobUrl)
    if (res.silent || (!res.blob && !res.transcript)) { setError('Suara Anda tidak terekam. Periksa mikrofon, lalu rekam ulang.'); return }
    send({ blob: res.blob, transcript: res.transcript, durationSec: res.durationSec })
  }
  useEffect(() => {
    if (rec.status !== 'recording') return undefined
    const id = setTimeout(finish, MAX_SEC * 1000) // berhenti otomatis di batas waktu
    return () => clearTimeout(id)
  }, [rec.status]) // eslint-disable-line react-hooks/exhaustive-deps

  const recording = rec.status !== 'idle'
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Link to="/speaking" className="btn-ghost -ml-2 px-2"><ArrowLeft size={16} /> Kembali ke Speaking</Link>
      <div className="card space-y-2">
        <span className="badge bg-brand-600 text-white">Part 3 · Percakapan AI</span>
        <h1 className="text-xl font-bold">Percakapan dengan penguji AI</h1>
        <p className="mb-1 flex items-center gap-2 text-sm font-semibold"><Target size={16} className="text-brand-600" /> Tujuan pembelajaran</p>
        <ul className="list-disc space-y-0.5 pl-6 text-sm"><li>Menjawab pertanyaan lanjutan yang tidak bisa dihafal sebelumnya</li><li>Mengembangkan ide dengan alasan dan contoh secara spontan</li></ul>
      </div>

      {stage === 'intro' && (
        <div className="card space-y-3">
          <p className="text-sm">Penguji membuka dengan satu pertanyaan, mendengarkan jawaban Anda, lalu bertanya lagi berdasarkan jawaban itu. Satu percakapan berisi {MAX_REPLIES} jawaban (sekitar 5–8 menit) dan diakhiri saran perbaikan.</p>
          <label className="block text-sm font-medium">Topik
            <select value={item.id} onChange={(e) => navigate(`/speaking/chat/${e.target.value}`, { replace: true })} className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
              {speakingTopics.part3.map((t) => <option key={t.id} value={t.id}>{t.theme}</option>)}
            </select>
          </label>
          <VoicePicker />
          <MicCheck />
          <Gate provider={provider}>
            {(left) => (
              <div className="space-y-2">
                {provider.id === 'firebase' && left !== Infinity && <p className="text-xs text-slate-500 dark:text-slate-400">Sisa hari ini: {left} percakapan. Jatah terpakai saat penguji menanggapi jawaban pertama, dan percakapan hilang bila halaman ditutup.</p>}
                <button type="button" className="btn-primary" onClick={start}><MessagesSquare size={16} /> Mulai percakapan</button>
              </div>
            )}
          </Gate>
        </div>
      )}

      {stage !== 'intro' && (
        <div className="card space-y-4">
          {/* Menempel di atas agar avatar tetap terlihat saat percakapan memanjang */}
          <div className={`flex items-center gap-3 ${settings.examinerAvatar ? 'sticky top-16 z-10 -mx-5 border-b border-slate-200 bg-white px-5 py-2 dark:border-slate-800 dark:bg-slate-900' : ''}`}>
            <ExaminerAvatar listening={recording || sending} className="w-36 sm:w-52" />
            <div className="min-w-0 space-y-1">
              <p className="text-sm text-slate-500 dark:text-slate-400">{item.theme} · jawaban {Math.min(answered + (stage === 'done' ? 0 : 1), MAX_REPLIES)} dari {MAX_REPLIES}</p>
              <AvatarToggle />
            </div>
          </div>
          <ol className="space-y-3" aria-live="polite">
            {messages.map((m, i) => (
              <li key={i} className={`max-w-[85%] rounded-2xl p-3 text-sm ${m.who === 'examiner' ? 'bg-slate-100 dark:bg-slate-800' : 'ml-auto bg-brand-50 dark:bg-brand-500/15'}`}>
                <p className="mb-1 text-xs font-semibold text-slate-500 dark:text-slate-400">{m.who === 'examiner' ? 'Penguji' : 'Anda'}</p>
                <p>{m.text}</p>
                {m.who === 'examiner' && !recording && <button type="button" className="btn-ghost -ml-2 mt-1 px-2 py-1 text-xs" onClick={() => replay(m.text)}><Volume2 size={14} /> Dengarkan</button>}
              </li>
            ))}
          </ol>
          <div ref={endRef} className="scroll-mb-24 space-y-3">
            {stage === 'chat' && recording && (
              <>
                <div className="flex items-center gap-3 text-sm font-medium">
                  <span className="h-3 w-3 animate-pulse rounded-full bg-rose-600" />
                  {rec.status === 'starting' ? 'Menyiapkan mikrofon…' : 'Merekam jawaban'}
                  <span className="ml-auto font-mono text-lg font-bold tabular-nums" role="timer">{formatTime(rec.elapsed)} / {formatTime(MAX_SEC)}</span>
                </div>
                <LevelBar level={rec.mic.level} />
                <button type="button" className="btn-primary" onClick={finish} disabled={rec.status !== 'recording'}><Square size={16} /> Selesai menjawab</button>
              </>
            )}
            {stage === 'chat' && sending && <p className="flex items-center gap-2 text-sm"><Loader2 size={18} className="animate-spin text-brand-600" /> Penguji sedang mendengarkan jawaban Anda…</p>}
            {(error || rec.error) && <p role="alert" className="flex items-start gap-2 text-sm text-rose-700 dark:text-rose-300"><AlertTriangle size={16} className="mt-0.5 shrink-0" /> {rec.error ? micErrorText(rec.error) : error}</p>}
            {error && quotaOut && <ApiKeyGuideLink newTab />}
            {stage === 'chat' && !recording && !sending && (
              <div className="flex flex-wrap gap-2">
                {pending && <button type="button" className="btn-primary" onClick={() => send(pending)}><Send size={16} /> Kirim lagi</button>}
                <button type="button" className={pending ? 'btn-ghost' : 'btn-primary'} onClick={record}><Mic size={16} /> {pending ? 'Rekam ulang' : 'Jawab'}</button>
              </div>
            )}
          </div>
        </div>
      )}

      {stage === 'done' && (
        <div className="card space-y-3">
          <p className="font-semibold">Saran dari penguji AI</p>
          {tips.length > 0 ? <ul className="list-disc space-y-1 pl-6 text-sm">{tips.map((t) => <li key={t}>{t}</li>)}</ul> : <p className="text-sm">Tidak ada saran untuk percakapan ini.</p>}
          <p className="text-xs text-slate-500 dark:text-slate-400">Dibuat AI dan bisa keliru. Percakapan ini tidak dinilai dan tidak disimpan.</p>
          <div className="flex flex-wrap gap-2">
            <Link to={`/speaking/part3/${item.id}`} className="btn-primary"><RotateCcw size={16} /> Latihan topik ini dengan penilaian</Link>
            <Link to="/speaking" className="btn-ghost">Pilih latihan lain</Link>
          </div>
        </div>
      )}
    </div>
  )
}
