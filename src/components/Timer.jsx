import { useEffect, useRef, useState } from 'react'
import { Play, Pause, RotateCcw, Clock } from 'lucide-react'
import { formatTime } from '../utils/timer'

const now = () => Date.now()
const leftUntil = (endAt) => Math.max(0, Math.ceil((endAt - now()) / 1000))

/**
 * Timer hitung mundur yang dapat dipakai ulang di semua modul.
 *
 * Sisa waktu selalu dihitung dari jam selesai (bukan dengan mengurangi 1 tiap detik), sehingga
 * tetap tepat walau tab berada di latar belakang, browser memperlambat timer, atau layar HP terkunci.
 *
 * Props:
 * - seconds: durasi (mode biasa).
 * - endAt: jam selesai (ms epoch) dari luar. Bila diisi, timer terkunci: tanpa jeda dan ulang
 *   (dipakai tes penuh dan mock test; endAt disimpan agar tetap berjalan setelah halaman dimuat ulang).
 * - autoStart, onComplete (dipanggil sekali saat waktu habis), stopped (hentikan timer),
 *   compact, allowReset, allowPause, onTick(sisaDetik).
 */
export default function Timer({ seconds = 0, endAt: fixedEnd = null, autoStart = false, onComplete, stopped = false, compact = false, allowReset = true, allowPause = true, onTick }) {
  const locked = fixedEnd != null
  // Mode biasa: endAt saat berjalan, pausedLeft saat dijeda
  const [clock, setClock] = useState(() => (autoStart ? { endAt: now() + seconds * 1000, pausedLeft: null } : { endAt: null, pausedLeft: seconds }))
  const endAt = locked ? fixedEnd : clock.endAt
  const running = locked || clock.endAt != null
  const [left, setLeft] = useState(() => (endAt != null ? leftUntil(endAt) : clock.pausedLeft))
  const doneRef = useRef(onComplete)
  const tickRef = useRef(onTick)
  const firedRef = useRef(false)
  useEffect(() => {
    doneRef.current = onComplete
    tickRef.current = onTick
  }, [onComplete, onTick])

  // Hitung ulang dari jam selesai: beberapa kali per detik dan setiap kali tab kembali terlihat
  useEffect(() => {
    if (!running || stopped || endAt == null) return undefined
    const update = () => setLeft(leftUntil(endAt))
    update()
    const id = setInterval(update, 250)
    document.addEventListener('visibilitychange', update)
    window.addEventListener('focus', update)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', update)
      window.removeEventListener('focus', update)
    }
  }, [running, stopped, endAt])

  useEffect(() => {
    tickRef.current?.(left)
  }, [left])

  // Panggil onComplete tepat sekali ketika waktu habis
  useEffect(() => {
    if (left === 0 && !firedRef.current && !stopped) {
      firedRef.current = true
      doneRef.current?.()
    }
  }, [left, stopped])

  const toggle = () => setClock((c) => (c.endAt != null
    ? { endAt: null, pausedLeft: leftUntil(c.endAt) }
    : { endAt: now() + (c.pausedLeft ?? left) * 1000, pausedLeft: null }))
  const reset = () => {
    firedRef.current = false
    setClock({ endAt: null, pausedLeft: seconds })
    setLeft(seconds)
  }

  const warn = left <= 60
  const announce = left % 60 === 0 || left === 30 || left === 10
  return (
    <div className="inline-flex items-center gap-1.5">
      {compact && <Clock size={16} className={warn ? 'text-rose-600' : 'text-slate-500'} />}
      <span className={`font-mono font-semibold tabular-nums ${compact ? 'text-base' : 'text-2xl'} ${warn ? 'text-rose-600' : ''}`} role="timer" aria-label={`Sisa waktu ${formatTime(left)}`}>
        {formatTime(left)}
      </span>
      {/* Pembaca layar hanya diberi tahu tiap menit (dan 30/10 detik terakhir), bukan setiap detik */}
      <span className="sr-only" aria-live="polite">{announce && !stopped ? `Sisa waktu ${formatTime(left)}` : ''}</span>
      {!locked && allowPause && !stopped && (
        <button type="button" className="btn-ghost p-1.5" onClick={toggle} disabled={left === 0} aria-label={running ? 'Jeda timer' : 'Mulai timer'}>
          {running ? <Pause size={16} /> : <Play size={16} />}
        </button>
      )}
      {!locked && allowReset && !stopped && (
        <button type="button" className="btn-ghost p-1.5" onClick={reset} aria-label="Ulangi timer">
          <RotateCcw size={16} />
        </button>
      )}
    </div>
  )
}
