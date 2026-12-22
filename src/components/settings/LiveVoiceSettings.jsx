import { useState } from 'react'
import { Download, Loader2, Play, Trash2, Volume2 } from 'lucide-react'
import { KOKORO_SIZE_MB, cancelInstall, installKokoro, kokoroInfo, removeKokoro, sayLive } from '../../utils/liveVoice'
import { TTS_VOICES } from '../../utils/tts'

const SAMPLE = "That's a good example. Why do you think some people disagree?"

/** Unduhan opsional suara Kokoro untuk tanggapan penguji AI. */
export default function LiveVoiceSettings() {
  const [info, setInfo] = useState(kokoroInfo)
  const [progress, setProgress] = useState(null) // 0–1 selama mengunduh
  const [error, setError] = useState('')
  const [playing, setPlaying] = useState(false)

  const install = async () => {
    setError(''); setProgress(0)
    try { setInfo(await installKokoro(setProgress)) } catch (err) {
      if (err.message !== 'Dibatalkan') setError('Suara Kokoro gagal dipasang. Periksa koneksi internet dan ruang penyimpanan, lalu coba lagi.')
    }
    setProgress(null)
  }
  const test = async () => { setPlaying(true); await sayLive(SAMPLE, 'isabella'); setPlaying(false) }
  const remove = async () => { await removeKokoro(); setInfo(null) }

  return (
    <div className="card space-y-3">
      <div>
        <h2 className="flex items-center gap-2 font-semibold"><Volume2 size={18} className="text-brand-600" /> Suara tanggapan penguji AI</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Dalam percakapan dengan penguji AI, tanggapan dibacakan suara browser agar langsung terdengar. Di perangkat yang cepat, Anda bisa mengunduh suara {Object.values(TTS_VOICES).map((v) => v.label).join(' dan ')}.
        </p>
      </div>
      {progress != null ? (
        <div className="flex flex-wrap items-center gap-3 text-sm" aria-live="polite">
          <Loader2 size={18} className="animate-spin text-brand-600" />
          {progress < 1 ? `Mengunduh suara… ${Math.round(progress * 100)}%` : 'Mengukur kecepatan di perangkat ini…'}
          <button type="button" className="btn-ghost px-2" onClick={cancelInstall}>Batal</button>
        </div>
      ) : info ? (
        <>
          <p className="text-sm">Suara Kokoro terpasang di perangkat ini. {info.ratio <= 1
            ? 'Perangkat ini cukup cepat untuk memakainya.'
            : `Perangkat ini perlu sekitar ${Math.ceil(info.ratio * 5)} detik untuk membuat 5 detik suara, jadi tanggapan akan tertunda. Hapus bila terasa lambat.`}</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-primary" onClick={test} disabled={playing}>{playing ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} />} Coba suara</button>
            <button type="button" className="btn-ghost" onClick={remove}><Trash2 size={16} /> Hapus dari perangkat</button>
          </div>
        </>
      ) : (
        <button type="button" className="btn-ghost border border-slate-300 dark:border-slate-700" onClick={install}><Download size={16} /> Unduh suara Kokoro (sekitar {KOKORO_SIZE_MB} MB)</button>
      )}
      {error && <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">{error}</p>}
    </div>
  )
}
