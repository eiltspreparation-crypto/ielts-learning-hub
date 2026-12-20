import { Flag } from 'lucide-react'

const isFilled = (v) => (Array.isArray(v) ? v.length > 0 : String(v ?? '').trim() !== '')

/**
 * Bar navigasi nomor soal ala IELTS berbasis komputer: lihat soal yang sudah/belum dijawab
 * atau ditandai, lalu lompat langsung ke nomornya (termasuk di passage/part lain).
 */
export default function QuestionNavigator({ blocks, active, answers, results, flags, onGo, skill }) {
  const done = Boolean(results)
  return (
    <nav aria-label="Navigasi soal" className="card space-y-2 py-3 lg:sticky lg:bottom-2 lg:z-10 lg:bg-white/95 lg:backdrop-blur lg:dark:bg-slate-900/95">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
        <span className="font-semibold text-slate-700 dark:text-slate-200">Navigasi soal</span>
        {!done ? (
          <>
            <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-brand-600" /> dijawab</span>
            <span className="flex items-center gap-1"><span className="h-3 w-3 rounded border border-slate-300 dark:border-slate-600" /> belum</span>
            <span className="flex items-center gap-1"><Flag size={12} className="text-amber-500" fill="currentColor" /> ditandai ({flags.size})</span>
          </>
        ) : (
          <>
            <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-emerald-600" /> benar</span>
            <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-rose-500" /> salah</span>
          </>
        )}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-2">
        {blocks.map((b, bi) => (
          <div key={b.id} className="flex flex-wrap items-center gap-1">
            <span className={`mr-1 text-xs font-semibold ${bi === active ? 'text-brand-700 dark:text-brand-200' : 'text-slate-500'}`}>{skill === 'listening' ? `Part ${b.part}` : `P${b.number}`}</span>
            {b.groups.flatMap((g) => g.questions).map((q) => {
              const label = q.numbers ? `${q.numbers[0]}–${q.numbers.at(-1)}` : q.number
              const filled = isFilled(answers[q.id])
              const r = results?.[q.id]
              const cls = done
                ? r?.correct ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-rose-500 bg-rose-500 text-white'
                : filled ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 hover:border-brand-400 dark:border-slate-600'
              return (
                <button key={q.id} type="button" onClick={() => onGo(bi, q.id)}
                  aria-label={`Soal ${label}${filled ? ', dijawab' : ', belum dijawab'}${flags.has(q.id) ? ', ditandai' : ''}`}
                  className={`relative h-8 min-w-8 rounded-md border px-1 text-xs font-semibold tabular-nums ${cls}`}>
                  {label}
                  {!done && flags.has(q.id) && <Flag size={10} className="absolute -right-1 -top-1 text-amber-500" fill="currentColor" />}
                </button>
              )
            })}
          </div>
        ))}
      </div>
    </nav>
  )
}
