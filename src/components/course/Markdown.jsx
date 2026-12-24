import { Fragment, memo } from 'react'
import { parseInline, parseMarkdown } from '../../utils/markdown'

/** Teks sebaris: tebal, miring, tautan. */
export const Inline = memo(function Inline({ text }) {
  return parseInline(text).map((t, i) => {
    if (t.type === 'br') return <br key={i} />
    let node = t.text
    if (t.type === 'link') node = <a href={t.href} target="_blank" rel="noreferrer" className="font-medium break-words text-brand-600 underline underline-offset-2 dark:text-brand-100">{node}</a>
    if (t.em) node = <em>{node}</em>
    if (t.strong) node = <strong className="font-semibold text-slate-900 dark:text-white">{node}</strong>
    return <Fragment key={i}>{node}</Fragment>
  })
})

function List({ block, checks }) {
  if (block.items.some((it) => it.check)) {
    return (
      <ul className="space-y-1">
        {block.items.map((it) => (
          <li key={it.text}>
            <label className="flex cursor-pointer items-start gap-3 rounded-lg p-1.5 hover:bg-slate-50 dark:hover:bg-slate-800/60">
              <input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-brand-600" checked={Boolean(checks?.values[it.text])} onChange={(e) => checks?.onChange(it.text, e.target.checked)} />
              <span><Inline text={it.text} /></span>
            </label>
          </li>
        ))}
      </ul>
    )
  }
  const Tag = block.ordered ? 'ol' : 'ul'
  return (
    <Tag start={block.start} className={`space-y-1.5 pl-6 marker:text-slate-400 ${block.ordered ? 'list-decimal' : 'list-disc'}`}>
      {block.items.map((it, i) => (
        <li key={i}><Inline text={it.text} />{it.blocks.length > 0 && <div className="mt-1.5 space-y-2"><Blocks blocks={it.blocks} checks={checks} /></div>}</li>
      ))}
    </Tag>
  )
}

function Table({ block }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
      <table className="w-full text-left text-sm">
        {block.head && <thead className="bg-brand-50 dark:bg-brand-500/10"><tr>{block.head.map((c, i) => <th key={i} scope="col" className="min-w-20 px-3 py-2 align-top font-semibold first:min-w-0"><Inline text={c} /></th>)}</tr></thead>}
        <tbody>
          {block.rows.map((row, r) => (
            <tr key={r} className="border-t border-slate-100 first:border-t-0 dark:border-slate-800">{row.map((c, i) => <td key={i} className="px-3 py-2 align-top"><Inline text={c} /></td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Blocks({ blocks, checks }) {
  return blocks.map((b, i) => {
    if (b.type === 'heading') return b.level <= 3
      ? <h4 key={i} className="pt-3 text-base font-bold text-slate-900 dark:text-white"><Inline text={b.text} /></h4>
      : <h5 key={i} className="pt-2 font-semibold"><Inline text={b.text} /></h5>
    if (b.type === 'list') return <List key={i} block={b} checks={checks} />
    if (b.type === 'table') return <Table key={i} block={b} />
    if (b.type === 'quote') return <blockquote key={i} className="space-y-2 rounded-r-xl border-l-4 border-brand-500 bg-slate-50 px-4 py-3 dark:bg-slate-800/50"><Blocks blocks={b.blocks} checks={checks} /></blockquote>
    return <p key={i}><Inline text={b.text} /></p>
  })
}

/** Tampilkan teks Markdown. checks = { values, onChange(teks, nilai) } untuk daftar centang. */
export default memo(function Markdown({ text, checks }) {
  return <Blocks blocks={parseMarkdown(text)} checks={checks} />
})
