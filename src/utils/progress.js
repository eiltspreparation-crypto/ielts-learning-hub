/** progress.js — agregasi riwayat latihan untuk halaman Progress (semua angka = estimasi latihan). */
import { QUESTION_TYPES } from '../data/schema.js'
import { roundBand } from './scoring.js'
import { currentBand, effectiveAttempts } from './assessment.js'

export const SKILL_KEYS = ['listening', 'reading', 'writing', 'speaking']

const VARIANT_LABEL = {
  features: 'features', information: 'information', sentence_endings: 'sentence endings', classification: 'classification', general: 'umum',
  form: 'form', note: 'note', table: 'table', sentence: 'sentence', summary: 'summary', flowchart: 'flow-chart', short_answer: 'short answer',
  word_form: 'word form', error_correction: 'error correction', map: 'map', plan: 'plan', diagram: 'diagram',
}

/** Label tipe soal dari kunci "type" atau "type:variant". */
export function typeLabel(key) {
  const [type, variant] = key.split(':')
  const base = QUESTION_TYPES[type]?.label ?? type
  return variant ? `${base} (${VARIANT_LABEL[variant] ?? variant})` : base
}

/** Akurasi per tipe soal dari semua percobaan Listening/Reading, terlemah lebih dulu. */
export function typeAccuracy(attempts, { minTotal = 3 } = {}) {
  const agg = {}
  for (const a of attempts) {
    if (!a.byType || (a.skill !== 'listening' && a.skill !== 'reading')) continue
    for (const [key, { correct, total }] of Object.entries(a.byType)) {
      const id = `${a.skill}|${key}`
      agg[id] ??= { skill: a.skill, key, label: typeLabel(key), correct: 0, total: 0 }
      agg[id].correct += correct
      agg[id].total += total
    }
  }
  return Object.values(agg)
    .filter((x) => x.total >= minTotal)
    .map((x) => ({ ...x, pct: Math.round((x.correct / x.total) * 100) }))
    .sort((a, b) => a.pct - b.pct || b.total - a.total)
}

/** Rata-rata band per kriteria dari n percobaan terakhir (Writing/Speaking). */
export function criteriaAverages(attempts, skill, n = 5) {
  const recent = effectiveAttempts(attempts).filter((a) => a.skill === skill && a.criteria).slice(-n)
  if (!recent.length) return null
  const sums = {}
  for (const a of recent) for (const [c, b] of Object.entries(a.criteria)) (sums[c] ??= []).push(b)
  return { count: recent.length, criteria: Object.fromEntries(Object.entries(sums).map(([c, list]) => [c, roundBand(list.reduce((x, y) => x + y, 0) / list.length)])) }
}

/** Ringkasan per skill: jumlah latihan, band terakhir, terbaik, rata-rata 3 terakhir. */
export function skillSummary(attempts, now = new Date()) {
  return Object.fromEntries(SKILL_KEYS.map((skill) => {
    const list = attempts.filter((a) => a.skill === skill)
    const banded = effectiveAttempts(list).filter((a) => typeof a.band === 'number')
    const current = currentBand(attempts, skill, now)
    const last3 = banded.slice(-3)
    return [skill, {
      count: list.length,
      latest: current.band,
      source: current.source,
      note: current.note,
      best: banded.length ? Math.max(...banded.map((a) => a.band)) : null,
      recentAvg: last3.length ? roundBand(last3.reduce((s, a) => s + a.band, 0) / last3.length) : null,
    }]
  }))
}

const iso = (d) => {
  const tz = d.getTimezoneOffset() * 60000
  return new Date(d.getTime() - tz).toISOString().slice(0, 10)
}

/**
 * Kalender belajar n minggu terakhir (kolom = minggu, Senin–Minggu).
 * count = jumlah latihan pada hari itu; studied = hari tercatat sebagai hari belajar.
 */
export function studyCalendar(studyDays, attempts, { weeks = 12, today = new Date() } = {}) {
  const days = new Set(studyDays)
  const counts = {}
  for (const a of attempts) { const d = iso(new Date(a.date)); counts[d] = (counts[d] ?? 0) + 1 }
  const end = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  const start = new Date(end)
  start.setDate(start.getDate() - ((end.getDay() + 6) % 7) - (weeks - 1) * 7) // Senin, n-1 minggu lalu
  const cols = []
  for (let w = 0; w < weeks; w++) {
    const col = []
    for (let i = 0; i < 7; i++) {
      const d = new Date(start)
      d.setDate(start.getDate() + w * 7 + i)
      const key = iso(d)
      col.push({ date: key, count: counts[key] ?? 0, studied: days.has(key) || Boolean(counts[key]), future: d > end })
    }
    cols.push(col)
  }
  const active = cols.flat().filter((d) => d.studied && !d.future).length
  return { weeks: cols, activeDays: active }
}
