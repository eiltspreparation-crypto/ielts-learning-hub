/**
 * writingTopics.js
 * Writing dinilai dengan checklist 4 kriteria + grammar checker berbasis aturan, bukan kunci jawaban.
 * Contoh Task 1 & Task 2 Academic dimigrasikan dari "Writing Full Test 1" (Drive IELTS/Writing/Full Test).
 */

/** Pelajaran struktur (Introduction, Body, Conclusion) dipakai ulang oleh banyak prompt. */
export const writingLessons = [
  {
    id: 'W-LS-T2-STRUCT',
    task: 'task2',
    title: 'Struktur Essay Task 2',
    level: 'intermediate',
    source: { kind: 'drive', title: 'W06 - Task 2 Struktur Essay dan Opinion Essay', id: '1JatAgsBejIKee11tV7LCDV_F6MphttlxPOWUnEwa7hw' },
    parts: [
      { part: 'introduction', goal: 'Paraphrase soal + thesis (posisi jelas).', template: 'It is often argued that … . While …, I believe … .' },
      { part: 'body', goal: 'Topic sentence → alasan → contoh → kaitkan ke pertanyaan.', template: 'One major reason why … is that … . For example, … .' },
      { part: 'conclusion', goal: 'Ulangi posisi dengan kata lain, tanpa ide baru.', template: 'In conclusion, although …, I firmly believe … .' },
    ],
  },
];

/** Checklist self-assessment per kriteria. Pengguna mencentang; skor = proporsi item tercentang → band perkiraan. */
export const writingChecklists = {
  task1_academic: {
    TA: ['Ada overview tanpa angka detail', 'Fitur utama dipilih, bukan semua angka', 'Perbandingan dibuat bila relevan', '≥150 kata'],
    CC: ['Paragraf jelas (intro, overview, 2 body)', 'Data dikelompokkan logis', 'Linking bervariasi dan tepat'],
    LR: ['Bahasa tren bervariasi (rise, decline, fluctuate, peak)', 'Paraphrase judul grafik di intro', 'Ejaan benar'],
    GRA: ['Campuran kalimat sederhana dan kompleks', 'Tenses sesuai waktu data', 'Artikel, plural, verb -s dicek'],
  },
  task1_general: {
    TA: ['Tujuan surat jelas di awal', 'Ketiga bullet point dibahas', 'Nada (formal/informal) konsisten', '≥150 kata'],
    CC: ['Satu paragraf per bullet point', 'Pembuka dan penutup sesuai nada'],
    LR: ['Ungkapan surat tepat (I am writing to…, I look forward to…)', 'Ejaan benar'],
    GRA: ['Kalimat permintaan sopan (Could you…, I would be grateful if…)', 'Tenses akurat'],
  },
  task2: {
    TR: ['Semua bagian pertanyaan dijawab', 'Posisi jelas dari intro sampai kesimpulan', 'Ide dikembangkan dengan alasan dan contoh', '≥250 kata'],
    CC: ['Satu ide utama per paragraf', 'Topic sentence di setiap body', 'Linking alami, tidak berlebihan'],
    LR: ['Kosakata topik tepat', 'Kolokasi alami', 'Tidak mengulang kata kunci soal terus-menerus'],
    GRA: ['Kalimat kompleks bervariasi', 'Sedikit kesalahan grammar', 'Tanda baca benar'],
  },
};

