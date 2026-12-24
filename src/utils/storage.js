/**
 * storage.js — lapisan penyimpanan berbasis LocalStorage.
 * Semua data aplikasi disimpan di satu key dengan versi skema,
 * sehingga mudah dimigrasi, diekspor (backup), dan direset.
 */

import { clearAllSessions, clearMockSessions } from './testSession.js'
import { clearSpeakingSessions } from './speakingSession.js'
import { DEMO_MODULE } from './sync.js'

const STORAGE_KEY = 'ielts-hub:v1'
const SCHEMA_VERSION = 1
/** API key Gemini milik pengguna: sengaja terpisah dari state utama agar tidak ikut backup dan sinkron. */
export const AI_KEY_STORAGE = 'ielts-hub:ai-key'

export const SKILLS = ['listening', 'reading', 'writing', 'speaking']

const defaultState = () => ({
  version: SCHEMA_VERSION,
  profile: {
    name: '',
    examType: 'academic', // 'academic' | 'general'
    targetBand: 6.5,
    currentLevel: 'beginner', // beginner | intermediate | advanced
    examDate: '', // YYYY-MM-DD
    dailyGoalMinutes: 30,
  },
  settings: {
    theme: 'light', // 'light' | 'dark'
    examinerVoice: 'isabella', // suara penguji Speaking: kunci TTS_VOICES (tts.js)
    examinerAvatar: true, // tampilkan avatar penguji di Speaking
    lastBackupAt: null, // ISO, diisi saat backup diunduh
    backupSnoozeUntil: null, // ISO, pengingat backup disembunyikan sampai tanggal ini
    // AI Feedback: provider 'auto' | 'chrome' | 'gemini' | 'firebase' | 'off'. adult: pengguna menyatakan berusia 18+ (syarat Gemini). audio: setuju rekaman suara dikirim ke Gemini. API key TIDAK disimpan di sini.
    ai: { provider: 'auto', model: 'gemini-flash-latest', language: 'id', adult: false, audio: false },
  },
  // Riwayat latihan: { id, skill, module, score, total, band, durationSec, date }
  attempts: [],
  // Tanggal (YYYY-MM-DD) hari-hari pengguna belajar, untuk streak
  studyDays: [],
  // Progres materi & latihan Grammar/Vocabulary:
  // { [id]: { completed, bestScore, lastScore, total, attempts, updatedAt } }
  lessons: {},
  // Status flashcard kosakata: { [wordId]: { known, reviews, updatedAt } }
  vocab: {},
  // Writing: draf & kiriman terakhir per topik: { [topicId]: { draft, draftAt, last: { text, bands, date } } }
  writing: {},
  // Mock test: hasil selesai [{ id, mockId, examType, bands, overall, readingFallback, date }]
  mocks: [],
  // Sesi mock test yang sedang berjalan (agar bisa dilanjutkan): { mockId, examType, results, startedAt } | null
  mockSession: null,
  // Permintaan penilaian guru yang sudah dikirim: { [rid]: { topicId, words, sentAt } }
  reviewRequests: {},
  // Penilaian guru yang sudah diterima: [{ rid, ref, skill, topicId, bands, overall, comments, reviewer, reviewedAt, savedAt }]
  teacherReviews: [],
  // Sinkronisasi akun: kapan data terakhir berubah dan kapan terakhir direset (ISO)
  updatedAt: null,
  resetAt: null,
  // Kapan profil, pengaturan, dan sesi mock test terakhir diubah (ISO), agar perubahan lain
  // di satu perangkat tidak menimpa bagian ini di perangkat lain
  profileAt: null,
  settingsAt: null,
  mockSessionAt: null,
})

const isBrowser = typeof window !== 'undefined' && !!window.localStorage

