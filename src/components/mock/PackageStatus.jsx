import { Loader2, RotateCcw } from 'lucide-react'

/** Tampilan saat isi paket sedang dimuat atau gagal dimuat (mis. offline). */
export default function PackageStatus({ error, onRetry }) {
  if (!error) return <div className="card flex items-center gap-2 text-sm" role="status"><Loader2 size={18} className="animate-spin text-brand-600" /> Memuat soal…</div>
  return (
    <div className="card space-y-3" role="alert">
      <p className="text-sm">Soal paket ini gagal dimuat. Periksa koneksi internet lalu coba lagi.</p>
      <button type="button" className="btn-primary" onClick={onRetry}><RotateCcw size={16} /> Coba lagi</button>
    </div>
  )
}
