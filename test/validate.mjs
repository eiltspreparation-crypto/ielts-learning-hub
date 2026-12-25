// Validasi skema bank soal + uji mesin penilaian. Jalankan: node test/validate.mjs
import assert from 'node:assert/strict';
import { LEVELS, MODULES, QUESTION_TYPES } from '../src/data/schema.js';
import { listeningTests } from '../src/data/listeningQuestions.js';
import { readingTests } from '../src/data/readingQuestions.js';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { writingTopics, writingChecklists, grammarRules, writingLessons } from '../src/data/writingTopics.js';
import { wordCount, checkGrammar, analyzeWriting, resolveChecklist, estimateBands, checkLetterTone } from '../src/utils/writing.js';
import { speakingTopics, speakingFullTests, speakingConfig, speakingLessons, speakingChecklist } from '../src/data/speakingTopics.js';
import { typeAccuracy, criteriaAverages, skillSummary, studyCalendar, typeLabel } from '../src/utils/progress.js';
import { mockTests, mockTitle, MOCK_STEPS } from '../src/data/mockTests.js';
import { MOCK_EXAM_TYPES } from '../src/data/modules.js';
import { mockReport } from '../src/utils/mock.js';
import { writingBand } from '../src/utils/scoring.js';
import { buildTurns, analyzeSpeaking, resolveSpeakingChecklist, estimateSpeakingBands, countFillers } from '../src/utils/speaking.js';
import { vocabulary, vocabSets } from '../src/data/vocabulary.js';
import { courseUnits } from '../src/data/course/units.js';
import { accepts, gradeExercise, nextUnit, trackPath, unitProgress } from '../src/utils/course.js';
import { parseInline, parseMarkdown } from '../src/utils/markdown.js';
import { assignVoices, voiceGender, voiceQuality, hasNaturalVoice } from '../src/utils/voices.js';
import { mergeRanges, segmentText } from '../src/utils/highlight.js';
import { parseFeedback, buildPrompt, feedbackSchema, toGeminiSchema, runGemini, resolveProvider } from '../src/utils/aiFeedback.js';
import { packTurns, parseSpeaking, SPEAKING_MAX_AGE_MS } from '../src/utils/speakingSession.js';
import { mergeStates, hasProgress, keepSince } from '../src/utils/sync.js';
import { ttsTexts } from '../scripts/tts-texts.mjs';
import { TTS_VOICES } from '../src/utils/tts.js';
import { defaultState } from '../src/utils/storage.js';
import { encodeShare, decodeShare, validateRequest, validateReview, shortHash } from '../src/utils/share.js';
import { checkAnswer, numberFromWords, scoreTest, flattenTest, rawToBand, overallBand, withinWordLimit } from '../src/utils/scoring.js';

const errors = [];
const ids = new Set();
const fail = (msg) => errors.push(msg);
const uniq = (id, where) => { if (!id) fail(`${where}: id kosong`); else if (ids.has(id)) fail(`ID ganda: ${id}`); else ids.add(id); };
let questionCount = 0;
const typeSeen = new Set();

function validateGroup(g, where, { pkg = false } = {}) {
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
      // Paket mock test: ejaan alternatif boleh lebih panjang asal ada kunci yang sesuai batas; kode pos/plat nomor dikecualikan
      const code = (a) => /^[A-Z0-9]+ [A-Z0-9]+$/.test(a) && /\d/.test(a);
      if (pkg && q.answer.some((a) => withinWordLimit(a, g.wordLimit) || code(a))) { /* sesuai */ }
      else for (const a of q.answer) if (!withinWordLimit(a, g.wordLimit)) fail(`${q.id}: kunci "${a}" melanggar batas kata`);
    }
    if (q.numbers && (q.numbers[0] !== q.number || (q.marks ?? q.answer.length) !== q.numbers.length)) fail(`${q.id}: numbers tidak cocok dengan number/marks`);
    if (g.type === 'mcq_multi' && q.answer.length !== g.choose) fail(`${q.id}: jumlah kunci ≠ choose`);
    // kunci sendiri harus dinilai benar oleh scoring.js
    const user = g.type === 'mcq_multi' ? q.answer : q.answer[0];
    if (!checkAnswer(g, q, user).correct) fail(`${q.id}: kunci sendiri dinilai salah oleh scoring.js`);
  }
}

function validateTest(t, blockKey, opts) {
  uniq(t.id, 'test');
  if (!MODULES.includes(t.module)) fail(`${t.id}: module tidak valid`);
  if (!LEVELS[t.level]) fail(`${t.id}: level tidak valid`);
  for (const b of t[blockKey]) {
    uniq(b.id, t.id);
    if (b.level && !LEVELS[b.level]) fail(`${b.id}: level tidak valid`);
    b.groups.forEach((g) => validateGroup(g, b.id, opts));
    // Reading: kunci isian "from the passage" harus benar-benar ada di teks
    if (b.paragraphs) {
      const text = b.paragraphs.map((p) => p.text ?? p.heading).join(' ').toLowerCase().replace(/[’]/g, "'");
      for (const g of b.groups) if (g.fromPassage && g.answerMode === 'text') {
        for (const q of g.questions) if (!q.answer.some((a) => text.includes(a.toLowerCase()))) fail(`${q.id}: kunci "${q.answer[0]}" tidak ditemukan di teks`);
      }
    }
  }
  if (t.mode === 'full_test' && !t.sampleOnly) {
    const nums = flattenTest(t).flatMap(({ question }) => question.numbers ?? [question.number]).sort((a, b) => a - b);
    const expected = Array.from({ length: 40 }, (_, i) => i + 1);
    if (JSON.stringify(nums) !== JSON.stringify(expected)) fail(`${t.id}: full test harus berisi soal 1–40`);
  }
}

listeningTests.forEach((t) => validateTest(t, 'sections'));
readingTests.forEach((t) => validateTest(t, 'passages'));

// Materi Basic IELTS
for (const [i, u] of courseUnits.entries()) {
  uniq(u.id, 'materi');
  if (!LEVELS[u.level]) fail(`${u.id}: level tidak valid`);
  if (i && u.no < courseUnits[i - 1].no) fail(`${u.id}: urutan unit salah`);
  const unit = JSON.parse(readFileSync(new URL(`../src/data/course/${u.id.toLowerCase()}.json`, import.meta.url)));
  if (u.no && u.id !== 'U31B' && !unit.objectives.length) fail(`${u.id}: tujuan pembelajaran (objectives) kosong`);
  let scored = 0;
  // tanda * harus berpasangan supaya cetak tebal/miring tidak bocor ke teks berikutnya
  const texts = (blocks) => blocks.flatMap((b) => [b.text, ...(b.head ?? []), ...(b.rows ?? []).flat(), ...texts(b.blocks ?? []), ...(b.items ?? []).flatMap((it) => [it.text, ...texts(it.blocks)])].filter(Boolean));
  const markdown = unit.sections.flatMap((s) => s.blocks).flatMap((b) => [b, b.sample, ...(b.body ?? []), ...Object.values(b.questions ?? {}).flatMap((q) => [q.prompt, q.why, ...(q.choices ?? []).map((c) => c.text)])]).filter((t) => typeof t === 'string');
  for (const t of markdown.flatMap((m) => texts(parseMarkdown(m)))) if ((t.replace(/\\\*| \* /g, '').match(/\*/g) ?? []).length % 2) fail(`${u.id}: tanda * tidak berpasangan: ${t.slice(0, 80)}`);
  for (const s of unit.sections) {
    if (!(s.step >= 1 && s.step <= 15) || !s.blocks.length) fail(`${u.id}: bagian "${s.title}" kosong atau tanpa langkah`);
    for (const b of s.blocks.flatMap((x) => (x.ex ? [x, ...x.body] : [x]))) {
      if (b.img && (!existsSync(new URL(`../public/${b.img}`, import.meta.url)) || !b.alt)) fail(`${u.id}: gambar ${b.img} atau teks alt tidak ada`);
      if (b.audio && !unit.tracks[b.audio]?.lines.every((l) => l.speaker && l.text)) fail(`${u.id}: naskah track ${b.audio} tidak lengkap`);
      if (b.audio && !existsSync(new URL(`../public/${trackPath(b.audio)}`, import.meta.url))) fail(`${u.id}: rekaman track ${b.audio} belum ada`);
      if (!b.ex) continue;
      uniq(b.ex, 'latihan materi');
      if (!b.ex.startsWith(`${u.id}-`)) fail(`${b.ex}: ID latihan harus diawali ${u.id}-`);
      const shown = b.body.flatMap((x) => x.q ?? []);
      const numbers = Object.keys(b.questions ?? {});
      if (shown.length !== numbers.length || shown.some((n) => !b.questions[n])) fail(`${b.ex}: nomor soal tidak cocok dengan isinya`);
      for (const [n, q] of Object.entries(b.questions ?? {})) {
        scored++;
        if (!q.accept?.length || !q.why) fail(`${b.ex} no. ${n}: kunci atau pembahasan kosong`);
        const picks = q.choices?.map((c) => c.key) ?? q.options;
        if (picks && !q.accept.every((k) => picks.includes(k))) fail(`${b.ex} no. ${n}: kunci "${q.accept}" tidak ada di pilihan`);
        if (!q.accept.every((k) => accepts(q, k))) fail(`${b.ex} no. ${n}: kunci "${q.accept}" ditolak pemeriksa jawaban`);
      }
    }
  }
  if (scored !== u.questions) fail(`${u.id}: units.js mencatat ${u.questions} soal, isinya ${scored}`);
}