function read() {
  if (!isBrowser) return defaultState()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultState()
    const parsed = JSON.parse(raw)
    const base = defaultState()
    return {
      ...base,
      ...parsed,
      attempts: (parsed.attempts ?? []).filter((a) => a.module !== DEMO_MODULE),
      profile: { ...base.profile, ...parsed.profile },
      settings: { ...base.settings, ...parsed.settings, ai: { ...base.settings.ai, ...parsed.settings?.ai } },
      lessons: parsed.lessons ?? {},
      vocab: parsed.vocab ?? {},
      writing: parsed.writing ?? {},
      mocks: parsed.mocks ?? [],
      mockSession: parsed.mockSession ?? null,
      reviewRequests: parsed.reviewRequests ?? {},
      teacherReviews: parsed.teacherReviews ?? [],
    }
  } catch (err) {
    console.warn('[storage] Data rusak, memakai data awal.', err)
    return defaultState()
  }
}

/**
 * Simpan state. source 'local' = perubahan oleh pengguna (dicap waktu dan dikirim ke cloud bila login);
 * source 'sync' = data hasil sinkronisasi (tidak dicap ulang dan tidak memicu kiriman baru).
 */
function write(state, source = 'local') {
  if (source === 'local') state = { ...state, updatedAt: new Date().toISOString() }
  if (!isBrowser) return state
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    window.dispatchEvent(new CustomEvent('ielts-storage', { detail: { state, source } }))
  } catch (err) {
    console.error('[storage] Gagal menyimpan (penyimpanan penuh?).', err)
  }
  return state
}

const nowISO = () => new Date().toISOString()

export const todayISO = (d = new Date()) => {
  const tz = d.getTimezoneOffset() * 60000
  return new Date(d.getTime() - tz).toISOString().slice(0, 10)
}

/** Tambahkan hari ini ke daftar hari belajar (untuk streak). */
const withStudyDay = (s) => (s.studyDays.includes(todayISO()) ? s.studyDays : [...s.studyDays, todayISO()])

/* ---------- State umum ---------- */
export const getState = () => read()
export function updateState(updater) {
  const next = updater(read())
  return write(next)
}

/* ---------- Profil & pengaturan ---------- */
export const getProfile = () => read().profile
export const saveProfile = (patch) =>
  updateState((s) => ({ ...s, profile: { ...s.profile, ...patch }, profileAt: nowISO() })).profile

export const getSettings = () => read().settings
export const saveSettings = (patch) =>
  updateState((s) => ({ ...s, settings: { ...s.settings, ...patch }, settingsAt: nowISO() })).settings

/* ---------- Riwayat latihan ---------- */
export const getAttempts = (skill) => {
  const list = read().attempts
  return skill ? list.filter((a) => a.skill === skill) : list
}

export function addAttempt(attempt) {
  const entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    date: new Date().toISOString(),
    ...attempt,
  }
  updateState((s) => ({
    ...s,
    attempts: [...s.attempts, entry],
    studyDays: withStudyDay(s),
  }))
  return entry
}

/* ---------- Materi ---------- */
export const getLessonProgress = () => read().lessons
export const markLesson = (lessonId, completed = true) =>
  updateState((s) => ({
    ...s,
    lessons: { ...s.lessons, [lessonId]: { ...s.lessons[lessonId], completed, updatedAt: new Date().toISOString() } },
    studyDays: withStudyDay(s),
  }))

/** Simpan satu centang penilaian diri (teks butir → true/false). */
export const saveLessonChecks = (key, text, on) =>
  updateState((s) => ({
    ...s,
    lessons: { ...s.lessons, [key]: { ...s.lessons[key], checks: { ...s.lessons[key]?.checks, [text]: on }, updatedAt: new Date().toISOString() } },
  }))

