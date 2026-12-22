/**
 * share.js — mengemas data ke dalam tautan (tanpa server).
 * Data JSON dikompresi (deflate-raw) lalu di-encode base64url agar muat di URL.
 * Dipakai untuk fitur "Minta penilaian guru": siswa → guru → siswa.
 */

const MAX_TEXT = 20000 // batas panjang essay/komentar agar tautan tetap wajar
export const SHARE_VERSION = 1

const toB64Url = (bytes) => {
  let bin = ''
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

const fromB64Url = (str) => {
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/')
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4))
  return Uint8Array.from(bin, (c) => c.charCodeAt(0))
}

const canCompress = () => typeof CompressionStream !== 'undefined' && typeof DecompressionStream !== 'undefined'

async function pipe(bytes, stream) {
  const out = new Blob([bytes]).stream().pipeThrough(stream)
  return new Uint8Array(await new Response(out).arrayBuffer())
}

/** Objek → kode string. Prefix "z" = terkompresi, "p" = tanpa kompresi (browser lama). */
export async function encodeShare(obj) {
  const bytes = new TextEncoder().encode(JSON.stringify({ v: SHARE_VERSION, ...obj }))
  if (canCompress()) return `z${toB64Url(await pipe(bytes, new CompressionStream('deflate-raw')))}`
  return `p${toB64Url(bytes)}`
}

/** Kode string → objek. Melempar Error berbahasa Indonesia bila tautan rusak. */
export async function decodeShare(code) {
  if (!code || typeof code !== 'string' || code.length < 2) throw new Error('Tautan tidak berisi data.')
  try {
    let bytes = fromB64Url(code.slice(1))
    if (code[0] === 'z') {
      if (!canCompress()) throw new Error('Browser ini tidak mendukung tautan terkompresi. Coba Chrome, Edge, Firefox, atau Safari terbaru.')
      bytes = await pipe(bytes, new DecompressionStream('deflate-raw'))
    } else if (code[0] !== 'p') throw new Error('format')
    const obj = JSON.parse(new TextDecoder().decode(bytes))
    if (!obj || typeof obj !== 'object' || obj.v !== SHARE_VERSION) throw new Error('format')
    return obj
  } catch (err) {
    if (err.message?.startsWith('Browser')) throw err
    throw new Error('Tautan rusak atau terpotong. Minta pengirim menyalin ulang tautannya secara utuh.')
  }
}

/** Hash pendek (FNV-1a) untuk memastikan hasil penilaian cocok dengan essay yang dikirim. */
export function shortHash(text) {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return (h >>> 0).toString(36)
}

export const randomId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

const clip = (s, n = MAX_TEXT) => String(s ?? '').slice(0, n)
const BAND_OK = (b) => typeof b === 'number' && b >= 0 && b <= 9 && (b * 2) % 1 === 0

const PARTS = ['writing1', 'writing2', 'speaking']
/** Kaitan ke jawaban asal: attempt yang digantikan dan/atau bagian mock test. */
const cleanRef = (ref) => {
  if (!ref || typeof ref !== 'object') return undefined
  const out = {}
  if (typeof ref.attemptId === 'string') out.attemptId = clip(ref.attemptId, 60)
  if (typeof ref.recordId === 'string' && PARTS.includes(ref.part)) Object.assign(out, { recordId: clip(ref.recordId, 60), part: ref.part })
  return Object.keys(out).length ? out : undefined
}

/** Teks yang dipakai untuk tanda pengenal jawaban Speaking. */
export const turnsText = (turns) => turns.map((t) => `${t.prompt}\n${t.transcript}`).join('\n')

/** Validasi payload permintaan penilaian (siswa → guru). Mengembalikan data dengan skill 'writing' | 'speaking'. */
export function validateRequest(p) {
  if (p?.kind !== 'writing-request' && p?.kind !== 'speaking-request') throw new Error('Tautan ini bukan permintaan penilaian.')
  const base = { ...p, student: clip(p.student, 80), note: clip(p.note, 1000), title: clip(p.title, 200), ref: cleanRef(p.ref) }
  if (p.kind === 'writing-request') {
    if (!p.rid || !p.topicId || typeof p.text !== 'string' || !p.text.trim()) throw new Error('Data permintaan tidak lengkap.')
    return { ...base, skill: 'writing', text: clip(p.text) }
  }
  if (!p.rid || !p.topicId || !Array.isArray(p.turns) || !p.turns.length) throw new Error('Data permintaan tidak lengkap.')
  const turns = p.turns.slice(0, 40).map((t) => ({
    part: [1, 2, 3].includes(t?.part) ? t.part : 1, prompt: clip(t?.prompt, 500), transcript: clip(t?.transcript, 5000),
    durationSec: Number.isFinite(t?.durationSec) ? t.durationSec : 0, bullets: Array.isArray(t?.bullets) ? t.bullets.slice(0, 6).map((b) => clip(b, 300)) : [],
  }))
  return { ...base, skill: 'speaking', turns }
}

const REVIEW_KEYS = { writing: ['TA', 'TR', 'CC', 'LR', 'GRA'], speaking: ['FC', 'LR', 'GRA', 'P'] }

/** Validasi payload hasil penilaian (guru → siswa). Pronunciation boleh kosong bila guru tidak menerima rekaman. */
export function validateReview(p) {
  if (p?.kind !== 'writing-review' && p?.kind !== 'speaking-review') throw new Error('Tautan ini bukan hasil penilaian.')
  const skill = p.kind === 'speaking-review' ? 'speaking' : 'writing'
  if (!p.rid || !p.topicId || !p.bands || typeof p.bands !== 'object') throw new Error('Data penilaian tidak lengkap.')
  const bands = {}
  for (const [k, b] of Object.entries(p.bands)) {
    if (!REVIEW_KEYS[skill].includes(k) || !BAND_OK(b)) throw new Error('Nilai band dalam tautan tidak valid.')
    bands[k] = b
  }
  const complete = skill === 'writing' ? Object.keys(bands).length === 4 : ['FC', 'LR', 'GRA'].every((k) => k in bands)
  if (!complete) throw new Error(skill === 'writing' ? 'Penilaian harus berisi 4 kriteria.' : 'Penilaian Speaking belum lengkap.')
  const comments = {}
  for (const [k, c] of Object.entries(p.comments ?? {})) comments[k] = clip(c, 3000)
  return { ...p, skill, bands, comments, title: clip(p.title, 200), ref: cleanRef(p.ref), reviewer: clip(p.reviewer, 80), reviewedAt: String(p.reviewedAt ?? '') }
}

/** Bangun URL lengkap ke rute aplikasi (HashRouter) dengan kode data. */
export function shareUrl(route, code) {
  const base = typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : ''
  return `${base}#${route}?d=${code}`
}
