import { useState } from 'react'
import { Copy, Check, Mail, MessageCircle, Share2 } from 'lucide-react'

/** Menampilkan tautan berbagi + tombol salin, WhatsApp, email, dan share bawaan perangkat. */
export default function ShareLinkBox({ url, subject, message }) {
  const [copied, setCopied] = useState(false)
  const full = `${message}\n\n${url}`
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
    } catch {
      // Cadangan untuk browser tanpa Clipboard API: pilih teks agar bisa disalin manual
      document.getElementById('share-url')?.select()
      document.execCommand?.('copy')
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  const nativeShare = () => navigator.share({ title: subject, text: message, url }).catch(() => {})

  return (
    <div className="space-y-2">
      <label htmlFor="share-url" className="sr-only">Tautan</label>
      <textarea id="share-url" readOnly value={url} rows={3} onFocus={(e) => e.target.select()}
        className="w-full resize-none break-all rounded-xl border border-slate-300 bg-slate-50 p-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-800/60" />
      <p className="text-xs text-slate-500 dark:text-slate-400">Panjang tautan {url.length.toLocaleString('id-ID')} karakter. Isi jawaban ada di dalam tautan, jadi tidak ada data yang dikirim ke server.</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn-primary" onClick={copy}>{copied ? <Check size={16} /> : <Copy size={16} />} {copied ? 'Tersalin' : 'Salin tautan'}</button>
        <a className="btn-ghost border border-slate-300 dark:border-slate-700" href={`https://wa.me/?text=${encodeURIComponent(full)}`} target="_blank" rel="noreferrer"><MessageCircle size={16} /> WhatsApp</a>
        <a className="btn-ghost border border-slate-300 dark:border-slate-700" href={`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(full)}`}><Mail size={16} /> Email</a>
        {typeof navigator !== 'undefined' && navigator.share && (
          <button type="button" className="btn-ghost border border-slate-300 dark:border-slate-700" onClick={nativeShare}><Share2 size={16} /> Bagikan</button>
        )}
      </div>
    </div>
  )
}
