/**
 * speech.js — suara AI (audio Kokoro di public/audio/tts) dengan cadangan Web Speech API browser.
 * Keduanya gratis; cadangan dipakai bila audio belum tersimpan saat offline atau gagal diputar.
 */
import { ttsPath, validVoice, TTS_VOICES } from './tts.js'
import { getSettings } from './storage.js'

const BASE = import.meta.env?.BASE_URL ?? '/'

/** Suara penguji yang dipilih pengguna. */
export const examinerVoice = () => validVoice(getSettings().examinerVoice)

export const canSpeak = () => typeof window !== 'undefined' && 'speechSynthesis' in window

let player = null // satu elemen audio dipakai bergantian, agar tetap boleh diputar otomatis setelah ketukan pertama
let turn = 0 // bertambah setiap ada suara baru atau dihentikan, supaya audio yang terlambat dimuat tidak ikut terputar

/** Tanda suara saat ini; berubah setiap ada suara baru atau dihentikan. */
export const speechTurn = () => turn

/** Putar satu potongan audio sampai selesai atau dihentikan. */
export async function playBlob(blob) {
  const mine = turn
  const url = URL.createObjectURL(blob)
  try {
    player ??= new Audio()
    player.src = url
    await new Promise((resolve, reject) => {
      player.onended = resolve
      player.onerror = reject
      player.onpause = () => { if (mine !== turn) resolve() }
      player.play().catch(reject)
    })
  } finally { URL.revokeObjectURL(url) }
}

/** Hentikan semua suara yang sedang diputar. */
export function stopSpeaking() {
  turn++
  player?.pause()
  if (canSpeak()) window.speechSynthesis.cancel()
}

/** Ucapkan teks dengan suara browser (British bila tersedia). */
export function speak(text, lang = 'en-GB', { onEnd } = {}) {
  stopSpeaking()
  if (!canSpeak()) return false
  const synth = window.speechSynthesis
  const u = new SpeechSynthesisUtterance(text)
  u.lang = lang
  u.rate = 0.9
  const voice = synth.getVoices().find((v) => v.lang === lang) ?? synth.getVoices().find((v) => v.lang.startsWith('en'))
  if (voice) u.voice = voice
  if (onEnd) { u.onend = onEnd; u.onerror = onEnd }
  synth.speak(u)
  return true
}

/** Ucapkan teks dengan suara AI (kunci TTS_VOICES). onEnd dipanggil setelah selesai, tetapi tidak bila dihentikan. */
export async function say(text, voice, { onEnd } = {}) {
  stopSpeaking()
  const mine = turn
  try {
    // Diambil utuh (bukan Range) agar service worker bisa menyimpannya untuk offline
    const res = await fetch(BASE + ttsPath(text, voice))
    if (!res.ok || !(res.headers.get('content-type') || '').startsWith('audio')) throw new Error('audio tidak ada')
    const blob = await res.blob()
    if (mine !== turn) return
    await playBlob(blob)
    if (mine === turn) onEnd?.()
  } catch {
    if (mine !== turn) return
    if (!speak(text, TTS_VOICES[voice].lang, { onEnd }) && onEnd) setTimeout(onEnd, 1500)
  }
}
