/**
 * import-course.mjs — mengubah buku "Basic IELTS: A Complete Foundation Course" (content/basic-ielts.md)
 * menjadi data materi: src/data/course/uNN.json (isi unit), course/units.js (daftar unit), dan vocabulary.js (flashcard).
 *
 *   node scripts/import-course.mjs
 *
 * Isi buku diubah di content/basic-ielts.md, bukan di file hasilnya. Soal, kunci (langkah 12), dan pembahasan
 * (langkah 13) dipasangkan otomatis dari label seperti "Exercise A" atau "Questions 1–5".
 * Bentuk khusus yang tidak bisa dibaca otomatis ada di FIXES.
 */
import { readFileSync, writeFileSync, readdirSync, unlinkSync } from 'node:fs'
import { accepts } from '../src/utils/course.js'

const at = (p) => new URL(`../${p}`, import.meta.url)
const OUT = at('src/data/course/')
const tracks = JSON.parse(readFileSync(at('content/basic-ielts-tracks.json'), 'utf8'))

const PARTS = [
  [1, 'Dasar IELTS dan Bahasa Inggris', 1, 5], [2, 'Listening', 6, 9], [3, 'Reading', 10, 14], [4, 'Writing', 15, 20],
  [5, 'Speaking', 21, 25], [6, 'Kosakata', 26, 28], [7, 'Latihan Ujian dan Evaluasi', 29, 32],
]
const IMAGES = ['peta-belajar', 'taman-fernhill', 'proyek-sisa-makanan', 'qanat', 'perjalanan-sepeda', 'waktu-luang', 'sumber-listrik', 'pesanan-online', 'hadley-bay', 'gula-aren', 'perjalanan-kerja']

/** Koreksi untuk latihan yang bentuknya khusus. Kunci = `${unit}-${label}`. */
const YN = ['Yes', 'No']
const FIXES = {
  'U01-Task B': { answers: { 1: '23', 2: '5.75', 3: '6.0' } },
  'U01-Task E': { answers: { 1: 'Yes', 2: 'No', 3: 'Yes', 4: 'Yes' }, options: YN },
  'U02-Exercise A': { options: ['noun', 'pronoun', 'verb', 'adjective', 'adverb', 'preposition', 'conjunction', 'determiner'] },
  'U02-Exercise B': { self: true }, 'U10-Exercise A': { self: true }, 'U10-Exercise B': { self: true },
  'U04-Exercise A': { options: ['a', 'an', 'the', '–'] },
  'U11-Exercise A': { options: { 1: ['A', 'B', 'C'], default: ['paragraph A', 'paragraph B', 'paragraph C', 'paragraph D'] } },
  'U23-Exercise A': { answers: { 1: '2' }, options: ['1', '2', '3', '4'], grid: true },
  'U23-Exercise B': { answers: { 1: 'b d c e a' }, prompt: 'Tulis urutannya, misalnya: a b c d e', grid: true },
  'U24-Exercise D': { answers: { 1: 'c d a b' }, prompt: 'Tulis urutannya, misalnya: a b c d', grid: true },
  'U29-4A': { answers: { 1: 'b' }, options: ['a', 'b', 'c'], grid: true },
}

const plain = (s) => s.replace(/\\_/g, '_').replace(/\\([*[\]])/g, '$1').replace(/\*+/g, '').trim()
const pad = (n) => String(n).padStart(2, '0')
const cells = (row) => row.replace(/^\||\|\s*$/g, '').split(/(?<!\\)\|/).map((c) => c.trim())
const isTable = (b) => /^\|/.test(b)
const blankCell = (c) => c === ''

/** Pecah markdown menjadi blok (dipisah baris kosong). Kutipan dan daftar tetap utuh. */
function toBlocks(md) {
  return md.split(/\n{2,}/).map((b) => b.replace(/^\n+|\s+$/g, '')).filter(Boolean)
}

/* ---------- Kunci jawaban (langkah 12) ---------- */
const NUMBERED = /^(\d+)\s*(?:=\s*)?(.+)$/s
function splitAnswers(text) {
  const out = {}
  for (const part of text.split(' · ')) {
    const m = plain(part).match(NUMBERED)
    if (m) out[m[1]] = m[2].trim()
  }
  return out
}

