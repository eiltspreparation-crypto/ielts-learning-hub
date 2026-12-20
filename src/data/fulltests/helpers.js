/** Pembantu ringkas untuk menulis Full Test (Reading & Listening). */
const pad = (n) => String(n).padStart(2, '0')

/** Buat pembuat soal untuk satu tes: q(number, answer, explanation, extra) → Question dengan id `${prefix}-Q01`. */
export const makeQ = (prefix) => (number, answer, explanation, extra = {}) => ({
  id: `${prefix}-Q${pad(number)}`,
  number,
  answer: Array.isArray(answer) ? answer : [answer],
  explanation,
  ...extra,
})

/** Pilihan berhuruf A, B, C, … dari daftar teks. */
export const opts = (...texts) => texts.map((text, i) => ({ key: 'ABCDEFGHIJKL'[i], text }))

/** Pilihan heading bernomor romawi i, ii, iii, … */
const ROMAN = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x', 'xi', 'xii']
export const romanOpts = (...texts) => texts.map((text, i) => ({ key: ROMAN[i], text }))

/** Paragraf tanpa label. */
export const paras = (...texts) => texts.map((text) => ({ label: null, text }))

/** Paragraf berlabel A, B, C, … */
export const lettered = (...texts) => texts.map((text, i) => ({ label: 'ABCDEFGHIJ'[i], text }))

/** Baris transkrip: [speaker, text] → {speaker, text}. */
export const script = (...lines) => lines.map(([speaker, text]) => ({ speaker, text }))

/** Judul teks pendek di dalam satu section (General Training memuat beberapa teks per section). */
export const heading = (text) => ({ heading: text })