// Writing
const VISUAL_KINDS = ['line', 'bar', 'pie', 'table', 'process', 'map'];
for (const l of writingLessons) {
  uniq(l.id, 'writing-lesson');
  if (!l.objectives?.length) fail(`${l.id}: objectives kosong`);
  if (!l.sections?.length) fail(`${l.id}: sections kosong`);
}
for (const [key, crits] of Object.entries(writingChecklists)) {
  const need = key === 'task2' ? ['TR', 'CC', 'LR', 'GRA'] : ['TA', 'CC', 'LR', 'GRA'];
  assert.deepEqual(Object.keys(crits), need, `${key}: kriteria harus ${need}`);
  for (const [c, items] of Object.entries(crits)) {
    const seen = new Set();
    for (const it of items) {
      if (seen.has(it.id)) fail(`${key}.${c}: item ganda ${it.id}`); seen.add(it.id);
      if (it.auto && !['overview', 'words', 'paragraphs', 'linking', 'grammar', 'letterTone'].includes(it.auto)) fail(`${key}.${c}.${it.id}: auto tidak dikenal`);
    }
  }
}
for (const w of writingTopics) {
  uniq(w.id, 'writing');
  if (!writingChecklists[w.checklist]) fail(`${w.id}: checklist "${w.checklist}" tidak ada`);
  if (!['task1', 'task2'].includes(w.task)) fail(`${w.id}: task tidak valid`);
  if (!LEVELS[w.level]) fail(`${w.id}: level tidak valid`);
  if (!w.objectives?.length) fail(`${w.id}: objectives kosong`);
  if (!w.prompt || !w.timeMin || !w.minWords) fail(`${w.id}: prompt/timeMin/minWords kosong`);
  const expected = w.task === 'task2' ? 'task2' : w.module === 'general' ? 'task1_general' : 'task1_academic';
  if (w.checklist !== expected) fail(`${w.id}: checklist harus ${expected}`);
  if (w.module === 'general' && w.task === 'task1') {
    if (w.bulletPoints?.length !== 3) fail(`${w.id}: surat GT perlu 3 bullet point`);
    if (!['formal', 'semi_formal', 'informal'].includes(w.tone)) fail(`${w.id}: tone tidak valid`);
  }
  if (w.task === 'task1' && w.module === 'academic' && !w.visual) fail(`${w.id}: Task 1 Academic perlu visual`);
  const v = w.visual;
  if (v) {
    if (!VISUAL_KINDS.includes(v.kind)) fail(`${w.id}: visual.kind "${v.kind}" tidak dikenal`);
    if (v.kind === 'line' || v.kind === 'bar') {
      for (const row of v.data) for (const s of v.series) if (typeof row[s] !== 'number') fail(`${w.id}: data ${s} kosong`);
      if (v.series.length > 5) fail(`${w.id}: maksimal 5 seri`);
    }
    if (v.kind === 'pie') for (const c of v.charts) {
      if (c.values.length !== v.categories.length) fail(`${w.id}: pie ${c.label} jumlah nilai ≠ kategori`);
      if (c.values.reduce((a, b) => a + b, 0) !== 100) fail(`${w.id}: pie ${c.label} tidak berjumlah 100`);
    }
    if (v.kind === 'table') for (const r of v.rows) if (r.length !== v.head.length) fail(`${w.id}: baris tabel tidak sepanjang header`);
    if (v.kind === 'process' && !(v.steps?.length >= 3)) fail(`${w.id}: process perlu ≥3 langkah`);
    if (v.kind === 'map') for (const img of v.images) {
      if (!img.alt) fail(`${w.id}: peta tanpa alt`);
      if (!existsSync(new URL(`../public/${img.src}`, import.meta.url))) fail(`${w.id}: file ${img.src} tidak ada`);
    }
  }
  if (w.modelAnswer) {
    const words = wordCount(w.modelAnswer.paragraphs.join('\n\n'));
    if (words < w.minWords) fail(`${w.id}: model answer hanya ${words} kata (< ${w.minWords})`);
    if (!w.modelAnswer.whyBand) fail(`${w.id}: whyBand kosong`);
    const hits = checkGrammar(w.modelAnswer.paragraphs.join('\n\n'), grammarRules);
    if (hits.length) fail(`${w.id}: model answer memicu ${hits.map((h) => `${h.rule.id} "${h.match}"`).join(', ')}`);
  }
}
for (const r of grammarRules) {
  uniq(r.id, 'grammar-rule');
  try { new RegExp(r.pattern, r.flags); } catch { fail(`${r.id}: regex rusak`); continue; }
  if (r.moduleRef && !courseUnits.some((m) => m.id === r.moduleRef)) fail(`${r.id}: moduleRef ${r.moduleRef} tidak ada`);
  if (!checkGrammar(r.examples.bad, [r]).length) fail(`${r.id}: contoh salah tidak terdeteksi`);
  const good = checkGrammar(r.examples.good, grammarRules);
  if (good.length) fail(`${r.id}: contoh benar memicu ${good.map((h) => h.rule.id).join(', ')}`);
}

