import { useCallback, useEffect, useRef, useState } from 'react'
import { isSilent, openMic, watchLevel } from '../utils/mic.js'

/** Waktu tunggu maksimal untuk hasil akhir Speech-to-Text setelah berhenti merekam. */
const STT_WAIT_MS = 2500
/** Tanpa hasil apa pun selama ini, pengguna diberi tahu bahwa transkrip tidak berjalan. */
const STT_SILENT_MS = 12000
/** Peringatkan bila mikrofon belum menangkap suara sama sekali setelah selama ini. */
const QUIET_AFTER_MS = 5000

/** Penyebab transkrip gagal, dalam bahasa pengguna. */
const STT_REASON = {
  network: 'layanan pengenalan suara browser tidak bisa dihubungi',
  'not-allowed': 'browser tidak mengizinkan pengenalan suara',
  'service-not-allowed': 'browser ini tidak menyediakan layanan pengenalan suara',
  'audio-capture': 'pengenalan suara tidak bisa memakai mikrofon',
  'language-not-supported': 'bahasa Inggris tidak didukung pengenalan suara browser ini',
  silent: 'browser tidak mengirim hasil apa pun',
}
export const sttReason = (code) => STT_REASON[code] ?? 'pengenalan suara browser gagal dijalankan'

const SpeechRecognition = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : undefined

/**
 * Android memberi mikrofon ke satu pemakai saja: selama halaman merekam, pengenalan suara tidak menerima suara dan diam tanpa galat.
 * Chrome di tablet Android sering menyamar sebagai desktop Linux, jadi layar sentuh sebagai penunjuk utama ikut diperiksa.
 */
export function isAndroid(nav = globalThis.navigator, coarse = () => globalThis.matchMedia?.('(pointer: coarse)').matches) {
  const ua = nav?.userAgent ?? ''
  if (/Android/i.test(ua)) return true
  return /Linux/i.test(ua) && nav.maxTouchPoints > 0 && Boolean(coarse())
}

export const recorderSupport = () => ({
  media: typeof window !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof window.MediaRecorder !== 'undefined',
  stt: !!SpeechRecognition,
  sttWhileRecording: !!SpeechRecognition && !isAndroid(),
})

/**
 * Perekam jawaban Speaking: MediaRecorder (audio, hanya di memori) + Web Speech API (transkrip).
 * Keduanya opsional: tanpa mikrofon tetap bisa berlatih dengan timer; tanpa STT tetap ada rekaman.
 * Bila perangkat tidak bisa menjalankan keduanya bersamaan, rekaman didahulukan dan transkrip dibuat AI sesudahnya.
 * stop() mengembalikan { blob, blobUrl, durationSec, transcript, confidences, longPauses, stt, sttError, silent, interrupted, micLabel }.
 * silent: rekaman ada tetapi tidak berisi suara. interrupted: mikrofon terputus di tengah rekaman.
 */
