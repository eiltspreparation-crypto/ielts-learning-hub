/**
 * recordings.js — rekaman Speaking di memori dan penggabungannya menjadi satu file WAV
 * untuk dikirim ke guru, atau ke Gemini bila pengguna memilih penilaian AI dari rekaman.
 */
const RATE = 16000
const GAP_SEC = 0.8

/** Rekaman mock test terakhir (satu per jawaban, null bila tidak ada), agar masih bisa dipakai setelah bagian Speaking ditutup. */
let kept = null
export const keepRecordings = (itemId, blobs) => { kept = blobs.some(Boolean) ? { itemId, blobs } : null }
export const keptRecordings = (itemId) => (kept?.itemId === itemId ? kept.blobs : [])

/** Sampel mono (Float32, -1..1) → berkas WAV PCM 16-bit. */
export function encodeWav(samples, rate = RATE) {
  const buf = new ArrayBuffer(44 + samples.length * 2)
  const v = new DataView(buf)
  const str = (at, s) => [...s].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)))
  str(0, 'RIFF'); v.setUint32(4, 36 + samples.length * 2, true); str(8, 'WAVEfmt ')
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true)
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true)
  str(36, 'data'); v.setUint32(40, samples.length * 2, true)
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]))
    v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true)
  }
  return new Uint8Array(buf)
}

/** Gabungkan semua rekaman berurutan (dengan jeda pendek) menjadi satu Blob WAV. */
export async function mergeRecordings(blobs, rate = RATE) {
  const ctx = new OfflineAudioContext(1, 1, rate) // decodeAudioData menyamakan sample rate ke rate
  const parts = []
  for (const b of blobs) {
    const audio = await ctx.decodeAudioData(await b.arrayBuffer())
    const mono = new Float32Array(audio.length)
    for (let c = 0; c < audio.numberOfChannels; c++) {
      const data = audio.getChannelData(c)
      for (let i = 0; i < mono.length; i++) mono[i] += data[i] / audio.numberOfChannels
    }
    parts.push(mono)
  }
  const gap = Math.round(GAP_SEC * rate)
  const all = new Float32Array(parts.reduce((n, p) => n + p.length + gap, 0))
  let at = 0
  for (const p of parts) { all.set(p, at); at += p.length + gap }
  return new Blob([encodeWav(all, rate)], { type: 'audio/wav' })
}

/* ---------- Audio untuk AI ---------- */
// Batas Firebase AI Logic: satu file audio dan 20 MB per permintaan, sudah termasuk pembengkakan base64 (4/3).
const MAX_AUDIO_BYTES = 14_400_000
const MIN_RATE = 8000
/** Format hasil MediaRecorder yang diterima Gemini tanpa diubah. */
const DIRECT_TYPES = ['audio/webm', 'audio/mp4']

/** Sample rate tertinggi yang membuat WAV sepanjang totalSec muat dalam satu permintaan; null bila terlalu panjang. */
export function wavRateFor(totalSec) {
  const rate = Math.min(RATE, Math.floor(MAX_AUDIO_BYTES / 2 / Math.max(1, totalSec)))
  return rate < MIN_RATE ? null : rate
}

const toBase64 = (blob) => new Promise((resolve, reject) => {
  const r = new FileReader()
  r.onload = () => resolve(String(r.result).split(',')[1] ?? '')
  r.onerror = () => reject(r.error)
  r.readAsDataURL(blob)
})

/**
 * Siapkan rekaman untuk AI: { mimeType, data (base64) }.
 * Satu rekaman dikirim apa adanya agar hemat kuota internet; beberapa rekaman digabung menjadi satu WAV.
 */
export async function audioForAi(blobs, totalSec) {
  const type = blobs[0].type.split(';')[0]
  if (blobs.length === 1 && DIRECT_TYPES.includes(type) && blobs[0].size <= MAX_AUDIO_BYTES) return { mimeType: type, data: await toBase64(blobs[0]) }
  const rate = wavRateFor(totalSec + blobs.length * GAP_SEC)
  if (!rate) throw new Error('Rekaman terlalu panjang untuk satu penilaian AI. Pilih penilaian dari transkrip.')
  let wav
  try { wav = await mergeRecordings(blobs, rate) } catch { throw new Error('Rekaman tidak bisa diproses di browser ini. Pilih penilaian dari transkrip atau minta penilaian guru.') }
  return { mimeType: 'audio/wav', data: await toBase64(wav) }
}
