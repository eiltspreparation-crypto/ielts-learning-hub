/** speech.js — pelafalan kata dengan Web Speech API (gratis, berjalan di browser). */

export const canSpeak = () => typeof window !== 'undefined' && 'speechSynthesis' in window

/** Ucapkan teks dalam bahasa Inggris (British bila tersedia). */
export function speak(text, lang = 'en-GB', { onEnd } = {}) {
  if (!canSpeak()) return false
  const synth = window.speechSynthesis
  synth.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = lang
  u.rate = 0.9
  const voice = synth.getVoices().find((v) => v.lang === lang) ?? synth.getVoices().find((v) => v.lang.startsWith('en'))
  if (voice) u.voice = voice
  if (onEnd) { u.onend = onEnd; u.onerror = onEnd }
  synth.speak(u)
  return true
}
