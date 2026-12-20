/**
 * aiFeedback.js — umpan balik Writing berbasis AI, tetap gratis dan tanpa server:
 *  1. "chrome": AI bawaan Chrome desktop (Prompt API / LanguageModel), berjalan di perangkat.
 *  2. "gemini": Gemini API dengan API key milik pengguna sendiri (kuota gratis Google AI Studio).
 *     Key hanya disimpan di browser pengguna (key LocalStorage terpisah, tidak ikut file backup).
 * Hasil AI selalu diberi label estimasi, bukan skor resmi IELTS.
 */
import { roundBand } from './scoring.js'

const KEY_STORAGE = 'ielts-hub:ai-key' // sengaja terpisah dari state utama agar tidak ikut backup
export const DEFAULT_GEMINI_MODEL = 'gemini-flash-latest'
const GEMINI_URL = (model) => `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`

/* ---------- API key (hanya di perangkat pengguna) ---------- */
export function getGeminiKey() {
  try { return window.localStorage.getItem(KEY_STORAGE) ?? '' } catch { return '' }
}
export function setGeminiKey(key) {
  try {
    if (key) window.localStorage.setItem(KEY_STORAGE, key.trim())
    else window.localStorage.removeItem(KEY_STORAGE)
  } catch { /* penyimpanan penuh / diblokir */ }
}

/* ---------- Prompt & skema ---------- */
export const criteriaKeys = (task) => [task === 'task1' ? 'TA' : 'TR', 'CC', 'LR', 'GRA']

const CRIT_NAMES = { TA: 'Task Achievement', TR: 'Task Response', CC: 'Coherence and Cohesion', LR: 'Lexical Resource', GRA: 'Grammatical Range and Accuracy' }

/** JSON Schema keluaran (dipakai Chrome `responseConstraint` dan Gemini `responseSchema`). */
export function feedbackSchema(task) {
  const crit = {
    type: 'object',
    properties: {
      band: { type: 'number' },
      strengths: { type: 'array', items: { type: 'string' } },
      improvements: { type: 'array', items: { type: 'string' } },
    },
    required: ['band', 'strengths', 'improvements'],
  }
  const keys = criteriaKeys(task)
  return {
    type: 'object',
    properties: {
      criteria: { type: 'object', properties: Object.fromEntries(keys.map((k) => [k, crit])), required: keys },
      summary: { type: 'string' },
      corrections: {
        type: 'array',
        items: {
          type: 'object',
          properties: { original: { type: 'string' }, corrected: { type: 'string' }, explanation: { type: 'string' } },
          required: ['original', 'corrected', 'explanation'],
        },
      },
    },
    required: ['criteria', 'summary', 'corrections'],
  }
}

/** Ringkas data grafik/tabel Task 1 agar AI bisa mengecek akurasi data. */
function describeVisual(visual) {
  if (!visual) return ''
  const json = JSON.stringify(visual)
  return json.length > 4000 ? `${json.slice(0, 4000)}…` : json
}

export function buildPrompt(topic, text, { language = 'en' } = {}) {
  const keys = criteriaKeys(topic.task)
  const lang = language === 'id'
    ? 'Write the summary, strengths, improvements and explanations in Bahasa Indonesia. Keep "original" and "corrected" in English.'
    : 'Write all feedback in clear, simple English for a learner.'
  const system = [
    'You are an experienced, strict IELTS Writing examiner.',
    `Assess the candidate response using the public IELTS Writing band descriptors for these criteria: ${keys.map((k) => `${k} = ${CRIT_NAMES[k]}`).join('; ')}.`,
    'Give each criterion a band from 0 to 9 in steps of 0.5. Do not inflate scores: most learner essays are band 5 to 6.5.',
    `Penalise responses under ${topic.minWords} words, off-topic content, memorised phrases, missing overview (Task 1) or unclear position (Task 2).`,
    'For each criterion list 1 to 3 short strengths and 1 to 3 specific, actionable improvements that quote or refer to the text.',
    'In "corrections" list up to 8 real errors from the text: the exact original phrase, a corrected version, and a one-sentence explanation. Only include genuine errors.',
    'In "summary" give 2 to 3 sentences on the overall level and the top priority.',
    lang,
    'Reply only with JSON matching the given schema.',
  ].join('\n')
  const parts = [
    `Task: IELTS ${topic.module === 'general' ? 'General Training' : 'Academic'} Writing ${topic.task === 'task1' ? 'Task 1' : 'Task 2'}${topic.tone ? ` (letter, ${topic.tone.replace('_', '-')} tone)` : ''}.`,
    `Question: ${topic.prompt}`,
    topic.bulletPoints ? `Bullet points to cover: ${topic.bulletPoints.join(' | ')}` : '',
    topic.visual ? `Data shown in the visual (JSON): ${describeVisual(topic.visual)}` : '',
    `Minimum words: ${topic.minWords}.`,
    `Candidate response:\n"""\n${text}\n"""`,
  ].filter(Boolean)
  return { system, user: parts.join('\n\n') }
}