function readKey(md) {
  const answers = {} // label → { nomor: jawaban }
  const samples = {} // label → markdown contoh jawaban
  let scope = ''
  let open = null
  for (const b of toBlocks(md)) {
    const h = b.match(/^#{3,4} (.+)$/)
    if (h) {
      scope = plain(h[1])
      const s = scope.match(/^((?:Exercise|Task|Essay|Card|Set) \w+|Writing Task [12][^:(]*|Speaking)/)
      open = s ? s[1].trim() : null
      if (open) samples[open] = [...(samples[open] ?? []), b]
      continue
    }
    if (isTable(b) && /^\|\s*(Part|Passage|Section)\s*\|\s*Answers/.test(b)) {
      for (const r of b.split('\n').slice(2)) Object.assign((answers[scope] ??= {}), splitAnswers(cells(r)[1]))
      continue
    }
    if (/^- \*\*/.test(b)) {
      open = null
      for (const li of b.split(/\n(?=- )/)) {
        const m = li.match(/^- \*\*([^*]+?):?\*\*:?\s*([\s\S]*)$/)
        if (!m) continue
        const label = m[1].replace(/, samples?$/, '')
        if (/, samples?$/.test(m[1])) (samples[label] ??= []).push(m[2])
        else {
          const got = splitAnswers(m[2])
          if (Object.keys(got).length) answers[label] = got
          else (samples[label] ??= []).push(m[2])
        }
      }
      continue
    }
    const s = b.match(/^\*\*((?:Exercise|Task|Card|Set) \w+|\d[A-C]|Final writing task)\b[^*]*\*\*/)
    if (s) { open = s[1]; const rest = b.replace(/^\*\*[^*]+\*\*\s*/, ''); (samples[open] ??= []); if (rest) samples[open].push(rest); continue }
    if (open) samples[open].push(b)
  }
  return { answers, samples: Object.fromEntries(Object.entries(samples).filter(([, v]) => v.some((x) => !x.startsWith('#'))).map(([k, v]) => [k, v.join('\n\n')])) }
}

/* ---------- Pembahasan (langkah 13) ---------- */
function readNotes(md) {
  const notes = {} // kode soal ("A4", "17", "Quiz 1.2", "Listening 5") → pembahasan
  let scope = ''
  const put = (codes, text) => {
    let letter = ''
    for (const raw of plain(codes).replace(/^(Task|Exercise) /, '').split(/, | and |–/)) {
      const code = /^\d/.test(raw) && letter && !/^\d[A-C]/.test(raw) ? letter + raw : raw
      letter = code.match(/^[A-H](?=\d)/)?.[0] ?? ''
      for (const k of [scope && `${scope}|${code}`, code]) if (k) notes[k] ??= text
    }
  }
  for (const b of toBlocks(md)) {
    const h = b.match(/^#{3,4} (.+)$/)
    if (h) {
      const t = plain(h[1])
      scope = /^Set [A-F]/.test(t) ? t.slice(0, 5) : /^Listening/.test(t) ? 'Listening' : /^Academic Reading/.test(t) ? 'Academic Reading' : /^General Training/.test(t) ? 'General Training Reading' : ''
      if (/^Audio/.test(t)) scope = 'audio'
      continue
    }
    if (scope === 'audio') continue
    if (isTable(b)) for (const r of b.split('\n').slice(2)) { const c = cells(r); if (c[1]) put(c[0], c[1]) }
    else if (/^- \*\*/.test(b)) for (const li of b.split(/\n(?=- )/)) { const m = li.match(/^- \*\*([^*]+?):?\*\*:?\s*([\s\S]*)$/); if (m) put(m[1], m[2]) }
  }
  return notes
}

/* ---------- Soal ---------- */
/** Jawaban yang diterima dari teks kunci: "(or x)", "a / b", dan "(kata opsional)". */
function variants(key, keepSlash) {
  let base = key.replace(/\s*\((?:[^()]*is also correct|\d+ words)\)/, '')
  const out = []
  base = base.replace(/\s*\(or ([^)]+)\)/g, (_, x) => { out.push(x); return '' })
  // "3.40 (twenty to four)": isi kurung adalah cara lain menulis angka
  const alt = base.match(/^([\d.]+) \(([a-z ]+)\)$/)
  const list = alt ? [alt[1], alt[2]] : keepSlash ? [base] : base.split(' / ')
  for (const a of list) {
    if (/\(.+\)/.test(a)) out.unshift(a.replace(/\(([^)]*)\)/g, '$1').trim(), a.replace(/\s*\([^)]*\)\s*/g, ' ').trim())
    else out.unshift(a.trim())
  }
  return [...new Set(out)]
}

const letterRange = (letters) => {
  const code = (c) => c.charCodeAt(0)
  const max = Math.max(...letters.map(code)), min = code(letters[0] >= 'a' ? 'a' : 'A')
  return Array.from({ length: max - min + 1 }, (_, i) => String.fromCharCode(min + i))
}
const ROMAN = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x']

