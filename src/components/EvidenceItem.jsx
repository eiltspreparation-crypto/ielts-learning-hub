import { useState } from 'react'
import { CheckCircle2, Circle, X } from 'lucide-react'

/**
 * Satu poin penilaian diri yang harus disertai bukti:
 * pilih bagian jawaban → bandingkan dengan contoh → konfirmasi.
 *
 * units: [{ id, label?, text, audio?, used? }] bagian jawaban yang bisa dipilih.
 * modelFor(unit): { label, text } contoh pembanding, atau null.
 * value: unit yang sudah dikonfirmasi, atau undefined.
 */
export default function EvidenceItem({ item, units, unitName, modelFor, value, onChange, onCompare }) {
  const [open, setOpen] = useState(false)
  const [picked, setPicked] = useState(null)
  const close = () => { setOpen(false); setPicked(null) }
  const choose = (u) => { setPicked(u); onCompare?.() }
  const model = picked ? modelFor(picked) : null

  return (
    <div className="text-sm">
      <button type="button" className="flex w-full items-start gap-2 text-left" aria-expanded={open} aria-pressed={Boolean(value)}
        onClick={() => { if (value) { onChange(undefined); close() } else if (open) close(); else setOpen(true) }}>
        {value ? <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-600" /> : <Circle size={18} className="mt-0.5 shrink-0 text-slate-400" />}
        <span>
          {item.text}
          {item.cap && !value && <span className="ml-1 text-xs font-medium text-rose-700 dark:text-rose-300">(bila tidak, maks. {item.cap})</span>}
          {!value && !open && <span className="ml-1 text-xs font-medium text-brand-700 underline dark:text-brand-200">Pilih bukti</span>}
          {value && <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">Bukti: “{value.text.length > 110 ? `${value.text.slice(0, 110)}…` : value.text}” · tekan untuk membatalkan</span>}
        </span>
      </button>

      {open && !value && (
        <div className="ml-6 mt-2 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/60">
          <div className="flex items-start justify-between gap-2">
            <p className="font-medium">{picked ? 'Bandingkan, lalu putuskan' : item.hint ?? `Pilih ${unitName} yang menunjukkan hal ini`}</p>
            <button type="button" onClick={close} aria-label="Tutup"><X size={16} /></button>
          </div>
          {!picked ? (
            units.length ? (
              <ul className="max-h-60 space-y-1 overflow-y-auto">
                {units.map((u) => (
                  <li key={u.id}>
                    <button type="button" disabled={u.used} onClick={() => choose(u)}
                      className="w-full rounded-lg border border-slate-200 bg-white p-2 text-left hover:border-brand-400 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900">
                      {u.label && <span className="block text-xs font-medium text-slate-500 dark:text-slate-400">{u.label}</span>}
                      {u.text}
                      {u.used && <span className="block text-xs text-slate-500">Sudah dipakai untuk 2 poin lain</span>}
                    </button>
                  </li>
                ))}
              </ul>
            ) : <p>Tidak ada {unitName} yang bisa dijadikan bukti.</p>
          ) : (
            <>
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Jawaban Anda</p>
                <p>{picked.text}</p>
                {picked.audio && <audio controls src={picked.audio} className="mt-1 h-9 w-full" />}
              </div>
              {model ? (
                <div className="max-h-48 overflow-y-auto rounded-lg bg-brand-50/70 p-2 dark:bg-slate-900">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{model.label}</p>
                  <p className="whitespace-pre-line">{model.text}</p>
                </div>
              ) : <p className="text-xs text-slate-500 dark:text-slate-400">Soal ini belum punya contoh jawaban. Nilai bukti Anda dengan kriteria di atas.</p>}
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn-primary px-3 py-1.5" onClick={() => { onChange(picked); close() }}>Ya, sudah terpenuhi</button>
                <button type="button" className="btn-ghost px-3 py-1.5" onClick={close}>Belum</button>
                <button type="button" className="btn-ghost px-3 py-1.5" onClick={() => setPicked(null)}>Pilih {unitName} lain</button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
