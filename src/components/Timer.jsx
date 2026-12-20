import { useEffect, useRef, useState } from 'react'
import { Play, Pause, RotateCcw } from 'lucide-react'
import { formatTime } from '../utils/timer'

/**
 * Timer hitung mundur yang dapat dipakai ulang di semua modul.
 * Props: seconds (durasi), autoStart, onComplete, compact
 */
export default function Timer({ seconds, autoStart = false, onComplete, compact = false }) {
  const [left, setLeft] = useState(seconds)
  const [running, setRunning] = useState(autoStart)
  const doneRef = useRef(onComplete)
  useEffect(() => {
    doneRef.current = onComplete
  }, [onComplete])

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => {
      setLeft((t) => {
        if (t <= 1) {
          clearInterval(id)
          setRunning(false)
          doneRef.current?.()
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(id)
  }, [running])

  const warn = left <= 60 && left > 0
  return (
    <div className="inline-flex items-center gap-2">
      <span
        className={`font-mono font-semibold tabular-nums ${compact ? 'text-base' : 'text-2xl'} ${
          warn ? 'text-rose-600' : ''
        }`}
        role="timer"
        aria-live="off"
      >
        {formatTime(left)}
      </span>
      <button className="btn-ghost p-2" onClick={() => setRunning((r) => !r)} disabled={left === 0} aria-label={running ? 'Jeda' : 'Mulai'}>
        {running ? <Pause size={16} /> : <Play size={16} />}
      </button>
      <button className="btn-ghost p-2" onClick={() => { setRunning(false); setLeft(seconds) }} aria-label="Ulangi">
        <RotateCcw size={16} />
      </button>
    </div>
  )
}
