/**
 * scoring.js — satu mesin penilaian untuk semua tipe soal objektif.
 */
import { BAND_TABLES } from '../data/schema.js';

const NUMBER_WORDS = Object.fromEntries([
  ...['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen',
    'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'].map((w, i) => [w, i]),
  ...['twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'].map((w, i) => [w, (i + 2) * 10]),
]);

/** "three hundred and fifty" → "350"; null bila bukan angka 0–999 yang ditulis dengan kata. */
export function numberFromWords(value) {
  const m = value.replace(/-/g, ' ').match(/^(?:(\w+) hundred(?: and)? ?)?(\w+)?(?: (\w+))?$/);
  if (!m) return null;
  const [, h, a, b] = m;
  const n = (w) => (w === undefined ? 0 : NUMBER_WORDS[w]);
  if ([h, a, b].some((w) => n(w) === undefined) || (h && !(n(h) >= 1 && n(h) <= 9))) return null;
  if (b && !(n(a) >= 20 && n(b) >= 1 && n(b) <= 9)) return null;
  return String(n(h) * 100 + n(a) + n(b));
}

/** Normalisasi jawaban teks: huruf kecil, spasi tunggal, buang tanda baca di ujung & simbol mata uang. */
export function normalize(value) {
  return String(value ?? '')
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[£$€]/g, '')
    .replace(/\s+/g, ' ')
    .replace(/^[\s.,;:!?]+|[\s.,;:!?]+$/g, '')
    .trim();
}

/** Hitung kata seperti aturan IELTS: angka dihitung sebagai "number", kata bersambung (-) = 1 kata. */
export function countWords(value) {
  const tokens = normalize(value).split(' ').filter(Boolean);
  const numbers = tokens.filter((t) => /^\d+([.,:/]\d+)*$/.test(t)).length;
  return { words: tokens.length - numbers, numbers };
}

/** Cek batas kata. {words:1, number:true} = "ONE WORD AND/OR A NUMBER". */
export function withinWordLimit(value, wordLimit) {
  if (!wordLimit) return true;
  const { words, numbers } = countWords(value);
  if (numbers > (wordLimit.number ? 1 : 0)) return false;
  return words <= wordLimit.words;
}

const OPTION_ALIASES = {
  tfng: { t: 'true', f: 'false', ng: 'not given' },
  ynng: { y: 'yes', n: 'no', ng: 'not given' },
};

/**
 * Nilai satu soal. Mengembalikan { correct, marks, maxMarks }.
 * @param {object} group     QuestionGroup tempat soal berada (memberi type, wordLimit, answerMode).
 * @param {object} question  Question.
 * @param {string|string[]} userAnswer
 */
export function checkAnswer(group, question, userAnswer) {
  const accepted = question.answer.map(normalize);

  switch (group.type) {
    case 'mcq_multi': {
      const picked = new Set((Array.isArray(userAnswer) ? userAnswer : [userAnswer]).map(normalize));
      const maxMarks = question.marks ?? accepted.length;
      if (picked.size > (group.choose ?? accepted.length)) return { correct: false, marks: 0, maxMarks };
      const hits = accepted.filter((a) => picked.has(a)).length;
      return { correct: hits === accepted.length, marks: Math.min(hits, maxMarks), maxMarks };
    }
    case 'tfng':
    case 'ynng': {
      const raw = normalize(userAnswer);
      const value = OPTION_ALIASES[group.type][raw] ?? raw;
      const correct = accepted.includes(value);
      return { correct, marks: correct ? 1 : 0, maxMarks: 1 };
    }
    case 'completion':
    case 'labelling': {
      const value = normalize(userAnswer);
      // Jawaban yang persis sama dengan kunci selalu benar (mis. kode pos "BS7 4RJ", tanggal "9th November")
      const correct = accepted.includes(value) || (value !== '' && accepted.includes(numberFromWords(value)));
      if (!correct && group.answerMode !== 'letter' && !withinWordLimit(userAnswer, group.wordLimit)) {
        return { correct: false, marks: 0, maxMarks: 1, reason: 'word_limit' };
      }
      return { correct, marks: correct ? 1 : 0, maxMarks: 1 };
    }
    default: {
      // mcq, matching, matching_headings
      const correct = accepted.includes(normalize(userAnswer));
      return { correct, marks: correct ? 1 : 0, maxMarks: 1 };
    }
  }
}

