import { GraduationCap, UserRound, Sparkles } from 'lucide-react'
import { SOURCE_LABEL } from '../utils/assessment'

const STYLE = {
  teacher: ['bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200', GraduationCap],
  mixed: ['bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200', GraduationCap],
  ai: ['bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-100', Sparkles],
  mixed_ai: ['bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-100', Sparkles],
  self: ['bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300', UserRound],
}

/** Label asal nilai Writing/Speaking. Tidak menampilkan apa pun untuk skill berkunci jawaban. */
export default function SourceBadge({ source }) {
  if (!STYLE[source]) return null
  const [cls, Icon] = STYLE[source]
  return <span className={`badge ${cls}`}><Icon size={12} className="mr-1 shrink-0" />{SOURCE_LABEL[source]}</span>
}