/* ---------- Validasi hasil ---------- */
const clampBand = (b) => {
  const n = Number(b)
  if (!Number.isFinite(n)) return null
  return Math.min(9, Math.max(0, Math.round(n * 2) / 2))
}
const strList = (a, max = 3) => (Array.isArray(a) ? a.filter((x) => typeof x === 'string' && x.trim()).slice(0, max).map((x) => x.trim()) : [])

/** Ubah keluaran mentah AI (string/objek) menjadi hasil yang aman ditampilkan. */
export function parseFeedback(raw, task, { words, minWords } = {}) {
  let obj = raw
  if (typeof raw === 'string') {
    const m = raw.match(/\{[\s\S]*\}/) // toleran terhadap ```json … ```
    if (!m) throw new Error('AI tidak mengembalikan JSON.')
    obj = JSON.parse(m[0])
  }
  const criteria = {}
  const detail = {}
  for (const k of criteriaKeys(task)) {
    const c = obj?.criteria?.[k]
    let band = clampBand(c?.band)
    if (band === null) throw new Error(`Nilai ${k} tidak ada dalam jawaban AI.`)
    // Pengaman yang sama dengan penilaian otomatis: tulisan sangat pendek dibatasi band 4
    if (words != null && minWords && words < minWords * 0.5) band = Math.min(band, 4)
    criteria[k] = band
    detail[k] = { strengths: strList(c.strengths), improvements: strList(c.improvements) }
  }
  const values = Object.values(criteria)
  const corrections = (Array.isArray(obj.corrections) ? obj.corrections : [])
    .filter((c) => c && typeof c.original === 'string' && typeof c.corrected === 'string' && c.original.trim() && c.original.trim() !== c.corrected.trim())
    .slice(0, 8)
    .map((c) => ({ original: c.original.trim(), corrected: c.corrected.trim(), explanation: String(c.explanation ?? '').trim() }))
  return {
    criteria,
    detail,
    overall: roundBand(values.reduce((a, b) => a + b, 0) / values.length),
    summary: typeof obj.summary === 'string' ? obj.summary.trim() : '',
    corrections,
  }
}

/* ---------- Penyedia: AI bawaan Chrome ---------- */
const chromeOptions = () => ({
  expectedInputs: [{ type: 'text', languages: ['en'] }],
  expectedOutputs: [{ type: 'text', languages: ['en'] }],
})

/** 'available' | 'downloadable' | 'downloading' | 'unavailable' | 'unsupported' */
export async function chromeAvailability() {
  if (typeof globalThis.LanguageModel?.availability !== 'function') return 'unsupported'
  try {
    return await globalThis.LanguageModel.availability(chromeOptions())
  } catch {
    return 'unavailable'
  }
}

async function runChrome(prompt, schema, { onProgress, signal }) {
  const session = await globalThis.LanguageModel.create({
    ...chromeOptions(),
    signal,
    initialPrompts: [{ role: 'system', content: prompt.system }],
    monitor(m) {
      m.addEventListener('downloadprogress', (e) => onProgress?.(e.loaded))
    },
  })
  try {
    return await session.prompt(prompt.user, { responseConstraint: schema, signal })
  } finally {
    session.destroy?.()
  }
}