/** Simpan hasil latihan materi (kunci X-<latihan>). passed = mencapai batas lulus. */
export function saveLessonResult(lessonId, { score, total, passed }, { countAttempt = true } = {}) {
  return updateState((s) => {
    const prev = s.lessons[lessonId] || {}
    return {
      ...s,
      lessons: {
        ...s.lessons,
        [lessonId]: {
          completed: Boolean(prev.completed || passed),
          bestScore: Math.max(prev.bestScore ?? 0, score),
          lastScore: score,
          total,
          attempts: (prev.attempts ?? 0) + (countAttempt ? 1 : 0),
          updatedAt: new Date().toISOString(),
        },
      },
      studyDays: withStudyDay(s),
    }
  }).lessons[lessonId]
}

/* ---------- Flashcard kosakata ---------- */
export const getVocabProgress = () => read().vocab
export function setWordKnown(wordId, known) {
  return updateState((s) => {
    const prev = s.vocab[wordId] || {}
    return {
      ...s,
      vocab: { ...s.vocab, [wordId]: { known, reviews: (prev.reviews ?? 0) + 1, updatedAt: new Date().toISOString() } },
      studyDays: withStudyDay(s),
    }
  })
}

/* ---------- Writing ---------- */
export const getWritingEntry = (topicId) => read().writing[topicId] ?? {}
export function saveWritingDraft(topicId, draft) {
  return updateState((s) => ({
    ...s,
    writing: { ...s.writing, [topicId]: { ...s.writing[topicId], draft, draftAt: new Date().toISOString() } },
  }))
}
/** Simpan kiriman terakhir dan kosongkan draf. */
export function saveWritingSubmission(topicId, last) {
  return updateState((s) => ({
    ...s,
    writing: { ...s.writing, [topicId]: { last: { ...last, date: new Date().toISOString() } } },
  }))
}

/** Simpan umpan balik AI untuk kiriman terakhir topik ini. */
export function saveWritingAi(topicId, ai) {
  return updateState((s) => {
    const entry = s.writing[topicId] ?? {}
    return { ...s, writing: { ...s.writing, [topicId]: { ...entry, last: { ...entry.last, ai } } } }
  })
}

/* ---------- Mock test ---------- */
const clearMockRuns = () => {
  clearMockSessions()
  clearSpeakingSessions({ mockOnly: true })
}
export const startMockSession = (mockId, examType) => {
  clearMockRuns()
  const now = nowISO()
  return updateState((s) => ({ ...s, mockSession: { mockId, examType, results: {}, startedAt: now }, mockSessionAt: now })).mockSession
}
export const saveMockStep = (key, result) =>
  updateState((s) => (s.mockSession ? { ...s, mockSession: { ...s.mockSession, results: { ...s.mockSession.results, [key]: result } }, mockSessionAt: nowISO() } : s)).mockSession
export const cancelMockSession = () => {
  clearMockRuns()
  return updateState((s) => ({ ...s, mockSession: null, mockSessionAt: nowISO() }))
}
/** Simpan hasil akhir mock test dan tutup sesi. */
export function finishMock(entry) {
  clearMockRuns()
  const record = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, date: new Date().toISOString(), ...entry }
  updateState((s) => ({ ...s, mocks: [...s.mocks, record], mockSession: null, mockSessionAt: record.date, studyDays: withStudyDay(s) }))
  return record
}

/* ---------- Streak belajar ---------- */
export function getStreak() {
  const days = new Set(read().studyDays)
  let streak = 0
  const d = new Date()
  // Streak tetap dihitung bila hari ini belum belajar tetapi kemarin sudah
  if (!days.has(todayISO(d))) d.setDate(d.getDate() - 1)
  while (days.has(todayISO(d))) {
    streak += 1
    d.setDate(d.getDate() - 1)
  }
  return streak
}

/* ---------- Penilaian guru ---------- */
export const saveReviewRequest = (rid, info) =>
  updateState((s) => ({ ...s, reviewRequests: { ...s.reviewRequests, [rid]: { ...info, sentAt: new Date().toISOString() } } }))

export const hasTeacherReview = (rid, reviewedAt) =>
  read().teacherReviews.some((r) => r.rid === rid && r.reviewedAt === reviewedAt)

