// Validasi skema bank soal + uji mesin penilaian. Jalankan: node test/validate.mjs
import assert from 'node:assert/strict';
import { LEVELS, MODULES, QUESTION_TYPES } from '../src/data/schema.js';
import { listeningTests } from '../src/data/listeningQuestions.js';
import { readingTests } from '../src/data/readingQuestions.js';
import { writingTopics, writingChecklists, grammarRules } from '../src/data/writingTopics.js';
import { speakingTopics, speakingFullTests } from '../src/data/speakingTopics.js';
import { vocabulary, vocabExercises, vocabSets } from '../src/data/vocabulary.js';
import { grammarModules } from '../src/data/grammar.js';
import { checkAnswer, scoreTest, flattenTest, rawToBand, overallBand, withinWordLimit } from '../src/utils/scoring.js';

const errors = [];
const ids = new Set();
const fail = (msg) => errors.push(msg);
const uniq = (id, where) => { if (!id) fail(`${where}: id kosong`); else if (ids.has(id)) fail(`ID ganda: ${id}`); else ids.add(id); };
let questionCount = 0;
const typeSeen = new Set();

function validateGroup(g, where) {
  uniq(g.id, where);
  const def = QUESTION_TYPES[g.type];
  if (!def) return fail(`${g.id}: type tidak dikenal "${g.type}"`);
  typeSeen.add(g.variant ? `${g.type}:${g.variant}` : g.type);
  if (g.variant && !(def.variants ?? []).includes(g.variant)) fail(`${g.id}: variant "${g.variant}" tidak valid untuk ${g.type}`);
  if (!g.instruction) fail(`${g.id}: instruction kosong`);
  const letterType = ['mcq', 'mcq_multi', 'matching', 'matching_headings'].includes(g.type) || g.answerMode === 'letter';
  if (['matching', 'matching_headings'].includes(g.type) || g.answerMode === 'letter') {
    if (!g.options?.length) fail(`${g.id}: butuh options di group`);
  }
  // placeholder {{n}} di template harus cocok dengan nomor soal
  if (g.template) {
    const nums = [...JSON.stringify(g.template).matchAll(/\{\{(\d+)\}\}/g)].map((m) => +m[1]).sort((a, b) => a - b);
    const qn = g.questions.flatMap((q) => q.numbers ?? [q.number]).sort((a, b) => a - b);
    if (JSON.stringify(nums) !== JSON.stringify(qn)) fail(`${g.id}: placeholder ${nums} ≠ nomor soal ${qn}`);
  }
  for (const q of g.questions) {
    questionCount++;
    uniq(q.id, g.id);
    if (!Array.isArray(q.answer) || !q.answer.length) fail(`${q.id}: answer harus array tidak kosong`);
    if (!q.explanation) fail(`${q.id}: explanation kosong`);
    if (q.level && !LEVELS[q.level]) fail(`${q.id}: level tidak valid`);
    const opts = (q.options ?? g.options ?? def.options?.map((o) => ({ key: o })))?.map((o) => o.key);
    if (letterType || def.options) {
      for (const a of q.answer) if (!opts?.includes(a)) fail(`${q.id}: jawaban "${a}" tidak ada di options`);
    } else if (g.wordLimit) {
      for (const a of q.answer) if (!withinWordLimit(a, g.wordLimit)) fail(`${q.id}: kunci "${a}" melanggar batas kata`);
    }
    if (q.numbers && (q.numbers[0] !== q.number || (q.marks ?? q.answer.length) !== q.numbers.length)) fail(`${q.id}: numbers tidak cocok dengan number/marks`);
    if (g.type === 'mcq_multi' && q.answer.length !== g.choose) fail(`${q.id}: jumlah kunci ≠ choose`);
    // kunci sendiri harus dinilai benar oleh scoring.js
    const user = g.type === 'mcq_multi' ? q.answer : q.answer[0];
    if (!checkAnswer(g, q, user).correct) fail(`${q.id}: kunci sendiri dinilai salah oleh scoring.js`);
  }
}

function validateTest(t, blockKey) {
  uniq(t.id, 'test');
  if (!MODULES.includes(t.module)) fail(`${t.id}: module tidak valid`);
  if (!LEVELS[t.level]) fail(`${t.id}: level tidak valid`);
  for (const b of t[blockKey]) {
    uniq(b.id, t.id);
    if (b.level && !LEVELS[b.level]) fail(`${b.id}: level tidak valid`);
    b.groups.forEach((g) => validateGroup(g, b.id));
  }
  if (t.mode === 'full_test' && !t.sampleOnly) {
    const nums = flattenTest(t).flatMap(({ question }) => question.numbers ?? [question.number]).sort((a, b) => a - b);
    const expected = Array.from({ length: 40 }, (_, i) => i + 1);
    if (JSON.stringify(nums) !== JSON.stringify(expected)) fail(`${t.id}: full test harus berisi soal 1–40`);
  }
}

listeningTests.forEach((t) => validateTest(t, 'sections'));
readingTests.forEach((t) => validateTest(t, 'passages'));
vocabExercises.forEach((ex) => { uniq(ex.id, 'vocabEx'); ex.groups.forEach((g) => validateGroup(g, ex.id)); });
grammarModules.forEach((m) => {
  uniq(m.id, 'grammar');
  if (!LEVELS[m.level]) fail(`${m.id}: level tidak valid`);
  if (!m.lesson?.length) fail(`${m.id}: lesson kosong`);
  if (!m.objectives?.length) fail(`${m.id}: tujuan pembelajaran (objectives) kosong`);
  m.exercises.forEach((g) => validateGroup(g, m.id));
  // nomor soal per modul harus 1..n tanpa celah
  const nums = m.exercises.flatMap((g) => g.questions.map((q) => q.number)).sort((a, b) => a - b);
  if (nums.some((n, i) => n !== i + 1)) fail(`${m.id}: nomor soal harus urut 1–${nums.length}`);
  // soal dengan beberapa isian: jumlah bagian kunci = blanks
  for (const g of m.exercises) for (const q of g.questions) if (q.blanks) for (const a of q.answer) if (a.split(',').length !== q.blanks) fail(`${q.id}: kunci "${a}" tidak berisi ${q.blanks} bagian`);
});