export const writingTopics = [
  {
    id: 'W-T1-A-001',
    task: 'task1',
    module: 'academic',
    subtype: 'line_graph', // line_graph | bar_chart | pie_chart | table | process | map | mixed
    level: 'upper_intermediate',
    timeMin: 20,
    minWords: 150,
    source: { kind: 'drive', title: 'Writing Full Test 1', id: '1kNy1os9zDH4P2tgEW2LHg1J1Soik0OxJ-4lHRlwsIYU' },
    prompt: 'The graph below shows the percentage of household waste that was recycled in four countries between 2000 and 2024. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    // Data mentah untuk dirender oleh komponen grafik (mis. Recharts), bukan gambar statis.
    visual: {
      kind: 'line',
      title: 'Household waste recycled (%)',
      unit: '%',
      xKey: 'year',
      series: ['Japan', 'Indonesia', 'Brazil', 'Canada'],
      data: [
        { year: 2000, Japan: 52, Indonesia: 18, Brazil: 28, Canada: 41 },
        { year: 2012, Japan: 45, Indonesia: 27, Brazil: 26, Canada: 44 },
        { year: 2024, Japan: 50, Indonesia: 33, Brazil: 27, Canada: 42 },
      ],
    },
    usefulLanguage: ['fluctuated', 'fell gradually to a low of', 'recovered to', 'almost doubled', 'overtook', 'remained stable at'],
    modelAnswer: {
      band: 7,
      wordCount: 175,
      text: 'The line graph compares the proportion of household waste recycled in Japan, Indonesia, Brazil and Canada over a 24-year period from 2000. Overall, Japan recycled the highest percentage … (salin lengkap dari Drive)',
      whyBand: 'Overview jelas di paragraf 2, data dikelompokkan, variasi bahasa tren, perbandingan eksplisit.',
    },
    checklist: 'task1_academic',
  },
  {
    id: 'W-T1-G-001',
    task: 'task1',
    module: 'general',
    subtype: 'letter_formal', // letter_formal | letter_semi_formal | letter_informal
    level: 'intermediate',
    timeMin: 20,
    minWords: 150,
    source: { kind: 'original', note: 'Ditulis baru; Drive belum punya surat GT.' },
    prompt: 'You recently joined a fitness centre, but some of the facilities were not as advertised. Write a letter to the manager.',
    bulletPoints: ['explain when you joined and what was advertised', 'describe the problems you have experienced', 'say what you would like the manager to do'],
    salutation: 'Dear Sir or Madam,',
    signOff: 'Yours faithfully,',
    usefulLanguage: ['I am writing to express my dissatisfaction with…', 'According to your brochure,…', 'I would be grateful if you could…'],
    modelAnswer: null, // isi bila sudah ada model band 7
    checklist: 'task1_general',
  },
  {
    id: 'W-T2-001',
    task: 'task2',
    module: 'both', // Task 2 Academic & GT memakai format yang sama
    subtype: 'discussion_opinion', // opinion | discussion_opinion | adv_disadv | problem_solution | two_part
    level: 'upper_intermediate',
    timeMin: 40,
    minWords: 250,
    topicTags: ['education', 'technology'],
    source: { kind: 'drive', title: 'Writing Full Test 1', id: '1kNy1os9zDH4P2tgEW2LHg1J1Soik0OxJ-4lHRlwsIYU' },
    prompt: 'Some people believe that schools should replace printed textbooks with tablets and laptops. Others think printed books are still the best tool for learning. Discuss both views and give your own opinion.',
    planningHints: ['Body 1: alasan pendukung tablet (fleksibel, interaktif)', 'Body 2: alasan buku cetak (pemahaman, distraksi, biaya)', 'Opini: buku cetak tetap fondasi'],
    usefulLanguage: ['While I accept that…', 'Those who support … point to…', 'Nevertheless,…'],
    modelAnswer: {
      band: 7,
      wordCount: 285,
      text: 'In many schools, digital devices are gradually replacing traditional textbooks … (salin lengkap dari Drive)',
      whyBand: 'Kedua pandangan dibahas adil, opini jelas di intro & kesimpulan, setiap body punya topic sentence + alasan + contoh.',
    },
    checklist: 'task2',
  },
];

/**
 * Aturan grammar checker berbasis regex (tanpa API). Setiap aturan: pola, pesan, saran.
 * Dipakai di Writing.jsx; bukan pengganti penilaian manusia.
 */
export const grammarRules = [
  { id: 'GR-001', pattern: '\\b(people|children|students) (is|was|has)\\b', flags: 'gi', message: 'Subjek plural memerlukan verb plural.', suggestion: 'are / were / have', moduleRef: 'G03' },
  { id: 'GR-002', pattern: '\\ba ([aeiou]\\w+)', flags: 'gi', message: 'Gunakan "an" sebelum bunyi vokal.', suggestion: 'an', moduleRef: 'G02', exceptions: ['university', 'european', 'one', 'useful', 'user'] },
  { id: 'GR-003', pattern: '\\b(informations|advices|knowledges|equipments|researches)\\b', flags: 'gi', message: 'Uncountable noun tidak memakai -s.', suggestion: 'information / advice / knowledge / equipment / research', moduleRef: 'G02' },
  { id: 'GR-004', pattern: '\\b(more|most) (\\w+er|\\w+est)\\b', flags: 'gi', message: 'Comparative/superlative ganda.', suggestion: 'hapus more/most', moduleRef: 'G08' },
  { id: 'GR-005', pattern: '\\b(\\w+) \\1\\b', flags: 'gi', message: 'Kata ganda berurutan.', suggestion: 'hapus salah satu', moduleRef: null },
];

export default writingTopics;