/**
 * Simpan penilaian guru (sekali saja per tautan) dan catat sebagai attempt
 * agar ikut dihitung di Progress. Mengembalikan false bila sudah pernah disimpan.
 */
export function saveTeacherReview(review, attempt) {
  if (hasTeacherReview(review.rid, review.reviewedAt)) return false
  updateState((s) => ({ ...s, teacherReviews: [...s.teacherReviews, { ...review, savedAt: new Date().toISOString() }] }))
  addAttempt(attempt)
  return true
}

/* ---------- Backup & reset ---------- */
export const exportData = () => JSON.stringify(read(), null, 2)

/** Catat waktu backup terakhir (dipakai pengingat backup di Dashboard). */
export const markBackup = () => saveSettings({ lastBackupAt: new Date().toISOString(), backupSnoozeUntil: null })

/** Hari sejak backup terakhir; null bila belum pernah backup. */
export function daysSinceBackup(now = new Date()) {
  const at = read().settings.lastBackupAt
  return at ? Math.floor((now - new Date(at)) / 86400000) : null
}

/** Pengingat muncul bila sudah ada >= 3 latihan dan belum backup dalam 7 hari terakhir. */
export function needsBackupReminder(state = read(), now = new Date()) {
  const { lastBackupAt, backupSnoozeUntil } = state.settings
  if (state.attempts.length < 3) return false
  if (backupSnoozeUntil && new Date(backupSnoozeUntil) > now) return false
  return !lastBackupAt || now - new Date(lastBackupAt) > 7 * 86400000
}

export const snoozeBackupReminder = (days = 3) =>
  saveSettings({ backupSnoozeUntil: new Date(Date.now() + days * 86400000).toISOString() })

/** Unduh seluruh data sebagai file JSON dan catat waktunya. */
export function downloadBackup() {
  const blob = new Blob([exportData()], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `ielts-hub-backup-${todayISO()}.json`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  markBackup()
}

/**
 * Minta browser menyimpan data secara permanen (tidak dihapus otomatis saat ruang penuh).
 * Gratis dan tanpa izin tambahan di sebagian besar browser. Mengembalikan true/false/null (tidak didukung).
 */
export async function requestPersistentStorage() {
  try {
    if (!navigator.storage?.persist) return null
    if (await navigator.storage.persisted()) return true
    return await navigator.storage.persist()
  } catch {
    return null
  }
}

export function importData(json) {
  const parsed = typeof json === 'string' ? JSON.parse(json) : json
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.attempts)) {
    throw new Error('Format file backup tidak valid.')
  }
  const now = nowISO()
  return write({ ...defaultState(), ...parsed, profileAt: now, settingsAt: now, mockSessionAt: now })
}

/** Hapus data perangkat yang tersimpan di luar state utama: tes yang sedang berjalan, rekaman, dan API key. */
function clearSideData() {
  clearAllSessions()
  clearSpeakingSessions()
  try { window.localStorage.removeItem(AI_KEY_STORAGE) } catch { /* abaikan */ }
}

/** Reset semua data. resetAt dicatat agar data lama di akun cloud tidak muncul kembali saat sinkron. */
export const resetAll = () => {
  clearSideData()
  const now = nowISO()
  return write({ ...defaultState(), resetAt: now, profileAt: now, settingsAt: now, mockSessionAt: now })
}

/** Ganti seluruh state dengan data hasil sinkronisasi akun (tanpa memicu kiriman ulang). */
export const replaceState = (state) => write({ ...defaultState(), ...state }, 'sync')

/** Kosongkan data di perangkat ini saja (misalnya saat keluar akun di komputer bersama). */
export const clearDevice = () => {
  clearSideData()
  const theme = read().settings.theme
  const base = defaultState()
  return write({ ...base, settings: { ...base.settings, theme } }, 'sync')
}

export { defaultState }
