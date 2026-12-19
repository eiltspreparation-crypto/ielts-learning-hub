import { useEffect, useRef, useState } from 'react'
import { Play, Pause, RotateCcw, Clock } from 'lucide-react'
import { formatTime } from '../utils/timer'

/**
 * Timer hitung mundur yang dapat dipakai ulang di semua modul.
 * Props: seconds (durasi), autoStart, onComplete (dipanggil sekali saat waktu habis),
 * stopped (hentikan timer, mis. setelah jawaban dikirim), compact, allowReset.
 */
export default function Timer({ seconds, autoStart = false, onComplete, stopped = false, compact = false, allowReset = true }) {
  const [left, setLeft] = useState(seconds)
  const [running, setRunning] = useState(autoStart)
  const doneRef = useRef(onComplete)
  const firedRef = useRef(false)
  useEffect(() => {
    doneRef.current = onComplete
  }, [onComplete])

  const active = running && !stopped && left > 0
  useEffect(() => {
    if (!active) return
    const id = setInterval(() => setLeft((t) => Math.max(0, t - 1)), 1000)
    return () => clearInterval(id)
  }, [active])

  // Panggil onComplete tepat sekali ketika waktu habis
  useEffect(() => {
    if (left === 0 && !firedRef.current && !stopped) {
      firedRef.current = true
      doneRef.current?.()
    }
  }, [left, stopped])

  const warn = left <= 60
  return (
    <div className="inline-flex items-center gap-1.5">
      {compact && <Clock size={16} className={warn ? 'text-rose-600' : 'text-slate-500'} />}
      <span
        className={`font-mono font-semibold tabular-nums ${compact ? 'text-base' : 'text-2xl'} ${warn ? 'text-rose-600' : ''}`}
        role="timer"
        aria-label={`Sisa waktu ${formatTime(left)}`}
      >
        {formatTime(left)}
      </span>
      {!stopped && (
        <button type="button" className="btn-ghost p-1.5" onClick={() => setRunning((r) => !r)} disabled={left === 0} aria-label={running ? 'Jeda timer' : 'Mulai timer'}>
          {running ? <Pause size={16} /> : <Play size={16} />}
        </button>
      )}
      {allowReset && !stopped && (
        <button type="button" className="btn-ghost p-1.5" onClick={() => { setRunning(false); setLeft(seconds); firedRef.current = false }} aria-label="Ulangi timer">
          <RotateCcw size={16} />
        </button>
      )}
    </div>
  )
}
