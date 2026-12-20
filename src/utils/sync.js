/**
 * sync.js — penggabungan data progres antara perangkat ini dan akun cloud.
 * Fungsi murni (tanpa browser/Firebase) agar mudah diuji.
 *
 * Aturan:
 * - Riwayat (attempts, mocks, penilaian guru, hari belajar) digabung tanpa duplikat.
 * - Progres per item (materi, flashcard, Writing) memakai versi yang paling baru diubah.
 * - Profil, pengaturan, dan sesi mock test memakai sisi yang terakhir diubah.
 * - Bila satu sisi direset setelah sisi lain terakhir berubah, data lama sisi lain dibuang
 *   agar reset tidak "dibatalkan" oleh sinkronisasi.
 */

const time = (iso) => (iso ? new Date(iso).getTime() || 0 : 0)
const maxIso = (...list) => list.filter(Boolean).sort().at(-1) ?? null

/** Gabung dua daftar berdasarkan kunci; item pertama yang ditemukan dipertahankan. */
function unionBy(a = [], b = [], key, sortKey) {
  const map = new Map()
  for (const item of [...a, ...b]) {
    const k = key(item)
    if (k != null && !map.has(k)) map.set(k, item)
  }
  const list = [...map.values()]
  return sortKey ? list.sort((x, y) => time(sortKey(x)) - time(sortKey(y))) : list
}

/** Gabung objek per kunci, memilih entri dengan stempel waktu terbaru. */
function newestPerKey(a = {}, b = {}, stamp) {
  const out = { ...a }
  for (const [k, v] of Object.entries(b)) {
    if (!(k in out) || time(stamp(v)) > time(stamp(out[k]))) out[k] = v
  }
  return out
}

const writingStamp = (w) => maxIso(w?.draftAt, w?.last?.date)

/** Sisi yang terakhir direset menghapus isi sisi lain yang lebih lama dari reset itu. */
function afterReset(side, otherResetAt, empty) {
  if (otherResetAt && time(side.updatedAt) <= time(otherResetAt)) {
    return { ...empty, profile: side.profile, settings: side.settings, updatedAt: side.updatedAt }
  }
  return side
}

/**
 * Gabungkan state lokal dan state dari cloud.
 * @param {object} local  state di perangkat ini
 * @param {object|null} remote  state dari akun (null bila akun masih kosong)
 * @param {object} empty  state kosong (defaultState) sebagai acuan bentuk data
 */
export function mergeStates(local, remote, empty) {
  if (!remote) return local
  if (!local) return { ...empty, ...remote }
  local = { ...empty, ...local }
  remote = { ...empty, ...remote }

  local = afterReset(local, remote.resetAt, empty)
  remote = afterReset(remote, local.resetAt, empty)

  const localNewer = time(local.updatedAt) >= time(remote.updatedAt)
  const newer = localNewer ? local : remote
  const older = localNewer ? remote : local

  return {
    ...older,
    ...newer,
    profile: { ...empty.profile, ...older.profile, ...newer.profile },
    settings: {
      ...empty.settings,
      ...older.settings,
      ...newer.settings,
      ai: { ...empty.settings.ai, ...older.settings?.ai, ...newer.settings?.ai },
      lastBackupAt: maxIso(local.settings?.lastBackupAt, remote.settings?.lastBackupAt),
    },
    attempts: unionBy(local.attempts, remote.attempts, (a) => a.id ?? `${a.skill}|${a.date}`, (a) => a.date),
    mocks: unionBy(local.mocks, remote.mocks, (m) => m.id ?? m.date, (m) => m.date),
    teacherReviews: unionBy(local.teacherReviews, remote.teacherReviews, (r) => `${r.rid}|${r.reviewedAt}`, (r) => r.savedAt),
    studyDays: [...new Set([...(local.studyDays ?? []), ...(remote.studyDays ?? [])])].sort(),
    lessons: newestPerKey(older.lessons, newer.lessons, (l) => l?.updatedAt),
    vocab: newestPerKey(older.vocab, newer.vocab, (v) => v?.updatedAt),
    writing: newestPerKey(older.writing, newer.writing, writingStamp),
    reviewRequests: { ...older.reviewRequests, ...newer.reviewRequests },
    mockSession: newer.mockSession ?? null,
    updatedAt: maxIso(local.updatedAt, remote.updatedAt),
    resetAt: maxIso(local.resetAt, remote.resetAt),
  }
}

/** Ringkasan untuk ditampilkan di halaman Akun. */
export const summarize = (s) => ({
  attempts: s?.attempts?.length ?? 0,
  mocks: s?.mocks?.length ?? 0,
  lessons: Object.values(s?.lessons ?? {}).filter((l) => l.completed).length,
})

/** Apakah state berisi progres (bukan data kosong)? */
export const hasProgress = (s) =>
  !!s && ((s.attempts?.length ?? 0) > 0 || (s.mocks?.length ?? 0) > 0 ||
    Object.keys(s.lessons ?? {}).length > 0 || Object.keys(s.vocab ?? {}).length > 0 ||
    Object.keys(s.writing ?? {}).length > 0)

/** Batas aman ukuran data per akun (dokumen Firestore maksimal 1 MiB). */
export const MAX_SYNC_BYTES = 900_000
