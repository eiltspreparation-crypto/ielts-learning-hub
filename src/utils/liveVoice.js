/**
 * liveVoice.js — suara untuk kalimat yang dibuat saat itu juga (tanggapan penguji AI).
 * Bawaan: suara browser, langsung terdengar. Opsional: Kokoro di perangkat (unduh sekali di Pengaturan).
 */
import { TTS_VOICES } from './tts.js'
import { speak, stopSpeaking, speechTurn, playBlob } from './speech.js'

// Per perangkat, jadi terpisah dari state utama yang disinkronkan antar perangkat
const STORAGE = 'ielts-hub:kokoro'
export const KOKORO_SIZE_MB = 92
const TIMEOUT_MS = 60_000

let worker = null
let nextId = 0
let onProgress = null
const waiting = new Map()

function closeWorker(message) {
  worker?.terminate()
  worker = null
  for (const { reject } of waiting.values()) reject(new Error(message))
  waiting.clear()
}

function request(payload, timeoutMs) {
  if (!worker) {
    worker = new Worker(new URL('./kokoro.worker.js', import.meta.url), { type: 'module' })
    worker.onmessage = ({ data }) => {
      if (data.progress != null) return onProgress?.(data.progress)
      const w = waiting.get(data.id)
      waiting.delete(data.id)
      if (data.error) w?.reject(new Error(data.error)); else w?.resolve(data)
    }
    worker.onerror = () => closeWorker('Suara Kokoro tidak bisa dijalankan di browser ini.')
  }
  return new Promise((resolve, reject) => {
    const id = ++nextId
    const timer = timeoutMs && setTimeout(() => closeWorker('Suara Kokoro terlalu lama dibuat.'), timeoutMs)
    const done = (fn) => (v) => { clearTimeout(timer); fn(v) }
    waiting.set(id, { resolve: done(resolve), reject: done(reject) })
    worker.postMessage({ id, ...payload })
  })
}

/** { ratio } bila Kokoro terpasang di perangkat ini (ratio = detik proses per detik suara), atau null. */
export function kokoroInfo() {
  try { return JSON.parse(window.localStorage.getItem(STORAGE)) } catch { return null }
}

/** Unduh model, lalu ukur kecepatannya di perangkat ini. */
export async function installKokoro(progress) {
  onProgress = progress
  try {
    await request({})
    progress?.(1)
    const start = performance.now()
    const { seconds } = await request({ text: 'That is an interesting point. Could you tell me more about it?', voice: TTS_VOICES.isabella.kokoro })
    const info = { ratio: (performance.now() - start) / 1000 / seconds }
    window.localStorage.setItem(STORAGE, JSON.stringify(info))
    return info
  } finally { onProgress = null }
}

export function cancelInstall() { closeWorker('Dibatalkan') }

export async function removeKokoro() {
  closeWorker('Dihapus')
  window.localStorage.removeItem(STORAGE)
  await Promise.all(['transformers-cache', 'kokoro-voices'].map((name) => caches.delete(name)))
}

/** Siapkan model lebih awal supaya tanggapan pertama tidak menunggu model dimuat. */
export const warmUpLiveVoice = () => { if (kokoroInfo()) request({}).catch(() => {}) }

export const splitSentences = (text) => text.match(/[^.!?]+[.!?]+["')\]]*|[^.!?]+$/g)?.map((s) => s.trim()).filter(Boolean) ?? []

/** Ucapkan teks baru; Kokoro diputar per kalimat agar cepat mulai. Selesai saat suara habis, dihentikan, atau tidak tersedia. */
export async function sayLive(text, voice) {
  const { kokoro, lang } = TTS_VOICES[voice]
  const browser = (rest) => new Promise((resolve) => {
    if (!speak(rest, lang, { onEnd: resolve })) resolve()
  })
  if (!kokoroInfo()) return browser(text)
  stopSpeaking()
  const mine = speechTurn()
  const sentences = splitSentences(text)
  const clips = sentences.map((s) => request({ text: s, voice: kokoro }, TIMEOUT_MS))
  clips.forEach((c) => c.catch(() => {})) // galat ditangani saat gilirannya diputar
  for (let i = 0; i < sentences.length; i++) {
    try {
      const { blob } = await clips[i]
      if (mine !== speechTurn()) return
      await playBlob(blob)
    } catch (err) {
      if (mine !== speechTurn()) return
      console.warn('[kokoro]', err)
      return browser(sentences.slice(i).join(' '))
    }
    if (mine !== speechTurn()) return
  }
}
