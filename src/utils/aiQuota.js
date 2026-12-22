/**
 * aiQuota.js — batas harian AI Feedback kuota bersama, dihitung per akun.
 * Hitungan disimpan di Firestore `aiUsage/{uid}`: { count, updatedAt } dan dijaga firestore.rules.
 * Akun yang punya dokumen `aiUnlimited/{uid}` (dibuat pengelola di Firebase Console) tidak dibatasi.
 */

/** Bila diubah, ubah juga angka yang sama di firestore.rules lalu Publish. */
export const SHARED_DAILY_LIMIT = 3

/** Hari berganti pukul 00.00 WIB (UTC+7), sama dengan firestore.rules. */
const day = (date) => new Date(date.getTime() + 7 * 3600_000).toISOString().slice(0, 10)

/** Pemakaian hari ini dari isi dokumen aiUsage ({ count, updatedAt: Date }) atau null. */
export const usedToday = (usage, now = new Date()) => (usage && day(usage.updatedAt) === day(now) ? usage.count : 0)

export const remainingToday = ({ unlimited, used }) => (unlimited ? Infinity : Math.max(0, SHARED_DAILY_LIMIT - used))