function groupOptions(answers, body) {
  const vals = Object.values(answers)
  const all = (re) => vals.every((v) => re.test(v))
  if (all(/^(true|false|not given)$/i)) return /not given/i.test(body) ? ['True', 'False', 'Not Given'] : ['True', 'False']
  if (all(/^(yes|no|not given)$/i)) return /not given/i.test(body) ? ['Yes', 'No', 'Not Given'] : YN
  if (vals.some((v) => /^[ivx]{2,}$/.test(v)) && all(/^[ivx]+$/)) {
    const used = [...body.matchAll(/^(?:- \*\*|\| )([ivx]+)(?:\*\*| \|)/gm)].map((m) => ROMAN.indexOf(m[1]))
    return ROMAN.slice(0, Math.max(...used, ...vals.map((v) => ROMAN.indexOf(v))) + 1)
  }
  if (all(/^[A-H]$/)) {
    const range = [...body.matchAll(/\b([A-C])–([A-H])\b/g)].map((m) => m[2])
    const listed = [...body.matchAll(/^\s*(?:- |\| )(?:\*\*)?([A-H])(?:\*\*|\.| \|| )/gm)].map((m) => m[1])
    return letterRange([...vals, ...range, ...listed])
  }
  if (all(/^[a-h]$/)) {
    const listed = [...body.matchAll(/\(([a-h])\) |\| ([a-h]) \|/g)].map((m) => m[1] ?? m[2])
    return letterRange([...vals, ...listed])
  }
  // Pilihan yang disebut di instruksi: "Write *rising* or *falling*", "Write TR, CC, LR or GRA", "/t/, /d/ or /ɪd/"
  const head = body.split('\n\n')[0].replace(/\*Objective:[^*]*\*/, '').replace(/\*\*[^*]*\d[^*]*\*\*|\*\*(?:Exercise|Task|Questions?|Part)[^*]*\*\*/g, '').replace(/\*\*/g, '')
  const pools = [
    [...head.matchAll(/\*([^*]+)\*/g)].flatMap((m) => m[1].split(/, | or | and /)),
    [...head.matchAll(/\b[A-Z]{1,3}\b/g)].map((m) => m[0]),
    [...head.matchAll(/\/[^/ ]+\//g)].map((m) => m[0]),
  ]
  for (const p of pools) {
    const pool = [...new Set(p.map((x) => x.trim()).filter(Boolean))]
    if (pool.length > 1 && pool.length < 9 && vals.every((v) => pool.includes(v))) return pool
  }
  if (all(/^[1-4]$/) && /1, 2, 3 or 4|syllable/.test(head)) return ['1', '2', '3', '4']
  return null
}

/** Pilihan di dalam soal: "(goes / is going)", sel "ship | sheep", atau "(a) … (b) …". */
function ownOptions(prompt, raw, accept) {
  for (const m of plain(prompt).matchAll(/\(([^()]*\/[^()]*)\)/g)) {
    const o = m[1].split('/').map((x) => x.trim())
    if (o.some((x) => accepts({ accept }, x))) return o
  }
  const either = plain(prompt).match(/: (\S+) or (\S+)\?$/)
  if (either) return either.slice(1)
  const pair = plain(prompt).split(' / ')
  if (!raw && pair.length === 2 && pair.some((x) => accepts({ accept }, x))) return pair
  if (raw?.length === 2 && raw.some((x) => accepts({ accept }, plain(x)))) return raw.map(plain)
  return null
}

const LIST_ITEM = /^(\d+)\. ([\s\S]*)$/
/** Cari teks soal di blok-blok latihan. Mengembalikan blok yang tersisa sebagai konteks dan { nomor: {prompt, choices, raw} }. */
function readPrompts(blocks, wanted) {
  const found = {}
  const rest = []
  const has = (n) => wanted.includes(String(n))
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i]
    if (/^\d+\. /.test(b)) {
      const items = b.split(/\n(?=\d+\. )/)
      const parsed = items.map((x) => x.match(LIST_ITEM))
      if (parsed.every((m) => m && has(m[1])) && !/\(\d+\) \\_/.test(b)) {
        for (const [, n, body] of parsed) {
          const [first, ...sub] = body.split(/\n\s+- /)
          const choices = sub.map((s) => s.match(/^([A-D])\.? ([\s\S]+)$/)).filter(Boolean).map((m) => ({ key: m[1], text: m[2].trim() }))
          found[n] = { prompt: first.trim(), ...(choices.length ? { choices } : {}) }
        }
        rest.push({ q: parsed.map((m) => m[1]) })
        continue
      }
    }
    // "**11** The land…" diikuti daftar A–D, atau beberapa soal dalam satu baris
    if (/^\*\*\d+\*\* /.test(b)) {
      const parts = b.split(/ · (?=\*\*\d+\*\*)|\n(?=\*\*\d+\*\*)/).map((x) => x.replace(/\\$/, '').match(/^\*\*(\d+)\*\* ([\s\S]+)$/))
      if (parts.every((m) => m && has(m[1]))) {
        for (const m of parts) found[m[1]] = { prompt: m[2].trim() }
        const next = blocks[i + 1]
        if (parts.length === 1 && next && /^- [A-D] /.test(next)) {
          found[parts[0][1]].choices = next.split('\n').map((l) => l.match(/^- ([A-D]) (.+)$/)).map((m) => ({ key: m[1], text: m[2] }))
          i++
        }
        rest.push({ q: parts.map((m) => m[1]) })
        continue
      }
    }
    if (isTable(b)) {
      const [headRow, , ...rows] = b.split('\n').map(cells)
      // | Question | 1 | 2 | … dengan baris "My answer"
      if (/^(Question|Sentence)$/.test(headRow[0]) && headRow.slice(1).every(has)) {
        const label = rows.find((r) => r[0] !== 'My answer')
        headRow.slice(1).forEach((n, k) => { found[n] = label ? { prompt: `${label[0]} ${label[k + 1]}` } : {} })
        rest.push({ q: headRow.slice(1) })
        continue
      }
      const numbered = rows.filter((r) => has(r[0]))
      const answerCol = headRow.findIndex((h) => /^(My answer|Stressed syllable|Answer)$/.test(h))
      if (numbered.length && answerCol > 0) {
        const cols = headRow.map((_, k) => k).filter((k) => k && k !== answerCol)
        for (const r of numbered) found[r[0]] = { prompt: cols.map((k) => r[k]).join(' / '), raw: cols.map((k) => r[k]) }
        const given = rows.filter((r) => !has(r[0]) && r.some((c) => !blankCell(c)))
        const title = cols.map((k) => headRow[k]).filter(Boolean)
        if (title.length === 1 && !/^(Question|Statement|Sentence|Information|Word|Item|Paragraph)$/.test(title[0])) rest.push(`**${title[0]}**`)
        for (const r of given) rest.push(r.filter((c) => !blankCell(c)).join(': '))
        rest.push({ q: numbered.map((r) => r[0]) })
        continue
      }
      // Kolom jawaban kosong tidak dibutuhkan lagi: jawaban diisi di kotak
      if (answerCol > 0 && rows.every((r) => !has(r[0]) && blankCell(r[answerCol]))) {
        const cut = (r) => `| ${r.filter((_, k) => k !== answerCol).join(' | ')} |`
        rest.push([cut(headRow), cut(headRow.map(() => '---')), ...rows.map(cut)].join('\n'))
        continue
      }
    }
    rest.push(b)
  }
  return { rest, found }
}

