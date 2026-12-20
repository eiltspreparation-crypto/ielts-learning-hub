/** timer.js — fungsi bantu waktu untuk latihan dan simulasi ujian. */

export const minutes = (m) => m * 60

/** 125 -> "02:05", 3725 -> "1:02:05" */
export function formatTime(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  const pad = (n) => String(n).padStart(2, '0')
  return h > 0 ? `${h}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`
}

/** Durasi resmi tiap bagian IELTS (detik). */
export const IELTS_DURATIONS = {
  listening: minutes(30),
  reading: minutes(60),
  writing: minutes(60),
  writingTask1: minutes(20),
  writingTask2: minutes(40),
  speakingPrep: 60,
  speakingLongTurn: minutes(2),
}

export function daysUntil(dateISO) {
  if (!dateISO) return null
  const target = new Date(`${dateISO}T00:00:00`)
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  return Math.round((target - now) / 86400000)
}
