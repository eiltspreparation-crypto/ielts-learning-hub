import { LEVELS } from '../data/schema'

const TONE = {
  beginner: 'bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-200',
  intermediate: 'bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-200',
  upper_intermediate: 'bg-blue-100 text-blue-800 dark:bg-blue-500/25 dark:text-blue-100',
  advanced: 'bg-blue-600 text-white dark:bg-blue-500 dark:text-white',
}

/** Label level Beginner → Advanced beserta perkiraan band. */
export default function LevelBadge({ level, showBand = false }) {
  const def = LEVELS[level]
  if (!def) return null
  return (
    <span className={`badge ${TONE[level]}`} title={`Perkiraan band ${def.bandRange.join('–')}`}>
      {def.label}{showBand && ` · Band ${def.bandRange.join('–')}`}
    </span>
  )
}