const clean = (md) => md
  .replace(/\\\*\\\*/g, '**') // tanda tebal yang ter-escape di naskah
  .replace(/```latex\n\\text\{Overall\}[\s\S]*?```/g, '> **Overall** = (Listening + Reading + Writing + Speaking) ÷ 4')
  .replace(/```latex\n\\text\{Writing\}[\s\S]*?```/g, '> **Writing** ≈ (Task 1 + 2 × Task 2) ÷ 3')
  .replace(/\[([^\]]*)\]\(https:\/\/claude\.ai\/[^)]*\)/g, '$1') // tautan ke halaman pribadi penulis
  .replace(/open the tab \*\*Unit 31: Answers\*\*/g, 'open the **Kunci & pembahasan** tab')
  .replace(/Jangan membuka tab jawaban/g, 'Jangan membuka tab Kunci & pembahasan')
  .replace(/Jawaban ada di tab \*Unit 31: Second Simulation Answers\*/g, 'Jawaban ada di tab *Kunci & pembahasan*')
  .replace(/(is )?in the tab Unit 31: Second Exam Simulation/g, '$1in Unit 31B')

let imageNo = 0
const DROP = /^(\*\*Listen:\*\* (Track|\[Track) [\d.]+.*·)/ // daftar semua track di awal unit; tiap track sudah muncul di latihannya
function withImages(blocks) {
  const out = []
  for (let i = 0; i < blocks.length; i++) {
    const m = blocks[i].match(/^\*(?:Diagram|Chart): ([\s\S]+)\*$/)
    if (!m) { if (!DROP.test(blocks[i])) out.push(blocks[i]); continue }
    out.push({ img: `images/course/${IMAGES[imageNo++]}.webp`, alt: m[1] })
    // Label di dalam gambar ikut terekspor sebagai teks; sudah terbaca di gambarnya
    if (blocks[i + 1] && !/^([#*|>-]|\d+\. |This is)/.test(blocks[i + 1])) i++
    else while (blocks[i + 1] && /^\d (Foundation|Input|Output|Exam)|^Every week:/.test(blocks[i + 1])) i++
  }
  return out
}

const problems = []
const EX_HEAD = /^\*\*((?:Exercise|Task) [A-H]|Questions? \d+(?:–\d+)?|Part [A-C]\.)[^*]*\*\*/
const SUB = /^\*\*(Questions? \d|Part [A-C]\.)/

function parseSection(unit, md, ctx) {
  const blocks = withImages(toBlocks(md))
  const out = []
  const isText = (b) => typeof b === 'string'
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i]
    if (!isText(b)) { out.push(b); continue }
    const h = b.match(/^(#{1,4}) (.+)$/)
    if (h) {
      const t = plain(h[2])
      if (h[1] === '#') ctx.paper = { Listening: 'Listening', 'Reading: Academic': 'Academic Reading', 'Reading: General Training': 'General Training Reading' }[t] ?? ''
      ctx.scope = /^Weekly assessment (\d)/.exec(t)?.[1] ?? /^Set [A-F]/.exec(t)?.[0] ?? ''
    }
    // Latihan yang judulnya berupa heading: Set A, Mini quiz 1, Part 1: questions 1–10
    let label = null
    let end = i + 1
    const stop = (x) => isText(x) && (/^#{1,4} /.test(x) || EX_HEAD.test(x) || /^\*\*Track \d/.test(x))
    while (end < blocks.length && !stop(blocks[end])) end++
    if (h) {
      const t = plain(h[2])
      const direct = !(end < blocks.length && SUB.test(blocks[end]))
      if (/^Mini quiz \d/.test(t)) label = `Quiz ${t.match(/\d/)[0]}`
      else if (/^Set [A-F]/.test(t) && direct && ctx.key.answers[ctx.scope]) label = ctx.scope
      else if (/questions \d+–\d+/.test(t) && direct && ctx.paper) label = t.match(/\d+–\d+/)[0]
      else {
        const open = t.match(/^(Task|Essay|Set|Exercise) \w+|^Writing Task [12][^:]*(?:: (?:Academic|General Training))?/)?.[0]
        out.push(b)
        const s = open && sampleFor(ctx.key.samples, open)
        if (s) ctx.pending = { after: end, md: s }
        continue
      }
    } else {
      const m = b.match(EX_HEAD)
      if (!m) { out.push(b); pushAudio(out, b); flush(ctx, out, i, blocks); continue }
      label = m[1].replace(/\.$/, '')
      if (/^Part/.test(label) && ctx.scope) label = ctx.scope + label.slice(-1)
    }
    // Bacaan setelah soal terakhir adalah bahan untuk latihan berikutnya
    const quote = blocks.slice(i, end).findIndex((x, k) => k > 1 && isText(x) && /^>/.test(x) && blocks.slice(i + 1, i + k).some((y) => isText(y) && /^\d+\. |My answer/.test(y)))
    if (quote > 0) end = i + quote
    const body = blocks.slice(i, end)
    const ex = buildExercise(unit, label, body, ctx)
    out.push(ex)
    i = end - 1
    flush(ctx, out, i, blocks)
  }
  return out
}
function flush(ctx, out, i) {
  if (ctx.pending && i + 1 >= ctx.pending.after) { out.push({ sample: clean(ctx.pending.md) }); ctx.pending = null }
}
function sampleFor(samples, label) {
  const k = Object.keys(samples).find((s) => s === label || s.startsWith(`${label}`) || label.replace(': ', ' ').startsWith(s))
  return k && samples[k]
}
function pushAudio(out, b) {
  for (const id of new Set([...b.matchAll(/Track (\d+\.\d+)|\[(\d+\.\d+)\]/g)].map((m) => m[1] ?? m[2]))) if (tracks[id]) out.push({ audio: id })
}

function buildExercise(unit, label, body, ctx) {
  const id = `${unit}-${label}`
  const fix = FIXES[id] ?? {}
  const range = label.match(/(\d+)(?:–(\d+))?$/)
  const ranged = /^(Questions? |\d)/.test(label) && !/^\d[A-C]$/.test(label)
  let answers = fix.answers
  if (!answers && ranged) {
    const from = +range[1], to = +(range[2] ?? range[1])
    const pool = ctx.paper ? ctx.key.answers[ctx.paper] : ctx.key.answers[ctx.scope] ?? Object.assign({}, ...Object.values(ctx.key.answers))
    answers = Object.fromEntries(Object.entries(pool ?? {}).filter(([n]) => +n >= from && +n <= to))
    if (Object.keys(answers).length !== to - from + 1) problems.push(`${id}: kunci ${Object.keys(answers)} tidak lengkap`)
  }
  answers ??= ctx.key.answers[label]
  const sample = ctx.key.samples[label]
  const audio = []
  body.filter((b) => typeof b === 'string').forEach((b) => pushAudio(audio, b))
  const ex = { ex: ranged ? `${unit}-${ctx.paper ? `${ctx.paper[0]}-` : ctx.scope ? `${ctx.scope.replace(/\W/g, '')}-` : ''}Q${label.replace(/^Questions? /, '')}` : id.replace(/ /g, ''), label }
  const head = body[0]
  if (!answers) {
    if (!sample) ctx.noKey.push(id)
    return { ...ex, body: [clean(head), ...audio, ...body.slice(1).map((b) => (typeof b === 'string' ? clean(b) : b))], ...(sample ? { sample: clean(sample) } : {}) }
  }
  const wanted = Object.keys(answers)
  const text = body.filter((b) => typeof b === 'string').join('\n\n')
  const { rest, found } = fix.grid ? { rest: body.slice(1), found: {} } : readPrompts(body.slice(1), wanted)
  const own = Array.isArray(fix.options) ? null : fix.options
  const shared = Array.isArray(fix.options) ? fix.options : groupOptions(answers, text)
  const code = label.match(/^(?:Exercise|Task) ([A-H])$/)?.[1]
  const questions = {}
  for (const n of wanted) {
    const p = found[n] ?? {}
    const accept = variants(answers[n], fix.self)
    const cloze = text.match(new RegExp(`(?:\\*\\*${n}\\*\\*|\\(${n}\\)) \\\\_\\\\_\\\\_ \\(([^)]*/[^)]*)\\)`))
    const options = p.choices ? null : (own?.[n] ?? own?.default ?? shared ?? (p.prompt ? ownOptions(p.prompt, p.raw, accept) : cloze ? cloze[1].split('/').map((x) => x.trim()) : null))
    if (p.choices && !p.choices.some((c) => c.key === accept[0])) problems.push(`${id} ${n}: kunci ${accept} bukan pilihan`)
    if (options && !options.some((o) => accepts({ accept }, o))) problems.push(`${id} ${n}: kunci ${accept} tidak ada di ${options}`)
    const scope = ctx.paper || ctx.scope
    const codes = [code && `${code}${n}`, scope && `${scope}|${n}`, /^Quiz/.test(label) && `${label}.${n}`, /^\d[A-C]$/.test(label) && `${label}${n}`, /^\d[A-C]$/.test(label) && label, code, ranged && n]
    const why = codes.map((c) => c && ctx.notes[c]).find(Boolean)
    if (!why) ctx.noWhy.push(`${id} ${n}`)
    const words = accept[0].split(/\s+/).length
    const prompt = p.prompt ?? (n === '1' ? fix.prompt : undefined)
    questions[n] = {
      ...(prompt ? { prompt: clean(prompt) } : {}), ...(p.choices ? { choices: p.choices } : {}), ...(options ? { options } : {}), accept,
      ...(!options && !p.choices && (words > 3 || fix.self || (words > 1 && !/\bWORDS?\b/.test(text))) ? { self: true } : {}), ...(why ? { why: clean(why) } : {}),
    }
  }
  const asked = new Set(rest.flatMap((r) => r.q ?? []))
  const missing = wanted.filter((n) => !asked.has(n))
  // Isian di dalam teks, tabel, atau gambar: kotak jawaban diletakkan setelah teksnya
  const items = [clean(head), ...audio, ...rest.map((r) => (typeof r === 'string' ? clean(r) : r)), ...(missing.length ? [{ q: missing }] : [])]
  return { ...ex, body: items, questions, ...(sample ? { sample: clean(sample) } : {}) }
}

/* ---------- Unit ---------- */
const LEVEL = (s) => (/^Beginner/.test(s) ? 'beginner' : /Upper/.test(s) ? 'upper_intermediate' : 'intermediate')
const vocab = []

function readVocab(id, title, level, blocks) {
  const table = (b) => { const [head, , ...rows] = b.split('\n').map(cells); return { head, rows } }
  const set = `V-${id}`
  const words = new Map()
  for (const b of blocks.filter((x) => typeof x === 'string' && isTable(x))) {
    const { head, rows } = table(b)
    const col = (...names) => head.findIndex((h) => names.includes(h))
    const w = col('Word', 'Expression', 'Phrase', 'Idiom', 'Phrasal verb', 'Collocation'), ind = col('Indonesian', 'Bahasa Indonesia', 'Meaning')
    if (w !== 0) continue
    for (const r of rows) {
      const word = plain(r[0])
      const v = words.get(word) ?? { word }
      const get = (...n) => { const k = col(...n); return k > 0 && r[k] && r[k] !== '–' ? plain(r[k]) : undefined }
      Object.assign(v, Object.fromEntries(Object.entries({
        pos: get('Part of speech'), ipa: get('IPA'), meaningId: ind > 0 ? plain(r[ind]) : undefined,
        example: get('Example', 'IELTS sentence', 'Example sentence', 'IELTS example'), collocations: get('Collocation', 'Collocations'), synonyms: get('Synonyms', 'Similar', 'Similar (more formal)'),
      }).filter(([, x]) => x)))
      words.set(word, v)
    }
  }
  const list = [...words.values()].filter((v) => v.meaningId)
  if (list.length < 4 || !list.some((v) => v.ipa)) return
  const slug = (w) => w.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  vocab.push({ id: set, unit: id, title, level, words: list.map((v) => ({ id: `${set}-${slug(v.word)}`, set, ...v })) })
}

const src = readFileSync(at('content/basic-ielts.md'), 'utf8')
const docs = []
for (const chunk of src.split(/\n(?=# (?:Basic IELTS|Unit \d))/)) {
  const [first, ...more] = chunk.split('\n')
  docs.push({ title: first.slice(2).trim(), md: more.join('\n') })
}
const get = (t) => docs.find((d) => d.title === t).md
const units = []
const usedTracks = new Set()

function addUnit(id, no, title, md) {
  const intro = md.split(/\n(?=## )/)
  const meta = intro.shift()
  const level = LEVEL(meta.match(/Level: ([^·\n]+)/)?.[1] ?? 'Beginner')
  const sec = intro.map((s) => { const [h, ...b] = s.split('\n'); const m = h.match(/^## (\d+)\. (.+)$/); return { step: m ? +m[1] : 0, title: m ? m[2] : h.slice(3), md: b.join('\n') } })
  const step = (n) => sec.find((s) => s.step === n)
  const ctx = { key: readKey(step(12)?.md ?? ''), notes: readNotes(step(13)?.md ?? ''), noKey: [], noWhy: [], paper: '', scope: '' }
  const sections = sec.map((s) => {
    ctx.paper = ''; ctx.scope = ''; ctx.pending = null
    const blocks = [4, 5, 7, 10, 11].includes(s.step)
      ? parseSection(id, s.md, ctx)
      : withImages(toBlocks(s.md)).flatMap((b) => { if (typeof b !== 'string') return [b]; const a = []; if (s.step === 12) pushAudio(a, b); return [clean(b), ...a] })
    if (s.step === 5) for (let k = blocks.length - 1; k >= 0; k--) if (blocks[k].label) blocks.splice(k, 1, ...blocks[k].body)
    return { step: s.step, title: s.title, blocks: blocks.map((b) => (typeof b === 'string' ? clean(b) : b)) }
  })
  const objectives = (step(1)?.md.match(/^- .+$/gm) ?? []).map((l) => plain(l.slice(2)).replace(/[;.]$/, ''))
  const exercises = sections.flatMap((s) => s.blocks.filter((b) => b.ex))
  const total = exercises.reduce((n, e) => n + Object.keys(e.questions ?? {}).length, 0)
  const time = meta.match(/(?:Study|Test) time: ([^\n]+)/)?.[1]
  const hours = time?.match(/about (\d+) hours/)?.[1]
  const lead = toBlocks(meta).slice(1).map(clean)
  readVocab(id, title, level, sections.filter((s) => s.step === 6).flatMap((s) => s.blocks))
  // Samakan huruf besar kunci dengan pilihan yang ditampilkan (kunci "The" → pilihan "the")
  for (const q of sections.flatMap((x) => x.blocks).flatMap((b) => Object.values(b.questions ?? {}))) {
    if (q.options) q.accept = [...new Set(q.accept.map((k) => q.options.find((o) => o.toLowerCase() === k.toLowerCase()) ?? k))]
  }
  const used = new Set([...JSON.stringify(sections).matchAll(/"audio":"([\d.]+)"/g)].map((m) => m[1]))
  used.forEach((t) => usedTracks.add(t))
  writeFileSync(new URL(`${id.toLowerCase()}.json`, OUT), `${JSON.stringify({ id, title, lead, objectives, sections, tracks: Object.fromEntries([...used].map((t) => [t, tracks[t]])) }, null, 1)}\n`)
  units.push({ id, no, title, part: PARTS.find((p) => no >= p[2] && no <= p[3])?.[0] ?? 0, level, ...(hours ? { hours: +hours } : {}), questions: total, exercises: exercises.length })
  console.log(id, title, '| soal', total, '| latihan', exercises.length, ctx.noKey.length ? `| tanpa kunci: ${ctx.noKey}` : '', ctx.noWhy.length ? `| tanpa pembahasan: ${ctx.noWhy}` : '')
}

for (const f of readdirSync(OUT)) if (/^u\w+\.json$/.test(f)) unlinkSync(new URL(f, OUT))

// Halaman pembuka: cara belajar, peta belajar, dan placement check
{
  const parts = docs[0].md.split(/\n(?=## )/)
  const pick = (t) => parts.find((p) => p.startsWith(`## ${t}`)).split('\n').slice(1).join('\n')
  const [qs, ...after] = toBlocks(pick('Placement check').replace(/^\*\*Answers:\*\*|^Answers:/m, 'Answers:'))
  const all = [qs, ...after]
  const listAt = all.findIndex((b) => /^1\. /.test(b)), ansAt = all.findIndex((b) => /Answers:/.test(b))
  const whyAt = all.findIndex((b) => /^\| Question \| Why/.test(b))
  const answers = splitAnswers(plain(all[ansAt]).replace(/^Answers:\s*/, ''))
  const why = Object.fromEntries(all[whyAt].split('\n').slice(2).map(cells).map((c) => [c[0], `${c[1]}. Pelajari di ${c[2]}.`]))
  const questions = {}
  for (const it of all[listAt].split('\n')) {
    const [, n, prompt] = it.match(LIST_ITEM)
    const accept = variants(answers[n])
    const options = ownOptions(prompt, null, accept)
    if (!options) problems.push(`U00 ${n}: pilihan tidak terbaca`)
    questions[n] = { prompt, options, accept, why: why[n] }
  }
  const sections = [
    { step: 1, title: 'Cara memakai materi ini', blocks: toBlocks(pick('How to use')).map(clean) },
    { step: 2, title: 'Peta belajar', blocks: withImages(toBlocks(pick('Learning roadmap'))) },
    { step: 10, title: 'Placement check', blocks: [...all.slice(0, listAt).map(clean), { ex: 'U00-Placement', label: 'Placement check', body: [{ q: Object.keys(questions) }], questions }, ...all.slice(whyAt + 1).map(clean)] },
    { step: 14, title: 'Sumber', blocks: toBlocks(pick('Sources')).map(clean) },
  ]
  writeFileSync(new URL('u00.json', OUT), `${JSON.stringify({ id: 'U00', title: 'Panduan dan placement check', lead: [], objectives: [], sections, tracks: {} }, null, 1)}\n`)
  units.push({ id: 'U00', no: 0, title: 'Panduan dan placement check', part: 0, level: 'beginner', questions: 12, exercises: 1 })
}
for (const d of docs) {
  const m = d.title.match(/^Unit (\d+): (.+)$/)
  if (!m || m[2] === 'Answers' || m[2].startsWith('Second')) continue
  const no = +m[1]
  if (no === 31) {
    const answers = (t) => `\n${get(t).slice(get(t).indexOf('## 12.'))}`
    addUnit('U31', 31, 'Level 3: Exam Simulation 1', d.md + answers('Unit 31: Answers'))
    addUnit('U31B', 31, 'Level 3: Exam Simulation 2', get('Unit 31: Second Exam Simulation') + answers('Unit 31: Second Simulation Answers'))
  } else addUnit(`U${pad(no)}`, no, m[2], d.md)
}
if (imageNo !== IMAGES.length) problems.push(`gambar: ${imageNo} dari ${IMAGES.length}`)
for (const t of Object.keys(tracks)) if (!usedTracks.has(t)) problems.push(`Track ${t} tidak dipakai di unit mana pun`)
const generated = '// Dibuat oleh scripts/import-course.mjs dari content/basic-ielts.md. Jangan diubah langsung.\n'
writeFileSync(new URL('units.js', OUT), `${generated}export const courseParts = ${JSON.stringify([{ no: 0, title: 'Mulai di sini' }, ...PARTS.map(([no, title]) => ({ no, title }))], null, 1)}\n\nexport const courseUnits = ${JSON.stringify(units, null, 1)}\n`)
const sets = vocab.map(({ words, ...set }) => ({ ...set, count: words.length }))
writeFileSync(at('src/data/vocabulary.js'), `${generated}export const vocabSets = ${JSON.stringify(sets, null, 1)}\n\nexport const vocabulary = ${JSON.stringify(vocab.flatMap((v) => v.words), null, 1)}\n\nexport default vocabulary\n`)
console.log(`\n${units.length} unit, ${units.reduce((n, u) => n + u.questions, 0)} soal, ${vocab.length} set kosakata, ${vocab.reduce((n, v) => n + v.words.length, 0)} kata`)
if (problems.length) { console.error('MASALAH:\n- ' + problems.join('\n- ')); process.exitCode = 1 }
