import { useEffect, useRef, useState } from 'react'
import { Play, Square, Volume2, AlertCircle } from 'lucide-react'
import { canSpeak } from '../../utils/speech'

const BASE = import.meta.env.BASE_URL

/** Cek apakah file MP3 benar-benar ada (bukan halaman fallback HTML). */
async function audioExists(src) {
  try {
    const res = await fetch(BASE + src, { method: 'HEAD' })
    return res.ok && (res.headers.get('content-type') || '').startsWith('audio')
  } catch {
    return false
  }
}

function pickVoices() {
  const all = window.speechSynthesis.getVoices().filter((v) => v.lang.startsWith('en'))
  const gb = all.filter((v) => v.lang === 'en-GB')
  const others = all.filter((v) => v.lang !== 'en-GB')
  return [...gb, ...others]
}

/**
 * Pemutar audio Listening.
 * - Bila file MP3 tersedia di public/, diputar dengan <audio>.
 * - Bila tidak, transkrip dibacakan dengan Web Speech API (gratis, suara berbeda per pembicara).
 * Props: src (path MP3 relatif public), transcript [{speaker, text}], onLine(index) untuk menyorot baris.
 */
export default function AudioPlayer({ src, transcript = [], onLine }) {
  const [mode, setMode] = useState(src ? 'checking' : 'tts')
  const [playing, setPlaying] = useState(false)
  const [line, setLine] = useState(-1)
  const timerRef = useRef(null)
  const stopRef = useRef(false)

  useEffect(() => {
    let alive = true
    if (src) audioExists(src).then((ok) => alive && setMode(ok ? 'mp3' : 'tts'))
    return () => {
      alive = false
    }
  }, [src])

  const stop = () => {
    stopRef.current = true
    clearTimeout(timerRef.current)
    if (canSpeak()) window.speechSynthesis.cancel()
    setPlaying(false)
    setLine(-1)
    onLine?.(-1)
  }
  useEffect(() => () => {
    clearTimeout(timerRef.current)
    if (canSpeak()) window.speechSynthesis.cancel()
  }, [])

  const playTts = () => {
    if (!canSpeak() || !transcript.length) return
    const synth = window.speechSynthesis
    synth.cancel()
    stopRef.current = false
    const voices = pickVoices()
    const speakers = [...new Set(transcript.map((t) => t.speaker))]
    const voiceFor = (speaker) => (voices.length ? voices[speakers.indexOf(speaker) % voices.length] : null)
    setPlaying(true)
    const sayLine = (i) => {
      if (stopRef.current) return
      if (i >= transcript.length) {
        setPlaying(false)
        setLine(-1)
        onLine?.(-1)
        return
      }
      setLine(i)
      onLine?.(i)
      const t = transcript[i]
      const u = new SpeechSynthesisUtterance(t.text)
      u.lang = 'en-GB'
      u.rate = 0.95
      const v = voiceFor(t.speaker)
      if (v) {
        u.voice = v
        u.lang = v.lang
      }
      // jeda singkat antarbaris; lebih panjang setelah instruksi narator (waktu membaca soal)
      u.onend = () => {
        timerRef.current = setTimeout(() => sayLine(i + 1), t.speaker === 'Narrator' ? 2500 : 400)
      }
      u.onerror = () => {
        if (!stopRef.current) timerRef.current = setTimeout(() => sayLine(i + 1), 300)
      }
      synth.speak(u)
    }
    sayLine(0)
  }

  if (mode === 'checking') return <div className="h-12 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />

  if (mode === 'mp3') {
    return <audio controls preload="metadata" className="w-full" src={BASE + src}>Browser Anda tidak mendukung audio.</audio>
  }

  if (!canSpeak()) {
    return (
      <p className="flex items-center gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-200">
        <AlertCircle size={16} /> Browser ini tidak mendukung pembacaan suara. Buka transkrip setelah mengirim jawaban.
      </p>
    )
  }

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
      {playing ? (
        <button type="button" className="btn-primary" onClick={stop}><Square size={16} /> Hentikan</button>
      ) : (
        <button type="button" className="btn-primary" onClick={playTts}><Play size={16} /> Putar audio</button>
      )}
      <span className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
        <Volume2 size={14} />
        {playing ? `Baris ${line + 1} dari ${transcript.length}` : 'Audio dibacakan suara browser (Web Speech API).'}
      </span>
    </div>
  )
}
