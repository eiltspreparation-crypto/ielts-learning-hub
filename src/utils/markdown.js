/** markdown.js — pengurai Markdown ringan untuk materi Basic IELTS (judul, daftar, tabel, kutipan, daftar centang). */
const ITEM = /^(\s*)([-*]|\d+\.)\s+(.*)$/

const cells = (line) => line.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'))
const startsBlock = (line) => /^(#{1,6} |>|\s*([-*]|\d+\.)\s|\|)/.test(line)

/** Pecah teks menjadi blok: heading, list, table, quote, atau p. */
export function parseMarkdown(text) {
  const lines = text.split('\n')
  const blocks = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim()) { i++; continue }
    const heading = line.match(/^(#{1,6}) (.*)$/)
    if (heading) {
      blocks.push({ type: 'heading', level: heading[1].length, text: heading[2] })
      i++
    } else if (line.startsWith('>')) {
      const inner = []
      while (i < lines.length && lines[i].startsWith('>')) inner.push(lines[i++].replace(/^> ?/, ''))
      blocks.push({ type: 'quote', blocks: parseMarkdown(inner.join('\n')) })
    } else if (line.startsWith('|')) {
      const rows = []
      while (i < lines.length && lines[i].startsWith('|')) rows.push(cells(lines[i++]))
      const [head, , ...body] = rows
      blocks.push({ type: 'table', head: head.some(Boolean) ? head : null, rows: body })
    } else if (ITEM.test(line)) {
      const first = line.match(ITEM)
      const ordered = /\d/.test(first[2])
      const items = []
      while (i < lines.length) {
        const m = lines[i].match(ITEM)
        if (m && m[1].length <= first[1].length) {
          if (/\d/.test(m[2]) !== ordered) break
          const check = m[3].match(/^\[( |x)\] (.*)$/)
          items.push({ text: [check ? check[2] : m[3]], check: Boolean(check), rest: [] })
        } else if (lines[i].trim() && /^\s/.test(lines[i])) {
          items.at(-1).rest.push(lines[i].trim())
        } else break
        i++
      }
      blocks.push({
        type: 'list', ordered, start: ordered ? Number.parseInt(first[2], 10) : undefined,
        items: items.map(({ text: [t], check, rest }) => ({ text: t, check, blocks: rest.length ? parseMarkdown(rest.join('\n')) : [] })),
      })
    } else {
      const para = [line]
      i++
      while (i < lines.length && lines[i].trim() && !startsBlock(lines[i])) para.push(lines[i++])
      blocks.push({ type: 'p', text: para.join('\n') })
    }
  }
  return blocks
}

const TOKEN = /\\\n|\n|\\[\\`*_{}[\]()#+\-.!|>~$]|\[([^\]]+)\]\((https?:[^)\s]+)\)|\*{1,3}/g

/** Pecah teks sebaris menjadi token { type: 'text' | 'br' | 'link', text, href, strong, em }. */
export function parseInline(text) {
  const out = []
  let strong = false
  let em = false
  const push = (t) => {
    const last = out.at(-1)
    if (t.type === 'text' && last?.type === 'text' && last.strong === strong && last.em === em) last.text += t.text
    else if (t.text !== '') out.push({ ...t, strong, em })
  }
  const source = text.replace(/\\$/, '')
  let from = 0
  for (const m of source.matchAll(TOKEN)) {
    push({ type: 'text', text: source.slice(from, m.index) })
    from = m.index + m[0].length
    if (m[0] === '\\\n') push({ type: 'br' })
    else if (m[0] === '\n') push({ type: 'text', text: ' ' })
    else if (m[2]) push({ type: 'link', href: m[2], text: m[1].replace(/\*/g, '') })
    else if (m[0][0] === '\\') push({ type: 'text', text: m[0][1] })
    else if (/^\s?$/.test(source[m.index - 1] ?? '') && /^\s?$/.test(source[from] ?? '')) push({ type: 'text', text: m[0] }) // tanda bintang biasa, misalnya 2 * 3
    else {
      if (m[0].length !== 2) em = !em
      if (m[0].length !== 1) strong = !strong
    }
  }
  push({ type: 'text', text: source.slice(from) })
  return out
}
