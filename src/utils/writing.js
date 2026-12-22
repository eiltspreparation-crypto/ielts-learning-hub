/**
 * writing.js — analisis otomatis jawaban Writing dan estimasi band per kriteria.
 * Semua hasil adalah ESTIMASI untuk latihan, bukan skor resmi IELTS.
 */
import { roundBand } from './scoring.js'
import { matchWriting } from './topicMatch.js'

/** Band maksimal kriteria pertama (TA/TR) bila jawaban melenceng dari topik. */
export const OFF_TOPIC_CAP = 4

/** Jumlah kata seperti hitungan IELTS: angka dihitung sebagai kata, tanda baca tidak. */
export const wordCount = (text) => (String(text).match(/[A-Za-z0-9\u00C0-\u024F£$€][\w'’%£$€.,:-]*/g) || []).length

/** Kata/frasa penghubung yang dihitung untuk variasi linking (huruf kecil). */
export const LINKERS = [
  'however', 'moreover', 'furthermore', 'in addition', 'additionally', 'therefore', 'as a result', 'consequently',
  'on the other hand', 'by contrast', 'in contrast', 'whereas', 'while', 'although', 'even though', 'despite',
  'nevertheless', 'for example', 'for instance', 'such as', 'in conclusion', 'to conclude', 'overall', 'firstly',
  'secondly', 'finally', 'first', 'then', 'next', 'after that', 'following this', 'meanwhile', 'similarly',
  'likewise', 'because', 'since', 'so that', 'in particular', 'as well as', 'not only', 'once', 'as for',
]

const OVERVIEW = /\b(overall|in general|generally speaking|it is (clear|evident|noticeable) that|in summary)\b/i
const CONTRACTION = /\b[a-z]+(n['’]t|['’](re|ve|ll|m|d))\b/gi
const INFORMAL_SIGNOFF = /^(best wishes|all the best|love|lots of love|take care|cheers|see you soon|best|warm wishes|regards)\b/i

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const LINKER_RES = LINKERS.map((l) => [l, new RegExp(`\\b${escapeRe(l)}\\b`, 'i')])

export const paragraphsOf = (text) => text.split(/\n\s*\n|\r\n\s*\r\n/).map((p) => p.trim()).filter(Boolean)

/** Cek grammar berbasis aturan. Mengembalikan daftar temuan { rule, match, index }. */
export function checkGrammar(text, rules) {
  const hits = []
  for (const rule of rules) {
    const re = new RegExp(rule.pattern, rule.flags.includes('g') ? rule.flags : `${rule.flags}g`)
    for (const m of text.matchAll(re)) {
      if (rule.group && rule.exceptions?.includes(String(m[rule.group]).toLowerCase())) continue
      hits.push({ rule, match: m[0].replace(/^[.!?\s]+/, '').trim(), index: m.index })
    }
  }
  return hits.sort((a, b) => a.index - b.index)
}

/** Nada surat GT: salam pembuka, penutup, dan singkatan sesuai tone. */
export function checkLetterTone(text, topic) {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean)
  const first = lines[0] ?? ''
  const issues = []
  const hasDear = /^dear\b/i.test(first)
  if (!hasDear) issues.push(`Mulai surat dengan salam, mis. "${topic.salutation}"`)
  const formalOpen = /^dear (sir|madam|sir or madam)/i.test(first)
  const tail = lines.slice(-3).join('\n')
  const faithfully = /yours faithfully/i.test(tail)
  const sincerely = /yours sincerely/i.test(tail)
  const informalClose = lines.slice(-3).some((l) => INFORMAL_SIGNOFF.test(l))
  const contractions = text.match(CONTRACTION)?.length ?? 0

  if (topic.tone === 'formal' || topic.tone === 'semi_formal') {
    if (formalOpen && !faithfully) issues.push('Salam "Dear Sir or Madam" ditutup dengan "Yours faithfully,"')
    if (hasDear && !formalOpen && !sincerely) issues.push('Salam dengan nama (Dear Mr …) ditutup dengan "Yours sincerely,"')
    if (informalClose) issues.push('Penutup informal (Best wishes, Love) tidak cocok untuk surat formal/semi-formal')
    if (topic.tone === 'formal' && contractions > 1) issues.push(`Hindari singkatan (I'm, can't) di surat formal: ${contractions} ditemukan`)
  } else {
    if (formalOpen) issues.push('Surat untuk teman memakai nama, mis. "Dear Tom,"')
    if (!informalClose) issues.push('Tutup surat informal dengan "Best wishes," atau "Take care,"')
  }
  return { ok: issues.length === 0, issues, contractions }
}

const PARA_RANGE = { task1_academic: [3, 5], task1_general: [4, 8], task2: [4, 6] }

/** Analisis lengkap satu jawaban. */
export function analyzeWriting(text, topic, rules) {
  const words = wordCount(text)
  const paragraphs = paragraphsOf(text)
  const [minP, maxP] = PARA_RANGE[topic.checklist] ?? [3, 6]
  const linkers = LINKER_RES.filter(([, re]) => re.test(text)).map(([l]) => l)
  const minLinkers = topic.task === 'task2' ? 5 : 4
  const grammar = checkGrammar(text, rules)
  const sentences = text.split(/[.!?]+\s/).filter((s) => s.trim().length > 0).length
  const tone = topic.module === 'general' && topic.task === 'task1' ? checkLetterTone(text, topic) : null
  const grammarLimit = Math.max(2, Math.floor(words / 100))

  const auto = {
    words: { ok: words >= topic.minWords, detail: `${words}/${topic.minWords} kata` },
    paragraphs: { ok: paragraphs.length >= minP && paragraphs.length <= maxP, detail: `${paragraphs.length} paragraf (ideal ${minP}–${maxP})` },
    linking: { ok: linkers.length >= minLinkers, detail: `${linkers.length} penghubung berbeda (min. ${minLinkers})` },
    overview: { ok: OVERVIEW.test(text), detail: OVERVIEW.test(text) ? 'Kalimat overview ditemukan' : 'Belum ada "Overall, …"' },
    grammar: { ok: grammar.length <= grammarLimit, detail: `${grammar.length} temuan (batas ${grammarLimit})` },
    letterTone: tone ? { ok: tone.ok, detail: tone.ok ? 'Salam & penutup sesuai' : tone.issues[0] } : { ok: true, detail: '' },
  }
  return { words, paragraphs: paragraphs.length, sentences, linkers, grammar, tone, auto, topicMatch: matchWriting(text, topic) }
}

/** Kalimat yang bisa dipilih sebagai bukti (minimal 4 kata). */
export const sentencesOf = (text) =>
  paragraphsOf(text).flatMap((p) => p.replace(/\s+/g, ' ').match(/[^.!?]+(?:[.!?](?!\s|$)[^.!?]*)*[.!?]*/g) ?? []).map((s) => s.trim()).filter((s) => wordCount(s) >= 4)

/** Status centang semua item: auto dari analisis, manual dari pilihan pengguna. */
export function resolveChecklist(checklist, analysis, manual) {
  return Object.fromEntries(
    Object.entries(checklist).map(([crit, items]) => [
      crit,
      items.map((it) => ({ ...it, checked: it.auto ? analysis.auto[it.auto].ok : Boolean(manual[`${crit}.${it.id}`]) })),
    ]),
  )
}

/**
 * Estimasi band per kriteria: 4 + 4 × (item terpenuhi / total item), dibulatkan ke 0.5, maks 8.
 * Bila item ber-"cap" tidak terpenuhi, band kriteria dibatasi pada nilai cap (mis. 5).
 * Teks sangat pendek (< 50% batas kata) dibatasi band 4 untuk semua kriteria.
 * Jawaban yang melenceng dari topik (topicStatus 'off') membatasi kriteria pertama.
 */
export function estimateBands(resolved, { words, minWords, topicStatus }) {
  const criteria = {}
  for (const [i, [crit, items]] of Object.entries(resolved).entries()) {
    const ratio = items.filter((i) => i.checked).length / items.length
    let band = Math.min(8, roundBand(4 + 4 * ratio))
    for (const it of items) if (it.cap && !it.checked) band = Math.min(band, it.cap)
    if (words < minWords * 0.5) band = Math.min(band, 4)
    if (i === 0 && topicStatus === 'off') band = Math.min(band, OFF_TOPIC_CAP)
    criteria[crit] = band
  }
  const values = Object.values(criteria)
  const overall = roundBand(values.reduce((a, b) => a + b, 0) / values.length)
  return { criteria, overall }
}
