import { useEffect, useState } from 'react'
import { Headphones, FileText } from 'lucide-react'
import AudioPlayer from '../test/AudioPlayer'
import { audioExists } from '../../utils/audio'
import { trackPath } from '../../utils/course'

/**
 * Satu rekaman materi. Bila file MP3 di public/audio/course/ tidak bisa dimuat (misalnya offline), naskahnya dibacakan suara browser.
 * locked = naskah disembunyikan sampai latihan diperiksa.
 */
export default function CourseTrack({ id, track, locked = false }) {
  const [recorded, setRecorded] = useState(true)
  const src = trackPath(id)
  useEffect(() => {
    let alive = true
    audioExists(src).then((ok) => alive && setRecorded(ok))
    return () => { alive = false }
  }, [src])

  return (
    <div className="space-y-2 rounded-xl border border-brand-100 bg-brand-50/50 p-3 dark:border-brand-500/20 dark:bg-brand-500/5">
      <p className="flex items-center gap-2 text-sm font-semibold"><Headphones size={16} className="shrink-0 text-brand-600" /> {track.title ?? `Track ${id}`}</p>
      <AudioPlayer src={src} transcript={track.lines} />
      {!recorded && <p className="text-xs text-slate-600 dark:text-slate-300">Rekaman belum bisa dimuat. Sementara itu, naskahnya dibacakan suara browser.</p>}
      {locked ? <p className="text-xs text-slate-500 dark:text-slate-400">Naskah terbuka setelah jawaban diperiksa.</p> : (
        <details className="text-sm">
          <summary className="flex cursor-pointer items-center gap-1.5 font-medium text-brand-700 dark:text-brand-100"><FileText size={14} /> Lihat naskah</summary>
          <div className="mt-2 space-y-1.5" lang="en">
            {track.lines.map((l, i) => <p key={i}>{track.lines.some((x) => x.speaker !== l.speaker) && <strong>{l.speaker}: </strong>}{l.text}</p>)}
          </div>
        </details>
      )}
    </div>
  )
}
