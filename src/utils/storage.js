/**
 * storage.js — lapisan penyimpanan berbasis LocalStorage.
 * Semua data aplikasi disimpan di satu key dengan versi skema,
 * sehingga mudah dimigrasi, diekspor (backup), dan direset.
 */

const STORAGE_KEY = 'ielts-hub:v1'
const SCHEMA_VERSION = 1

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
      profile: { ...base.profile, ...parsed.profile },
      settings: { ...base.settings, ...parsed.settings },
      lessons: parsed.lessons ?? {},
      vocab: parsed.vocab ?? {},
      writing: parsed.writing ?? {},
      mocks: parsed.mocks ?? [],
      mockSession: parsed.mockSession ?? null,
    }
  } catch (err) {
    console.warn('[storage] Data rusak, memakai data awal.', err)
    return defaultState()
  }
}

function write(state) {
  if (!isBrowser) return state
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    window.dispatchEvent(new CustomEvent('ielts-storage', { detail: state }))
  } catch (err) {
    console.error('[storage] Gagal menyimpan (penyimpanan penuh?).', err)
  }
  return state
}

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
  updateState((s) => ({ ...s, profile: { ...s.profile, ...patch } })).profile

export const getSettings = () => read().settings
export const saveSettings = (patch) =>
  updateState((s) => ({ ...s, settings: { ...s.settings, ...patch } })).settings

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

/** Band terbaru per skill (null bila belum ada latihan). */
export function getLatestBands() {
  const attempts = read().attempts
  return Object.fromEntries(
    SKILLS.map((skill) => {
      const last = [...attempts].reverse().find((a) => a.skill === skill && typeof a.band === 'number')
      return [skill, last ? last.band : null]
    }),
  )
}

/* ---------- Materi ---------- */
export const getLessonProgress = () => read().lessons
export const markLesson = (lessonId, completed = true) =>
  updateState((s) => ({
    ...s,
    lessons: { ...s.lessons, [lessonId]: { ...s.lessons[lessonId], completed, updatedAt: new Date().toISOString() } },
    studyDays: withStudyDay(s),
  }))

/** Simpan hasil latihan modul (Grammar Gxx atau latihan set kosakata). passed = mencapai batas lulus. */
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

/* ---------- Mock test ---------- */
export const startMockSession = (mockId, examType) =>
  updateState((s) => ({ ...s, mockSession: { mockId, examType, results: {}, startedAt: new Date().toISOString() } })).mockSession
export const saveMockStep = (key, result) =>
  updateState((s) => (s.mockSession ? { ...s, mockSession: { ...s.mockSession, results: { ...s.mockSession.results, [key]: result } } } : s)).mockSession
export const cancelMockSession = () => updateState((s) => ({ ...s, mockSession: null }))
/** Simpan hasil akhir mock test dan tutup sesi. */
export function finishMock(entry) {
  const record = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, date: new Date().toISOString(), ...entry }
  updateState((s) => ({ ...s, mocks: [...s.mocks, record], mockSession: null, studyDays: withStudyDay(s) }))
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

/* ---------- Backup & reset ---------- */
export const exportData = () => JSON.stringify(read(), null, 2)

export function importData(json) {
  const parsed = typeof json === 'string' ? JSON.parse(json) : json
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.attempts)) {
    throw new Error('Format file backup tidak valid.')
  }
  return write({ ...defaultState(), ...parsed })
}

export const resetAll = () => write(defaultState())
