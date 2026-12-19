import { Link } from 'react-router-dom'
import { Construction, ArrowLeft } from 'lucide-react'
import { MODULES, COLOR_CLASSES } from '../data/modules'

/** Halaman sementara untuk modul yang dibangun di tahap berikutnya. */
export default function ComingSoon({ moduleKey, features = [] }) {
  const mod = MODULES.find((m) => m.key === moduleKey)
  const Icon = mod.icon
  return (
    <div className="mx-auto max-w-3xl">
      <div className="card text-center">
        <span className={`mx-auto grid h-14 w-14 place-items-center rounded-2xl ${COLOR_CLASSES[mod.color]}`}>
          <Icon size={28} />
        </span>
        <h2 className="mt-4 text-xl font-bold">{mod.label}</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{mod.description}</p>
        <span className="badge mt-4 gap-1 bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
          <Construction size={14} /> Segera hadir
        </span>
        {features.length > 0 && (
          <ul className="mx-auto mt-6 grid max-w-xl gap-2 text-left text-sm sm:grid-cols-2">
            {features.map((f) => (
              <li key={f} className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800">{f}</li>
            ))}
          </ul>
        )}
        <Link to="/" className="btn-ghost mt-6"><ArrowLeft size={16} /> Kembali ke Dashboard</Link>
      </div>
    </div>
  )
}