// Speaking
const sp = speakingTopics;
const spIds = new Set([...sp.part1, ...sp.part2, ...sp.part3].map((x) => x.id));
for (const [part, list] of Object.entries(sp)) for (const x of list) {
  uniq(x.id, `speaking-${part}`);
  if (!LEVELS[x.level]) fail(`${x.id}: level tidak valid`);
  if (!x.source) fail(`${x.id}: source kosong`);
  if (part !== 'part2') {
    if (!(x.questions?.length >= 2)) fail(`${x.id}: perlu ≥2 pertanyaan`);
    for (const k of Object.keys(x.samples ?? {})) if (!x.questions[k]) fail(`${x.id}: sample untuk pertanyaan ${k} tidak ada`);
    if (part === 'part1' && !/^Let's talk about .+\.$/.test(x.intro)) fail(`${x.id}: intro Part 1 tidak valid`);
  } else {
    if (x.cueCard.bullets.length !== 3 || !x.cueCard.explain.startsWith('and explain')) fail(`${x.id}: cue card harus 3 poin + explain`);
    if (!spIds.has(x.linkedPart3)) fail(`${x.id}: linkedPart3 tidak ada`);
    if (x.sample && !x.sample.whyBand) fail(`${x.id}: whyBand kosong`);
    if (x.sample?.audio && !existsSync(new URL(`../public/${x.sample.audio}`, import.meta.url))) fail(`${x.id}: audio ${x.sample.audio} tidak ada`);
  }
}
for (const t of speakingFullTests) {
  uniq(t.id, 'speaking-test');
  for (const { topic, q } of t.part1) {
    const tp = sp.part1.find((x) => x.id === topic);
    if (!tp) { fail(`${t.id}: referensi ${topic} tidak ada`); continue; }
    for (const i of q) if (!tp.questions[i]) fail(`${t.id}: ${topic} tidak punya pertanyaan ${i}`);
  }
  if (!sp.part2.some((x) => x.id === t.part2)) fail(`${t.id}: part2 ${t.part2} tidak ada`);
  if (!sp.part3.some((x) => x.id === t.part3)) fail(`${t.id}: part3 ${t.part3} tidak ada`);
  if (t.part1.length !== 3) fail(`${t.id}: Part 1 perlu 3 topik`);
  for (const src of Object.values(t.sampleAudio ?? {})) if (!existsSync(new URL(`../public/${src}`, import.meta.url))) fail(`${t.id}: audio ${src} tidak ada`);
}
for (const l of speakingLessons) { uniq(l.id, 'speaking-lesson'); if (!l.objectives?.length) fail(`${l.id}: objectives kosong`); }
assert.deepEqual(Object.keys(speakingChecklist), ['FC', 'LR', 'GRA', 'P']);

// Mock test: setiap paket lengkap (40 soal Listening, 40 soal Reading, 2 task Writing, 3 part Speaking) beserta audio dan gambarnya
const pub = (path) => existsSync(new URL(`../public/${path}`, import.meta.url));
const pkgDir = new URL('../src/data/packages/', import.meta.url);
const pkgFiles = readdirSync(pkgDir).filter((f) => f.endsWith('.json')).map((f) => `PKT-${f.slice(1, -5)}`).sort();
assert.deepEqual(mockTests.map((m) => m.id), pkgFiles, 'daftar paket harus sama dengan file di src/data/packages');
assert.deepEqual([...new Set(mockTests.map((m) => m.module))].sort(), [...MOCK_EXAM_TYPES].sort(), 'MOCK_EXAM_TYPES harus sesuai tipe paket yang ada');
const pkgPrompts = new Set();
for (const m of mockTests) {
  const d = JSON.parse(readFileSync(new URL(`p${m.id.slice(4)}.json`, pkgDir), 'utf8'));
  uniq(m.id, 'mock');
  if (!LEVELS[m.level]) fail(`${m.id}: level tidak valid`);
  for (const k of ['listening', 'reading', 'writing', 'speaking']) if (!m.topics[k]) fail(`${m.id}: topik ${k} kosong`);
  for (const step of MOCK_STEPS) if (!d[step.key]) fail(`${m.id}: bagian ${step.key} tidak ada`);
  validateTest(d.listening, 'sections', { pkg: true });
  validateTest(d.reading, 'passages', { pkg: true });
  if (d.listening.mode !== 'full_test' || d.reading.mode !== 'full_test' || d.reading.module !== m.module) fail(`${m.id}: L/R harus tes penuh ${m.module}`);
  if (d.listening.sections.length !== 4 || d.reading.passages.length !== 3) fail(`${m.id}: perlu 4 part Listening dan 3 teks Reading`);
  for (const sec of d.listening.sections) {
    if (!pub(sec.audio)) fail(`${sec.id}: audio ${sec.audio} tidak ada`);
    if (!(sec.transcript?.length > 5)) fail(`${sec.id}: transkrip kosong`);
    for (const g of sec.groups) {
      if (g.image && !pub(g.image.src)) fail(`${g.id}: gambar ${g.image.src} tidak ada`);
      if (g.type === 'labelling' && !g.image && !g.description) fail(`${g.id}: perlu gambar atau deskripsi`);
    }
  }
  for (const [w, task, min] of [[d.writing1, 'task1', 150], [d.writing2, 'task2', 250]]) {
    uniq(w.id, 'writing');
    if (w.task !== task || w.minWords !== min || !writingChecklists[w.checklist] || !w.objectives?.length) fail(`${w.id}: data Writing tidak lengkap`);
    if (!w.prompt || pkgPrompts.has(w.prompt)) fail(`${w.id}: soal kosong atau sama dengan paket lain`);
    pkgPrompts.add(w.prompt);
    if (!w.modelAnswer?.paragraphs.length || !w.modelAnswer.whyBand || !w.modelAnswer.band) fail(`${w.id}: model answer tidak lengkap`);
  }
  for (const img of d.writing1.visual.images) if (!pub(img.src) || !img.alt) fail(`${d.writing1.id}: gambar ${img.src} tidak ada atau tanpa alt`);
  for (const row of d.writing1.visual.table?.rows ?? []) if (row.length !== d.writing1.visual.table.head.length) fail(`${d.writing1.id}: baris data tidak sepanjang header`);
  const { bank } = d.speaking;
  uniq(d.speaking.id, 'speaking');
  const turns = buildTurns('full', d.speaking, bank, speakingConfig);
  if (turns.length !== 13) fail(`${d.speaking.id}: harus 7 + 1 + 5 pertanyaan, ada ${turns.length}`);
  for (const t of turns) if (!t.prompt || !t.say || !t.sample) fail(`${t.id}: pertanyaan atau contoh jawaban kosong`);
  if (bank.part2[0].cueCard.bullets.length !== 3 || !bank.part2[0].cueCard.explain.startsWith('and explain')) fail(`${d.speaking.id}: cue card harus 3 poin + explain`);
}

// Suara AI: setiap pertanyaan, cue card dan kosakata punya audio untuk semua suara, tanpa file sisa
const tts = new Set(ttsTexts().map((t) => t.path));
const noAudio = [...tts].filter((p) => !pub(p));
if (noAudio.length) fail(`${noAudio.length} audio suara AI belum ada; jalankan scripts/generate-tts.py`);
for (const v of Object.keys(TTS_VOICES)) for (const f of readdirSync(new URL(`../public/audio/tts/${v}/`, import.meta.url))) if (!tts.has(`audio/tts/${v}/${f}`)) fail(`audio/tts/${v}/${f} tidak dipakai`);

// Vocabulary
for (const v of vocabulary) uniq(v.id, 'kosakata');
const setIds = new Set(vocabSets.map((s) => s.id));
for (const v of vocabulary) if (!setIds.has(v.set) || !v.meaningId) fail(`${v.id}: set atau arti tidak ada`);
for (const s of vocabSets) if (!courseUnits.some((u) => u.id === s.unit) || vocabulary.filter((v) => v.set === s.id).length !== s.count) fail(`${s.id}: unit atau jumlah kata salah`);

if (errors.length) { console.error(`✗ ${errors.length} masalah:\n- ` + errors.join('\n- ')); process.exit(1); }
console.log(`✓ Skema valid: ${ids.size} ID unik, ${questionCount} soal, tipe tercakup: ${[...typeSeen].sort().join(', ')}`);

// ── Uji materi Basic IELTS ──
{
  const yes = (key, value) => accepts({ accept: [key] }, value);
  assert.ok(yes('do not', "Don’t") && yes('42,000', '42000') && yes('10.15', '10:15') && yes('24', 'twenty-four') && yes('$18', '18') && yes('0771 433 926', '0771433926'));
  assert.ok(!yes('16', '60') && !yes('cat', '') && !yes('2.5', '25'));
  const g = gradeExercise({ 1: { accept: ['a'] }, 2: { accept: ['b c'], self: true }, 3: { accept: ['d'] } }, { 1: 'A', 2: 'x', 3: 'z' }, { 2: true, 3: true });
  assert.deepEqual([g.score, g.total, g.results[2].self, g.results[3].correct], [2, 3, true, false]);
  const unit = { id: 'U31', questions: 20 };
  const p = unitProgress(unit, { 'X-U31-A': { bestScore: 5 }, 'X-U31B-A': { bestScore: 9 }, U31: { completed: true } });
  assert.deepEqual(p, { score: 5, total: 20, completed: true, started: true });
  assert.equal(nextUnit({ U00: { completed: true } }).id, 'U01');
  assert.equal(trackPath('31.8'), 'audio/course/track-31-8.mp3');
  const [table, list] = parseMarkdown('| a | b |\n| --- | --- |\n| 1 | 2 |\n\n3. satu\n4. dua');
  assert.deepEqual([table.head, table.rows, list.start, list.items.length], [['a', 'b'], [['1', '2']], 3, 2]);
  assert.deepEqual(parseInline('*a **b*** \\_').map((t) => [t.text, t.strong, t.em]), [['a ', false, true], ['b', true, true], [' _', false, false]]);
  assert.equal(parseInline('\\_\\_')[0].text, '__');
}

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
assert.equal(numberFromWords('three hundred and fifty'), '350'); assert.equal(numberFromWords('twenty fish'), null); assert.equal(numberFromWords('fish'), null);
assert.ok(checkAnswer({ type: 'completion', wordLimit: { words: 1, number: true } }, { answer: ['BS7 4RJ'] }, 'bs7 4rj').correct, 'kode pos dua bagian diterima');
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

// ── Uji analisis Writing ──
{
  const t2 = writingTopics.find((w) => w.id === 'W-T2-001');
  const model = t2.modelAnswer.paragraphs.join('\n\n');
  const a = analyzeWriting(model, t2, grammarRules);
  assert.ok(a.auto.words.ok && a.auto.paragraphs.ok && a.auto.linking.ok && a.auto.grammar.ok, 'model answer lolos cek otomatis');
  const all = Object.fromEntries(Object.entries(writingChecklists.task2).flatMap(([c, items]) => items.map((i) => [`${c}.${i.id}`, true])));
  const full = estimateBands(resolveChecklist(writingChecklists.task2, a, all), { words: a.words, minWords: 250 });
  assert.equal(full.overall, 8, 'semua centang = 8 (batas atas estimasi)');
  const none = estimateBands(resolveChecklist(writingChecklists.task2, a, {}), { words: a.words, minWords: 250 });
  assert.ok(none.overall < full.overall && none.overall >= 4);
  const noAll = { ...all, 'TR.all': false };
  assert.equal(estimateBands(resolveChecklist(writingChecklists.task2, a, noAll), { words: a.words, minWords: 250 }).criteria.TR, 5, 'cap 5 bila tidak semua bagian dijawab');
  const short = analyzeWriting('People is busy. Because traffic.', t2, grammarRules);
  assert.equal(short.words, 5);
  assert.deepEqual(short.grammar.map((h) => h.rule.id), ['GR-001', 'GR-011']);
  assert.equal(estimateBands(resolveChecklist(writingChecklists.task2, short, all), { words: short.words, minWords: 250 }).overall, 4, 'teks sangat pendek dibatasi band 4');
  const t1 = writingTopics.find((w) => w.id === 'W-T1-A-001');
  assert.ok(analyzeWriting(t1.modelAnswer.paragraphs.join('\n\n'), t1, grammarRules).auto.overview.ok, 'overview terdeteksi');
  assert.ok(!analyzeWriting('The graph shows recycling rates.', t1, grammarRules).auto.overview.ok);
  for (const g of writingTopics.filter((w) => w.tone && w.modelAnswer)) {
    const tone = checkLetterTone(g.modelAnswer.paragraphs.join('\n'), g);
    assert.ok(tone.ok, `${g.id}: model answer lolos cek nada (${tone.issues.join('; ')})`);
  }
  const formal = writingTopics.find((w) => w.tone === 'formal');
  assert.ok(!checkLetterTone('Dear Sir or Madam,\nI can\'t wait, I\'m happy.\nBest wishes,\nAndi', formal).ok, 'penutup informal di surat formal ditandai');
  assert.equal(wordCount('In 2024, 52% of waste — £32 per tonne.'), 8);
}
console.log('✓ Uji analisis Writing lulus (cek otomatis, cap band, nada surat, word count)');

// ── Uji analisis Speaking ──
{
  const ctx = { config: speakingConfig, grammarRules };
  const t1 = speakingFullTests[0];
  const turns = buildTurns('full', t1, speakingTopics, speakingConfig);
  assert.equal(turns.length, 6 + 1 + 4, 'tes penuh 1: 6 + 1 + 4 giliran');
  assert.ok(turns[0].say.startsWith("Let's talk about where you live."));
  assert.equal(turns[6].prepSec, 60);
  // Contoh jawaban sebagai "transkrip" pada 140 kata/menit harus lolos semua cek otomatis
  const wc = (s) => s.split(/\s+/).length;
  const spoken = turns.map((t) => ({ ...t, transcript: t.sample, durationSec: Math.max(t.part === 2 ? 100 : 0, (wc(t.sample) / 140) * 60), confidences: [0.9], longPauses: 0, stt: true }));
  const a = analyzeSpeaking(spoken, ctx);
  for (const [k, v] of Object.entries(a.auto)) assert.ok(v?.ok, `contoh jawaban lolos cek ${k}: ${v?.detail}`);
  const all = Object.fromEntries(Object.entries(speakingChecklist).flatMap(([c, items]) => items.map((i) => [`${c}.${i.id}`, true])));
  assert.equal(estimateSpeakingBands(resolveSpeakingChecklist(speakingChecklist, a, all)).overall, 8);
  // Jawaban pendek + banyak filler
  const weak = turns.map((t) => ({ ...t, transcript: 'um yes uh I like it um', durationSec: 6, confidences: [0.5], longPauses: 2, stt: true }));
  const w = analyzeSpeaking(weak, ctx);
  assert.ok(!w.auto.length.ok && !w.auto.fillers.ok && !w.auto.clarity.ok);
  assert.equal(estimateSpeakingBands(resolveSpeakingChecklist(speakingChecklist, w, all)).criteria.FC, 4);
  // Bagus semua kecuali Part 1 terlalu pendek → FC dibatasi 5
  const cut = spoken.map((t) => (t.part === 1 ? { ...t, transcript: t.sample.split(' ').slice(0, 8).join(' ') } : t));
  const c = analyzeSpeaking(cut, ctx);
  assert.ok(!c.auto.length.ok);
  assert.equal(estimateSpeakingBands(resolveSpeakingChecklist(speakingChecklist, c, all)).criteria.FC, 5, 'FC dibatasi 5 bila jawaban terlalu pendek');
  // Tanpa Speech-to-Text: metrik transkrip null → item jadi manual; panjang dinilai dari durasi
  const noStt = analyzeSpeaking(turns.map((t) => ({ ...t, transcript: '', durationSec: t.part === 2 ? 90 : 25, stt: false })), ctx);
  assert.equal(noStt.auto.pace, null); assert.ok(noStt.auto.length.ok);
  const resolvedNo = resolveSpeakingChecklist(speakingChecklist, noStt, {});
  assert.ok(resolvedNo.FC.find((i) => i.id === 'pace').isAuto === false);
  assert.ok(!resolvedNo.P.some((i) => i.id === 'clarity'), 'item khusus STT disembunyikan tanpa transkrip');
  // Mikrofon: pilihan yang sudah dicabut kembali ke bawaan, izin ditolak tidak ditelan
  const { openMic, setPreferredMic, isSilent } = await import('../src/utils/mic.js');
  const err = (name) => Object.assign(new Error(name), { name });
  setPreferredMic('bt');
  assert.equal(await openMic({ getUserMedia: async (c) => { if (c.audio.deviceId) throw err('OverconstrainedError'); return 'bawaan'; } }), 'bawaan');
  setPreferredMic('bt'); await assert.rejects(openMic({ getUserMedia: async () => { throw err('NotAllowedError'); } }), /NotAllowed/); setPreferredMic(null);
  assert.ok(isSilent(0.002) && !isSilent(0.05) && !isSilent(null), 'level tak terukur bukan hening');
  // Transkrip dari AI mengisi yang kosong saja, sejajar dengan jawaban yang punya rekaman
  const { fillTranscripts } = await import('../src/utils/speaking.js');
  const rows = [{ blob: 1, transcript: '' }, { blob: null, transcript: '' }, { blob: 1, transcript: 'asli' }, { blob: 1, transcript: '' }];
  assert.deepEqual(fillTranscripts(rows, ['satu', 'dua', 'tiga']).map((t) => t.transcript), ['satu', '', 'asli', 'tiga']);
  assert.equal(fillTranscripts(rows, ['satu']), rows, 'jumlah tidak cocok → tidak diisi');
  const viaAi = analyzeSpeaking(fillTranscripts(turns.map((t) => ({ ...t, blob: 1, transcript: '', durationSec: 25, stt: false })), turns.map((t) => t.sample)), ctx);
  assert.ok(viaAi.stt && viaAi.auto.pace); assert.equal(viaAi.auto.pauses, null, 'jeda tidak diketahui dari transkrip AI'); assert.equal(viaAi.auto.fillers, null);
  const { isAndroid } = await import('../src/hooks/useSpeechRecorder.js');
  assert.ok(isAndroid({ userAgent: 'Mozilla/5.0 (Linux; Android 10; K) Chrome/143 Mobile' }, () => false));
  assert.ok(isAndroid({ userAgent: 'Mozilla/5.0 (X11; Linux x86_64) Chrome/143', maxTouchPoints: 5 }, () => true), 'tablet dengan mode desktop');
  assert.ok(!isAndroid({ userAgent: 'Mozilla/5.0 (X11; Linux x86_64) Chrome/143', maxTouchPoints: 10 }, () => false), 'laptop Linux layar sentuh');
  assert.ok(!isAndroid({ userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/143', maxTouchPoints: 10 }, () => true));
  // Tanpa transkrip dan tanpa bukti: belum bisa dinilai, bukan band 4–5
  const none = estimateSpeakingBands(resolvedNo);
  assert.equal(none.overall, null); assert.deepEqual(none.missing, ['FC', 'LR', 'GRA', 'P']); assert.deepEqual(none.criteria, {});
  const some = estimateSpeakingBands(resolveSpeakingChecklist(speakingChecklist, noStt, { 'FC.pace': true, 'LR.topic': true, 'GRA.tenses': true }));
  assert.equal(typeof some.overall, 'number'); assert.deepEqual(some.missing, ['P'], 'Pronunciation boleh kosong');
  assert.equal(estimateSpeakingBands(resolveSpeakingChecklist(speakingChecklist, a, {})).overall != null, true, 'dengan transkrip tetap ada estimasi');
  assert.equal(countFillers('Um, I think, you know, it was er fine. Summer!', speakingConfig.autoMetrics.fillerWords), 3, '"summer" bukan filler');
  for (const kind of ['part1', 'part2', 'part3']) for (const item of speakingTopics[kind]) assert.ok(buildTurns(kind, item, speakingTopics, speakingConfig).length >= 1);
  for (const t of speakingFullTests) buildTurns('full', t, speakingTopics, speakingConfig).forEach((x) => assert.ok(x.prompt && x.say, `${t.id}: giliran tanpa prompt`));
}
console.log('✓ Uji analisis Speaking lulus (susunan giliran, metrik otomatis, cap band, mode tanpa STT)');

// ── Uji rapor mock test ──
{
  assert.equal(writingBand(6, 7), 6.5, '(6 + 2×7)/3 = 6.67 → 6.5');
  assert.equal(writingBand(5, 7), 6.5, '(5 + 14)/3 = 6.33 → 6.5');
  assert.equal(writingBand(7, null), null);
  const rep = mockReport({ listening: { band: 7 }, reading: { band: 6.5 }, writing1: { band: 6 }, writing2: { band: 6 }, speaking: { band: 6 } });
  assert.deepEqual(rep.bands, { listening: 7, reading: 6.5, writing: 6, speaking: 6 });
  assert.equal(rep.overall, 6.5, 'rata-rata 6.375 → 6.5 (aturan .25 naik)');
  assert.equal(mockReport({ listening: { band: 7 }, reading: { band: 7 }, writing1: { band: 6 }, writing2: { band: 6 }, speaking: { band: 6.5 } }).overall, 6.5, '6.625 → 6.5');
  assert.equal(mockReport({ listening: { band: 7 } }).overall, null, 'overall null bila belum lengkap');
  assert.equal(mockTitle('PKT-001'), 'Paket 001');
  assert.equal(mockTitle('MOCK-2'), 'Mock Test 2 (soal lama)', 'riwayat paket lama tetap punya judul');
}
console.log('✓ Uji mock test lulus (referensi bagian, band Writing berbobot, overall band, judul riwayat lama)');

// ── Uji agregasi Progress ──
{
  const atts = [
    { skill: 'reading', band: 6, date: '2026-12-01T10:00:00Z', byType: { tfng: { correct: 2, total: 5 }, 'completion:summary': { correct: 4, total: 4 } } },
    { skill: 'reading', band: 7, date: '2026-12-02T10:00:00Z', byType: { tfng: { correct: 3, total: 5 } } },
    { skill: 'listening', band: 6.5, date: '2026-12-02T11:00:00Z', byType: { mcq: { correct: 1, total: 2 } } },
    { skill: 'writing', band: 6, criteria: { TA: 6, CC: 6, LR: 5.5, GRA: 6 }, date: '2026-12-03T10:00:00Z' },
    { skill: 'writing', band: 7, criteria: { TR: 7, CC: 7, LR: 7, GRA: 6.5 }, date: '2026-12-03T12:00:00Z' },
  ];
  const ta = typeAccuracy(atts);
  assert.deepEqual(ta.map((t) => [t.key, t.pct]), [['tfng', 50], ['completion:summary', 100]], 'tfng 5/10, mcq <3 soal disaring');
  assert.equal(typeLabel('completion:summary'), 'Completion (summary)');
  const ca = criteriaAverages(atts, 'writing');
  assert.deepEqual(ca.criteria, { TA: 6, CC: 6.5, LR: 6.5, GRA: 6.5, TR: 7 });
  const sm = skillSummary(atts);
  assert.equal(sm.reading.latest, 7); assert.equal(sm.reading.best, 7); assert.equal(sm.reading.recentAvg, 6.5); assert.equal(sm.speaking.latest, null);
  const cal = studyCalendar(['2026-12-01'], atts, { weeks: 2, today: new Date(2026, 11, 3) });
  assert.equal(cal.weeks.length, 2); assert.equal(cal.weeks[0][0].date, '2026-11-23', 'kolom dimulai Senin');
  assert.equal(cal.activeDays, 3);
  assert.equal(cal.weeks[1].find((d) => d.date === '2026-12-03').count, 2);
}
console.log('✓ Uji Progress lulus (akurasi tipe soal, rata-rata kriteria, ringkasan skill, kalender)');

// ── Uji tautan penilaian guru (share.js) ──
{
  const essay = 'Some people believe that university education should be free. '.repeat(40) + 'Café ✓';
  const req = { kind: 'writing-request', rid: 'r1', topicId: 'W2-01', text: essay, hash: shortHash(essay), student: 'Ani' };
  const code = await encodeShare(req);
  assert.equal(code[0], 'z', 'memakai kompresi');
  assert.ok(code.length < essay.length, `tautan terkompresi lebih pendek (${code.length} < ${essay.length})`);
  assert.match(code, /^[A-Za-z0-9_-]+$/, 'aman untuk URL');
  const back = validateRequest(await decodeShare(code));
  assert.equal(back.text, essay); assert.equal(back.hash, shortHash(essay));
  await assert.rejects(decodeShare(code.slice(0, 40)), /rusak/, 'tautan terpotong ditolak');
  await assert.rejects(decodeShare('xabc'), /rusak/);
  assert.throws(() => validateRequest({ kind: 'writing-review' }), /bukan permintaan/);
  const review = { kind: 'writing-review', rid: 'r1', topicId: 'W2-01', bands: { TR: 6, CC: 7, LR: 6, GRA: 5 }, reviewedAt: 'x' };
  assert.deepEqual(validateReview(await decodeShare(await encodeShare(review))).bands, review.bands);
  assert.throws(() => validateReview({ ...review, bands: { TR: 10, CC: 7, LR: 6, GRA: 5 } }), /tidak valid/);
  assert.throws(() => validateReview({ ...review, bands: { TR: 6, CC: 7, LR: 6 } }), /4 kriteria/);
  assert.notEqual(shortHash('a'), shortHash('b'));
}
console.log('✓ Uji tautan penilaian guru lulus (kompresi, validasi, tautan rusak)');

// ── Uji AI Feedback (tanpa jaringan: fetch palsu) ──
{
  const t2 = writingTopics.find((t) => t.task === 'task2');
  const t1 = writingTopics.find((t) => t.task === 'task1' && t.visual);
  const p1 = buildPrompt(t1, 'The graph shows…', { language: 'id' });
  assert.match(p1.system, /TA = Task Achievement/); assert.match(p1.system, /Bahasa Indonesia/);
  assert.match(p1.user, /Data shown in the visual/, 'data grafik ikut dikirim');
  assert.deepEqual(feedbackSchema('task2').properties.criteria.required, ['TR', 'CC', 'LR', 'GRA']);
  const gs = toGeminiSchema(feedbackSchema('task1'));
  assert.equal(gs.type, 'OBJECT'); assert.equal(gs.properties.criteria.properties.TA.properties.strengths.items.type, 'STRING');
  const raw = { criteria: { TR: { band: 6.3, strengths: ['Clear position'], improvements: ['Develop examples'] }, CC: { band: 7, strengths: [], improvements: [] }, LR: { band: 5.75, strengths: [], improvements: [] }, GRA: { band: 12, strengths: [], improvements: [] } },
    summary: 'Solid.', corrections: [{ original: 'courses is', corrected: 'courses are', explanation: 'Agreement' }, { original: 'same', corrected: 'same', explanation: '' }] };
  const fb = parseFeedback('```json\n' + JSON.stringify(raw) + '\n```', 'task2');
  assert.deepEqual(fb.criteria, { TR: 6.5, CC: 7, LR: 6, GRA: 9 }, 'dibulatkan ke 0.5 dan dibatasi 0–9');
  assert.equal(fb.overall, 7); assert.equal(fb.corrections.length, 1, 'koreksi identik dibuang');
  assert.equal(parseFeedback(raw, 'task2', { words: 80, minWords: 250 }).criteria.CC, 4, 'teks terlalu pendek dibatasi band 4');
  assert.throws(() => parseFeedback({ criteria: { TR: {} } }, 'task2'), /tidak ada/);
  const okFetch = async (url, init) => {
    assert.match(url, /models\/gemini-flash-latest:generateContent$/);
    assert.equal(init.headers['x-goog-api-key'], 'K'); assert.ok(!url.includes('K'), 'key tidak di URL');
    const body = JSON.parse(init.body); assert.equal(body.generationConfig.responseMimeType, 'application/json');
    return { ok: true, status: 200, json: async () => ({ candidates: [{ content: { parts: [{ text: JSON.stringify(raw) }] } }] }) };
  };
  const txt = await runGemini(buildPrompt(t2, 'x'), feedbackSchema('task2'), { apiKey: 'K', fetchImpl: okFetch });
  assert.equal(parseFeedback(txt, 'task2').criteria.TR, 6.5);
  const errFetch = (status, message) => async () => ({ ok: false, status, json: async () => ({ error: { message } }) });
  await assert.rejects(runGemini(p1, {}, { apiKey: 'K', fetchImpl: errFetch(400, 'API key not valid') }), /tidak valid/);
  await assert.rejects(runGemini(p1, {}, { apiKey: 'K', fetchImpl: errFetch(429, 'quota') }), /Kuota/);
  await assert.rejects(runGemini(p1, {}, { apiKey: '', fetchImpl: okFetch }), /API key/);
  assert.equal((await resolveProvider('auto', { hasKey: true })).id, 'gemini', 'ada key → Gemini');
  assert.equal((await resolveProvider('auto', { hasKey: false })).id, null);
  assert.equal((await resolveProvider('off', { hasKey: true })).id, null);
}
console.log('✓ Uji AI Feedback lulus (prompt, skema, pembulatan band, galat Gemini, pemilihan penyedia)');

// ── Uji highlight teks (mode ujian komputer) ──
{
  assert.deepEqual(mergeRanges([[5, 8], [0, 2], [1, 4], [8, 10], [3, 3]]), [[0, 4], [5, 10]]);
  const segs = segmentText('Hello brave new world', [[6, 11], [16, 21]]);
  assert.deepEqual(segs.map((s) => [s.text, !!s.mark]), [['Hello ', false], ['brave', true], [' new ', false], ['world', true]]);
  assert.equal(segs.map((s) => s.text).join(''), 'Hello brave new world');
  assert.deepEqual(segmentText('abc').map((s) => s.text), ['abc']);
}
console.log('✓ Uji highlight lulus (gabung rentang, segmen teks)');

// ── Uji pemilihan suara Listening (aksen beragam) ──
{
  const V = (name, lang, localService = true) => ({ name, lang, voiceURI: name, localService });
  const voices = [
    V('Google UK English Female', 'en-GB', false), V('Google UK English Male', 'en-GB', false), V('Microsoft Natasha Online (Natural) - English (Australia)', 'en-AU', false),
    V('Microsoft William Online (Natural) - English (Australia)', 'en-AU', false), V('Google US English', 'en-US', false), V('Microsoft Zira', 'en-US'), V('eSpeak English', 'en'), V('Indonesian', 'id-ID'),
  ];
  assert.equal(voiceGender(voices[0]), 'female'); assert.equal(voiceGender(voices[1]), 'male'); assert.equal(voiceGender(voices[4]), null);
  assert.ok(voiceQuality(voices[2]) > voiceQuality(voices[5])); assert.ok(voiceQuality(voices[6]) < 0);
  const a = assignVoices(['Narrator', 'Officer', 'Laura'], voices);
  assert.equal(a.Narrator.lang, 'en-GB'); assert.equal(a.Officer.lang, 'en-AU', 'pembicara kedua beraksen Australia');
  assert.equal(new Set(Object.values(a).map((v) => v.name)).size, 3, 'suara tidak dipakai ulang');
  const h = assignVoices(['Narrator', 'Daniel'], voices, { Daniel: { gender: 'male', accent: 'en-AU' } });
  assert.equal(h.Daniel.name, 'Microsoft William Online (Natural) - English (Australia)');
  assert.equal(assignVoices(['A'], [V('Indonesian', 'id-ID')]).A, null, 'tanpa suara Inggris');
  assert.equal(hasNaturalVoice([V('Microsoft Zira', 'en-US')]), false);
  for (const t of listeningTests) for (const s of t.sections) for (const sp of Object.keys(s.voices ?? {}))
    if (!s.transcript.some((l) => l.speaker === sp)) fail(`${s.id}: voices.${sp} tidak ada di transkrip`);
}
console.log('✓ Uji suara Listening lulus (kualitas, gender, aksen beragam, petunjuk per pembicara)');

// Sinkronisasi akun: penggabungan progres perangkat dan cloud
{
  const E = defaultState();
  const L = { ...E, updatedAt: '2026-12-20T10:00:00Z', profile: { ...E.profile, name: 'Lokal', targetBand: 7 },
    attempts: [{ id: 'a1', skill: 'reading', band: 6, date: '2026-12-19T08:00:00Z' }, { id: 'a3', skill: 'writing', band: 5.5, date: '2026-12-20T09:00:00Z' }],
    studyDays: ['2026-12-19', '2026-12-20'], lessons: { G01: { completed: true, bestScore: 8, updatedAt: '2026-12-20T09:00:00Z' } },
    vocab: { w1: { known: true, updatedAt: '2026-12-18T00:00:00Z' } }, writing: { t1: { draft: 'baru', draftAt: '2026-12-20T09:30:00Z' } } };
  const R = { ...E, updatedAt: '2026-12-19T12:00:00Z', profile: { ...E.profile, name: 'Cloud' },
    attempts: [{ id: 'a1', skill: 'reading', band: 6, date: '2026-12-19T08:00:00Z' }, { id: 'a2', skill: 'listening', band: 6.5, date: '2026-12-19T10:00:00Z' }],
    studyDays: ['2026-12-18', '2026-12-19'], lessons: { G01: { completed: false, bestScore: 3, updatedAt: '2026-12-18T00:00:00Z' }, G02: { completed: true, updatedAt: '2026-12-19T00:00:00Z' } },
    vocab: { w1: { known: false, updatedAt: '2026-12-19T00:00:00Z' } }, writing: { t1: { draft: 'lama', draftAt: '2026-12-19T09:30:00Z' } },
    mocks: [{ id: 'm1', date: '2026-12-19T11:00:00Z', overall: 6 }] };
  const m = mergeStates(L, R, E);
  assert.deepEqual(m.attempts.map((a) => a.id), ['a1', 'a2', 'a3'], 'attempt digabung tanpa duplikat, urut tanggal');
  assert.deepEqual(m.studyDays, ['2026-12-18', '2026-12-19', '2026-12-20']);
  assert.equal(m.profile.name, 'Lokal', 'profil dari sisi yang lebih baru');
  assert.equal(m.lessons.G01.completed, true); assert.equal(m.lessons.G02.completed, true);
  assert.equal(m.vocab.w1.known, false, 'flashcard memakai perubahan terbaru per kata');
  assert.equal(m.writing.t1.draft, 'baru'); assert.equal(m.mocks.length, 1);
  assert.equal(m.updatedAt, L.updatedAt);
  assert.deepEqual(mergeStates(m, R, E).attempts, m.attempts, 'penggabungan ulang idempoten');
  assert.deepEqual(mergeStates(L, null, E), L, 'akun kosong memakai data lokal');
  // Reset di satu perangkat tidak dibatalkan oleh data lama perangkat lain
  const reset = { ...E, resetAt: '2026-12-21T00:00:00Z', updatedAt: '2026-12-21T00:00:00Z' };
  const afterReset = mergeStates(reset, m, E);
  assert.equal(afterReset.attempts.length, 0, 'data lama dibuang setelah reset');
  const newer = { ...E, updatedAt: '2026-12-22T00:00:00Z', attempts: [{ id: 'a9', skill: 'reading', band: 7, date: '2026-12-22T00:00:00Z' }] };
  assert.equal(mergeStates(newer, afterReset, E).attempts.length, 1, 'latihan setelah reset tetap ada');
  assert.equal(hasProgress(E), false); assert.equal(hasProgress(L), true);
}

// Dua perangkat: mengerjakan latihan di satu perangkat tidak menimpa profil, pengaturan, dan mock test perangkat lain
{
  const E = defaultState();
  const at = (d, h = 0) => `2026-12-${d}T${String(h).padStart(2, '0')}:00:00.000Z`;
  const session = (results) => ({ mockId: 'M1', examType: 'academic', startedAt: at(20), results });
  const A = { ...E, updatedAt: at(21), profile: { ...E.profile, targetBand: 8 }, profileAt: at(21), settings: { ...E.settings, theme: 'dark' }, settingsAt: at(21),
    mockSession: session({ listening: { band: 7 } }), mockSessionAt: at(21) };
  const B = { ...E, updatedAt: at(22), attempts: [{ id: 'b1', skill: 'reading', date: at(22) }] };
  for (const m of [mergeStates(A, B, E), mergeStates(B, A, E)]) {
    assert.equal(m.profile.targetBand, 8, 'target band tidak ditimpa perangkat lain'); assert.equal(m.settings.theme, 'dark');
    assert.ok(m.mockSession.results.listening, 'mock test berjalan tidak hilang'); assert.equal(m.attempts.length, 1);
    assert.equal(m.profileAt, at(21)); assert.equal(m.mockSessionAt, at(21));
  }
  // Sesi yang sama dikerjakan di dua perangkat, lalu dibatalkan atau diselesaikan
  const A2 = { ...A, updatedAt: at(23), mockSession: session({ reading: { band: 6 } }), mockSessionAt: at(23) };
  assert.deepEqual(Object.keys(mergeStates(A, A2, E).mockSession.results).sort(), ['listening', 'reading']);
  assert.equal(mergeStates(A, { ...A, mockSession: null, mockSessionAt: at(23) }, E).mockSession, null, 'pembatalan tidak dihidupkan lagi');
  // Data versi lama (tanpa stempel)
  const old = { ...E, updatedAt: at(20), profile: { ...E.profile, name: 'Lama' }, mockSession: session({}) };
  assert.equal(mergeStates(B, old, E).profile.name, 'Lama', 'profil bawaan tidak menimpa profil terisi');
  assert.ok(mergeStates(B, old, E).mockSession);
  assert.equal(mergeStates({ ...B, mocks: [{ id: 'm', mockId: 'M1', date: at(22) }] }, old, E).mockSession, null, 'mock yang sudah selesai tidak muncul lagi');
  // Reset menghapus profil lama juga
  assert.equal(mergeStates({ ...E, resetAt: at(24), updatedAt: at(24), profileAt: at(24), settingsAt: at(24), mockSessionAt: at(24) }, A, E).profile.targetBand, E.profile.targetBand);
  // Nilai contoh dari versi lama dibuang
  assert.equal(mergeStates({ ...E, attempts: [{ id: 'd', module: 'Data contoh', date: at(20) }] }, B, E).attempts.length, 1);

  // Akun lain masuk: hanya progres setelah akun sebelumnya keluar yang dibawa
  const S = { ...A, updatedAt: at(23), resetAt: at(23), attempts: [{ id: 'x', date: at(20) }, { id: 'y', date: at(23) }], studyDays: ['2026-12-10', '2026-12-23'],
    lessons: { G01: { completed: true, updatedAt: at(20) }, G02: { completed: true, updatedAt: at(23) } } };
  const k = keepSince(S, at(22), E);
  assert.deepEqual(k.attempts.map((a) => a.id), ['y']); assert.deepEqual(Object.keys(k.lessons), ['G02']); assert.deepEqual(k.studyDays, ['2026-12-23']);
  assert.equal(k.profile.targetBand, E.profile.targetBand); assert.equal(k.mockSession, null); assert.equal(k.resetAt, null);
  assert.equal(hasProgress(keepSince(S, null, E)), false); assert.equal(hasProgress(keepSince(S, at(24), E)), false);
}

// Sesi Speaking tersimpan: hanya dipakai bila pertanyaannya sama dan belum kedaluwarsa
{
  const turns = [{ id: 't#0', part: 1, prompt: 'P', sample: 's' }, { id: 't#1', part: 1, prompt: 'Q' }];
  const recorded = packTurns(turns, [{ ...turns[0], transcript: 'halo', durationSec: 9, blobUrl: 'blob:x' }]);
  assert.deepEqual(recorded, [{ id: 't#0', transcript: 'halo', durationSec: 9 }]);
  const raw = { v: 1, savedAt: 1000, recorded, ai: null };
  assert.equal(parseSpeaking(raw, turns, 2000).recorded[0].prompt, 'P');
  assert.equal(parseSpeaking(raw, turns, 1001 + SPEAKING_MAX_AGE_MS), null, 'kedaluwarsa');
  assert.equal(parseSpeaking(raw, [{ id: 'lain' }], 2000), null, 'pertanyaan berubah'); assert.equal(parseSpeaking(null, turns), null);
}
console.log('✓ Uji sinkronisasi akun lulus (gabung riwayat, item terbaru, reset, idempoten)');

/* ---------- Sesi tes tersimpan & Listening mode ujian ---------- */
{
  const { sessionKey, parseSession, loadSession, saveSession, clearSession, clearAllSessions, secondsLeft, countFilled, MAX_AGE_MS } = await import('../src/utils/testSession.js');
  const { pauseAfterLine, nextPart, transcriptOf, READING_PAUSE_SECONDS } = await import('../src/utils/listeningExam.js');
  // LocalStorage tiruan
  const mem = new Map();
  globalThis.window = { localStorage: {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k),
    key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; },
  } };
  const kR = sessionKey('R-T1'), kM = sessionKey('R-T1', { mock: true });
  assert.notEqual(kR, kM, 'sesi mock terpisah dari latihan');
  const now = 1_700_000_000_000;
  saveSession(kR, { testId: 'R-T1', endAt: now + 90_000, answers: { a: 'x', b: '', c: ['A'] }, flags: ['a'], highlights: {}, active: 2 }, now);
  const back = loadSession(kR, 'R-T1', now + 1000);
  assert.equal(back.active, 2); assert.deepEqual(back.flags, ['a']); assert.equal(back.answers.a, 'x');
  assert.equal(countFilled(back.answers), 2, 'jawaban kosong tidak dihitung');
  assert.equal(secondsLeft(back.endAt, now + 30_500), 60, 'sisa waktu dari jam selesai, dibulatkan ke atas');
  assert.equal(secondsLeft(back.endAt, now + 999_999), 0);
  assert.equal(loadSession(kR, 'R-T2', now), null, 'sesi tes lain ditolak');
  assert.equal(mem.has(kR), false, 'sesi tidak cocok dihapus');
  saveSession(kR, { testId: 'R-T1', answers: {} }, now);
  assert.equal(loadSession(kR, 'R-T1', now + MAX_AGE_MS + 1), null, 'sesi basi diabaikan');
  assert.equal(parseSession('{rusak', 'R-T1', now), null, 'JSON rusak diabaikan');
  assert.equal(parseSession({ v: 1, testId: 'R-T1', savedAt: now, active: -3, answers: null }, 'R-T1', now).active, 0, 'data aneh dinormalkan');
  saveSession(kR, { testId: 'R-T1' }, now); saveSession(kM, { testId: 'R-T1' }, now); mem.set('ielts-hub:v1', '{}');
  clearSession(kR); assert.equal(mem.has(kR), false);
  clearAllSessions(); assert.equal(mem.has(kM), false, 'semua sesi dihapus'); assert.equal(mem.has('ielts-hub:v1'), true, 'data utama tidak ikut terhapus');
  delete globalThis.window;

  // Jeda narator: waktu membaca soal hanya di mode ujian
  const look = { speaker: 'Narrator', text: 'First, you have some time to look at questions one to six.' };
  const check = { speaker: 'Narrator', text: 'You now have thirty seconds to check your answers to part one.' };
  const plain = { speaker: 'Narrator', text: 'Now listen carefully and answer questions one to six.' };
  assert.equal(pauseAfterLine(look, { exam: true }), READING_PAUSE_SECONDS);
  assert.equal(pauseAfterLine(check, { exam: true }), READING_PAUSE_SECONDS);
  assert.equal(pauseAfterLine(plain, { exam: true }), 2.5);
  assert.equal(pauseAfterLine(look), 2.5, 'mode latihan tetap jeda pendek');
  assert.equal(pauseAfterLine({ speaker: 'Anna', text: 'Hi' }, { exam: true }), 0.4);
  assert.deepEqual(nextPart(0, 4), { part: 1, line: 0, time: 0 }); assert.equal(nextPart(3, 4), null);
  // Setiap part tes penuh Listening punya transkrip dan setidaknya satu jeda membaca soal
  for (const t of listeningTests.filter((x) => x.mode === 'full_test')) {
    for (const sec of t.sections) {
      const lines = transcriptOf(sec, listeningTests);
      if (!lines.length) fail(`${sec.id}: transkrip kosong (mode ujian butuh transkrip atau MP3)`);
      else if (!lines.some((l) => pauseAfterLine(l, { exam: true }) === READING_PAUSE_SECONDS)) fail(`${sec.id}: tidak ada jeda membaca soal dari narator`);
    }
  }
  if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
}
console.log('✓ Uji sesi tes & Listening mode ujian lulus (simpan/lanjut, sisa waktu, sesi basi, jeda baca soal)');

/* ---------- Kesesuaian topik, bukti, dan sumber nilai ---------- */
{
  const { matchWriting, matchSpeaking, matchTopic } = await import('../src/utils/topicMatch.js');
  const { sentencesOf, OFF_TOPIC_CAP } = await import('../src/utils/writing.js');
  const { OFF_TOPIC_CAP: SPEAKING_CAP } = await import('../src/utils/speaking.js');
  const packs = mockTests.map((m) => JSON.parse(readFileSync(new URL(`../src/data/packages/p${m.id.slice(4)}.json`, import.meta.url))));
  const topics = [...writingTopics, ...packs.flatMap((p) => [p.writing1, p.writing2])].filter((t) => t.modelAnswer);
  const essay = (t) => t.modelAnswer.paragraphs.join('\n\n');
  // Contoh jawaban harus lolos walau kosakatanya tidak ikut dipakai sebagai acuan (paling banyak 1 pengecualian)
  const flagged = topics.filter((t) => matchWriting(essay(t), { ...t, modelAnswer: null, usefulLanguage: [] })?.status === 'off');
  assert.ok(flagged.length <= 1, `contoh jawaban ditandai melenceng: ${flagged.map((t) => t.id)}`);
  for (const t of topics) assert.equal(matchWriting(essay(t), t).status, 'ok', `${t.id}: contoh jawaban sesuai topik`);
  // Laporan data (Task 1) untuk soal esai (Task 2) hampir selalu ketahuan
  const t1 = topics.filter((t) => t.task === 'task1'), t2 = topics.filter((t) => t.task === 'task2');
  const pairs = t2.flatMap((t) => t1.map((o) => matchWriting(essay(o), t).status));
  assert.ok(pairs.filter((s) => s === 'off').length / pairs.length > 0.8, 'jawaban dari soal lain ditandai');
  assert.equal(matchTopic('too short', { question: 'Should children help with housework at home?' }), null, 'teks pendek tidak dicek');

  // Esai siswa sederhana dengan kata sendiri tidak boleh ditandai
  const housework = packs[0].writing2;
  const student = 'Nowadays many kids do not help their mother and father at home. I agree that they should wash dishes and clean their room when they are small. ' +
    'If a boy learns to cook rice and eggs, he can live alone when he is an adult. My little brother sweeps the floor every morning and he is proud of it. In conclusion, helping parents is good for kids.';
  assert.equal(matchWriting(student, housework).status, 'ok');

  // Batas nilai: esai grafik untuk soal esai
  const wrong = topics.find((t) => t.task === 'task1' && matchWriting(essay(t), housework).status === 'off');
  const a = analyzeWriting(essay(wrong), housework, grammarRules);
  const all = Object.fromEntries(Object.entries(writingChecklists.task2).flatMap(([c, items]) => items.map((i) => [`${c}.${i.id}`, { id: 0, text: 'x' }])));
  const res = resolveChecklist(writingChecklists.task2, a, all);
  assert.equal(estimateBands(res, { words: 300, minWords: 250, topicStatus: a.topicMatch.status }).criteria.TR, OFF_TOPIC_CAP);
  assert.ok(estimateBands(res, { words: 300, minWords: 250, topicStatus: 'off' }).criteria.LR > OFF_TOPIC_CAP, 'hanya kriteria pertama yang dibatasi');

  // Speaking: contoh jawaban sendiri lolos, Part 2 dari paket lain dibatasi
  const spoken = (p, from = p) => { const q = buildTurns('full', p.speaking, p.speaking.bank, speakingConfig); const o = buildTurns('full', from.speaking, from.speaking.bank, speakingConfig);
    return q.map((t) => ({ ...t, transcript: o.find((x) => x.part === t.part)?.sample ?? '', durationSec: 90, stt: true })); };
  assert.ok(packs.every((p) => matchSpeaking(spoken(p))?.status !== 'off'));
  assert.ok(packs.filter((p, i) => matchSpeaking(spoken(p, packs[(i + 7) % packs.length]))?.status === 'off').length > packs.length * 0.6);
  const fcAll = Object.fromEntries(Object.entries(speakingChecklist).map(([c, items]) => [c, items.map((i) => ({ ...i, checked: true }))]));
  assert.equal(estimateSpeakingBands(fcAll, { topicStatus: 'off' }).criteria.FC, SPEAKING_CAP);
  assert.equal(estimateSpeakingBands(fcAll).criteria.FC, 8);

  assert.deepEqual(sentencesOf('Hi. I live in Bandung now. It costs 3.5 million rupiah a month!\n\nThis is the second paragraph here'),
    ['I live in Bandung now.', 'It costs 3.5 million rupiah a month!', 'This is the second paragraph here']);
}
console.log('✓ Uji kesesuaian topik lulus (contoh jawaban lolos, jawaban salah soal dibatasi, kalimat bukti)');
{
  const { currentBand, bandTimeline, applyReviews, effectiveAttempts } = await import('../src/utils/assessment.js');
  const { encodeWav } = await import('../src/utils/recordings.js');
  const now = new Date('2026-12-22T00:00:00Z');
  const W = (id, task, band, date, extra = {}) => ({ id, skill: 'writing', mode: task, criteria: { [task === 'task1' ? 'TA' : 'TR']: band }, band, date, ...extra });
  const h = [W('a', 'task1', 6, '2026-12-01T00:00:00Z'), W('b', 'task2', 7, '2026-12-02T00:00:00Z')];
  assert.deepEqual(currentBand(h, 'writing', now), { band: 6.5, source: 'self', note: 'Task 1 6.0 · Task 2 7.0' }, 'Task 1 dan Task 2 digabung');
  assert.equal(currentBand(h.slice(0, 1), 'writing', now).note, 'Baru Task 1');
  // Nilai guru menggantikan attempt b, dan didahulukan daripada penilaian mandiri yang lebih baru selama 30 hari
  const g = [...h, { ...W('g', 'task2', 5, '2026-12-03T00:00:00Z'), mode: 'teacher', replaces: 'b' }, W('c', 'task2', 8, '2026-12-10T00:00:00Z')];
  assert.deepEqual(effectiveAttempts(g).map((x) => x.id), ['a', 'g', 'c']);
  assert.deepEqual(currentBand(g, 'writing', now), { band: 5.5, source: 'mixed', note: 'Task 1 6.0 · Task 2 5.0' });
  assert.equal(currentBand(g, 'writing', new Date('2027-02-01T00:00:00Z')).note, 'Task 1 6.0 · Task 2 8.0', 'setelah 30 hari memakai nilai terbaru');
  assert.deepEqual(currentBand([], 'speaking', now), { band: null, source: null, note: null });
  assert.equal(currentBand([{ id: 'r', skill: 'reading', band: 7, date: '2026-12-01T00:00:00Z' }], 'reading', now).source, null);
  assert.deepEqual(bandTimeline(h).map((d) => d.writing), [6, 6.5], 'grafik memakai band gabungan');

  const rec = { id: 'M1', bands: { listening: 7, reading: 7, writing: 6.5, speaking: 7 }, overall: 7, detail: { writing: 'Task 1 6.0 · Task 2 7.0' } };
  const rv = (part, overall, reviewedAt = '1') => ({ ref: { recordId: 'M1', part }, overall, reviewedAt });
  assert.equal(applyReviews(rec, []).overall, 7); assert.equal(applyReviews(rec, []).sources.writing, 'self');
  const one = applyReviews(rec, [rv('writing2', 5), rv('speaking', 5), { ...rv('speaking', 1), ref: { recordId: 'LAIN', part: 'speaking' } }]);
  assert.deepEqual(one.bands, { listening: 7, reading: 7, writing: 5.5, speaking: 5 }); assert.equal(one.overall, 6);
  assert.deepEqual(one.sources, { writing: 'mixed', speaking: 'teacher' }); assert.equal(one.detail.writing, 'Task 1 6.0 · Task 2 5.0');
  assert.equal(applyReviews(rec, [rv('speaking', 5, '2026-12-01'), rv('speaking', 6, '2026-12-02')]).bands.speaking, 6, 'penilaian guru terbaru dipakai');
  assert.equal(rec.bands.speaking, 7, 'data tersimpan tidak diubah');

  const turns = [{ part: 2, prompt: 'Describe a gift', bullets: ['what it was'], transcript: 'It was a pair of boots', durationSec: 90 }];
  const ref = { attemptId: 'x1', recordId: 'M1', part: 'speaking', jahat: 1 };
  const rq = validateRequest(await decodeShare(await encodeShare({ kind: 'speaking-request', rid: 'r', topicId: 'P001-S', turns, ref })));
  assert.equal(rq.skill, 'speaking'); assert.deepEqual(rq.turns, turns); assert.deepEqual(rq.ref, { attemptId: 'x1', recordId: 'M1', part: 'speaking' });
  assert.throws(() => validateRequest({ kind: 'speaking-request', rid: 'r', topicId: 'x', turns: [] }), /tidak lengkap/);
  const rvw = { kind: 'speaking-review', rid: 'r', topicId: 'x', bands: { FC: 6, LR: 6, GRA: 5 } };
  assert.equal(validateReview(rvw).skill, 'speaking', 'Pronunciation boleh kosong');
  assert.throws(() => validateReview({ ...rvw, bands: { FC: 6, LR: 6 } }), /belum lengkap/);
  assert.throws(() => validateReview({ ...rvw, bands: { FC: 6, LR: 6, GRA: 5, TR: 5 } }), /tidak valid/);

  const wav = encodeWav(new Float32Array([0, 1, -1]), 16000);
  assert.equal(wav.length, 50); assert.equal(new DataView(wav.buffer).getInt16(46, true), 32767); assert.equal(new DataView(wav.buffer).getInt16(48, true), -32768);
}
console.log('✓ Uji sumber nilai lulus (Task 1 + Task 2, prioritas guru, mock test, tautan Speaking, WAV)');

/* ---------- AI: transkrip Speaking, kuota bersama, batas usia ---------- */
{
  const { buildSpeakingPrompt, runShared, needsAdult } = await import('../src/utils/aiFeedback.js');
  const { SHARED_DAILY_LIMIT, usedToday, remainingToday } = await import('../src/utils/aiQuota.js');
  const { isAiLogicEnabled } = await import('../src/config/firebase.js');
  assert.equal(isAiLogicEnabled(), false, 'AI bersama nonaktif secara bawaan');
  assert.equal(needsAdult('gemini') && needsAdult('firebase') && !needsAdult('chrome'), true);
  assert.equal((await resolveProvider('auto', { hasKey: false, shared: true })).id, 'firebase');
  assert.equal((await resolveProvider('auto', { hasKey: true, shared: true })).id, 'gemini', 'key sendiri didahulukan');
  assert.equal((await resolveProvider('firebase', { hasKey: false, shared: false })).id, null);
  const p = buildSpeakingPrompt([{ part: 2, prompt: 'Describe a gift', bullets: ['what it was'], transcript: 'It was a pair of boots', durationSec: 61 }], { language: 'id' });
  assert.match(p.user, /Bahasa Indonesia\.$/, 'pengingat bahasa di akhir pesan'); assert.match(buildPrompt({ task: 'task2', prompt: 'q', minWords: 250 }, 'x', { language: 'id' }).user, /Bahasa Indonesia\.$/); assert.doesNotMatch(buildPrompt({ task: 'task2', prompt: 'q', minWords: 250 }, 'x').user, /Indonesia/);
  assert.match(p.system, /Do not judge pronunciation/); assert.match(p.system, /Bahasa Indonesia/); assert.match(p.user, /what it was[\s\S]*61 seconds[\s\S]*pair of boots/);
  assert.deepEqual(feedbackSchema('speaking').properties.criteria.required, ['FC', 'LR', 'GRA']);
  const c = (band) => ({ band, strengths: [], improvements: [] });
  assert.equal(parseFeedback({ criteria: { FC: c(6), LR: c(6), GRA: c(5) }, summary: '', corrections: [] }, 'speaking').overall, 5.5);
  // Umpan balik berbahasa Inggris diterjemahkan; kutipan dan koreksi tetap Inggris
  const { isEnglish, ensureIndonesian } = await import('../src/utils/aiFeedback.js');
  for (const t of ['Speaks at a clear pace.', "Use more linking words such as 'because'."]) assert.ok(isEnglish(t), t);
  for (const t of ["Perbaiki 'it is depend on the structure' menjadi 'it depends on'.", 'Kosakata cukup bervariasi.', '']) assert.ok(!isEnglish(t), t);
  const mixed = { summary: 'Jawaban cukup jelas.', detail: { FC: { strengths: ['Speaks at a clear pace.'], improvements: ['Kurangi jeda.'] } }, corrections: [{ original: 'a', corrected: 'the b', explanation: 'Use the plural.' }] };
  const fixed = await ensureIndonesian(mixed, async (q) => { assert.deepEqual(JSON.parse(q.user), ['Speaks at a clear pace.', 'Use the plural.']); return '{"items":["Tempo bicara jelas.","Gunakan bentuk jamak."]}'; });
  assert.deepEqual([fixed.detail.FC.strengths[0], fixed.detail.FC.improvements[0], fixed.corrections[0].explanation, fixed.corrections[0].corrected], ['Tempo bicara jelas.', 'Kurangi jeda.', 'Gunakan bentuk jamak.', 'the b']);
  assert.equal(await ensureIndonesian(mixed, async () => { throw new Error('x'); }), mixed, 'gagal → teks asli');
  assert.equal(await ensureIndonesian(mixed, async () => '{"items":["satu"]}'), mixed);
  // Dari rekaman: Pronunciation ikut dinilai, transkrip wajib, tanpa ucapan tidak ada nilai
  const pa = buildSpeakingPrompt([{ part: 2, prompt: 'Describe a gift', bullets: [], transcript: 'RAHASIA', durationSec: 61 }], { audio: true });
  assert.match(pa.system, /P = Pronunciation/); assert.doesNotMatch(pa.system, /Do not judge pronunciation/); assert.doesNotMatch(pa.user, /RAHASIA/);
  assert.deepEqual(feedbackSchema('speaking-audio').properties.criteria.required, ['FC', 'LR', 'GRA', 'P']);
  const heard = { speechHeard: true, transcripts: ['It was a gift', ''], criteria: { FC: c(6), LR: c(6), GRA: c(5), P: c(7) }, summary: '', corrections: [] };
  assert.deepEqual(parseFeedback(heard, 'speaking-audio').transcripts, ['It was a gift', '']); assert.equal(parseFeedback(heard, 'speaking-audio').criteria.P, 7);
  assert.throws(() => parseFeedback({ ...heard, speechHeard: false }, 'speaking-audio'), /tidak mendengar/);
  assert.throws(() => parseFeedback({ ...heard, transcripts: [''] }, 'speaking-audio'), /tidak mendengar/);
  let sent; await runGemini({ system: 's', user: 'u', audio: { mimeType: 'audio/wav', data: 'AA' } }, {}, { apiKey: 'k', fetchImpl: async (_, o) => { sent = JSON.parse(o.body); return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: '{}' }] } }] }) }; } });
  assert.deepEqual(sent.contents[0].parts, [{ inlineData: { mimeType: 'audio/wav', data: 'AA' } }, { text: 'u' }]);
  const { wavRateFor } = await import('../src/utils/recordings.js');
  const longest = 7 * speakingConfig.part1.maxSec + speakingConfig.part2.speakMaxSec + 5 * speakingConfig.part3.maxSec + 13 * 0.8;
  assert.equal(wavRateFor(120), 16000); assert.ok(wavRateFor(longest) >= 8000, 'tes penuh terpanjang tetap muat'); assert.equal(wavRateFor(3600), null);
  const mem = new Map();
  globalThis.window = { localStorage: { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) } };
  let used = 0;
  const quota = { read: async () => ({ used, unlimited: false }), add: async () => { used++; } };
  const ok = async () => '{}';
  const { clearBlockedModels, withModelFallback, dailyResetHourWib } = await import('../src/utils/aiModels.js');
  const { sharedModels } = await import('../src/config/firebase.js');
  const warn = console.warn; console.warn = () => {};
  await assert.rejects(runShared(p, {}, { quota, run: async () => { throw new Error('[429] quota exceeded'); } }), { code: 'quota', message: /Kuota gratis/ });
  clearBlockedModels();
  // Model cadangan: pindah saat kuota habis, melewati model yang baru saja habis, dan tetap satu jatah
  {
    const e429 = (id) => Object.assign(new Error(`AI: Error fetching from https://x: [429 ] Quota exceeded [{"quotaId":"${id}"},{"retryDelay":"30s"}]`), { customErrorData: { status: 429 } });
    const DAY = 'GenerateRequestsPerDayPerProjectPerModel-FreeTier', MIN = 'GenerateRequestsPerMinutePerProjectPerModel-FreeTier';
    const [first, second] = sharedModels(); assert.ok(second && first !== second);
    let n = 0, model; const calls = [];
    const one = { read: async () => ({ used: n, unlimited: false }), add: async () => { n++; } };
    const run = async (_p, _s, o) => { calls.push(o.model); if (o.model === first) throw e429(DAY); return '{}'; };
    for (let i = 0; i < 2; i++) assert.equal(await runShared(p, {}, { quota: one, run, onModel: (m) => { model = m; } }), '{}');
    assert.equal(model, second); assert.deepEqual(calls, [first, second, second]); assert.equal(n, 2, 'pindah model tidak memakai jatah tambahan');
    clearBlockedModels();
    const fail = (errs, opts) => withModelFallback(Object.keys(errs), async (m) => { throw errs[m]; }, opts);
    await assert.rejects(fail({ a: e429(DAY), b: e429(DAY) }), { code: 'quota', message: /harian[^]*1[45]\.00 WIB/ }); clearBlockedModels();
    await assert.rejects(fail({ a: e429(DAY), b: e429(MIN) }), /satu menit/); clearBlockedModels();
    // Batas per menit berakhir setelah retryDelay
    let t = 0; const now = () => t; const tried = []; const flaky = async (m) => { tried.push(m); if (m === 'a' && t === 0) throw e429(MIN); return m; };
    assert.equal((await withModelFallback(['a', 'b'], flaky, { now })).model, 'b'); t = 29_000; assert.equal((await withModelFallback(['a', 'b'], flaky, { now })).model, 'b');
    t = 31_000; assert.equal((await withModelFallback(['a', 'b'], flaky, { now })).model, 'a'); assert.deepEqual(tried, ['a', 'b', 'b', 'a']); clearBlockedModels();
    const status = (s) => Object.assign(new Error(`[${s} ] x`), { customErrorData: { status: s } });
    assert.equal((await withModelFallback(['a', 'b'], async (m) => { if (m === 'a') throw status(503); return m; })).model, 'b', 'sibuk → cadangan');
    await assert.rejects(fail({ a: status(503), b: status(503) }), /sibuk/);
    // Galat permintaan, App Check, dan pembatalan tidak boleh memicu percobaan di model lain
    for (const err of [status(400), status(403), Object.assign(new Error('x'), { name: 'AbortError' })]) {
      let c = 0; await assert.rejects(withModelFallback(['a', 'b'], async () => { c++; throw err; }), (e) => e === err); assert.equal(c, 1);
    }
    clearBlockedModels();
    assert.equal(dailyResetHourWib(new Date('2026-12-22T10:00:00Z')), 15); assert.equal(dailyResetHourWib(new Date('2026-07-01T03:00:00Z')), 14);
  }
  console.warn = warn;
  assert.equal(used, 0, 'kegagalan tidak mengurangi jatah');
  for (let i = 0; i < SHARED_DAILY_LIMIT; i++) await runShared(p, {}, { quota, run: ok });
  await assert.rejects(runShared(p, {}, { quota, run: ok }), /per hari/);
  assert.equal(await runShared(p, {}, { quota, count: false, run: ok }), '{}'); assert.equal(used, SHARED_DAILY_LIMIT);
  assert.equal(await runShared(p, {}, { quota: { read: async () => ({ used: 99, unlimited: true }), add: async () => assert.fail('akun tanpa batas tidak dihitung') }, run: ok }), '{}');
  await assert.rejects(runShared(p, {}, { quota: { read: async () => { throw new Error('Masuk ke akun'); } }, run: async () => assert.fail('tidak boleh memanggil AI') }), /Masuk/);
  const usage = { count: 3, updatedAt: new Date('2026-01-01T16:59:00Z') };
  assert.equal(remainingToday({ used: usedToday(usage, new Date('2026-01-01T16:59:30Z')) }), 0);
  assert.equal(usedToday(usage, new Date('2026-01-01T17:00:00Z')), 0, 'jatah kembali pukul 00.00 WIB');
  delete globalThis.window;
}
console.log('✓ Uji AI lanjutan lulus (prompt Speaking, kuota bersama, batas usia, nonaktif bawaan)');

