import { useEffect, useRef, useState } from 'react'
import { Play, Volume2, AlertCircle, SkipForward, Hourglass } from 'lucide-react'
import { canSpeak } from '../../utils/speech'
import { assignVoices } from '../../utils/voices'
import { pauseAfterLine, nextPart, transcriptOf } from '../../utils/listeningExam'
import { listeningTests } from '../../data/listeningQuestions'
import { formatTime } from '../../utils/timer'
import { audioExists } from '../../utils/audio'

const BASE = import.meta.env.BASE_URL

/** Daftar suara browser; di beberapa browser baru tersedia setelah event voiceschanged. */
function loadVoices(timeout = 1500) {
  const synth = window.speechSynthesis
  const now = synth.getVoices()
  if (now.length) return Promise.resolve(now)
  return new Promise((resolve) => {
    const done = () => { synth.removeEventListener?.('voiceschanged', done); resolve(synth.getVoices()) }
    synth.addEventListener?.('voiceschanged', done)
    setTimeout(done, timeout)
  })
}

/**
 * Audio Listening mode ujian: keempat part diputar sekali tanpa henti, tanpa tombol jeda,
 * ulang, atau geser. Jeda membaca soal yang diumumkan narator benar-benar diberikan.
 * Posisi audio (part, baris, detik) dilaporkan lewat onPosition agar bisa dilanjutkan
 * setelah halaman dimuat ulang.
 *
 * Props: sections, position { part, line, time }, onPosition(pos), onPartStart(index), onFinished().
 */
