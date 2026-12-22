/**
 * Mengubah paket mock test (JSON hasil generator paket di Drive) menjadi data aplikasi.
 *
 *   node scripts/import-packages.mjs <folder berisi 001.json, 002.json, …>
 *
 * Hasil: src/data/packages/pNNN.json (satu file per paket, dimuat hanya saat dibuka) dan
 * src/data/packages/index.js (daftar paket untuk halaman Mock Test).
 * Gambar  : public/images/packages/pNNN-task1.png dan pNNN-map.png (denah Listening, bila ada)
 * Audio   : public/audio/packages/pNNN-1.mp3 … pNNN-4.mp3 (lihat scripts/package-audio.sh)
 * Setelah impor, jalankan `npm test` untuk memeriksa kelengkapan soal, kunci, gambar dan audio.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { withinWordLimit } from '../src/utils/scoring.js'

const OUT = new URL('../src/data/packages/', import.meta.url)
const GAP = /\((\d+)\)\s*_{3,}/g
const BLOCK = /<(p|ul|ol|table|blockquote|figure|h[1-6])\b[^>]*>([\s\S]*?)<\/\1>/g

/** Kunci yang ditulis ringkas di sumber dan tidak bisa dipecah otomatis dari tanda "/". */
const ANSWER_FIXES = {
  'P005-L-Q2': ['9 November', '9th November', 'ninth November', 'nine November', 'November 9', 'November 9th'],
}
/** Batas kata yang di sumber tidak cocok dengan kuncinya (mis. kunci "11 May" pada ONE WORD ONLY). */
const LIMIT_FIXES = {
  'P007-L-Q26': 'ONE WORD AND/OR A NUMBER',
  'P014-L-Q31': 'ONE WORD AND/OR A NUMBER',
  'P023-L-Q31': 'ONE WORD AND/OR A NUMBER',
}

