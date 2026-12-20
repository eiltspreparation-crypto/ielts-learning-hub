/** Pelajaran Writing (dari Drive "writing_lessons.json", W02 dan W06). Setiap pelajaran punya tujuan pembelajaran. */
export const writingLessons = [
  {
    id: 'W-LS-T1-A',
    task: 'task1',
    module: 'academic',
    title: 'Task 1 Academic: Struktur 4 Paragraf',
    level: 'intermediate',
    source: { kind: 'drive', title: 'writing_lessons.json (essay, bagian E)' },
    objectives: [
      'Menulis introduction dengan parafrase judul grafik',
      'Menulis overview berisi 2 fitur utama tanpa angka detail',
      'Mengelompokkan data di dua body paragraph dan membandingkannya',
      'Memilih bahasa yang sesuai jenis visual',
    ],
    sections: [
      { heading: '1. Introduction', body: 'Parafrase judul grafik dengan kata dan struktur sendiri.', examples: ['The graph shows … → The line graph compares …'] },
      { heading: '2. Overview (wajib)', body: 'Dua fitur utama tanpa angka detail. Tanpa overview, skor Task Achievement maksimal 5.', examples: ['Overall, Japan recycled the highest proportion throughout the period, while Indonesia saw the most notable growth.'] },
      { heading: '3. Body 1 dan Body 2', body: 'Kelompokkan data (misalnya yang naik vs yang turun), beri angka, dan buat perbandingan.', examples: ['In 2000, Japan recycled just over half (52%) of its household waste, compared with 41% in Canada.'] },
    ],
    table: {
      head: ['Jenis visual', 'Fokus bahasa'],
      rows: [
        ['Line graph', 'Tren: rose steadily, peaked at, fluctuated, fell sharply'],
        ['Bar chart / Table', 'Perbandingan: twice as high as, the highest, whereas, by contrast'],
        ['Pie chart', 'Proporsi: accounted for, a quarter, the majority, the smallest share'],
        ['Process', 'Passive + urutan: is collected, then, after that, once…, finally'],
        ['Map', 'Perubahan + lokasi: was replaced by, was converted into, to the north of'],
      ],
    },
  },
  {
    id: 'W-LS-T1-G',
    task: 'task1',
    module: 'general',
    title: 'Task 1 General Training: Menulis Surat',
    level: 'beginner',
    source: { kind: 'drive', title: 'writing_lessons.json (letter)' },
    objectives: [
      'Memilih salam dan penutup sesuai nada (formal, semi-formal, informal)',
      'Menulis satu paragraf untuk setiap bullet point',
      'Menjaga nada surat tetap konsisten',
    ],
    sections: [
      { heading: 'Salam dan penutup', body: 'Formal: Dear Sir or Madam → Yours faithfully. Semi-formal: Dear Mr/Ms + nama belakang → Yours sincerely. Informal: Dear + nama depan → Best wishes / Take care.', examples: [] },
      { heading: 'Paragraf 1: tujuan', body: 'Langsung sebutkan alasan menulis.', examples: ['I am writing to complain about / enquire about / apply for …', 'Informal: It was great to hear from you …'] },
      { heading: 'Paragraf 2–4: bullet point', body: 'Satu paragraf untuk setiap bullet point. Lupa satu bullet point menurunkan Task Achievement.', examples: ['Unfortunately, …', 'I would be grateful if you could …'] },
      { heading: 'Penutup', body: 'Harapan atau tindakan berikutnya.', examples: ['I look forward to hearing from you.', 'Informal: Can’t wait to see you!'] },
      { heading: 'Nada (tone)', body: 'Formal/semi-formal: tanpa singkatan, kalimat lengkap, permintaan tidak langsung (Would it be possible…?). Informal: boleh singkatan dan phrasal verbs, pertanyaan langsung, tanda seru secukupnya.', examples: [] },
      { heading: 'Kesalahan umum', body: 'Lupa salah satu bullet point · nada campur (Dear Sir or Madam … Cheers!) · menulis alamat (tidak perlu).', examples: [] },
    ],
  },
  {
    id: 'W-LS-T2-STRUCT',
    task: 'task2',
    module: 'both',
    title: 'Task 2: Struktur Essay dan Pola PEEL',
    level: 'intermediate',
    source: { kind: 'drive', title: 'W06 - Task 2 Struktur Essay dan Opinion Essay; writing_lessons.json (essay)' },
    objectives: [
      'Menulis introduction: parafrase topik + posisi yang jelas',
      'Mengembangkan body paragraph dengan pola PEEL',
      'Menulis conclusion tanpa ide baru',
      'Mengenali lima jenis pertanyaan Task 2 dan strukturnya',
    ],
    sections: [
      { heading: 'A. Introduction (2–3 kalimat, ±40–50 kata)', body: 'Parafrase topik, lalu nyatakan posisi (thesis). Opsional: sebutkan dua ide utama. Hindari menyalin soal dan “In this essay I will talk about…”.', examples: ['In many countries, the cost of higher education has risen considerably, and some argue that governments should pay all university fees. I partly agree with this view, because free tuition would widen access, but I believe students who can afford to contribute should do so.'] },
      { heading: 'B. Body paragraph (4–6 kalimat) – PEEL', body: 'Point (topic sentence) → Explain (alasan) → Example (contoh spesifik) → Link (kaitkan ke posisi). Linking words secukupnya, jangan di setiap kalimat.', examples: ['P: The main advantage of free tuition is that it gives talented students from poor families the same opportunities.', 'E: When fees are high, many capable young people choose to work instead of studying.', 'E: In Germany, for instance, public universities charge no tuition fees.', 'L: Therefore, removing fees would make society fairer.'] },
      { heading: 'C. Conclusion (2–3 kalimat, ±40 kata)', body: 'Ulangi posisi dengan kata lain dan ringkas alasan utama. Jangan menambah ide atau contoh baru.', examples: ['In conclusion, although free university education would make access fairer, a system in which wealthier students pay some fees would be more sustainable.'] },
    ],
    table: {
      head: ['Jenis', 'Kata kunci', 'Struktur'],
      rows: [
        ['Opinion', 'To what extent do you agree or disagree?', 'Intro (posisi) → Body 1 alasan → Body 2 alasan/konsesi → Conclusion'],
        ['Discussion', 'Discuss both views and give your opinion.', 'Intro → Body 1 view A → Body 2 view B + opini → Conclusion'],
        ['Advantages/Disadvantages', 'Do the advantages outweigh the disadvantages?', 'Intro (jawab) → Body kelebihan → Body kekurangan → Conclusion'],
        ['Problem/Solution', 'What problems… What solutions?', 'Intro → Body masalah → Body solusi → Conclusion'],
        ['Two-part question', 'Dua pertanyaan langsung', 'Intro → Body jawaban Q1 → Body jawaban Q2 → Conclusion'],
      ],
    },
  },
]
