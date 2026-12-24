/**
 * speakingSession.js — menyimpan jawaban Speaking yang sudah direkam agar latihan bisa dilanjutkan
 * setelah halaman dimuat ulang, ditutup, atau tombol kembali ditekan.
 *
 * Rekaman terlalu besar untuk LocalStorage, jadi dipakai IndexedDB. Data hanya ada di perangkat ini
 * (tidak ikut sinkron akun dan backup), dihapus saat latihan selesai, dan kedaluwarsa setelah 24 jam.
 * Semua fungsi aman gagal: bila penyimpanan tidak tersedia, latihan tetap berjalan seperti biasa.
 */
const DB = 'ielts-hub-speaking'
const STORE = 'sessions'
const VERSION = 1
export const SPEAKING_MAX_AGE_MS = 24 * 60 * 60 * 1000

/** Key unik per latihan; mock test dipisah agar tidak bercampur dengan latihan biasa. */
export const speakingKey = (kind, itemId, { mock = false } = {}) => `${mock ? 'mock:' : ''}${kind}:${itemId}`

const promisify = (req) => new Promise((resolve, reject) => {
  req.onsuccess = () => resolve(req.result)
  req.onerror = () => reject(req.error)
})

// Operasi dijalankan berurutan, supaya penyimpanan yang terlambat tidak menghidupkan lagi sesi yang sudah dihapus
let queue = Promise.resolve()
function run(mode, fn) {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null)
  const task = queue.then(async () => {
    const open = indexedDB.open(DB, 1)
    open.onupgradeneeded = () => open.result.createObjectStore(STORE)
    const db = await promisify(open)
    try {
      return await fn(db.transaction(STORE, mode).objectStore(STORE))
    } finally {
      db.close()
    }
  }).catch((err) => { console.warn('[speaking] Sesi tidak bisa disimpan.', err); return null })
  queue = task
  return task
}

/** Data yang disimpan per jawaban: hasil rekaman saja. Isi pertanyaan diambil lagi dari bank soal. */
export const packTurns = (turns, recorded) => recorded.map((r, i) =>
  Object.fromEntries(Object.entries(r).filter(([k]) => k === 'id' || (k !== 'blobUrl' && !(k in turns[i])))))

/** Kembalikan sesi siap pakai, atau null bila rusak, basi, atau pertanyaannya sudah berubah. */
export function parseSpeaking(raw, turns, now = Date.now()) {
  if (raw?.v !== VERSION || !Array.isArray(raw.recorded) || !raw.recorded.length) return null
  if (now - raw.savedAt > SPEAKING_MAX_AGE_MS || raw.recorded.length > turns.length) return null
  if (raw.recorded.some((r, i) => r.id !== turns[i].id)) return null
  return { savedAt: raw.savedAt, ai: raw.ai ?? null, recorded: raw.recorded.map((r, i) => ({ ...turns[i], ...r })) }
}

export const loadSpeaking = async (key, turns) => parseSpeaking(await run('readonly', (s) => promisify(s.get(key))), turns)

export const saveSpeaking = (key, { turns, recorded, ai = null }) =>
  run('readwrite', (s) => promisify(s.put({ v: VERSION, savedAt: Date.now(), recorded: packTurns(turns, recorded), ai }, key)))

export const clearSpeaking = (key) => run('readwrite', (s) => promisify(s.delete(key)))

/** Hapus semua sesi Speaking, atau hanya milik mock test. */
export const clearSpeakingSessions = ({ mockOnly = false } = {}) =>
  run('readwrite', (s) => promisify(mockOnly ? s.delete(IDBKeyRange.bound('mock:', 'mock:\uffff')) : s.clear()))

/** Hapus rekaman yang sudah kedaluwarsa (dipanggil saat aplikasi dibuka). */
export const purgeSpeakingSessions = (now = Date.now()) => run('readwrite', async (s) => {
  const [keys, rows] = await Promise.all([promisify(s.getAllKeys()), promisify(s.getAll())])
  await Promise.all(keys.filter((_, i) => !(now - rows[i]?.savedAt <= SPEAKING_MAX_AGE_MS)).map((k) => promisify(s.delete(k))))
})