export default function ExamAudio({ sections, position, onPosition, onPartStart, onFinished }) {
  const [playing, setPlaying] = useState(false)
  const [pauseEnd, setPauseEnd] = useState(null) // jeda membaca soal (ms epoch)
  const [now, setNow] = useState(0)
  const [progress, setProgress] = useState(null) // MP3: { time, duration }
  const [problem, setProblem] = useState('')
  const timerRef = useRef(null)
  const audioRef = useRef(null)
  const stopRef = useRef(false)
  const posRef = useRef(position)
  const cb = useRef({ onPosition, onPartStart, onFinished })
  useEffect(() => { cb.current = { onPosition, onPartStart, onFinished } }, [onPosition, onPartStart, onFinished])

  const report = (pos) => {
    posRef.current = pos
    cb.current.onPosition?.(pos)
  }

  // Hentikan semua suara saat komponen dilepas (mis. jawaban dikirim)
  useEffect(() => () => {
    stopRef.current = true
    clearTimeout(timerRef.current)
    if (canSpeak()) window.speechSynthesis.cancel()
    audioRef.current?.pause()
  }, [])

  // Hitung mundur jeda membaca soal
  useEffect(() => {
    if (!pauseEnd) return undefined
    const id = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(id)
  }, [pauseEnd])

  const finishPart = (part) => {
    const next = nextPart(part, sections.length)
    if (!next) {
      setPlaying(false)
      cb.current.onFinished?.()
      return
    }
    report(next)
    timerRef.current = setTimeout(() => playPart(next), 2000)
  }

  const playTts = async (part, fromLine) => {
    const section = sections[part]
    const lines = transcriptOf(section, listeningTests)
    const synth = window.speechSynthesis
    const voices = await loadVoices()
    if (stopRef.current) return
    const assigned = assignVoices([...new Set(lines.map((l) => l.speaker))], voices, section.voices)
    const say = (i) => {
      if (stopRef.current) return
      if (i >= lines.length) return finishPart(part)
      report({ part, line: i, time: 0 })
      const l = lines[i]
      const u = new SpeechSynthesisUtterance(l.text)
      u.lang = 'en-GB'
      u.rate = 0.95
      const v = assigned[l.speaker]
      if (v) { u.voice = v; u.lang = v.lang }
      const next = () => {
        if (stopRef.current) return
        const pause = pauseAfterLine(l, { exam: true })
        if (pause >= 5) { setNow(Date.now()); setPauseEnd(Date.now() + pause * 1000) }
        timerRef.current = setTimeout(() => { setPauseEnd(null); say(i + 1) }, pause * 1000)
      }
      u.onend = next
      u.onerror = (e) => { if (e?.error !== 'interrupted' && e?.error !== 'canceled') next() }
      synth.speak(u)
    }
    synth.cancel()
    say(fromLine)
  }

  const playMp3 = (part, fromTime) => {
    audioRef.current?.pause()
    const a = new Audio(BASE + sections[part].audio)
    audioRef.current = a
    a.currentTime = fromTime || 0
    let lastReport = 0
    a.ontimeupdate = () => {
      setProgress({ time: a.currentTime, duration: a.duration || 0 })
      if (a.currentTime - lastReport >= 5) { lastReport = a.currentTime; report({ part, line: 0, time: a.currentTime }) }
    }
    a.onended = () => finishPart(part)
    a.onerror = () => setProblem('File audio gagal dimuat. Periksa koneksi internet.')
    a.play().catch(() => { setPlaying(false); setProblem('Browser menahan pemutaran otomatis. Tekan tombol putar untuk melanjutkan.') })
  }

  const playPart = async (pos) => {
    if (stopRef.current) return
    const section = sections[pos.part]
    setProblem('')
    setProgress(null)
    setPlaying(true)
    cb.current.onPartStart?.(pos.part)
    const mp3 = section.audio ? await audioExists(section.audio) : false
    if (stopRef.current) return
    if (mp3) return playMp3(pos.part, pos.time)
    if (canSpeak() && transcriptOf(section, listeningTests).length) return playTts(pos.part, pos.line)
    setPlaying(false)
    setProblem('Browser ini tidak bisa memutar audio part ini. Lanjutkan ke part berikutnya.')
  }

  const start = () => {
    stopRef.current = false
    playPart(posRef.current)
  }

  // Lewati part bila audio macet (mis. suara browser berhenti tanpa sebab)
  const skip = () => {
    clearTimeout(timerRef.current)
    setPauseEnd(null)
    audioRef.current?.pause()
    if (canSpeak()) window.speechSynthesis.cancel()
    const { part } = posRef.current
    stopRef.current = true
    setTimeout(() => { stopRef.current = false; finishPart(part) }, 50)
  }

  const { part, line } = position
  const lines = transcriptOf(sections[part], listeningTests)
  const fresh = part === 0 && line === 0 && !position.time
  const pauseLeft = pauseEnd ? Math.max(0, Math.ceil((pauseEnd - now) / 1000)) : 0

  return (
    <div className="space-y-2 rounded-xl border border-brand-200 bg-brand-50/50 p-3 dark:border-brand-500/30 dark:bg-brand-500/10">
      <div className="flex flex-wrap items-center gap-3">
        {!playing ? (
          <button type="button" className="btn-primary" onClick={start}>
            <Play size={16} /> {fresh ? 'Mulai audio' : `Lanjutkan audio (Part ${sections[part].part})`}
          </button>
        ) : (
          <span className="flex items-center gap-2 text-sm font-semibold text-brand-800 dark:text-brand-100">
            <Volume2 size={16} className="animate-pulse" /> Part {sections[part].part} sedang diputar
          </span>
        )}
        {playing && pauseLeft > 0 && (
          <span className="flex items-center gap-1.5 rounded-lg bg-white px-2 py-1 text-sm tabular-nums dark:bg-slate-900" aria-live="polite">
            <Hourglass size={14} className="text-brand-600" /> Waktu membaca soal {formatTime(pauseLeft)}
          </span>
        )}
        {playing && !progress && lines.length > 0 && !pauseLeft && (
          <span className="text-xs text-slate-500 dark:text-slate-400">Baris {Math.min(line + 1, lines.length)} dari {lines.length}</span>
        )}
        {playing && progress?.duration > 0 && (
          <div className="h-2 min-w-32 flex-1 overflow-hidden rounded-full bg-white dark:bg-slate-800" role="progressbar" aria-label="Posisi audio"
            aria-valuemin={0} aria-valuemax={Math.round(progress.duration)} aria-valuenow={Math.round(progress.time)}>
            <div className="h-full bg-brand-600" style={{ width: `${(progress.time / progress.duration) * 100}%` }} />
          </div>
        )}
      </div>
      <p className="text-xs text-slate-600 dark:text-slate-300">
        Mode ujian: audio Part 1–4 diputar <strong>satu kali</strong> tanpa jeda, ulang, atau geser. Jawab soal sambil mendengarkan. Setelah Part 4 ada 2 menit untuk mengecek jawaban, lalu jawaban dikirim otomatis.
      </p>
      {problem && (
        <p className="flex items-center gap-2 text-sm text-amber-800 dark:text-amber-200"><AlertCircle size={16} /> {problem}</p>
      )}
      {(playing || problem) && (
        <button type="button" className="text-xs text-slate-500 underline hover:text-slate-700 dark:text-slate-400" onClick={skip}>
          <SkipForward size={12} className="mr-1 inline" />Audio macet? Lewati ke {part + 1 < sections.length ? `Part ${sections[part + 1].part}` : 'waktu cek jawaban'}
        </button>
      )}
    </div>
  )
}
