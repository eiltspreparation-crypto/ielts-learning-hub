import { AlertTriangle, CheckCircle2 } from 'lucide-react'

/** Hasil cek kesesuaian topik. criterion = nama kriteria yang dibatasi, cap = band maksimalnya. */
export default function TopicMatchNotice({ match, criterion, cap }) {
  if (!match) return null
  const where = match.part ? ` Part ${match.part}` : ''
  if (match.status === 'ok') {
    return (
      <p className="flex items-start gap-2 text-sm">
        <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-600" />
        <span><strong>Kesesuaian topik:</strong> kata kunci soal ditemukan ({match.matched.length} dari {match.matched.length + match.missing.length}). Cek ini hanya mencocokkan kata, bukan menilai isi.</span>
      </p>
    )
  }
  const off = match.status === 'off'
  return (
    <div role="alert" className={`rounded-xl border p-3 text-sm ${off ? 'border-rose-200 bg-rose-50 dark:border-rose-500/30 dark:bg-rose-500/10' : 'border-amber-200 bg-amber-50 dark:border-amber-500/30 dark:bg-amber-500/10'}`}>
      <p className="mb-1 flex items-center gap-1.5 font-semibold"><AlertTriangle size={16} /> {off ? `Jawaban${where} tampaknya melenceng dari topik` : `Kaitan jawaban${where} dengan topik masih lemah`}</p>
      <p>
        Kata kunci soal yang belum muncul: {match.missing.slice(0, 8).join(', ')}.{' '}
        {off ? <>Nilai {criterion} dibatasi maksimal {cap.toFixed(1)}. Bila menurut Anda jawaban sudah sesuai, minta guru menilainya.</> : 'Nilai tidak dibatasi, tetapi baca ulang soalnya dan pastikan semua bagian dijawab.'}
      </p>
    </div>
  )
}