/* ---------- Teks ---------- */
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: ' ' }
const decode = (s) => s.replace(/&(#?\w+);/g, (m, e) => ENTITIES[e] ?? (e[0] === '#' ? String.fromCodePoint(Number(e.slice(1))) : m))
/** HTML inline → teks polos; <br> menjadi baris baru. */
const text = (html) => decode(html.replace(/\s+/g, ' ').replace(/<br\s*\/?>/g, '\n').replace(/<[^>]+>/g, ''))
  .split('\n').map((l) => l.replace(/[ \u00a0]+/g, ' ').trim()).filter(Boolean).join('\n')
const line = (html) => text(html).replace(/\n/g, ' ')
const gaps = (s) => s.replace(GAP, (_, n) => `{{${n}}}`)
const blocksOf = (html) => [...html.matchAll(BLOCK)].map((m) => ({ tag: m[1], html: m[2], raw: m[0] }))
const itemsOf = (html) => [...html.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map((m) => line(m[1]))
const cellsOf = (html) => [...html.matchAll(/<t([hd])\b[^>]*>([\s\S]*?)<\/t\1>/g)].map((m) => line(m[2]))
function tableOf(html) {
  const rows = [...html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)].map((m) => cellsOf(m[1]))
  return /<th\b/.test(html) ? { head: rows[0], rows: rows.slice(1) } : { head: null, rows }
}
const lowerFirst = (s) => (/^[A-Z][A-Z]/.test(s) ? s : s[0].toLowerCase() + s.slice(1))
/** Teks Markdown: **tebal** dipertahankan (didukung RichText), *miring* menjadi teks biasa. */
const plain = (md) => md.replace(/\s+/g, ' ').replace(/(?<!\*)\*(?!\*)([^*]+)\*(?!\*)/g, '$1').trim()

/* ---------- Soal ---------- */
const NUMBERED = /^<strong>(\d+)\.<\/strong>\s*/
const LETTER_OPTION = /^([A-Z])\.\s+(.+)$/
const ROMAN = /^([ivx]+)[.)]?\s+(.+)$/

function letterOptions(blocks) {
  for (const b of blocks) {
    if (b.tag === 'ul' || b.tag === 'ol' || b.tag === 'table') {
      const opts = (b.tag === 'table' ? cellsOf(b.html) : itemsOf(b.html)).map((t) => t.match(LETTER_OPTION)).filter(Boolean)
      if (opts.length >= 3) return opts.map((m) => ({ key: m[1], text: m[2] }))
    }
    if (b.tag === 'p' && !NUMBERED.test(b.html)) {
      const parts = line(b.html.replace(/<strong>([A-Z])<\/strong>/g, '<strong>$1.</strong>')).split(/(?=\b[A-Z]\. )/).map((t) => t.trim().match(LETTER_OPTION)).filter(Boolean)
      if (parts.length >= 3) return parts.map((m) => ({ key: m[1], text: m[2] }))
      const lines = text(b.html).split('\n').map((t) => t.match(LETTER_OPTION)).filter(Boolean)
      if (lines.length >= 3) return lines.map((m) => ({ key: m[1], text: m[2] }))
    }
  }
  return null
}

/** Batas kata dari instruksi. */
function wordLimitOf(instruction) {
  const m = instruction.match(/(ONE|TWO|THREE|FOUR) WORDS?( ONLY)?( AND\/OR A NUMBER)?/)
  if (!m) return null
  return { words: { ONE: 1, TWO: 2, THREE: 3, FOUR: 4 }[m[1]], number: Boolean(m[3]) }
}

/** Semua ejaan yang diterima dari kunci ringkas ("14/14th/fourteenth", "7.30/7:30"). */
function acceptedAnswers(ans, context) {
  const out = ans.flatMap((a) => a.split('/')).map((a) => a.trim()).filter(Boolean)
  const isTime = /a\.m\.|p\.m\.|\btime\b/i.test(context)
  for (const a of [...out]) {
    if (isTime && /^\d{1,2}[.:][0-5]\d$/.test(a)) out.push(a.replace('.', ':'), a.replace(':', '.'))
  }
  return [...new Set(out)]
}

/** Isi formulir/catatan/tabel/ringkasan/bagan sebagai daftar blok berurutan. */
function templateOf(blocks, type) {
  const out = []
  let title = null
  const body = blocks.filter((b) => !(b.tag === 'p' && NUMBERED.test(b.html)))
  for (const b of body) {
    if (b.tag === 'ul' || b.tag === 'ol') out.push({ lines: itemsOf(b.html).map(gaps) })
    else if (b.tag === 'table') {
      const t = tableOf(b.html)
      out.push({ table: { head: t.head, rows: t.rows.map((r) => r.map(gaps)) } })
    } else if (b.tag === 'p') {
      let html = b.html.trim()
      const lead = html.match(/^<strong>([\s\S]*?)<\/strong>/)
      if (lead && !title && !out.length && !/_{3}/.test(lead[1])) {
        title = line(lead[1])
        html = html.slice(lead[0].length).trim()
        if (!html) continue
      }
      const t = gaps(text(html).replace(/_{3,}\n/g, '____ '))
      if (/^<(em|strong)>[\s\S]*<\/\1>$/.test(html) && !/\{\{/.test(t)) out.push({ heading: t.replace(/\n/g, ' ') })
      else if (type === 'flowchart') out.push({ steps: t.replace(/\n/g, ' ').split(/\s*↓\s*/).filter(Boolean) })
      else out.push({ text: t.replace(/\n/g, ' ') })
    }
  }
  return { ...(title ? { title } : {}), blocks: out }
}

const COMPLETION = { form: 'form', notes: 'note', table: 'table', flowchart: 'flowchart', summary: 'summary', sentence: 'sentence', short: 'short_answer' }
const MULTI = { TWO: 2, THREE: 3, FOUR: 4, FIVE: 5 }

function buildGroup({ skillId, block, instruction, body, key, pkg }) {
  const { from, to, type } = block
  const numbers = Array.from({ length: to - from + 1 }, (_, i) => from + i)
  const qid = (n) => `${skillId}-Q${n}`
  const blocks = blocksOf(body)
  const numbered = new Map(blocks.filter((b) => b.tag === 'p' && NUMBERED.test(b.html)).map((b) => [Number(b.html.match(NUMBERED)[1]), b.html.replace(NUMBERED, '')]))
  const explain = (n) => plain(key[n].exp)
  const base = { id: `${skillId}-G${from}`, instruction }
  const readOptions = () => {
    const options = letterOptions(blocks)
    if (options?.length !== block.options.length) throw new Error(`${base.id}: ${options?.length ?? 0} pilihan terbaca, seharusnya ${block.options.length}`)
    return options
  }
  const prompts = () => numbers.map((n) => {
    if (!numbered.has(n)) throw new Error(`${qid(n)}: teks soal tidak ditemukan`)
    return line(numbered.get(n)).replace(/_{3,}/g, '_____').replace(/\s*_____$/, (m) => (type === 'sentence' ? m : '')).trim()
  })
  const question = (n, extra) => ({ id: qid(n), number: n, ...extra, answer: key[n].ans, explanation: explain(n) })

  const multi = type === 'mcq' && instruction.match(/Choose (TWO|THREE|FOUR|FIVE) letters/)
  if (multi) {
    const options = readOptions()
    const stem = line(blocks.find((b) => b.tag === 'p')?.html.split(/<br\s*\/?>/)[0] ?? '')
    const rest = instruction.match(/^(Choose \w+ letters, [A-Z]–[A-Z]\.)\s*(.*)$/)
    const prompt = (rest[2] || stem).replace(/\s*\(Questions[^)]*\)/, '')
    return { ...base, instruction: rest[1], type: 'mcq_multi', choose: MULTI[multi[1]],
      questions: [{ ...question(from, { numbers, prompt, options }), answer: key[from].ans }] }
  }
  if (type === 'mcq') {
    return { ...base, type: 'mcq', questions: numbers.map((n) => {
      const lines = text(numbered.get(n)).split('\n')
      const at = lines.findIndex((l) => LETTER_OPTION.test(l))
      const options = lines.slice(at).map((l) => { const m = l.match(LETTER_OPTION); return { key: m[1], text: m[2] } })
      return question(n, { prompt: lines.slice(0, at).join(' '), options })
    }) }
  }
  if (type === 'tfng' || type === 'ynng') {
    const p = prompts()
    return { ...base, type, questions: numbers.map((n, i) => question(n, { prompt: p[i] })) }
  }
  if (type === 'headings') {
    const options = blocks.filter((b) => b.tag === 'ul').flatMap((b) => itemsOf(b.html)).map((t) => { const m = t.match(ROMAN); return { key: m[1], text: m[2] } })
    const p = prompts()
    return { ...base, type: 'matching_headings', options, questions: numbers.map((n, i) => question(n, { prompt: p[i] })) }
  }
  if (type === 'matching') {
    const info = /paragraph contains|which paragraph/i.test(instruction)
    const endings = /ending/i.test(instruction)
    const options = info ? block.options.map((k) => ({ key: k, text: k })) : readOptions()
    const p = prompts()
    return { ...base, type: 'matching', variant: info ? 'information' : endings ? 'sentence_endings' : 'features', options,
      questions: numbers.map((n, i) => question(n, { prompt: p[i] })) }
  }
  if (type === 'labelling') {
    const words = blocks.find((b) => b.tag === 'p' && /^<em>/.test(b.html) && /description/i.test(b.html))
    const figure = blocks.find((b) => b.tag === 'figure')
    const p = prompts()
    return { ...base, type: 'labelling', variant: /plan/i.test(instruction) ? 'plan' : 'map', answerMode: 'letter',
      options: block.options.map((k) => ({ key: k, text: k })),
      ...(figure ? { image: { src: `images/packages/p${pkg}-map.png`, alt: figure.html.match(/alt="([^"]*)"/)[1] } } : {}),
      ...(words ? { description: line(words.html).replace(/^.*?\):\s*/, '') } : {}),
      questions: numbers.map((n, i) => question(n, { prompt: p[i] })) }
  }

  // Isian
  const variant = COMPLETION[type]
  if (!variant) throw new Error(`${base.id}: tipe "${type}" belum didukung`)
  const wordBox = type === 'summary' && block.options?.length
  if (wordBox) {
    const options = readOptions()
    const paras = blocks.filter((b) => b.tag === 'p')
    return { ...base, type: 'completion', variant, answerMode: 'letter', options, template: templateOf(paras, type), questions: numbers.map((n) => question(n)) }
  }
  const fix = LIMIT_FIXES[qid(from)]
  if (fix) base.instruction = instruction = instruction.replace(/ONE WORD ONLY/, fix)
  const wordLimit = wordLimitOf(instruction)
  if (!wordLimit) throw new Error(`${base.id}: batas kata tidak terbaca di "${instruction}"`)
  const context = line(body)
  const answers = (n) => {
    if (ANSWER_FIXES[qid(n)]) return ANSWER_FIXES[qid(n)]
    const at = context.search(new RegExp(`\\(${n}\\)|\\b${n}\\. `))
    const out = acceptedAnswers(key[n].ans, context.slice(Math.max(0, at - 30), at + 45))
    if (!out.some((a) => withinWordLimit(a, wordLimit))) console.warn(`! ${qid(n)}: kunci ${JSON.stringify(out)} tidak sesuai "${instruction.match(/(ONE|TWO|THREE) WORD.*?(ONLY|NUMBER|WORDS|(?=\.))/)?.[0]}"`)
    return out
  }
  const usesList = type === 'sentence' || type === 'short'
  const template = usesList ? null : templateOf(blocks, type)
  const p = usesList ? prompts() : null
  return { ...base, type: 'completion', variant, answerMode: 'text', wordLimit, ...(skillId.endsWith('-R') ? { fromPassage: true } : {}), ...(template ? { template } : {}),
    questions: numbers.map((n, i) => ({ ...question(n, usesList ? { prompt: p[i] } : {}), answer: answers(n) })) }
}

/** Pecah HTML soal per kelompok sesuai daftar blok (from–to). */
function buildGroups({ skillId, html, blocks, key, pkg }) {
  // "(12) ____ …" di awal butir daftar terbaca sebagai <ol start="12"> oleh pembuat paket; kembalikan nomornya
  html = html.replace(/<ol start="(\d+)"[^>]*>\s*<li>(?:<p>)?\s*(_{3}[\s\S]*?)(?:<\/p>)?<\/li>\s*<\/ol>/g, '($1) $2')
  const START = /<p><strong>Questions? (\d+)(?:–(\d+))?<\/strong>|<h3[^>]*>Questions? (\d+)(?:–(\d+))?<\/h3>/g
  const marks = [...html.matchAll(START)].map((m) => ({ at: m.index, end: m.index + m[0].length, from: Number(m[1] ?? m[3]), inline: Boolean(m[1]) }))
  return blocks.map((block) => {
    const i = marks.findIndex((m) => m.from === block.from)
    if (i < 0) throw new Error(`${skillId}: awal soal ${block.from} tidak ditemukan`)
    let chunk = html.slice(marks[i].end, marks[i + 1]?.at)
    if (!marks[i].inline) chunk = chunk.replace(/^\s*<p>/, '')
    const stop = chunk.indexOf('</p>')
    return buildGroup({ skillId, block, instruction: line(chunk.slice(0, stop)), body: chunk.slice(stop + 4), key, pkg })
  })
}

/* ---------- Listening & Reading ---------- */
const VOICE = { bf: ['female', 'en-GB'], bm: ['male', 'en-GB'], af: ['female', 'en-US'], am: ['male', 'en-US'] }
const speakerName = (s) => (s === 'NAR' ? 'Narrator' : /^[A-Z]$/.test(s) ? `Speaker ${s}` : s)

function buildListening(src, ctx) {
  const id = `P${ctx.pkg}-L`
  return {
    id, title: `Paket ${ctx.pkg}: Listening`, mode: 'full_test', module: 'both', level: ctx.level, durationMin: 30, transferMin: 2,
    objectives: ['Mengikuti empat part Listening dengan audio yang diputar satu kali', 'Menuliskan jawaban sesuai batas kata sambil mendengarkan'],
    sections: src.parts.map((part) => {
      const lines = part.script.map((l) => ({ speaker: speakerName(l.speaker), text: plain(l.text) }))
      // Pengumuman 10 menit menyalin jawaban dibuang: aplikasi memberi 2 menit cek jawaban (IELTS di komputer)
      const cut = lines.findIndex((l) => /ten minutes to transfer/i.test(l.text))
      const transcript = cut < 0 ? lines : [...lines.slice(0, cut), { speaker: 'Narrator', text: 'That is the end of part four.' }]
      const voices = {}
      for (const l of part.script) {
        const v = VOICE[l.voice?.slice(0, 2)]
        if (v && l.speaker !== 'NAR') voices[speakerName(l.speaker)] = { gender: v[0], accent: v[1] }
      }
      return {
        id: `${id}-S${part.part}`, part: part.part, audio: `audio/packages/p${ctx.pkg}-${part.part}.mp3`, voices, transcript,
        groups: buildGroups({ skillId: id, html: part.html, blocks: part.blocks, key: src.key, pkg: ctx.pkg }),
      }
    }),
  }
}

function buildReading(src, ctx) {
  const id = `P${ctx.pkg}-R`
  return {
    id, title: `Paket ${ctx.pkg}: Reading`, mode: 'full_test', module: src.module, level: ctx.level, durationMin: 60,
    objectives: ['Menyelesaikan 40 soal dari tiga teks dalam 60 menit', 'Menemukan bukti jawaban di teks, bukan dari pengetahuan umum'],
    passages: src.passages.map((p) => ({
      id: `${id}-P${p.n}`, number: p.n, title: p.title, suggestedMin: 20,
      paragraphs: blocksOf(p.html).filter((b) => b.tag === 'p').map((b) => {
        const m = b.html.match(/^<strong>([A-Z])\.<\/strong>\s*/)
        return { label: m ? m[1] : null, text: line(m ? b.html.slice(m[0].length) : b.html) }
      }),
      groups: buildGroups({ skillId: id, html: p.qhtml, blocks: p.blocks, key: src.key, pkg: ctx.pkg }),
    })),
  }
}

/* ---------- Writing ---------- */
const SUBTYPES = { bar: 'Bar chart', line: 'Line graph', pie: 'Pie charts', pies: 'Pie charts', table: 'Table', process: 'Process', frog: 'Process', map: 'Maps', maps: 'Maps' }

function modelAnswer(html) {
  const at = html.search(/<h3[^>]*>\s*MODEL\s+JAWABAN/)
  if (at < 0) throw new Error('model jawaban tidak ditemukan')
  const part = html.slice(at)
  const band = line(part.match(/<h3[^>]*>([\s\S]*?)<\/h3>/)[1]).match(/band\s+([\d.,–-]+)/i)?.[1].replace(/[^\d]+$/, '')
  const quote = part.match(/<blockquote>([\s\S]*?)<\/blockquote>/)
  const why = part.slice(quote.index).match(/Kenapa[\s\S]*?<\/p>\s*<ul>([\s\S]*?)<\/ul>/)
  return { band, paragraphs: blocksOf(quote[1]).filter((b) => b.tag === 'p').map((b) => line(b.html)), whyBand: why ? itemsOf(why[1]).join(' ') : null }
}

function promptOf(html, minWords) {
  const paras = blocksOf(html).filter((b) => b.tag === 'p').map((b) => line(b.html))
  const main = paras.find((p) => p.includes(`Write at least ${minWords} words`))
  if (!main) throw new Error('instruksi Writing tidak ditemukan')
  return main.replace(`Write at least ${minWords} words.`, '').trim()
}

function buildWriting(src, ctx) {
  const id = `P${ctx.pkg}-W`
  const cut = src.theme.lastIndexOf(' & ')
  const [theme1, theme2] = [src.theme.slice(0, cut), src.theme.slice(cut + 3)]
  const kind = src.images[0].match(/_(\w+)\.png$/)[1]
  const alt = src.task1.match(/<img[^>]*alt="([^"]*)"/)[1]
  // Data grafik (tabel) dan tahapan proses dipakai sebagai alternatif teks dari gambar
  const table = blocksOf(src.task1).find((b) => b.tag === 'table')
  const unit = blocksOf(src.task1).map((b) => line(b.html)).find((t) => /^\(.+\)$/.test(t))
  const steps = line(src.task1).match(/Tahapan: (.+?)(?: Catatan:|$)/)?.[1]
  const data = table ? tableOf(table.html) : steps ? { head: ['No.', 'Stage'], rows: steps.split(' → ').map((s) => { const m = s.match(/^\((\d+)\) (.+?)\.?$/); return [m[1], m[2].replace(/\s*\([^)]*bukan[^)]*\)/, ' (not for drinking)')] }) } : null
  if (data && unit && !data.head[0]) data.head[0] = unit
  const common = { module: 'academic', level: ctx.level, source: ctx.source }
  return [
    { id: `${id}1`, task: 'task1', ...common, subtype: kind, title: `${SUBTYPES[kind]}: ${theme1}`, timeMin: 20, minWords: 150,
      objectives: ['Menulis overview yang merangkum pola utama', 'Memilih dan membandingkan data yang paling penting'],
      prompt: promptOf(src.task1, 150),
      visual: { kind: 'image', title: SUBTYPES[kind], images: [{ src: `images/packages/p${ctx.pkg}-task1.png`, alt: `${SUBTYPES[kind]}: ${alt}` }], ...(data ? { table: data } : {}) },
      modelAnswer: modelAnswer(src.answer_key_task1), checklist: 'task1_academic' },
    { id: `${id}2`, task: 'task2', ...common, module: 'both', subtype: 'essay', title: theme2, timeMin: 40, minWords: 250,
      objectives: ['Menjawab semua bagian pertanyaan dengan posisi yang jelas', 'Mengembangkan setiap alasan dengan penjelasan dan contoh'],
      prompt: promptOf(src.task2, 250), modelAnswer: modelAnswer(src.answer_key_task2), checklist: 'task2' },
  ]
}

