/**
 * scoring.js — konversi skor ke IELTS Band.
 * Tabel konversi Listening/Reading adalah perkiraan umum (40 soal)
 * yang dipakai luas dalam materi persiapan; bukan tabel resmi.
 */

// [minimal jawaban benar, band]
const LISTENING_TABLE = [
  [39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6],
  [18, 5.5], [16, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [1, 1],
]
const ACADEMIC_READING_TABLE = [
  [39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6],
  [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [1, 1],
]
const GENERAL_READING_TABLE = [
  [40, 9], [39, 8.5], [37, 8], [36, 7.5], [34, 7], [32, 6.5], [30, 6],
  [27, 5.5], [23, 5], [19, 4.5], [15, 4], [12, 3.5], [9, 3], [6, 2.5], [1, 1],
]

function lookup(table, correct) {
  for (const [min, band] of table) if (correct >= min) return band
  return 0
}

/** Ubah skor (benar dari total) ke band. Skor di-skala ke 40 soal. */
export function rawToBand(correct, total = 40, { skill = 'listening', examType = 'academic' } = {}) {
  if (!total) return 0
  const scaled = Math.round((correct / total) * 40)
  if (skill === 'reading') {
    return lookup(examType === 'general' ? GENERAL_READING_TABLE : ACADEMIC_READING_TABLE, scaled)
  }
  return lookup(LISTENING_TABLE, scaled)
}

/** Pembulatan IELTS: .25 naik ke .5, .75 naik ke band berikutnya. */
export function roundBand(value) {
  const floor = Math.floor(value)
  const frac = value - floor
  if (frac < 0.25) return floor
  if (frac < 0.75) return floor + 0.5
  return floor + 1
}

/** Overall band dari empat skill; null bila ada skill yang belum dinilai. */
export function overallBand(bands) {
  const values = Object.values(bands)
  if (values.length === 0 || values.some((v) => typeof v !== 'number')) return null
  return roundBand(values.reduce((a, b) => a + b, 0) / values.length)
}

/** Rata-rata sementara dari skill yang sudah dinilai. */
export function partialBand(bands) {
  const values = Object.values(bands).filter((v) => typeof v === 'number')
  if (!values.length) return null
  return roundBand(values.reduce((a, b) => a + b, 0) / values.length)
}

export function bandLabel(band) {
  if (band == null) return 'Belum ada data'
  if (band >= 8.5) return 'Expert'
  if (band >= 7.5) return 'Very Good'
  if (band >= 6.5) return 'Competent'
  if (band >= 5.5) return 'Modest'
  if (band >= 4.5) return 'Limited'
  return 'Extremely Limited'
}
