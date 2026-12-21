/** audio.js — fungsi bantu file audio di folder public/. */

const BASE = import.meta.env?.BASE_URL ?? '/'

/** Cek apakah file MP3 benar-benar ada (bukan halaman fallback HTML). */
export async function audioExists(src) {
  try {
    const res = await fetch(BASE + src, { method: 'HEAD' })
    return res.ok && (res.headers.get('content-type') || '').startsWith('audio')
  } catch {
    return false
  }
}