/* ---------- Penyedia: Gemini API (key milik pengguna) ---------- */
export async function runGemini(prompt, schema, { apiKey, model = DEFAULT_GEMINI_MODEL, signal, fetchImpl = fetch }) {
  if (!apiKey) throw new Error('Masukkan API key Gemini di Pengaturan terlebih dahulu.')
  let res
  try {
    res = await fetchImpl(GEMINI_URL(model || DEFAULT_GEMINI_MODEL), {
      method: 'POST',
      signal,
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: prompt.system }] },
        contents: [{ role: 'user', parts: [{ text: prompt.user }] }],
        generationConfig: { responseMimeType: 'application/json', responseSchema: toGeminiSchema(schema), temperature: 0.2 },
      }),
    })
  } catch (err) {
    if (err.name === 'AbortError') throw err
    throw new Error('Tidak bisa terhubung ke Gemini. Periksa koneksi internet Anda.')
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const msg = data?.error?.message ?? ''
    if (res.status === 400 && /api key/i.test(msg)) throw new Error('API key Gemini tidak valid. Periksa kembali di Pengaturan.')
    if (res.status === 403) throw new Error('API key ditolak (403). Pastikan Generative Language API aktif untuk key ini.')
    if (res.status === 404) throw new Error(`Model "${model}" tidak ditemukan. Ganti nama model di Pengaturan.`)
    if (res.status === 429) throw new Error('Kuota gratis Gemini sedang habis. Coba lagi beberapa menit lagi.')
    throw new Error(`Gemini error ${res.status}${msg ? `: ${msg}` : ''}`)
  }
  const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? ''
  if (!text) throw new Error('Gemini tidak memberi jawaban (mungkin diblokir filter keamanan). Coba lagi.')
  return text
}

/** Gemini memakai subset OpenAPI: tipe huruf besar, tanpa field yang tak didukung. */
export function toGeminiSchema(s) {
  if (Array.isArray(s)) return s.map(toGeminiSchema)
  if (!s || typeof s !== 'object') return s
  const out = {}
  for (const [k, v] of Object.entries(s)) {
    if (k === 'type') out.type = String(v).toUpperCase()
    else if (k === 'properties') out.properties = Object.fromEntries(Object.entries(v).map(([pk, pv]) => [pk, toGeminiSchema(pv)]))
    else if (k === 'items') out.items = toGeminiSchema(v)
    else if (k === 'required') out.required = v
  }
  return out
}

/* ---------- Pilih penyedia ---------- */
/**
 * Tentukan penyedia yang dipakai dari pengaturan.
 * provider: 'auto' (Gemini bila ada key, jika tidak AI bawaan Chrome) | 'chrome' | 'gemini' | 'off'
 */
export async function resolveProvider(provider = 'auto', { hasKey = Boolean(getGeminiKey()) } = {}) {
  if (provider === 'off') return { id: null, reason: 'AI Feedback dimatikan di Pengaturan.' }
  if (provider === 'gemini') return hasKey ? { id: 'gemini' } : { id: null, reason: 'Belum ada API key Gemini. Tambahkan di Pengaturan → AI Feedback.' }
  // Mode otomatis: key Gemini yang sengaja diisi pengguna didahulukan (kualitas lebih baik)
  if (provider === 'auto' && hasKey) return { id: 'gemini' }
  const chrome = await chromeAvailability()
  const chromeOk = ['available', 'downloadable', 'downloading'].includes(chrome)
  if (provider === 'chrome') return chromeOk ? { id: 'chrome', chrome } : { id: null, reason: CHROME_HELP }
  if (chromeOk) return { id: 'chrome', chrome }
  return { id: null, reason: `${CHROME_HELP} Atau tambahkan API key Gemini gratis di Pengaturan → AI Feedback.` }
}

export const CHROME_HELP = 'AI bawaan Chrome tidak tersedia di browser ini (butuh Chrome desktop versi terbaru di Windows, macOS, Linux, atau Chromebook Plus).'

/** Jalankan penilaian AI end-to-end. */
export async function getAiFeedback({ topic, text, words, provider, apiKey, model, language, onProgress, signal }) {
  const schema = feedbackSchema(topic.task)
  // AI bawaan Chrome saat ini hanya mendukung keluaran bahasa Inggris
  const prompt = buildPrompt(topic, text, { language: provider === 'chrome' ? 'en' : language })
  const raw = provider === 'chrome'
    ? await runChrome(prompt, schema, { onProgress, signal })
    : await runGemini(prompt, schema, { apiKey, model, signal })
  return { ...parseFeedback(raw, topic.task, { words, minWords: topic.minWords }), provider, model: provider === 'gemini' ? model : 'chrome-built-in', date: new Date().toISOString() }
}
