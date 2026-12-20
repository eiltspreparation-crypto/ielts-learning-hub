/**
 * schema.js — konstanta & definisi bersama untuk seluruh bank soal.
 * Semua file di src/data mengimpor dari sini agar tipe, level, dan modul konsisten.
 */

/** Level belajar. bandRange = perkiraan band IELTS yang sesuai. */
export const LEVELS = {
  beginner: { label: 'Beginner', bandRange: [3.0, 4.5], order: 1 },
  intermediate: { label: 'Intermediate', bandRange: [5.0, 5.5], order: 2 },
  upper_intermediate: { label: 'Upper-Intermediate', bandRange: [6.0, 6.5], order: 3 },
  advanced: { label: 'Advanced', bandRange: [7.0, 9.0], order: 4 },
};

/** Modul tes. "both" = dipakai Academic & General Training (mis. Listening, Speaking). */
export const MODULES = ['academic', 'general', 'both'];

/**
 * Delapan tipe soal objektif. Setiap tipe = satu komponen tampilan + satu aturan penilaian.
 * variant = sub-format tampilan yang memakai aturan penilaian yang sama.
 */
export const QUESTION_TYPES = {
  mcq: { label: 'Multiple Choice (satu jawaban)', scoring: 'exact_letter' },
  mcq_multi: { label: 'Multiple Choice (beberapa jawaban)', scoring: 'set_per_letter' },
  tfng: { label: 'True / False / Not Given', scoring: 'exact_option', options: ['TRUE', 'FALSE', 'NOT GIVEN'] },
  ynng: { label: 'Yes / No / Not Given', scoring: 'exact_option', options: ['YES', 'NO', 'NOT GIVEN'] },
  matching: {
    label: 'Matching',
    scoring: 'exact_letter',
    variants: ['features', 'information', 'sentence_endings', 'classification', 'general'],
  },
  matching_headings: { label: 'Matching Headings', scoring: 'exact_letter' },
  completion: {
    label: 'Completion',
    scoring: 'text_or_letter',
    variants: ['form', 'note', 'table', 'sentence', 'summary', 'flowchart', 'short_answer', 'word_form', 'error_correction'],
  },
  labelling: { label: 'Map / Plan / Diagram Labelling', scoring: 'text_or_letter', variants: ['map', 'plan', 'diagram'] },
};

/** Empat kriteria Writing (band descriptor publik IELTS). Task 1 memakai TA, Task 2 memakai TR. */
export const WRITING_CRITERIA = {
  TA: { label: 'Task Achievement', appliesTo: ['task1'] },
  TR: { label: 'Task Response', appliesTo: ['task2'] },
  CC: { label: 'Coherence & Cohesion', appliesTo: ['task1', 'task2'] },
  LR: { label: 'Lexical Resource', appliesTo: ['task1', 'task2'] },
  GRA: { label: 'Grammatical Range & Accuracy', appliesTo: ['task1', 'task2'] },
};

/** Empat kriteria Speaking. */
export const SPEAKING_CRITERIA = {
  FC: { label: 'Fluency & Coherence' },
  LR: { label: 'Lexical Resource' },
  GRA: { label: 'Grammatical Range & Accuracy' },
  P: { label: 'Pronunciation' },
};

/**
 * Tabel konversi skor mentah (0–40) ke band. Perkiraan: nilai tengah sesuai L01 & R01 di Drive,
 * ujung atas/bawah mengikuti tabel publik yang umum dipakai. Format: [minBenar, band], urut menurun.
 */
export const BAND_TABLES = {
  listening: [[39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [0, 0]],
  reading_academic: [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [0, 0]],
  reading_general: [[40, 9], [39, 8.5], [37, 8], [36, 7.5], [34, 7], [32, 6.5], [30, 6], [27, 5.5], [23, 5], [19, 4.5], [15, 4], [12, 3.5], [9, 3], [6, 2.5], [0, 0]],
};

/**
 * Bentuk umum (JSDoc) — dipakai sebagai acuan saat menulis data baru.
 *
 * @typedef {Object} Question
 * @property {string} id          ID stabil, mis. "L-T1-Q07". Jangan diubah setelah rilis (dipakai LocalStorage).
 * @property {number} number      Nomor soal 1–40 dalam tes.
 * @property {string} [prompt]    Teks soal / label isian / pernyataan.
 * @property {Array<{key:string,text:string}>} [options]  Pilihan khusus soal (mcq). Matching memakai options di group.
 * @property {string[]} answer    Semua jawaban yang diterima. mcq_multi: daftar huruf benar.
 * @property {string} explanation Pembahasan (Bahasa Indonesia).
 * @property {string} [evidence]  Kutipan teks/transkrip yang membuktikan jawaban.
 * @property {string} [trap]      Pengecoh yang sering menjebak.
 * @property {string} [level]     Override level group bila berbeda.
 * @property {string[]} [skillTags] mis. ["paraphrase", "spelling", "numbers"].
 *
 * @typedef {Object} QuestionGroup
 * @property {string} id
 * @property {keyof QUESTION_TYPES} type
 * @property {string} [variant]
 * @property {string} instruction  Instruksi persis seperti di tes.
 * @property {{words:number, number?:boolean}} [wordLimit]  Batas kata untuk completion/labelling.
 * @property {'text'|'letter'} [answerMode] completion/labelling: tulis kata atau pilih huruf.
 * @property {Array<{key:string,text:string}>} [options] Daftar pilihan bersama (matching, headings, word box).
 * @property {boolean} [allowReuse] Pilihan boleh dipakai lebih dari sekali.
 * @property {number} [choose]     mcq_multi: jumlah huruf yang harus dipilih.
 * @property {Object} [template]   Struktur tampilan (form/table/notes/summary) dengan placeholder {{n}}.
 * @property {Object} [image]      labelling: {src, alt, hotspots:[{key,x,y}]}
 * @property {Question[]} questions
 */