// Percakapan dengan penguji AI
{
  const { askExaminer, buildChatPrompt, parseChat, MAX_REPLIES } = await import('../src/utils/aiChat.js');
  const { CHAT_DAILY_LIMIT, SHARED_DAILY_LIMIT, remainingToday } = await import('../src/utils/aiQuota.js');
  const { splitSentences } = await import('../src/utils/liveVoice.js');
  const rules = readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');
  assert.match(rules, new RegExp(`match /aiUsage/[^]*?validUsage\\(${SHARED_DAILY_LIMIT}\\)[^]*?match /aiChatUsage/[^]*?validUsage\\(${CHAT_DAILY_LIMIT}\\)`), 'batas harus sama dengan firestore.rules');
  assert.equal(rules.match(/allow delete: if isOwner\(uid\) && usageExpired\(\)/g)?.length, 2, 'hitungan AI hari ini tidak boleh bisa dihapus');
  assert.equal(remainingToday({ used: 1 }, CHAT_DAILY_LIMIT), 0); assert.equal(remainingToday({ used: 1 }), SHARED_DAILY_LIMIT - 1); assert.equal(remainingToday({ used: 9, unlimited: true }, 1), Infinity);
  const history = [{ who: 'examiner', text: 'Why do people travel?' }];
  assert.match(buildChatPrompt({ theme: 'Travel', history, final: false }).user, /Examiner: Why do people travel\?\nCandidate: \(attached audio\)/);
  assert.match(buildChatPrompt({ theme: 'Travel', history, transcript: 'To relax', final: true }).system, /last answer/);
  const ok = JSON.stringify({ speechHeard: true, transcript: 'To relax', reply: 'I see. Why?', tips: ['x'] });
  assert.deepEqual(parseChat(ok, { final: false }).tips, []); assert.deepEqual(parseChat(ok, { final: true }).tips, ['x']);
  assert.throws(() => parseChat('{"speechHeard":false}', {}), { code: 'no-speech' }); assert.throws(() => parseChat('oops', {}), /tidak terbaca/);
  // Satu percakapan = satu jatah: hanya tanggapan pertama yang dihitung
  let used = 0; const quota = { read: async () => ({ used, unlimited: false }), add: async () => { used++; } };
  const ask = (first) => askExaminer({ theme: 'Travel', history, answer: { transcript: 'To relax' }, first, final: false, provider: 'firebase', run: async () => ok, quota });
  for (let i = 0; i < MAX_REPLIES; i++) await ask(i === 0);
  assert.equal(used, CHAT_DAILY_LIMIT); await assert.rejects(ask(true), /percakapan hari ini/);
  assert.deepEqual(splitSentences("That's true. Why do you say so? Hmm"), ["That's true.", 'Why do you say so?', 'Hmm']);
}
{
  const { CLOSED, letterShape, mouthAt, mouthTrack, textMouth } = await import('../src/utils/lipSync.js');
  for (const c of 'mbpMBP ,.') assert.deepEqual(letterShape(c), CLOSED, `bibir tertutup untuk "${c}"`);
  assert.ok(letterShape('a')[0] > letterShape('t')[0] && letterShape('o')[1] < 0 && letterShape('e')[1] > 0);
  const speech = { text: 'go home', pos: null, limit: null };
  assert.deepEqual(textMouth(speech, 1), CLOSED, 'mulut diam sebelum suara mulai');
  Object.assign(speech, { pos: 0, limit: 2 }); textMouth(speech, 5); assert.equal(speech.pos, 2, 'tidak mendahului kata yang diucapkan');
  // 0,5 detik hening, nada rendah (membulat), nada berisi 2300 Hz (melebar), lalu hening
  const rate = 24000, tone = (t, hi) => 0.3 * Math.sin(2 * Math.PI * 400 * t) + hi * Math.sin(2 * Math.PI * 2300 * t);
  const track = mouthTrack(Float32Array.from({ length: rate * 2 }, (_, i) => { const t = i / rate; return t < 0.5 || t >= 1.5 ? 0 : tone(t, t < 1 ? 0.005 : 0.15); }), rate);
  assert.deepEqual(mouthAt(track, 0.2), CLOSED); assert.deepEqual(mouthAt(track, 99), CLOSED);
  assert.ok(mouthAt(track, 0.75)[0] > 0.5 && mouthAt(track, 1.25)[1] > mouthAt(track, 0.75)[1]);
  assert.ok(mouthTrack(new Float32Array(rate)).every((m) => m === CLOSED), 'audio hening');
}
console.log('✓ Uji gerak mulut avatar lulus');
console.log('✓ Uji percakapan penguji AI lulus (prompt, jatah terpisah, batas sama dengan aturan Firestore)');
