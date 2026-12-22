import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Sparkles, Loader2, CheckCircle2, AlertTriangle, ArrowRight, Save, X } from 'lucide-react'
import { WRITING_CRITERIA, SPEAKING_CRITERIA } from '../../data/schema'
import { useAppState } from '../../hooks/useAppState'
import { addAttempt, saveSettings, saveWritingAi, getWritingEntry } from '../../utils/storage'
import { getAiFeedback, resolveProvider, getGeminiKey, needsAdult } from '../../utils/aiFeedback'
import { SHARED_DAILY_LIMIT, remainingToday } from '../../utils/aiQuota'
import { getAiQuota, signInWithGoogle, friendlyError } from '../../utils/cloud'
import { useAuth } from '../../hooks/useAuth'
import ApiKeyGuideLink from '../settings/ApiKeyGuideLink'
import { bandLabel } from '../../utils/scoring'

const PROVIDER_LABEL = { chrome: 'AI bawaan Chrome (di perangkat)', gemini: 'Gemini (API key Anda)', firebase: 'Gemini (kuota bersama)' }
const TASK_LABEL = { task1: 'Task 1', task2: 'Task 2' }

/**
 * Panel AI Feedback untuk Writing (text) atau Speaking (turns = giliran; recordings = rekaman sejajar dengan turns).
 * initial dan onResult: hasil yang sudah ada dan pemberitahuan hasil baru, agar satu penilaian dipakai di beberapa halaman.
 * Tidak menggantikan penilaian diri; hanya pendapat kedua. topic: { id, title, … }.
 */