/** Ambil semua pasangan {group, question} dari test Listening (sections) atau Reading (passages). */
export function flattenTest(test) {
  const blocks = test.sections ?? test.passages ?? [];
  return blocks.flatMap((b) => b.groups.flatMap((g) => g.questions.map((q) => ({ block: b, group: g, question: q }))));
}

/** Jumlah nomor soal dalam tes (soal “pilih DUA” bernomor ganda dihitung 2). */
export function countQuestions(test) {
  return flattenTest(test).reduce((n, { question }) => n + (question.numbers?.length ?? 1), 0);
}

/** Nilai satu tes: skor mentah, band, dan rekap per tipe soal (untuk rekomendasi). */
export function scoreTest(test, answers, skill) {
  let raw = 0;
  let max = 0;
  const byType = {};
  const wrong = [];
  for (const { group, question } of flattenTest(test)) {
    const r = checkAnswer(group, question, answers[question.id]);
    raw += r.marks;
    max += r.maxMarks;
    const key = group.variant ? `${group.type}:${group.variant}` : group.type;
    byType[key] ??= { correct: 0, total: 0 };
    byType[key].correct += r.marks;
    byType[key].total += r.maxMarks;
    if (!r.correct) wrong.push(question.id);
  }
  const tableKey = skill === 'listening' ? 'listening' : `reading_${test.module === 'general' ? 'general' : 'academic'}`;
  const band = max === 40 ? rawToBand(raw, tableKey) : null; // band hanya untuk tes 40 soal
  return { raw, max, band, byType, wrong };
}

export function rawToBand(raw, tableKey) {
  const table = BAND_TABLES[tableKey];
  return table.find(([min]) => raw >= min)[1];
}

/** Pembulatan IELTS ke 0.5 terdekat (x.25 → x.5, x.75 → x+1). */
export function roundBand(value) {
  return Math.round(value * 2 + 1e-9) / 2;
}

/** Overall band: rata-rata 4 skill, dibulatkan ke 0.5 terdekat. null bila ada skill yang belum dinilai. */
export function overallBand({ listening, reading, writing, speaking }) {
  const values = [listening, reading, writing, speaking];
  if (values.some((v) => typeof v !== 'number')) return null;
  return roundBand(values.reduce((a, b) => a + b, 0) / 4);
}

/** Band Writing dari dua task: Task 2 berbobot dua kali Task 1, dibulatkan ke 0.5 terdekat. */
export function writingBand(task1, task2) {
  if (typeof task1 !== 'number' || typeof task2 !== 'number') return null;
  return roundBand((task1 + 2 * task2) / 3);
}

/** Rata-rata sementara dari skill yang sudah dinilai (null bila belum ada). */
export function partialBand(bands) {
  const values = Object.values(bands).filter((v) => typeof v === 'number');
  if (!values.length) return null;
  return roundBand(values.reduce((a, b) => a + b, 0) / values.length);
}

/** Label deskriptif band (mengikuti nama band IELTS). */
export function bandLabel(band) {
  if (band == null) return 'Belum ada data';
  if (band >= 8.5) return 'Expert';
  if (band >= 7.5) return 'Very Good';
  if (band >= 6.5) return 'Competent';
  if (band >= 5.5) return 'Modest';
  if (band >= 4.5) return 'Limited';
  return 'Extremely Limited';
}

/** Nilai sekumpulan QuestionGroup (latihan Grammar/Vocabulary). selfMarked: {questionId: true} untuk jawaban yang ditandai setara oleh pengguna. */
export function scoreGroups(groups, answers, selfMarked = {}) {
  let raw = 0;
  let max = 0;
  const results = {};
  for (const group of groups) {
    for (const question of group.questions) {
      const r = checkAnswer(group, question, answers[question.id]);
      if (!r.correct && selfMarked[question.id]) Object.assign(r, { correct: true, marks: r.maxMarks, self: true });
      results[question.id] = r;
      raw += r.marks;
      max += r.maxMarks;
    }
  }
  return { raw, max, results };
}
