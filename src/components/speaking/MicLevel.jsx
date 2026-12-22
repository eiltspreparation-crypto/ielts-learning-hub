import { useEffect, useRef, useState } from 'react'
import { AlertTriangle, CheckCircle2, Mic } from 'lucide-react'
import { isSilent, listMics, micErrorText, openMic, setPreferredMic, watchLevel } from '../../utils/mic'

/** Batang level suara. Skala akar agar suara pelan tetap terlihat. */
export function LevelBar({ level }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700" aria-hidden="true">
      <div className="h-2 rounded-full bg-emerald-500 transition-[width] duration-100" style={{ width: `${Math.min(100, Math.sqrt(level) * 100)}%` }} />
    </div>
  )
}

/** Tes mikrofon sebelum latihan: nama mikrofon, level suara langsung, dan pilihan bila ada beberapa. */
export default function MicCheck() {
  const [state, setState] = useState({ status: 'idle' }) // idle | opening | on | error
  const [level, setLevel] = useState(0)
  const [heard, setHeard] = useState(false)
  const [mics, setMics] = useState([])
  const live = useRef(null)

  const close = () => {
    live.current?.meter.stop()
    live.current?.stream.getTracks().forEach((t) => t.stop())
    live.current = null
  }
  const mounted = useRef(true)
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; close() } }, [])

  const open = async () => {
    close()
    setHeard(false); setLevel(0); setState({ status: 'opening' })
    try {
      const stream = await openMic()
      if (!mounted.current) { stream.getTracks().forEach((t) => t.stop()); return }
      const meter = watchLevel(stream, (l) => { setLevel(l); if (!isSilent(l)) setHeard(true) })
      live.current = { stream, meter }
      const track = stream.getAudioTracks()[0]
      setState({ status: 'on', label: track.label, id: track.getSettings().deviceId })
      setMics(await listMics())
    } catch (err) {
      if (mounted.current) setState({ status: 'error', name: err.name })
    }
  }

  if (state.status !== 'on') {
    return (
      <div className="space-y-2">
        <button type="button" className="btn-ghost border border-slate-200 dark:border-slate-700" onClick={open} disabled={state.status === 'opening'}><Mic size={16} /> {state.status === 'opening' ? 'Membuka mikrofon…' : 'Tes mikrofon'}</button>
        {state.status === 'error' && <p role="alert" className="flex items-start gap-1.5 text-sm text-amber-700 dark:text-amber-300"><AlertTriangle size={16} className="mt-0.5 shrink-0" /> {micErrorText(state.name)}</p>}
      </div>
    )
  }
  return (
    <div className="max-w-md space-y-2 rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-700">
      <p className="font-medium">Ucapkan beberapa kata. Batang hijau harus bergerak.</p>
      <LevelBar level={level} />
      <p aria-live="polite" className={heard ? 'flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300' : 'text-slate-600 dark:text-slate-300'}>
        {heard ? <><CheckCircle2 size={16} /> Suara terdengar. Mikrofon siap.</> : 'Belum ada suara. Bila tetap diam, ganti mikrofon atau lepas headset, lalu tes lagi.'}
      </p>
      {mics.length > 1 ? (
        <label className="block">Mikrofon
          <select value={state.id} onChange={(e) => { setPreferredMic(e.target.value); open() }} className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
            {mics.map((m) => <option key={m.deviceId} value={m.deviceId}>{m.label}</option>)}
          </select>
        </label>
      ) : state.label && <p className="text-xs text-slate-500 dark:text-slate-400">Mikrofon: {state.label}</p>}
      <button type="button" className="btn-ghost px-2" onClick={() => { close(); setState({ status: 'idle' }) }}>Selesai tes</button>
    </div>
  )
}
