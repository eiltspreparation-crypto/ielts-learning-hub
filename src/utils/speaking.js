/**
 * speaking.js — susunan giliran tes Speaking, analisis transkrip, dan estimasi band per kriteria.
 * Semua hasil adalah ESTIMASI untuk latihan, bukan skor resmi IELTS.
 */
import { roundBand } from './scoring.js'
import { SPEAKING_CRITERIA } from '../data/schema.js'
import { LINKERS, checkGrammar } from './writing.js'
import { matchSpeaking } from './topicMatch.js'

/** Band maksimal Fluency & Coherence bila Part 2 atau Part 3 melenceng dari topik. */
export const OFF_TOPIC_CAP = 5

/* ---------- Susunan giliran ---------- */

/**
 * Ubah latihan menjadi daftar giliran (turn) yang dijalankan berurutan.
 * Turn: { id, part, prompt, say (teks yang dibacakan examiner), prepSec, maxSec, minSec, minWords, sample?, cueCard? }
 */
export function buildTurns(kind, item, bank, config) {
  const p1 = (topic, idxs) => idxs.map((i, n) => ({
    id: `${topic.id}#${i}`, part: 1, topicId: topic.id, prompt: topic.questions[i],
    say: n === 0 ? `${topic.intro} ${topic.questions[i]}` : topic.questions[i],
    maxSec: config.part1.maxSec, minWords: config.part1.minWords, sample: topic.samples?.[i], sampleBand: topic.sampleBand,
  }))
  const p2 = (card) => [{
    id: card.id, part: 2, topicId: card.id, prompt: card.cueCard.title, cueCard: card.cueCard, ideaPrompts: card.ideaPrompts,
    say: `Now, I'm going to give you a topic, and I'd like you to talk about it for one to two minutes. You have one minute to think about what you're going to say. ${card.cueCard.title}`,
    prepSec: config.part2.prepSec, maxSec: config.part2.speakMaxSec, minSec: config.part2.speakMinSec,
    sample: card.sample?.paragraphs.join(' '), sampleAudio: card.sample?.audio, sampleBand: card.sampleBand,
  }]
  const p3 = (theme, first) => theme.questions.map((q, i) => ({
    id: `${theme.id}#${i}`, part: 3, topicId: theme.id, prompt: q,
    say: i === 0 && first ? `We've been talking about ${theme.theme.toLowerCase()}. Let's discuss this topic more generally. ${q}` : q,
    maxSec: config.part3.maxSec, minWords: config.part3.minWords, sample: theme.samples?.[i], sampleBand: theme.sampleBand,
  }))
  const find = (part, id) => bank[part].find((x) => x.id === id)

  if (kind === 'part1') return p1(item, item.questions.map((_, i) => i))
  if (kind === 'part2') return p2(item)
  if (kind === 'part3') return p3(item, false)
  // tes penuh
  return [
    ...item.part1.flatMap(({ topic, q }) => p1(find('part1', topic), q)),
    ...p2(find('part2', item.part2)),
    ...p3(find('part3', item.part3), true),
  ]
}

/* ---------- Analisis ---------- */

