/**
 * sync.js — penggabungan data progres antara perangkat ini dan akun cloud.
 * Fungsi murni (tanpa browser/Firebase) agar mudah diuji.
 *
 * Aturan:
 * - Riwayat (attempts, mocks, penilaian guru, hari belajar) digabung tanpa duplikat.
 * - Progres per item (materi, flashcard, Writing) memakai versi yang paling baru diubah.
 * - Profil, pengaturan, dan sesi mock test masing-masing punya stempel waktu sendiri
 *   (profileAt, settingsAt, mockSessionAt), jadi mengerjakan latihan di satu perangkat
 *   tidak menimpa ketiganya dari perangkat lain.
 * - Bila satu sisi direset setelah sisi lain terakhir berubah, data lama sisi lain dibuang
 *   agar reset tidak "dibatalkan" oleh sinkronisasi.
 */

/** Nama modul nilai contoh dari versi lama; tidak lagi dibuat dan dibuang bila masih tersimpan. */
export const DEMO_MODULE = 'Data contoh'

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
    return { ...empty, profile: side.profile, settings: side.settings, profileAt: side.profileAt, settingsAt: side.settingsAt, updatedAt: side.updatedAt }
  }
  return side
}

/**
 * Urutkan dua sisi [terbaru, terlama] untuk satu bagian state berdasarkan stempelnya.
 * Null bila keduanya belum berstempel (data dari versi lama).
 */
function orderBy(stamp, a, b) {
  if (!a[stamp] && !b[stamp]) return null
  return time(a[stamp]) >= time(b[stamp]) ? [a, b] : [b, a]
}

const isBlank = (profile, empty) => Object.keys(empty.profile).every((k) => (profile?.[k] ?? empty.profile[k]) === empty.profile[k])

function mergeMockSession(newer, older) {
  const order = orderBy('mockSessionAt', newer, older)
  if (!order) {
    // Data versi lama: pertahankan sesi yang ada, kecuali mock test itu sudah diselesaikan
    const finished = (s) => [...(newer.mocks ?? []), ...(older.mocks ?? [])].some((m) => m.mockId === s.mockId && time(m.date) >= time(s.startedAt))
    return [newer.mockSession, older.mockSession].find((s) => s && !finished(s)) ?? null
  }
  const [a, b] = order.map((side) => side.mockSession)
  // Sesi yang sama dikerjakan di dua perangkat: gabungkan bagian yang sudah selesai
  if (a && b && a.mockId === b.mockId && a.startedAt === b.startedAt) return { ...a, results: { ...b.results, ...a.results } }
  return a ?? null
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
  const [newProfile, oldProfile] = orderBy('profileAt', newer, older)
    ?? (isBlank(newer.profile, empty) ? [older, newer] : [newer, older])
  const [newSettings, oldSettings] = orderBy('settingsAt', newer, older) ?? [newer, older]

  return {
    ...older,
    ...newer,
    profile: { ...empty.profile, ...oldProfile.profile, ...newProfile.profile },
    settings: {
      ...empty.settings,
      ...oldSettings.settings,
      ...newSettings.settings,
      ai: { ...empty.settings.ai, ...oldSettings.settings?.ai, ...newSettings.settings?.ai },
      lastBackupAt: maxIso(local.settings?.lastBackupAt, remote.settings?.lastBackupAt),
    },
    attempts: unionBy(local.attempts, remote.attempts, (a) => a.id ?? `${a.skill}|${a.date}`, (a) => a.date).filter((a) => a.module !== DEMO_MODULE),
    mocks: unionBy(local.mocks, remote.mocks, (m) => m.id ?? m.date, (m) => m.date),
    teacherReviews: unionBy(local.teacherReviews, remote.teacherReviews, (r) => `${r.rid}|${r.reviewedAt}`, (r) => r.savedAt),
    studyDays: [...new Set([...(local.studyDays ?? []), ...(remote.studyDays ?? [])])].sort(),
    lessons: newestPerKey(older.lessons, newer.lessons, (l) => l?.updatedAt),
    vocab: newestPerKey(older.vocab, newer.vocab, (v) => v?.updatedAt),
    writing: newestPerKey(older.writing, newer.writing, writingStamp),
    reviewRequests: { ...older.reviewRequests, ...newer.reviewRequests },
    mockSession: mergeMockSession(newer, older),
    profileAt: maxIso(local.profileAt, remote.profileAt),
    settingsAt: maxIso(local.settingsAt, remote.settingsAt),
    mockSessionAt: maxIso(local.mockSessionAt, remote.mockSessionAt),
    updatedAt: maxIso(local.updatedAt, remote.updatedAt),
    resetAt: maxIso(local.resetAt, remote.resetAt),
  }
}

/**
 * Sisakan hanya progres yang dibuat setelah waktu `iso`. Dipakai saat akun lain masuk di perangkat
 * yang datanya masih milik akun sebelumnya: latihan sesudah akun itu keluar tetap dibawa,
 * sedangkan progres milik akun sebelumnya tidak ikut tercampur.
 */
export function keepSince(state, iso, empty) {
  if (!iso) return empty
  const after = (at) => time(at) > time(iso)
  const pick = (obj, stamp) => Object.fromEntries(Object.entries(obj ?? {}).filter(([, v]) => after(stamp(v))))
  const kept = {
    ...empty,
    attempts: (state.attempts ?? []).filter((a) => after(a.date)),
    mocks: (state.mocks ?? []).filter((m) => after(m.date)),
    teacherReviews: (state.teacherReviews ?? []).filter((r) => after(r.savedAt)),
    reviewRequests: pick(state.reviewRequests, (r) => r?.sentAt),
    lessons: pick(state.lessons, (l) => l?.updatedAt),
    vocab: pick(state.vocab, (v) => v?.updatedAt),
    writing: pick(state.writing, writingStamp),
  }
  for (const [key, stamp] of [['profile', 'profileAt'], ['settings', 'settingsAt'], ['mockSession', 'mockSessionAt']]) {
    if (after(state[stamp])) { kept[key] = state[key]; kept[stamp] = state[stamp] }
  }
  if (hasProgress(kept)) {
    const d = new Date(iso)
    const day = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
    kept.studyDays = (state.studyDays ?? []).filter((x) => x >= day)
  }
  // resetAt sengaja tidak dibawa: reset saat belum masuk tidak boleh menghapus isi akun yang baru masuk
  if (after(state.updatedAt)) kept.updatedAt = state.updatedAt
  return kept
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