export function useSpeechRecorder({ lang = 'en-GB', longPauseSec = 3 } = {}) {
  const [status, setStatus] = useState('idle') // idle | starting (menunggu mikrofon) | recording
  const [elapsed, setElapsed] = useState(0)
  const [liveText, setLiveText] = useState('')
  const [error, setError] = useState(null) // nama galat getUserMedia
  const [mic, setMic] = useState({ label: '', level: 0, quiet: false, lost: false })
  const [sttError, setSttError] = useState(null)
  const r = useRef({})

  const cleanup = useCallback(() => {
    const s = r.current
    clearInterval(s.tick)
    clearTimeout(s.silentTimer)
    s.meter?.stop()
    s.active = false
    try { s.rec?.abort() } catch { /* sudah berhenti */ }
    s.stream?.getTracks().forEach((t) => t.stop())
    s.stream = null
  }, [])
  useEffect(() => cleanup, [cleanup])

  const start = useCallback(async () => {
    cleanup()
    const s = (r.current = { finals: [], confidences: [], longPauses: 0, chunks: [], active: true, startedAt: Date.now(), lastHeard: null, sttOk: false, interim: '', failures: 0, viaTrack: true })
    setElapsed(0); setLiveText(''); setSttError(null); setError(null); setStatus('starting')
    setMic({ label: '', level: 0, quiet: false, lost: false })

    if (recorderSupport().media) {
      try {
        const stream = await openMic()
        if (!s.active) { stream.getTracks().forEach((t) => t.stop()); return }
        s.stream = stream
        const track = stream.getAudioTracks()[0]
        s.micLabel = track.label
        track.onended = () => { if (s.active) { s.interrupted = true; setMic((m) => ({ ...m, level: 0, lost: true })) } }
        s.media = new MediaRecorder(s.stream)
        s.media.ondataavailable = (e) => e.data.size && s.chunks.push(e.data)
        s.media.start()
        s.meter = watchLevel(stream, (level) => {
          const now = Date.now()
          if (now - (s.shownAt ?? 0) < 120) return
          s.shownAt = now
          setMic((m) => ({ ...m, level, quiet: now - s.startedAt > QUIET_AFTER_MS && isSilent(s.meter.peak()) }))
        })
        setMic((m) => ({ ...m, label: track.label }))
      } catch (err) {
        setError(err.name || 'Error')
      }
    }
    if (!s.active) return
    // Waktu dihitung setelah mikrofon siap: headset Bluetooth bisa butuh beberapa detik untuk tersambung
    s.startedAt = Date.now()
    s.tick = setInterval(() => setElapsed(Math.floor((Date.now() - s.startedAt) / 1000)), 250)
    setStatus('recording')

    if (SpeechRecognition && (!s.stream || recorderSupport().sttWhileRecording)) {
      const rec = new SpeechRecognition()
      rec.lang = lang
      rec.continuous = true
      rec.interimResults = true
      const fail = (code) => { s.sttError = code; setSttError(code) }
      rec.onresult = (e) => {
        const now = Date.now()
        if (s.sttError === 'silent') { s.sttError = null; setSttError(null) }
        if (s.lastHeard && now - s.lastHeard > longPauseSec * 1000) s.longPauses += 1
        s.lastHeard = now
        s.sttOk = true
        let interim = ''
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const res = e.results[i]
          if (res.isFinal) { s.finals.push(res[0].transcript.trim()); s.confidences.push(res[0].confidence) }
          else interim += res[0].transcript
        }
        s.interim = interim.trim()
        setLiveText(`${s.finals.join(' ')} ${interim}`.trim())
      }
      // Pengenalan suara biasanya memakai mikrofon bawaan sistem, yang bisa berbeda dari mikrofon yang direkam.
      // Karena itu trek rekaman diberikan langsung (Chrome terbaru); browser lama mengabaikan argumen ini.
      const listen = () => {
        const track = s.viaTrack ? s.stream?.getAudioTracks()[0] : null
        if (track) {
          try { rec.start(track); return } catch (err) { if (err.name === 'InvalidStateError' && s.listening) return }
          s.viaTrack = false
        }
        rec.start()
      }
      rec.onstart = () => { s.listening = true }
      rec.onerror = (e) => {
        if (e.error === 'aborted') return
        // Bila satu cara gagal sebelum ada hasil, coba sekali lagi dengan cara satunya
        s.failures += 1
        if (!s.sttOk) s.viaTrack = !s.viaTrack
        if (e.error !== 'no-speech' && (s.sttOk || s.failures > 1)) fail(e.error)
      }
      // Chrome menghentikan pengenalan setelah hening; mulai lagi selama masih merekam
      rec.onend = () => {
        // Ucapan terakhir yang belum sempat menjadi hasil akhir tetap disimpan
        if (s.interim) { s.finals.push(s.interim); s.interim = '' }
        s.listening = false
        if (s.active && (!s.sttError || s.sttError === 'silent')) try { listen() } catch { fail('start') }
        if (!s.active) s.sttDone?.()
      }
      s.rec = rec
      try { listen() } catch { fail('start') }
      s.silentTimer = setTimeout(() => { if (s.active && !s.sttOk && !s.sttError) fail('silent') }, STT_SILENT_MS)
    }
  }, [cleanup, lang, longPauseSec])

  const stop = useCallback(() => new Promise((resolve) => {
    const s = r.current
    if (!s.active) return resolve(null)
    s.active = false
    clearInterval(s.tick)
    clearTimeout(s.silentTimer)
    const peak = s.meter?.peak() ?? null
    s.meter?.stop()
    const durationSec = Math.round((Date.now() - s.startedAt) / 100) / 10
    const sttEnded = !s.rec || s.sttError ? null : new Promise((done) => { s.sttDone = done; setTimeout(done, STT_WAIT_MS) })
    try { s.rec?.stop() } catch { s.sttDone?.() }
    const audioEnded = new Promise((done) => {
      if (!s.media || s.media.state === 'inactive') return done()
      s.media.onstop = done
      s.media.stop()
    })
    Promise.all([sttEnded, audioEnded]).then(() => {
      if (s.interim) { s.finals.push(s.interim); s.interim = '' }
      s.stream?.getTracks().forEach((t) => t.stop())
      const blob = s.chunks.length ? new Blob(s.chunks, { type: s.media?.mimeType || 'audio/webm' }) : null
      const blobUrl = blob && URL.createObjectURL(blob)
      setStatus('idle')
      resolve({ blob, blobUrl, durationSec, transcript: s.finals.join(' '), confidences: s.confidences, longPauses: s.longPauses, stt: s.sttOk, sttError: s.sttError ?? null, silent: Boolean(blob) && isSilent(peak), interrupted: Boolean(s.interrupted), micLabel: s.micLabel ?? '' })
    })
  }), [])

  return { status, elapsed, liveText, error, mic, sttError, start, stop, support: recorderSupport() }
}
