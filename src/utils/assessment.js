/**
 * assessment.js — dari mana sebuah band berasal dan band mana yang dipakai.
 *
 * Aturan:
 * - Penilaian guru menggantikan nilai lain untuk jawaban yang sama (attempt.replaces).
 * - Selama 30 hari setelah guru menilai, nilai guru didahulukan daripada penilaian mandiri yang lebih baru.
 *   Setelah itu nilai terbaru yang dipakai, agar kemajuan belajar tetap terlihat.
 * - Band Writing menggabungkan nilai Task 1 dan Task 2 (Task 2 berbobot dua kali).
 */
import { overallBand, writingBand } from './scoring.js'

export const TEACHER_PRIORITY_DAYS = 30

export const SOURCE_LABEL = {
  self: 'Penilaian mandiri',
  teacher: 'Dinilai guru',
  ai: 'Estimasi AI',
  mixed: 'Sebagian dinilai guru',
  mixed_ai: 'Sebagian estimasi AI',
}

/** 'self' | 'teacher' | 'ai' untuk Writing/Speaking; null untuk skill berkunci jawaban. */
export function sourceOf(attempt) {
  if (attempt.skill !== 'writing' && attempt.skill !== 'speaking') return null
  return attempt.mode === 'teacher' ? 'teacher' : attempt.mode === 'ai' ? 'ai' : 'self'
}

/** Task sebuah attempt Writing. Riwayat lama belum punya field task, jadi dilihat dari kriterianya. */
export function taskOf(attempt) {
  if (attempt.task) return attempt.task
  if (attempt.criteria?.TA != null) return 'task1'
  if (attempt.criteria?.TR != null) return 'task2'
  const m = /Task ([12])/.exec(attempt.module ?? '')
  return m ? `task${m[1]}` : null
}

/** Riwayat tanpa nilai yang sudah digantikan oleh penilaian guru. */
export function effectiveAttempts(attempts) {
  const replaced = new Set(attempts.filter((a) => a.mode === 'teacher' && a.replaces).map((a) => a.replaces))
  return replaced.size ? attempts.filter((a) => !replaced.has(a.id)) : attempts
}

function pick(list, now) {
  const last = list.at(-1)
  if (!last) return null
  const teacher = list.findLast((a) => a.mode === 'teacher')
  return teacher && now - new Date(teacher.date) <= TEACHER_PRIORITY_DAYS * 86400000 ? teacher : last
}

const combineSources = (sources) => {
  const set = new Set(sources.filter(Boolean))
  return set.size > 1 ? (set.has('teacher') ? 'mixed' : 'mixed_ai') : [...set][0] ?? null
}

/**
 * Band saat ini satu skill: { band, source, note }. note menjelaskan band Writing yang belum lengkap.
 * attempts harus urut dari yang terlama.
 */
export function currentBand(attempts, skill, now = new Date()) {
  const list = effectiveAttempts(attempts).filter((a) => a.skill === skill && typeof a.band === 'number')
  if (!list.length) return { band: null, source: null, note: null }
  if (skill !== 'writing') {
    const a = pick(list, now)
    return { band: a.band, source: sourceOf(a), note: null }
  }
  const t1 = pick(list.filter((a) => taskOf(a) === 'task1'), now)
  const t2 = pick(list.filter((a) => taskOf(a) === 'task2'), now)
  if (t1 && t2) {
    return { band: writingBand(t1.band, t2.band), source: combineSources([sourceOf(t1), sourceOf(t2)]), note: `Task 1 ${t1.band.toFixed(1)} · Task 2 ${t2.band.toFixed(1)}` }
  }
  const one = t1 ?? t2 ?? pick(list, now)
  return { band: one.band, source: sourceOf(one), note: t1 ? 'Baru Task 1' : t2 ? 'Baru Task 2' : null }
}

export const currentBands = (attempts, now = new Date()) =>
  Object.fromEntries(['listening', 'reading', 'writing', 'speaking'].map((s) => [s, currentBand(attempts, s, now)]))

/** Titik grafik per hari. Writing memakai band gabungan Task 1 + Task 2 pada hari itu. */
export function bandTimeline(attempts) {
  const list = effectiveAttempts(attempts).filter((a) => typeof a.band === 'number').sort((a, b) => new Date(a.date) - new Date(b.date))
  const days = new Map()
  list.forEach((a, i) => {
    const day = a.date.slice(0, 10)
    const band = a.skill === 'listening' || a.skill === 'reading' ? a.band : currentBand(list.slice(0, i + 1), a.skill, new Date(a.date)).band
    days.set(day, { ...(days.get(day) ?? { day }), [a.skill]: band })
  })
  return [...days.values()]
}

/* ---------- Mock test ---------- */

/** Band per bagian. Hasil lama hanya menyimpan rincian Writing sebagai teks. */
function partsOf(record) {
  if (record.parts) return record.parts
  const m = /Task 1 ([\d.]+) · Task 2 ([\d.]+)/.exec(record.detail?.writing ?? '')
  return { writing1: m ? Number(m[1]) : null, writing2: m ? Number(m[2]) : null, speaking: record.bands.speaking }
}

/**
 * Terapkan penilaian guru ke hasil mock test tanpa mengubah data tersimpan.
 * Menambahkan sources { writing, speaking } dan reviews { [bagian]: penilaian guru terakhir }.
 */
export function applyReviews(record, teacherReviews = []) {
  const parts = { ...partsOf(record) }
  const reviews = {}
  for (const r of teacherReviews) {
    if (r.ref?.recordId !== record.id || !(r.ref.part in parts)) continue
    if (!reviews[r.ref.part] || String(r.reviewedAt) > String(reviews[r.ref.part].reviewedAt)) reviews[r.ref.part] = r
  }
  for (const [part, r] of Object.entries(reviews)) parts[part] = r.overall
  const writing = reviews.writing1 || reviews.writing2 ? writingBand(parts.writing1, parts.writing2) ?? record.bands.writing : record.bands.writing
  const bands = { ...record.bands, writing, speaking: parts.speaking ?? null }
  const n = Number(Boolean(reviews.writing1)) + Number(Boolean(reviews.writing2))
  return {
    ...record,
    bands,
    parts,
    reviews,
    overall: Object.keys(reviews).length ? overallBand(bands) : record.overall,
    sources: { writing: n === 2 ? 'teacher' : n === 1 ? 'mixed' : 'self', speaking: reviews.speaking ? 'teacher' : typeof parts.speaking === 'number' ? 'self' : null },
    detail: reviews.writing1 || reviews.writing2 ? { ...record.detail, writing: `Task 1 ${parts.writing1?.toFixed(1) ?? '–'} · Task 2 ${parts.writing2?.toFixed(1) ?? '–'}` } : record.detail,
  }
}