/* ---------- Speaking ---------- */
function buildSpeaking(src, ctx) {
  const id = `P${ctx.pkg}-S`
  const band = line(src.sample_answers.match(/<h2[^>]*>([\s\S]*?)<\/h2>/)?.[1] ?? '').match(/band\s+([\d.,–-]+\d)/i)?.[1] ?? null
  const answers = { 1: {}, 2: [], 3: {} }
  let part = 0
  for (const b of blocksOf(src.sample_answers)) {
    if (b.tag === 'h2') continue
    let html = b.html
    const head = html.match(/^\s*<strong>Part (\d)[^<]*<\/strong>\s*/)
    if (head) { part = Number(head[1]); html = html.slice(head[0].length) }
    const n = html.match(NUMBERED)
    const t = line(n ? html.replace(NUMBERED, '') : html).replace(/^>\s*/, '')
    if (!t || !part) continue
    if (part === 2) answers[2].push(t)
    else if (n) answers[part][Number(n[1])] = t
  }
  const topics = []
  for (const b of blocksOf(src.part1.html)) {
    const topic = line(b.html).match(/^Topic: (.+)$/)
    if (topic) { topics.push({ id: `${id}-P1-${topics.length + 1}`, topic: topic[1], intro: `Let's talk about ${lowerFirst(topic[1])}.`, questions: [], samples: {}, sampleBand: band }); continue }
    const n = b.html.match(NUMBERED)
    if (!n) continue
    const t = topics.at(-1)
    if (answers[1][n[1]]) t.samples[t.questions.length] = answers[1][n[1]]
    t.questions.push(line(b.html.replace(NUMBERED, '')))
  }
  const card = line(src.part2.html.match(/<blockquote>([\s\S]*?)<\/blockquote>/)[1])
  const m = card.match(/^(.+?\.)\s*You should say:?\s*-\s*(.+)$/)
  if (!m) throw new Error(`${id}: cue card tidak terbaca: ${card}`)
  const points = m[2].split(/\s+-\s+/).map((x) => x.trim())
  const p2 = { id: `${id}-P2`, linkedPart3: `${id}-P3`, sampleBand: band,
    cueCard: { title: m[1], bullets: points.slice(0, -1), explain: points.at(-1) },
    ...(answers[2].length ? { sample: { paragraphs: answers[2] } } : {}) }
  const p3 = { id: `${id}-P3`, theme: lowerFirst(m[1].replace(/^Describe\s+/, '').replace(/\.$/, '')), questions: src.part3.questions.map((q) => plain(q)),
    samples: Object.fromEntries(Object.entries(answers[3]).map(([n, t]) => [Number(n) - 1, t])), sampleBand: band }
  return { id, title: `Paket ${ctx.pkg}: Speaking`, level: ctx.level, source: ctx.source,
    part1: topics.map((t) => ({ topic: t.id, q: t.questions.map((_, i) => i) })), part2: p2.id, part3: p3.id,
    bank: { part1: topics, part2: [p2], part3: [p3] } }
}

