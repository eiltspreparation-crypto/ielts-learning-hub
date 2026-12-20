/**
 * listeningExam.js — aturan Listening mode ujian (fungsi murni, mudah diuji).
 *
 * Seperti IELTS sungguhan: audio keempat part diputar sekali tanpa henti, termasuk jeda
 * untuk membaca soal dan mengecek jawaban yang diumumkan narator, lalu ada waktu
 * mengecek jawaban di akhir (computer-delivered IELTS: 2 menit) sebelum dikirim otomatis.
 */

/** Waktu mengecek jawaban setelah audio Part 4 selesai (detik). */
export const REVIEW_SECONDS = 120
/** Jeda saat narator memberi waktu membaca/mengecek soal (detik). */
export const READING_PAUSE_SECONDS = 30

const READ_TIME = /time to (look at|read)|seconds to (look at|read|check)|half a minute/i

/**
 * Lama jeda (detik) setelah satu baris transkrip dibacakan suara browser.
 * - Mode ujian: narator yang memberi "time to look at questions" / "thirty seconds to check"
 *   diikuti jeda 30 detik sungguhan.
 * - Selain itu: jeda pendek antarbaris (narator sedikit lebih lama).
 */
export function pauseAfterLine(line, { exam = false } = {}) {
  const narrator = /^narrator$/i.test(line?.speaker ?? '')
  if (exam && narrator && READ_TIME.test(line?.text ?? '')) return READING_PAUSE_SECONDS
  return narrator ? 2.5 : 0.4
}

/** Posisi audio berikutnya setelah satu part selesai: { part } atau null bila semua part selesai. */
export function nextPart(part, totalParts) {
  return part + 1 < totalParts ? { part: part + 1, line: 0, time: 0 } : null
}


/** Transkrip suatu part: milik part itu, atau milik part lain yang memakai file audio yang sama. */
export function transcriptOf(section, tests = []) {
  if (section?.transcript) return section.transcript
  for (const t of tests) for (const s of t.sections ?? []) if (s.audio && s.audio === section?.audio && s.transcript) return s.transcript
  return []
}
