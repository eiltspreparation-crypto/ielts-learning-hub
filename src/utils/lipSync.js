/**
 * lipSync.js — bentuk mulut avatar penguji: [bukaan 0–1, lebar -1 (membulat) sampai 1 (melebar)].
 * Audio jadi/Kokoro: dihitung dari bunyinya. Suara browser: bunyinya tidak bisa dibaca, jadi ditebak dari huruf.
 */
export const CLOSED = [0, 0]
const RATE = 24_000 // sama dengan audio Kokoro
const FRAME_SEC = 0.02
const CHARS_PER_SEC = 13.5 // perkiraan kecepatan suara browser pada rate 0.9
const clamp = (v, min, max) => Math.max(min, Math.min(max, v))

const LETTERS = { a: [0.85, 0.2], e: [0.5, 0.6], i: [0.35, 0.85], y: [0.35, 0.85], o: [0.65, -0.8], u: [0.3, -1], w: [0.3, -1], f: [0.12, 0.2], v: [0.12, 0.2] }
export function letterShape(char = '') {
  const c = char.toLowerCase()
  if (LETTERS[c]) return LETTERS[c]
  if (/[szcjx]/.test(c)) return [0.18, 0.55]
  return /[ac-ln-oq-z]/.test(c) ? [0.28, 0.15] : CLOSED // m, b, p, spasi, dan tanda baca: bibir tertutup
}

/** Majukan posisi baca suara browser selama dt detik, lalu kembalikan bentuk mulutnya. */
export function textMouth(speech, dt) {
  if (speech.pos == null) return CLOSED // suara belum mulai terdengar
  // limit = akhir kata yang sedang diucapkan (bila browser memberi tahu), agar mulut tidak mendahului suara
  speech.pos = Math.min(speech.pos + dt * CHARS_PER_SEC, speech.limit ?? speech.text.length)
  return letterShape(speech.text[Math.floor(speech.pos)])
}

/** Energi (dB) per frame pada satu pita frekuensi, memakai filter bandpass biquad. */
function bandLevels(samples, rate, freq, q, size) {
  const w = (2 * Math.PI * freq) / rate
  const alpha = Math.sin(w) / (2 * q)
  const b = alpha / (1 + alpha), a1 = (-2 * Math.cos(w)) / (1 + alpha), a2 = (1 - alpha) / (1 + alpha)
  const levels = []
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0
  for (let start = 0; start < samples.length; start += size) {
    let sum = 0
    for (let i = start; i < Math.min(start + size, samples.length); i++) {
      const y = b * (samples[i] - x2) - a1 * y1 - a2 * y2
      x2 = x1; x1 = samples[i]; y2 = y1; y1 = y
      sum += y * y
    }
    levels.push(10 * Math.log10(sum / size + 1e-9))
  }
  return levels
}

/** Bentuk mulut untuk setiap 20 ms audio. */
export function mouthTrack(samples, rate = RATE) {
  const size = Math.round(rate * FRAME_SEC)
  const loud = []
  for (let start = 0; start < samples.length; start += size) {
    let sum = 0
    for (let i = start; i < Math.min(start + size, samples.length); i++) sum += samples[i] ** 2
    loud.push(Math.sqrt(sum / size))
  }
  const peak = [...loud].sort((a, b) => a - b)[Math.floor(loud.length * 0.95)] || 0
  if (peak < 0.001) return loud.map(() => CLOSED)
  const low = bandLevels(samples, rate, 500, 0.8, size)
  const mid = bandLevels(samples, rate, 2300, 1.5, size)
  const high = bandLevels(samples, rate, 6000, 1.5, size)
  const voiced = loud.map((v, i) => (v > peak * 0.2 ? mid[i] - low[i] : null)).filter((v) => v != null).sort((a, b) => a - b)
  const median = voiced[voiced.length >> 1] ?? 0
  return loud.map((v, i) => {
    const level = clamp(v / peak, 0, 1)
    if (high[i] > low[i] && level > 0.04) return [0.18, 0.55] // desis: s, sh, ch
    if (level < 0.08) return CLOSED
    return [level ** 0.75, clamp((mid[i] - low[i] - median) / 9, -1, 1)]
  })
}

/** Baca audio menjadi rangkaian bentuk mulut. Terpisah dari pemutarannya, jadi tidak memengaruhi suara. */
export async function decodeMouth(blob) {
  const ctx = new OfflineAudioContext(1, 1, RATE)
  const audio = await ctx.decodeAudioData(await blob.arrayBuffer())
  return mouthTrack(audio.getChannelData(0), audio.sampleRate)
}

export const mouthAt = (track, sec) => track[Math.floor(sec / FRAME_SEC)] ?? CLOSED
