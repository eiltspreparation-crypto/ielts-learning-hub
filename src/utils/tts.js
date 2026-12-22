/**
 * tts.js — daftar suara AI (Kokoro-82M, Apache 2.0) dan nama file audionya.
 * Audio dibuat sekali dengan scripts/generate-tts.py lalu disimpan di public/audio/tts/<suara>/.
 * Nama file = hash teksnya, jadi bila teks soal berubah, file lama tidak akan pernah terputar untuk teks baru.
 */
export const TTS_VOICES = {
  isabella: { kokoro: 'bf_isabella', lang: 'en-GB', label: 'Isabella (British)' },
  michael: { kokoro: 'am_michael', lang: 'en-US', label: 'Michael (Amerika)' },
}
export const DEFAULT_EXAMINER = 'isabella'
export const validVoice = (id) => (TTS_VOICES[id] ? id : DEFAULT_EXAMINER)

/** Hash cyrb53 (53 bit) dalam basis 36. */
function hash(text) {
  let a = 0xdeadbeef, b = 0x41c6ce57
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i)
    a = Math.imul(a ^ c, 2654435761)
    b = Math.imul(b ^ c, 1597334677)
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909)
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909)
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36)
}

export const ttsPath = (text, voice) => `audio/tts/${voice}/${hash(text)}.mp3`

/** Kata yang diucapkan untuk satu entri kosakata, tanpa keterangan dalam kurung. */
export const spokenWord = (word) => word.replace(/\s*\(.*\)/, '').replace(' / ', ', ')

/** Isi cue card yang dibacakan penguji. */
export const spokenCard = (card) => `${card.title} You should say: ${card.bullets.join('; ')}; ${card.explain}`
