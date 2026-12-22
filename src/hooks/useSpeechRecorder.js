import { useCallback, useEffect, useRef, useState } from 'react'

const SpeechRecognition = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : undefined

export const recorderSupport = () => ({
  media: typeof window !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof window.MediaRecorder !== 'undefined',
  stt: !!SpeechRecognition,
})

/**
 * Perekam jawaban Speaking: MediaRecorder (audio, hanya di memori) + Web Speech API (transkrip).
 * Keduanya opsional: tanpa mikrofon tetap bisa berlatih dengan timer; tanpa STT tetap ada rekaman.
 * stop() mengembalikan { blob, blobUrl, durationSec, transcript, confidences, longPauses, stt }.
 */
export function useSpeechRecorder({ lang = 'en-GB', longPauseSec = 3 } = {}) {
  const [status, setStatus] = useState('idle') // idle | recording
  const [elapsed, setElapsed] = useState(0)
  const [liveText, setLiveText] = useState('')
  const [error, setError] = useState(null)
  const r = useRef({})

  const cleanup = useCallback(() => {
    const s = r.current
    clearInterval(s.tick)
    s.active = false
    try { s.rec?.abort() } catch { /* sudah berhenti */ }
    s.stream?.getTracks().forEach((t) => t.stop())
    s.stream = null
  }, [])
  useEffect(() => cleanup, [cleanup])

  /** Minta izin mikrofon lebih awal (dipanggil dari tombol, agar giliran berikutnya bisa mulai otomatis). */
  const requestMic = useCallback(async () => {
    if (!recorderSupport().media) return false
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      stream.getTracks().forEach((t) => t.stop())
      setError(null)
      return true
    } catch {
      setError('mic')
      return false
    }
  }, [])

  const start = useCallback(async () => {
    cleanup()
    const s = (r.current = { finals: [], confidences: [], longPauses: 0, chunks: [], active: true, startedAt: Date.now(), lastHeard: null, sttOk: false })
    setElapsed(0); setLiveText(''); setStatus('recording')
    s.tick = setInterval(() => setElapsed(Math.floor((Date.now() - s.startedAt) / 1000)), 250)

    if (recorderSupport().media) {
      try {
        s.stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        if (!s.active) { s.stream.getTracks().forEach((t) => t.stop()); return }
        s.media = new MediaRecorder(s.stream)
        s.media.ondataavailable = (e) => e.data.size && s.chunks.push(e.data)
        s.media.start()
      } catch {
        setError('mic')
      }
    }

    if (SpeechRecognition) {
      const rec = new SpeechRecognition()
      rec.lang = lang
      rec.continuous = true
      rec.interimResults = true
      rec.onresult = (e) => {
        const now = Date.now()
        if (s.lastHeard && now - s.lastHeard > longPauseSec * 1000) s.longPauses += 1
        s.lastHeard = now
        s.sttOk = true
        let interim = ''
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const res = e.results[i]
          if (res.isFinal) { s.finals.push(res[0].transcript.trim()); s.confidences.push(res[0].confidence) }
          else interim += res[0].transcript
        }
        setLiveText(`${s.finals.join(' ')} ${interim}`.trim())
      }
      rec.onerror = (e) => { if (e.error !== 'no-speech' && e.error !== 'aborted') s.sttError = e.error }
      // Chrome menghentikan pengenalan setelah hening; mulai lagi selama masih merekam
      rec.onend = () => { if (s.active && !s.sttError) try { rec.start() } catch { /* sedang berjalan */ } }
      s.rec = rec
      try { rec.start() } catch { s.sttError = 'start' }
    }
  }, [cleanup, lang, longPauseSec])

  const stop = useCallback(() => new Promise((resolve) => {
    const s = r.current
    if (!s.active) return resolve(null)
    s.active = false
    clearInterval(s.tick)
    const durationSec = Math.round((Date.now() - s.startedAt) / 100) / 10
    try { s.rec?.stop() } catch { /* sudah berhenti */ }
    const finish = () => {
      s.stream?.getTracks().forEach((t) => t.stop())
      const blob = s.chunks.length ? new Blob(s.chunks, { type: s.media?.mimeType || 'audio/webm' }) : null
      const blobUrl = blob && URL.createObjectURL(blob)
      setStatus('idle')
      resolve({ blob, blobUrl, durationSec, transcript: s.finals.join(' '), confidences: s.confidences, longPauses: s.longPauses, stt: s.sttOk, sttError: s.sttError ?? null })
    }
    // beri waktu hasil akhir STT dan potongan audio terakhir masuk
    setTimeout(() => {
      if (s.media && s.media.state !== 'inactive') { s.media.onstop = finish; s.media.stop() } else finish()
    }, 600)
  }), [])

  return { status, elapsed, liveText, error, start, stop, requestMic, support: recorderSupport() }
}