const tokens = (text) => (String(text).toLowerCase().match(/[a-z]+(?:['’][a-z]+)?/g) || [])
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Hitung kata pengisi (um, uh, you know…) dalam teks. */
export function countFillers(text, fillerWords) {
  const lower = ` ${String(text).toLowerCase()} `
  return fillerWords.reduce((n, f) => n + (lower.match(new RegExp(`\\b${escapeRe(f)}\\b`, 'g'))?.length ?? 0), 0)
}

// Aturan grammar yang bergantung pada tanda baca tidak dipakai untuk transkrip lisan.
const PUNCTUATION_RULES = new Set(['GR-010', 'GR-011'])

/**
 * Analisis semua giliran yang sudah direkam.
 * turns: [{ ...turn, transcript, durationSec, confidences: number[], longPauses, stt: boolean }]
 * Metrik berbasis transkrip bernilai null bila Speech-to-Text tidak tersedia (item checklist menjadi manual).
 */
export function analyzeSpeaking(turns, { config, grammarRules }) {
  const m = config.autoMetrics
  const text = turns.map((t) => t.transcript ?? '').join(' ')
  const words = tokens(text)
  const unique = new Set(words).size
  const speakSec = turns.reduce((s, t) => s + (t.durationSec || 0), 0)
  const stt = turns.some((t) => t.stt) && words.length > 0
  const wpm = speakSec > 0 ? Math.round(words.length / (speakSec / 60)) : 0
  const fillers = countFillers(text, m.fillerWords)
  const fillerRate = words.length ? (fillers / words.length) * 100 : 0
  const longPauses = turns.reduce((s, t) => s + (t.longPauses || 0), 0)
  const pausesPerMin = speakSec > 0 ? longPauses / (speakSec / 60) : 0
  const guiraud = words.length ? unique / Math.sqrt(words.length) : 0
  const linkers = LINKERS.filter((l) => new RegExp(`\\b${escapeRe(l)}\\b`, 'i').test(text))
  const grammar = checkGrammar(text, grammarRules.filter((r) => !PUNCTUATION_RULES.has(r.id)))
  const conf = turns.flatMap((t) => t.confidences ?? []).filter((c) => c > 0)
  const confidence = conf.length ? conf.reduce((a, b) => a + b, 0) / conf.length : null

  // Panjang jawaban per giliran: Part 2 dari durasi; Part 1/3 dari jumlah kata (atau durasi bila tanpa transkrip)
  const short = turns.filter((t) => {
    if (t.part === 2) return (t.durationSec || 0) < t.minSec
    if (stt) return tokens(t.transcript).length < t.minWords
    return (t.durationSec || 0) < (t.part === 1 ? 10 : 20)
  })
  const [lo, hi] = m.wordsPerMinute.target
  // Transkrip dari AI tidak membawa data jeda dan sering menghilangkan "um/uh", jadi kedua item itu dinilai manual
  const exact = stt && !turns.some((t) => t.transcriptBy === 'ai')
  const auto = {
    length: { ok: short.length <= Math.floor(turns.length / 4), detail: short.length ? `${short.length} dari ${turns.length} jawaban terlalu pendek` : 'Semua jawaban cukup panjang' },
    pace: stt ? { ok: wpm >= lo && wpm <= hi, detail: `${wpm} kata/menit (wajar ${lo}–${hi})` } : null,
    fillers: exact ? { ok: fillerRate <= m.maxFillersPer100, detail: `${fillers} filler (${fillerRate.toFixed(1)} per 100 kata)` } : null,
    pauses: exact ? { ok: pausesPerMin <= m.maxLongPausesPerMin, detail: `${longPauses} jeda > ${m.longPauseSec} detik` } : null,
    linkers: stt ? { ok: linkers.length >= Math.min(4, 1 + Math.ceil(turns.length / 2)), detail: `${linkers.length} penghubung berbeda` } : null,
    variety: stt ? { ok: guiraud >= m.guiraudMin, detail: `${unique} kata unik dari ${words.length} (indeks ${guiraud.toFixed(1)}, min. ${m.guiraudMin})` } : null,
    grammar: stt ? { ok: grammar.length <= Math.max(2, Math.floor(words.length / 150)), detail: `${grammar.length} temuan` } : null,
    clarity: stt && confidence != null ? { ok: confidence >= m.minConfidence, detail: `keyakinan pengenalan ${(confidence * 100).toFixed(0)}%` } : null,
  }
  return { words: words.length, unique, speakSec, wpm, fillers, fillerRate, longPauses, guiraud, linkers, grammar, confidence, stt, short, auto, topicMatch: stt ? matchSpeaking(turns) : null }
}

/** Status centang item: otomatis bila metrik tersedia, selain itu dari pilihan pengguna. */
export function resolveSpeakingChecklist(checklist, analysis, manual) {
  return Object.fromEntries(
    Object.entries(checklist).map(([crit, items]) => [
      crit,
      items.filter((it) => !(it.autoOnly && !analysis.auto[it.auto])).map((it) => {
        const a = it.auto ? analysis.auto[it.auto] : null
        return { ...it, isAuto: Boolean(a), detail: a?.detail, checked: a ? a.ok : Boolean(manual[`${crit}.${it.id}`]) }
      }),
    ]),
  )
}

/**
 * Estimasi band: 4 + 4 × (item terpenuhi / total), dibulatkan ke 0.5, maks 8; dibatasi cap bila item cap gagal atau topik melenceng.
 * Kriteria tanpa bukti sama sekali tidak diberi nilai (masuk `missing`). Durasi saja bukan bukti kemampuan.
 * overall null bila FC, LR atau GRA belum punya bukti; Pronunciation boleh kosong, seperti pada penilaian guru.
 */
export function estimateSpeakingBands(resolved, { topicStatus } = {}) {
  const criteria = {}
  const missing = []
  for (const [crit, items] of Object.entries(resolved)) {
    if (!items.some((i) => (i.isAuto ? i.auto !== 'length' : i.checked))) { missing.push(crit); continue }
    let band = Math.min(8, roundBand(4 + (4 * items.filter((i) => i.checked).length) / items.length))
    for (const it of items) if (it.cap && !it.checked) band = Math.min(band, it.cap)
    if (crit === 'FC' && topicStatus === 'off') band = Math.min(band, OFF_TOPIC_CAP)
    criteria[crit] = band
  }
  const values = Object.values(criteria)
  const scored = missing.every((c) => c === 'P')
  return { criteria, missing, overall: scored ? roundBand(values.reduce((a, b) => a + b, 0) / values.length) : null }
}

/** Nama kriteria yang belum punya bukti, dipisah koma. */
export const missingText = (missing) => missing.map((c) => SPEAKING_CRITERIA[c].label).join(', ')

/**
 * Isi transkrip yang kosong dengan yang didengar AI. transcripts sejajar dengan jawaban yang punya rekaman.
 * Bila jumlahnya tidak cocok, tidak diisi agar transkrip tidak tertukar antar-jawaban.
 */
export function fillTranscripts(recorded, transcripts) {
  if (!transcripts || transcripts.length !== recorded.filter((t) => t.blob).length) return recorded
  let i = 0
  return recorded.map((t) => {
    if (!t.blob) return t
    const heard = transcripts[i++]
    return t.transcript || !heard ? t : { ...t, transcript: heard, stt: true, transcriptBy: 'ai', confidences: [], longPauses: null }
  })
}
