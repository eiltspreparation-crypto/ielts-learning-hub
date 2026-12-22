/**
 * recordings.js — rekaman Speaking di memori dan penggabungannya menjadi satu file WAV
 * yang bisa dikirim ke guru. Tidak ada yang diunggah oleh aplikasi.
 */
const RATE = 16000
const GAP_SEC = 0.8

/** Rekaman mock test terakhir, agar masih bisa diunduh setelah bagian Speaking ditutup. */
let kept = null
export const keepRecordings = (itemId, blobs) => { kept = blobs.length ? { itemId, blobs } : null }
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
export async function mergeRecordings(blobs) {
  const ctx = new OfflineAudioContext(1, 1, RATE) // decodeAudioData menyamakan sample rate ke RATE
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
  const gap = Math.round(GAP_SEC * RATE)
  const all = new Float32Array(parts.reduce((n, p) => n + p.length + gap, 0))
  let at = 0
  for (const p of parts) { all.set(p, at); at += p.length + gap }
  return new Blob([encodeWav(all)], { type: 'audio/wav' })
}
