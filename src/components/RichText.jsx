/** Menampilkan teks dengan penanda **tebal** sederhana (dipakai di soal dan materi). */
export default function RichText({ text, as: Tag = 'span', className }) {
  const parts = String(text ?? '').split(/(\*\*[^*]+\*\*)/g)
  return (
    <Tag className={className}>
      {parts.map((p, i) =>
        p.startsWith('**') && p.endsWith('**') ? <strong key={i} className="font-semibold text-brand-700 dark:text-brand-100">{p.slice(2, -2)}</strong> : p,
      )}
    </Tag>
  )
}
