import { useRef } from 'react'
import { Highlighter, Eraser, AArrowDown, AArrowUp } from 'lucide-react'
import { mergeRanges, segmentText } from '../../utils/highlight'

const offsetIn = (container, node, offset) => {
  const r = document.createRange()
  r.selectNodeContents(container)
  r.setEnd(node, offset)
  return r.toString().length
}

const SIZES = ['text-sm', 'text-[15px]', 'text-base', 'text-lg']

/**
 * Teks bacaan dengan fitur ala IELTS berbasis komputer: blok teks lalu tekan Highlight
 * (atau aktifkan highlight otomatis), klik bagian berwarna untuk menghapusnya, dan atur ukuran huruf.
 */
export default function PassageHighlighter({ passage, highlights = {}, onChange, fontSize = 1, onFontSize, auto = false, onAuto, readOnly = false }) {
  const ref = useRef(null)

  const apply = () => {
    const sel = window.getSelection()
    if (!sel || sel.isCollapsed || !ref.current) return
    const range = sel.getRangeAt(0)
    const next = { ...highlights }
    let changed = false
    ref.current.querySelectorAll('[data-para]').forEach((span) => {
      if (!range.intersectsNode(span)) return
      const len = span.textContent.length
      const start = span.contains(range.startContainer) ? offsetIn(span, range.startContainer, range.startOffset) : 0
      const end = span.contains(range.endContainer) ? offsetIn(span, range.endContainer, range.endOffset) : len
      if (end - start < 1) return
      const i = span.dataset.para
      next[i] = mergeRanges([...(next[i] ?? []), [Math.max(0, start), Math.min(len, end)]])
      changed = true
    })
    sel.removeAllRanges()
    if (changed) onChange(next)
  }

  const remove = (i, start) => {
    if (readOnly) return
    const next = { ...highlights, [i]: (highlights[i] ?? []).filter(([s, e]) => !(start >= s && start < e)) }
    onChange(next)
  }

  const count = Object.values(highlights).reduce((n, r) => n + r.length, 0)

  return (
    <div className="space-y-3">
      {!readOnly && (
        <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 pb-2 text-sm dark:border-slate-700">
          <button type="button" className="btn-ghost px-2 py-1" onMouseDown={(e) => e.preventDefault()} onClick={apply} title="Blok teks, lalu tekan untuk menandai">
            <Highlighter size={16} className="text-amber-500" /> Highlight
          </button>
          <label className="flex items-center gap-1 px-1 text-xs text-slate-600 dark:text-slate-300">
            <input type="checkbox" checked={auto} onChange={(e) => onAuto?.(e.target.checked)} /> otomatis saat memblok
          </label>
          {count > 0 && <button type="button" className="btn-ghost px-2 py-1" onClick={() => onChange({})}><Eraser size={16} /> Hapus semua ({count})</button>}
          <span className="ml-auto flex items-center gap-1">
            <button type="button" className="btn-ghost p-1.5" disabled={fontSize <= 0} onClick={() => onFontSize?.(fontSize - 1)} aria-label="Perkecil huruf"><AArrowDown size={18} /></button>
            <button type="button" className="btn-ghost p-1.5" disabled={fontSize >= SIZES.length - 1} onClick={() => onFontSize?.(fontSize + 1)} aria-label="Perbesar huruf"><AArrowUp size={18} /></button>
          </span>
        </div>
      )}
      <article ref={ref} className={`space-y-3 leading-relaxed ${SIZES[fontSize] ?? SIZES[1]}`} onMouseUp={() => auto && !readOnly && apply()} onTouchEnd={() => auto && !readOnly && setTimeout(apply, 0)}>
        <h3 className="text-lg font-bold">{passage.title}</h3>
        {passage.paragraphs.map((p, i) => p.heading ? (
          <h4 key={i} className="border-t border-slate-200 pt-4 font-semibold text-brand-700 first:border-0 first:pt-0 dark:border-slate-700 dark:text-brand-200">{p.heading}</h4>
        ) : (
          <p key={i}>
            {p.label && <span className="mr-2 inline-grid h-6 w-6 select-none place-items-center rounded bg-brand-100 text-xs font-bold text-brand-700 dark:bg-brand-500/20 dark:text-brand-100">{p.label}</span>}
            <span data-para={i}>
              {segmentText(p.text, highlights[i]).map((s) => s.mark ? (
                <mark key={s.start} onClick={() => remove(i, s.start)} title={readOnly ? undefined : 'Klik untuk menghapus highlight'}
                  className="cursor-pointer rounded-sm bg-amber-200 text-inherit dark:bg-amber-400/40">{s.text}</mark>
              ) : <span key={s.start}>{s.text}</span>)}
            </span>
          </p>
        ))}
      </article>
    </div>
  )
}
