/** course.js — pemeriksaan jawaban dan progres untuk materi Basic IELTS (src/data/course). */
import { courseUnits } from '../data/course/units.js'
import { numberFromWords } from './scoring.js'

/** Batas lulus sesuai buku: lanjut bila skor unit 70% atau lebih. */
export const PASS = 0.7

const CONTRACTIONS = [[/\bcan't\b/g, 'cannot'], [/\bwon't\b/g, 'will not'], [/n't\b/g, ' not'], [/\bi'm\b/g, 'i am'], [/'re\b/g, ' are'], [/'ve\b/g, ' have'], [/'ll\b/g, ' will'], [/\bit's\b/g, 'it is']]

/** Samakan penulisan: huruf besar, tanda baca, singkatan (don't = do not), pemisah ribuan, dan jam 8:30 = 8.30. */
export function normalizeAnswer(value) {
  let s = String(value ?? '').toLowerCase().replace(/[’‘`]/g, "'").replace(/[£$€]/g, '')
  for (const [re, to] of CONTRACTIONS) s = s.replace(re, to)
  return s
    .replace(/(\d),(?=\d{3}\b)/g, '$1')
    .replace(/(\d):(?=\d)/g, '$1.')
    .replace(/(?<!\d)[.]|[.](?!\d)|[,;:!?"“”…]/g, ' ')
    .replace(/-/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Apakah jawaban cocok dengan salah satu kunci. */
export function accepts(question, value) {
  const v = normalizeAnswer(value)
  if (!v) return false
  return question.accept.some((a) => {
    const k = normalizeAnswer(a)
    return k === v || (/^\d+$/.test(k) && numberFromWords(v) === k) ||
      // nomor telepon dan sejenisnya: spasi antarangka boleh berbeda
      (/^[\d ]+$/.test(k) && k.includes(' ') && k.replaceAll(' ', '') === v.replaceAll(' ', ''))
  })
}

/** Nilai satu latihan. marked = { nomor: true } untuk jawaban yang ditandai setara oleh pengguna. */
export function gradeExercise(questions, answers, marked = {}) {
  const results = Object.fromEntries(Object.entries(questions).map(([n, q]) => {
    const auto = accepts(q, answers[n])
    return [n, { correct: auto || Boolean(q.self && marked[n]), self: !auto && Boolean(q.self && marked[n]) }]
  }))
  return { results, score: Object.values(results).filter((r) => r.correct).length, total: Object.keys(questions).length }
}

/** Kunci progres satu latihan di LocalStorage (state.lessons). */
export const exerciseKey = (exId) => `X-${exId}`

/** Progres satu unit dari skor terbaik tiap latihannya. */
export function unitProgress(unit, lessons) {
  const prefix = `X-${unit.id}-`
  const score = Object.entries(lessons).reduce((n, [k, l]) => n + (k.startsWith(prefix) ? l.bestScore ?? 0 : 0), 0)
  return { score: Math.min(score, unit.questions), total: unit.questions, completed: Boolean(lessons[unit.id]?.completed), started: Object.keys(lessons).some((k) => k.startsWith(prefix)) }
}

/** Kunci daftar centang (penilaian diri) satu unit di state.lessons. */
export const checksKey = (unitId) => `C-${unitId}`

/** Lokasi rekaman satu track, relatif terhadap public/. Taruh file di sana dan aplikasi langsung memakainya. */
export const trackPath = (trackId) => `audio/course/track-${trackId.replace('.', '-')}.mp3`

export const unitName = (unit) => (unit.no ? `Unit ${unit.no}${unit.id.endsWith('B') ? 'B' : ''}` : 'Pembuka')

/** Unit pertama yang belum selesai. */
export const nextUnit = (lessons) => courseUnits.find((u) => !lessons[u.id]?.completed)