/* ---------- Paket ---------- */
const LEVEL = [[/^Foundation/, 'beginner'], [/^Elementary/, 'intermediate'], [/^Intermediate/, 'upper_intermediate'], [/^Upper/, 'upper_intermediate'], [/^Advanced/, 'advanced']]

function buildPackage(src) {
  const pkg = String(src.number).padStart(3, '0')
  const level = LEVEL.find(([re]) => re.test(src.listening.level))?.[1]
  if (!level) throw new Error(`Paket ${pkg}: level "${src.listening.level}" tidak dikenal`)
  const ctx = { pkg, level, source: { kind: 'drive', title: `Paket ${pkg}` } }
  const meta = {
    id: `PKT-${pkg}`, number: src.number, title: `Paket ${pkg}`, level, targetBand: src.listening.target_band, module: src.reading.module,
    topics: { listening: src.listening.theme, reading: src.reading.theme, writing: src.writing.theme, speaking: src.speaking.theme },
  }
  const [writing1, writing2] = buildWriting(src.writing, ctx)
  return { meta, data: { id: meta.id, listening: buildListening(src.listening, ctx), reading: buildReading(src.reading, ctx), writing1, writing2, speaking: buildSpeaking(src.speaking, ctx) } }
}

const dir = process.argv[2]
if (!dir) { console.error('Pakai: node scripts/import-packages.mjs <folder JSON paket>'); process.exit(1) }
const index = []
let failed = 0
for (const file of readdirSync(dir).filter((f) => /^\d{3}\.json$/.test(f)).sort()) {
  try {
    const { meta, data } = buildPackage(JSON.parse(readFileSync(join(dir, file), 'utf8')))
    writeFileSync(new URL(`p${meta.title.slice(6)}.json`, OUT), `${JSON.stringify(data)}\n`)
    index.push(meta)
  } catch (e) { failed++; console.error(`✗ ${file}: ${e.message}`) }
}
writeFileSync(new URL('index.js', OUT), `/** Daftar paket mock test. Dibuat oleh scripts/import-packages.mjs, jangan diedit manual. */\nexport const packages = ${JSON.stringify(index, null, 2)}\n`)
console.log(`${index.length} paket diimpor${failed ? `, ${failed} gagal` : ''}`)
if (failed) process.exit(1)
