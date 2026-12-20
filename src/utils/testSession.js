/**
 * testSession.js — menyimpan tes Listening/Reading yang sedang dikerjakan agar tidak hilang
 * saat halaman ter-refresh, tab tertutup, atau HP mematikan browser di latar belakang.
 *
 * Disimpan di LocalStorage dengan key terpisah per tes (tidak ikut sinkron akun dan backup,
 * karena hanya berguna di perangkat yang sedang dipakai). Dihapus saat jawaban dikirim.
 *
 * Bentuk data: {
 *   v, testId, startedAt, savedAt,
 *   endAt,        // ms epoch: batas waktu tes penuh (null = timer latihan)
 *   left,         // detik tersisa untuk timer latihan
 *   answers, flags: [qid], highlights, active,
 *   exam,         // Listening mode ujian: { part, line, time, phase: 'audio'|'review', reviewEndAt }
 * }
 */

const PREFIX = 'ielts-hub:run:'
const VERSION = 1
/** Sesi yang lebih tua dari ini dianggap basi dan diabaikan. */
export const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000

const storage = () => (typeof window !== 'undefined' && window.localStorage ? window.localStorage : null)

/** Key unik per tes; mock test dipisah agar tidak bercampur dengan latihan biasa. */
export const sessionKey = (testId, { mock = false } = {}) => `${PREFIX}${mock ? 'mock:' : ''}${testId}`

/** Validasi data sesi mentah. Mengembalikan sesi atau null bila rusak/basi/milik tes lain. */
export function parseSession(raw, testId, now = Date.now()) {
  if (!raw) return null
  let s
  try {
    s = typeof raw === 'string' ? JSON.parse(raw) : raw
  } catch {
    return null
  }
  if (!s || typeof s !== 'object' || s.v !== VERSION || s.testId !== testId) return null
  if (typeof s.savedAt !== 'number' || now - s.savedAt > MAX_AGE_MS) return null
  return {
    ...s,
    answers: s.answers && typeof s.answers === 'object' ? s.answers : {},
    flags: Array.isArray(s.flags) ? s.flags : [],
    highlights: s.highlights && typeof s.highlights === 'object' ? s.highlights : {},
    active: Number.isInteger(s.active) && s.active >= 0 ? s.active : 0,
  }
}

export function loadSession(key, testId, now = Date.now()) {
  const st = storage()
  if (!st) return null
  try {
    const s = parseSession(st.getItem(key), testId, now)
    if (!s) st.removeItem(key)
    return s
  } catch {
    return null
  }
}

export function saveSession(key, session, now = Date.now()) {
  const st = storage()
  if (!st) return
  try {
    st.setItem(key, JSON.stringify({ ...session, v: VERSION, savedAt: now }))
  } catch { /* penyimpanan penuh: abaikan, tes tetap berjalan */ }
}

export function clearSession(key) {
  try { storage()?.removeItem(key) } catch { /* abaikan */ }
}

/** Hapus semua sesi tes (dipakai saat reset data atau keluar akun di perangkat bersama). */
export function clearAllSessions() {
  const st = storage()
  if (!st) return
  try {
    for (let i = st.length - 1; i >= 0; i--) {
      const k = st.key(i)
      if (k?.startsWith(PREFIX)) st.removeItem(k)
    }
  } catch { /* abaikan */ }
}

/** Hapus sesi bagian mock test (saat mock dimulai ulang, dibatalkan, atau selesai). */
export function clearMockSessions() {
  const st = storage()
  if (!st) return
  try {
    for (let i = st.length - 1; i >= 0; i--) {
      const k = st.key(i)
      if (k?.startsWith(`${PREFIX}mock:`)) st.removeItem(k)
    }
  } catch { /* abaikan */ }
}

/** Apakah ada sesi tersimpan (yang masih valid) untuk tes ini? */
export const hasSession = (testId, opts) => loadSession(sessionKey(testId, opts), testId) != null

/** Detik tersisa sampai endAt (dibulatkan ke atas, minimal 0). */
export const secondsLeft = (endAt, now = Date.now()) => Math.max(0, Math.ceil((endAt - now) / 1000))

/** Jumlah soal yang sudah diisi (untuk ditampilkan di tawaran "Lanjutkan tes"). */
export const countFilled = (answers = {}) =>
  Object.values(answers).filter((v) => (Array.isArray(v) ? v.length > 0 : String(v ?? '').trim() !== '')).length