export default function AiFeedbackPanel({ topic, text, turns, recordings, words, initial, onResult }) {
  const criteria = turns ? SPEAKING_CRITERIA : WRITING_CRITERIA

  const { settings } = useAppState()
  const ai = settings.ai ?? { provider: 'auto' }
  const [provider, setProvider] = useState(null) // { id, reason, chrome }
  const [status, setStatus] = useState('idle') // idle | running | done | error
  const [progress, setProgress] = useState(null)
  const [error, setError] = useState(null) // Error
  const [result, setResult] = useState(() => {
    if (turns) return initial ?? null
    const prev = getWritingEntry(topic.id).last?.ai
    return prev && prev.text === text ? prev : null
  })
  const [saved, setSaved] = useState(() => Boolean(result?.savedToProgress))
  const [mode, setMode] = useState('audio') // audio | transcript, hanya bila keduanya tersedia
  const abortRef = useRef(null)
  const { status: authStatus, user } = useAuth()
  const [quota, setQuota] = useState(null) // { uid, used, unlimited }; null bila belum terbaca
  const [loginError, setLoginError] = useState('')

  useEffect(() => {
    let live = true
    resolveProvider(ai.provider).then((p) => live && setProvider(p))
    return () => { live = false; abortRef.current?.abort() }
  }, [ai.provider])

  // Kuota bersama dihitung per akun; dibaca ulang setelah setiap penilaian
  const shared = provider?.id === 'firebase'
  const uid = user?.uid
  useEffect(() => {
    if (!shared || !uid || status === 'running') return undefined
    let live = true
    getAiQuota().then((q) => live && setQuota({ ...q, uid }), () => live && setQuota(null))
    return () => { live = false }
  }, [shared, uid, status])
  const needsLogin = shared && authStatus !== 'signedIn'
  const remaining = shared && quota && quota.uid === uid ? remainingToday(quota) : null
  const usedUp = remaining === 0

  // Masuk tanpa meninggalkan halaman, karena rekaman Speaking hanya ada di memori halaman ini
  const login = async () => {
    setLoginError('')
    try { await signInWithGoogle() } catch (err) { setLoginError(friendlyError(err)) }
  }

  // AI bawaan Chrome hanya membaca teks; Gemini juga bisa mendengar rekaman
  const hasTranscript = Boolean(turns?.some((t) => t.transcript))
  const hasAudio = Boolean(recordings?.some(Boolean))
  const canHear = hasAudio && needsAdult(provider?.id)
  const useAudio = canHear && (mode === 'audio' || !hasTranscript)
  const what = useAudio ? 'Rekaman suara' : turns ? 'Transkrip jawaban' : 'Tulisan'

  const run = async () => {
    if (status === 'running' || !provider?.id) return
    setStatus('running'); setError(null); setProgress(null)
    const ctrl = new AbortController()
    abortRef.current = ctrl
    try {
      const fb = await getAiFeedback({
        topic, text, turns, recordings: useAudio ? recordings : undefined, words, provider: provider.id, apiKey: getGeminiKey(), model: ai.model, language: ai.language,
        onProgress: (p) => setProgress(p), signal: ctrl.signal,
      })
      const record = { ...fb, text }
      if (!turns) saveWritingAi(topic.id, record)
      setResult(record); setSaved(false); setStatus('done')
      onResult?.(record)
    } catch (err) {
      if (err.name === 'AbortError') { setStatus('idle'); return }
      setError(err)
      setStatus('error')
    }
  }

  const saveToProgress = () => {
    if (saved || !result) return
    addAttempt({
      skill: turns ? 'speaking' : 'writing', task: turns ? undefined : topic.task,
      module: `AI Feedback · ${turns ? '' : `${TASK_LABEL[topic.task]} · `}${topic.title}`, testId: topic.id, mode: 'ai',
      band: result.overall, criteria: result.criteria, words, aiProvider: result.provider,
    })
    if (!turns) saveWritingAi(topic.id, { ...result, savedToProgress: true })
    onResult?.({ ...result, savedToProgress: true })
    setSaved(true)
  }

  const gated = provider?.id && needsAdult(provider.id) && !(ai.adult && (!useAudio || ai.audio))
  const unreadable = provider?.id && turns && !hasTranscript && !canHear
  if (turns && !hasTranscript && !hasAudio && !result) return null // tidak ada yang bisa dinilai AI
  return (
    <div className="card space-y-3">
      <div className="flex flex-wrap items-start gap-2">
        <div className="flex-1">
          <p className="flex items-center gap-2 font-semibold"><Sparkles size={18} className="text-brand-600" /> AI Feedback <span className="badge bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-100">estimasi</span></p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Pendapat kedua dari AI berdasarkan band descriptor IELTS. Tetap estimasi, bukan skor resmi, dan bisa keliru.{turns && (useAudio ? ' AI mendengarkan rekaman Anda dan menilai keempat kriteria, termasuk Pronunciation.' : ' AI hanya membaca transkrip, jadi Pronunciation tidak dinilai.')}</p>
        </div>
        {provider?.id && <span className="text-xs text-slate-500 dark:text-slate-400">{PROVIDER_LABEL[provider.id]}</span>}
      </div>

      {provider && !provider.id && (
        <div className="rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-800/60">
          <p>{provider.reason}</p>
          <Link to="/settings" className="btn-ghost -ml-2 mt-1 px-2">Atur AI Feedback <ArrowRight size={14} /></Link>
        </div>
      )}

      {unreadable && (
        <div className="rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-800/60">
          <p>Jawaban ini tidak punya transkrip, dan AI bawaan Chrome tidak bisa mendengar rekaman. Pilih Gemini di Pengaturan, atau minta penilaian guru.</p>
          <Link to="/settings" className="btn-ghost -ml-2 mt-1 px-2">Atur AI Feedback <ArrowRight size={14} /></Link>
        </div>
      )}

      {canHear && hasTranscript && status !== 'running' && (
        <fieldset className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <legend className="mb-1 font-medium">Yang dinilai AI</legend>
          {[['audio', 'Rekaman suara (termasuk Pronunciation)'], ['transcript', 'Transkrip saja']].map(([id, label]) => (
            <label key={id} className="flex cursor-pointer items-center gap-2"><input type="radio" name="ai-mode" checked={mode === id} onChange={() => setMode(id)} /> {label}</label>
          ))}
        </fieldset>
      )}

      {needsLogin && !unreadable && (authStatus === 'loading' ? <p className="text-sm text-slate-500">Memeriksa status login…</p> : (
        <div className="space-y-2 rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-800/60">
          <p>Masuk dulu untuk memakai AI Feedback. Jatahnya {SHARED_DAILY_LIMIT} kali sehari per akun, agar kuota gratis cukup untuk semua pengguna.</p>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className="btn-primary" onClick={login}>Masuk dengan Google</button>
            <Link to="/akun" target="_blank" className="btn-ghost px-2">Masuk dengan email (tab baru) <ArrowRight size={14} /></Link>
          </div>
          {loginError && <p role="alert" className="text-rose-700 dark:text-rose-300">{loginError}</p>}
        </div>
      ))}

      {usedUp && !needsLogin && !unreadable && (
        <div className="rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-800/60">
          <p>Jatah {SHARED_DAILY_LIMIT} kali hari ini untuk akun Anda sudah habis dan kembali pukul 00.00 WIB. Untuk melanjutkan sekarang, pakai API key Gemini gratis milik Anda sendiri.</p>
          <ApiKeyGuideLink newTab={Boolean(turns)} />
        </div>
      )}

      {gated && !needsLogin && !usedUp && !unreadable && (
        <label className="flex cursor-pointer items-start gap-2 rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-800/60">
          <input type="checkbox" className="mt-0.5 h-4 w-4 accent-brand-600" checked={false} onChange={() => saveSettings({ ai: { ...ai, adult: true, ...(useAudio && { audio: true }) } })} />
          <span>Saya berusia 18 tahun ke atas dan setuju {what.toLowerCase()} saya dikirim ke Google Gemini. Google mewajibkan batas usia ini, dan pada layanan gratis isinya bisa {useAudio ? 'didengar' : 'dibaca'} peninjau Google. Jika tidak setuju, gunakan penilaian guru.</span>
        </label>
      )}

      {provider?.id && !gated && !needsLogin && !usedUp && !unreadable && status !== 'running' && (
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="btn-primary" onClick={run}><Sparkles size={16} /> {result ? 'Minta ulang AI Feedback' : 'Minta AI Feedback'}</button>
          {provider.id === 'chrome' && provider.chrome !== 'available' && <span className="text-xs text-slate-500">Pertama kali, Chrome akan mengunduh model AI (sekali saja, butuh Wi-Fi).</span>}
          {provider.id === 'gemini' && <span className="text-xs text-slate-500">{what} Anda dikirim ke Google Gemini. Jangan sertakan data pribadi.</span>}
          {provider.id === 'firebase' && <span className="text-xs text-slate-500">{what} Anda dikirim ke Google Gemini. Jangan sertakan data pribadi.{remaining != null && (remaining === Infinity ? ' Akun ini tanpa batas harian.' : ` Sisa hari ini: ${remaining} kali.`)}</span>}
        </div>
      )}

      {status === 'running' && (
        <div className="flex flex-wrap items-center gap-3 text-sm" aria-live="polite">
          <Loader2 size={18} className="animate-spin text-brand-600" />
          {progress != null && progress < 1 ? `Mengunduh model AI… ${Math.round(progress * 100)}%` : `AI sedang ${useAudio ? 'mendengarkan rekaman' : 'membaca jawaban'} Anda… (bisa 10–60 detik)`}
          <button type="button" className="btn-ghost px-2" onClick={() => abortRef.current?.abort()}><X size={14} /> Batal</button>
        </div>
      )}

      {status === 'error' && (
        <div>
          <p role="alert" className="flex items-start gap-2 text-sm text-rose-700 dark:text-rose-300"><AlertTriangle size={16} className="mt-0.5 shrink-0" /> {error?.message || 'AI gagal memberi umpan balik.'}</p>
          {error?.code === 'quota' && <ApiKeyGuideLink newTab />}
        </div>
      )}

      {result && status !== 'running' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="grid h-14 w-14 place-items-center rounded-xl bg-brand-600 text-xl font-bold text-white">{result.overall.toFixed(1)}</div>
            <div className="text-sm">
              <p className="font-semibold">Estimasi AI: {result.overall.toFixed(1)} · {bandLabel(result.overall)}</p>
              <p className="text-slate-600 dark:text-slate-300">{result.summary}</p>
            </div>
          </div>
          <div className="grid gap-2 md:grid-cols-2">
            {Object.entries(result.criteria).map(([k, b]) => (
              <div key={k} className="rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-700">
                <p className="flex items-baseline justify-between font-semibold"><span>{criteria[k]?.label ?? k}</span><span className="tabular-nums">{b.toFixed(1)}</span></p>
                {result.detail[k]?.strengths.length > 0 && (
                  <ul className="mt-1 space-y-0.5">{result.detail[k].strengths.map((s) => <li key={s} className="flex gap-1.5"><CheckCircle2 size={14} className="mt-0.5 shrink-0 text-emerald-600" />{s}</li>)}</ul>
                )}
                {result.detail[k]?.improvements.length > 0 && (
                  <ul className="mt-1 space-y-0.5">{result.detail[k].improvements.map((s) => <li key={s} className="flex gap-1.5"><ArrowRight size={14} className="mt-0.5 shrink-0 text-amber-600" />{s}</li>)}</ul>
                )}
              </div>
            ))}
          </div>
          {result.transcripts?.length > 0 && (
            <div className="rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-800/60">
              <p className="font-semibold">Yang didengar AI</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Bila teks ini jauh berbeda dari ucapan Anda, abaikan nilainya dan rekam ulang.</p>
              <ol className="mt-1 max-h-60 space-y-1 overflow-y-auto">{result.transcripts.map((t, i) => <li key={i}>{result.prompts.length > 1 && <span className="block text-xs font-medium">{result.prompts[i]}</span>}{t || '(tidak terdengar ucapan)'}</li>)}</ol>
            </div>
          )}
          {result.corrections.length > 0 && (
            <div>
              <p className="mb-1 text-sm font-semibold">Koreksi dari AI</p>
              <ul className="space-y-1.5 text-sm">
                {result.corrections.map((c) => (
                  <li key={c.original} className="rounded-lg bg-slate-50 p-2 dark:bg-slate-800/60">
                    <span className="text-rose-700 line-through dark:text-rose-300">{c.original}</span> → <span className="font-medium text-emerald-700 dark:text-emerald-300">{c.corrected}</span>
                    {c.explanation && <p className="text-xs text-slate-600 dark:text-slate-300">{c.explanation}</p>}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className="btn-ghost border border-slate-300 dark:border-slate-700" onClick={saveToProgress} disabled={saved}>
              {saved ? <CheckCircle2 size={16} /> : <Save size={16} />} {saved ? 'Estimasi AI tersimpan di Progress' : 'Simpan estimasi AI ke Progress'}
            </button>
            <span className="text-xs text-slate-500 dark:text-slate-400">Dinilai {new Date(result.date).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })} · {result.provider === 'chrome' ? 'Chrome' : result.model}{result.backupModel && ' (model cadangan, nilainya bisa sedikit berbeda)'}</span>
          </div>
        </div>
      )}
    </div>
  )
}