// Writing
for (const w of writingTopics) {
  uniq(w.id, 'writing');
  if (!writingChecklists[w.checklist]) fail(`${w.id}: checklist "${w.checklist}" tidak ada`);
  if (!['task1', 'task2'].includes(w.task)) fail(`${w.id}: task tidak valid`);
  if (w.visual) for (const row of w.visual.data) for (const s of w.visual.series) if (typeof row[s] !== 'number') fail(`${w.id}: data ${s} kosong`);
}
for (const r of grammarRules) { try { new RegExp(r.pattern, r.flags); } catch { fail(`${r.id}: regex rusak`); } }

// Speaking: semua referensi harus ada
const spIds = new Set([...speakingTopics.part1, ...speakingTopics.part2, ...speakingTopics.part3].map((x) => x.id));
for (const t of speakingFullTests) for (const ref of [...t.part1, t.part2, t.part3]) if (!spIds.has(ref)) fail(`${t.id}: referensi ${ref} tidak ada`);
for (const p2 of speakingTopics.part2) if (p2.linkedPart3 && !spIds.has(p2.linkedPart3)) fail(`${p2.id}: linkedPart3 tidak ada`);

// Vocabulary
const wordIds = new Set(vocabulary.map((v) => v.id));
const setIds = new Set(vocabSets.map((s) => s.id));
for (const v of vocabulary) if (v.set && !setIds.has(v.set)) fail(`${v.id}: set tidak ada`);
for (const ex of vocabExercises) for (const g of ex.groups) for (const q of g.questions) if (q.wordRef && !wordIds.has(q.wordRef)) fail(`${q.id}: wordRef ${q.wordRef} tidak ada`);

if (errors.length) { console.error(`✗ ${errors.length} masalah:\n- ` + errors.join('\n- ')); process.exit(1); }
console.log(`✓ Skema valid: ${ids.size} ID unik, ${questionCount} soal, tipe tercakup: ${[...typeSeen].sort().join(', ')}`);

// ── Uji mesin penilaian ──
const LT1 = listeningTests[0];
const perfect = Object.fromEntries(flattenTest(LT1).map(({ question }) => [question.id, question.answer[0]]));
const s1 = scoreTest(LT1, perfect, 'listening');
assert.equal(s1.raw, 40); assert.equal(s1.band, 9);

const some = { ...perfect, 'L-T1-Q05': 'Gold', 'L-T1-Q06': '45', 'L-T1-Q20': 'A', 'L-T1-Q31': 'meat' };
const s2 = scoreTest(LT1, some, 'listening');
assert.equal(s2.raw, 36); assert.equal(s2.band, 8); assert.deepEqual(s2.wrong, ['L-T1-Q05', 'L-T1-Q06', 'L-T1-Q20', 'L-T1-Q31']);

const g = (id) => flattenTest(LT1).find(({ question }) => question.id === id);
const { group: gForm, question: q6 } = g('L-T1-Q06');
assert.ok(checkAnswer(gForm, q6, '£32').correct, '£32 diterima');
assert.ok(checkAnswer(gForm, q6, 'thirty-two').correct, 'angka dalam kata diterima');
const { group: gNote, question: q10 } = g('L-T1-Q10');
assert.ok(checkAnswer(gNote, q10, 'five').correct, '"five" → 5');
const { group: gP4, question: q31 } = g('L-T1-Q31');
assert.equal(checkAnswer(gP4, q31, 'salted fish').reason, 'word_limit', 'melebihi ONE WORD = salah');
assert.ok(checkAnswer(gP4, q31, '  Fish. ').correct, 'kapital/spasi/titik diabaikan');

const tf = readingTests[0].passages[0].groups[0];
assert.ok(checkAnswer(tf, tf.questions[2], 'ng').correct, 'NG = NOT GIVEN');
assert.ok(!checkAnswer(tf, tf.questions[2], 'FALSE').correct);

const mm = listeningTests[1].sections[0].groups[0];
assert.deepEqual(checkAnswer(mm, mm.questions[0], ['C', 'B']), { correct: true, marks: 2, maxMarks: 2 });
assert.deepEqual(checkAnswer(mm, mm.questions[0], ['B', 'A']), { correct: false, marks: 1, maxMarks: 2 });
assert.equal(checkAnswer(mm, mm.questions[0], ['A', 'B', 'C']).marks, 0, 'memilih >2 huruf = 0');

assert.equal(rawToBand(28, 'reading_academic'), 6.5);
assert.equal(rawToBand(28, 'listening'), 6.5);
assert.equal(rawToBand(30, 'reading_general'), 6);
assert.equal(overallBand({ listening: 6.5, reading: 6.5, writing: 5, speaking: 7 }), 6.5); // 6.25 → 6.5
assert.equal(overallBand({ listening: 6.5, reading: 6.5, writing: 6, speaking: 6 }), 6.5); // 6.25 → 6.5
assert.equal(overallBand({ listening: 7, reading: 7, writing: 6.5, speaking: 6.5 }), 7); // 6.75 → 7
assert.equal(overallBand({ listening: 6, reading: 6, writing: 6, speaking: 6.5 }), 6); // 6.125 → 6

console.log('✓ Uji penilaian lulus (skor mentah, band, batas kata, alias TFNG, mcq_multi, overall band)');
