/**
 * grammar.js — modul Basic Grammar G01–G13 (folder Drive IELTS/Writing/Basic Grammar).
 * Setiap modul = tujuan pembelajaran (objectives), materi singkat (lesson) + latihan 15 soal (QuestionGroup, dinilai oleh scoring.js).
 * Soal dan kunci diambil dari dokumen "Latihan Gxx" di Drive.
 *
 * Konvensi tambahan untuk tampilan:
 * - question.blanks = n  → soal punya n titik isian; jawaban digabung dengan ", " (mis. "at, on").
 * - question.options pada group completion → ditampilkan sebagai pilihan; jawaban = huruf opsi.
 * - group.selfCheck = true → jawaban bebas (menulis ulang kalimat). Bila tidak sama persis dengan kunci,
 *   pengguna dapat membandingkan dengan contoh jawaban lalu menandai jawabannya setara.
 */

const pad = (n) => String(n).padStart(2, '0');
const LETTERS = 'ABCD';

/** Soal isian teks. */
const fill = (mod, n, prompt, answer, explanation, extra = {}) => ({
  id: `${mod}-Q${pad(n)}`, number: n, prompt, answer: [].concat(answer), explanation, ...extra,
});

/** Soal pilihan (mcq) dengan opsi khusus soal. correct = indeks opsi benar. */
const pick = (mod, n, prompt, choices, correct, explanation) => ({
  id: `${mod}-Q${pad(n)}`, number: n, prompt,
  options: choices.map((text, i) => ({ key: LETTERS[i], text })),
  answer: [LETTERS[correct]], explanation,
});

const group = (mod, letter, type, instruction, questions, extra = {}) => ({
  id: `${mod}-EX-${letter}`, type, instruction, questions, ...extra,
});
const fillGroup = (mod, letter, instruction, questions, variant = 'sentence') =>
  group(mod, letter, 'completion', instruction, questions, { variant, answerMode: 'text' });
const rewriteGroup = (mod, letter, instruction, questions) =>
  group(mod, letter, 'completion', instruction, questions, { variant: 'error_correction', answerMode: 'text', selfCheck: true });
const pickGroup = (mod, letter, instruction, questions) => group(mod, letter, 'mcq', instruction, questions);

const PASS_MARK = 13 / 15; // Drive: 13–15 benar = siap lanjut

export const grammarModules = [
  // ─────────────────────────── G01 ───────────────────────────
  {
    id: 'G01',
    title: 'Struktur Kalimat & Parts of Speech',
    level: 'beginner',
    topicKey: 'parts_of_speech',
    summary: 'Pola S + V, fungsi noun/verb/adjective/adverb, dan bentuk kata (word form).',
    objectives: ['Mengenali pola dasar kalimat S + V dan memperbaiki kalimat tanpa verb atau dengan subjek ganda.', 'Membedakan noun, verb, adjective, dan adverb dari posisinya dalam kalimat.', 'Memilih bentuk kata (word form) yang tepat dari petunjuk posisi.'],
    lesson: [
      { heading: 'Setiap kalimat butuh subjek dan verb', body: 'Bahasa Inggris tidak boleh menghilangkan verb. Jika tidak ada verb utama, gunakan to be (is/are/was/were). Jangan mengulang subjek dengan kata ganti (subjek ganda).', examples: ['Clean water is essential. (bukan: Clean water essential.)', 'The old museum was built in 1920. (bukan: The old museum it was built…)'] },
      { heading: 'Empat kelas kata utama', body: 'Noun = benda/konsep (exploration, poaching). Verb = tindakan/keadaan (benefit, influence). Adjective = menerangkan noun (calming, accessible). Adverb = menerangkan verb, adjective, atau adverb lain (intensively, highly).', examples: ['Music has a calming (adj) effect (noun).', 'The athlete trained intensively (adv).'] },
      { heading: 'Petunjuk posisi untuk word form', body: 'Setelah the/a/my → noun. Setelah be/become/seem → adjective. Setelah modal (can, should) → verb dasar. Sebelum/sesudah verb untuk menerangkan cara → adverb.', examples: ['The exploration of Mars…', 'Adverts can strongly influence children.'] },
    ],
    exercises: [
      fillGroup('G01', 'A', 'Word forms – isi bentuk kata yang tepat dari kata dalam kurung.', [
        fill('G01', 1, '(Space) The ___ of Mars may take several decades. (EXPLORE)', 'exploration', 'Setelah “the” dibutuhkan noun.', { baseWord: 'EXPLORE' }),
        fill('G01', 2, '(Marine Life) Coral reefs are extremely ___ to rising sea temperatures. (SENSITIVITY)', 'sensitive', 'Setelah “are extremely” dibutuhkan adjective.', { baseWord: 'SENSITIVITY' }),
        fill('G01', 3, '(Art) Museums should be ___ to everyone, including disabled visitors. (ACCESS)', 'accessible', 'Adjective setelah “be”.', { baseWord: 'ACCESS' }),
        fill('G01', 4, '(Sport) The athlete trained ___ for the Olympic Games. (INTENSE)', 'intensively', 'Menerangkan verb “trained” → adverb.', { baseWord: 'INTENSE' }),
        fill('G01', 5, '(Advertising) Television adverts can strongly ___ children’s food choices. (INFLUENTIAL)', 'influence', 'Setelah “can strongly” dibutuhkan verb dasar.', { baseWord: 'INFLUENTIAL' }),
      ], 'word_form'),
      rewriteGroup('G01', 'B', 'Kalimat tanpa verb / subjek ganda – tulis ulang kalimat yang benar.', [
        fill('G01', 6, '(Family) Many families in Asia very close to their relatives.', 'Many families in Asia are very close to their relatives.', 'Kalimat tanpa verb harus diberi to be (are).'),
        fill('G01', 7, '(Energy) Nuclear power a reliable source of electricity.', 'Nuclear power is a reliable source of electricity.', 'Tambahkan “is”.'),
        fill('G01', 8, '(Language) Learning a second language it improves memory.', 'Learning a second language improves memory.', 'Hapus “it” (subjek ganda).'),
        fill('G01', 9, '(History) The old museum it was built in 1920.', 'The old museum was built in 1920.', 'Hapus “it”.'),
        fill('G01', 10, '(Water) Clean drinking water essential for good health.', 'Clean drinking water is essential for good health.', 'Tambahkan “is”.'),
      ]),
      group('G01', 'C', 'matching', 'Tentukan jenis kata yang dicetak tebal.', [
        fill('G01', 11, '(Music) Music has a **calming** effect on hospital patients.', 'adjective', 'Menerangkan noun “effect”.'),
        fill('G01', 12, '(Wildlife) **Poaching** is a severe threat to elephants.', 'noun', 'Subjek kalimat (gerund berfungsi sebagai noun).'),
        fill('G01', 13, '(Volunteering) Volunteering **benefits** the whole community.', 'verb', 'Predikat dari subjek “Volunteering”.'),
        fill('G01', 14, '(Banking) Online banking is **convenient** for busy people.', 'adjective', 'Adjective setelah “is”.'),
        fill('G01', 15, '(Fashion) The fashion industry is **highly** polluting.', 'adverb', 'Menerangkan adjective “polluting”.'),
      ], { variant: 'classification', allowReuse: true, options: ['noun', 'verb', 'adjective', 'adverb'].map((k) => ({ key: k, text: k })) }),
    ],
    passMark: PASS_MARK,
  },

  // ─────────────────────────── G02 ───────────────────────────
  {
    id: 'G02',
    title: 'Nouns, Plural, Articles & Quantifiers',
    level: 'beginner',
    topicKey: 'countable_uncountable',
    summary: 'a/an/the/Ø, countable vs uncountable, plural tak beraturan, much/many, few/little.',
    objectives: ['Memakai a/an/the/tanpa article dengan tepat.', 'Membedakan noun countable dan uncountable serta bentuk plural tak beraturan.', 'Memilih quantifier yang sesuai (much/many, few/a few, amount/number).'],
    lesson: [
      { heading: 'Articles', body: 'a/an = satu benda countable yang disebut pertama kali (an sebelum bunyi vokal). the = sudah jelas/unik (the Moon) atau superlative (the most popular). Tanpa article (Ø) = makna umum untuk plural/uncountable (Football is popular).', examples: ['an artist, a university', 'The Moon orbits the Earth.', 'Ø Football is the most popular sport in Brazil.'] },
      { heading: 'Countable vs uncountable', body: 'Uncountable tidak punya bentuk plural dan tidak memakai a/an: advice, information, equipment, research, clothing, access, work (pekerjaan), money, water, electricity. Hitung dengan unit: a piece of advice, items of clothing.', examples: ['some useful advice (bukan advices)', 'three items of clothing'] },
      { heading: 'Quantifiers', body: 'many / few / a few / fewer + countable plural. much / little / a little / less + uncountable. a large number of + countable, a large amount of + uncountable. few/little = hampir tidak ada (negatif); a few/a little = sedikit tapi cukup.', examples: ['How much electricity…?', 'fewer speakers', 'Few tigers remain.'] },
      { heading: 'Plural tidak beraturan', body: 'tooth → teeth, knife → knives, child → children, phenomenon → phenomena, criterion → criteria, analysis → analyses.', examples: ['several teeth and two knives'] },
    ],
    exercises: [
      pickGroup('G02', 'A', 'Articles – pilih a / an / the / Ø (tanpa article).', [
        pick('G02', 1, '(Space) ___ Moon orbits ___ Earth about every 27 days.', ['The / the', 'A / the', 'Ø / Ø'], 0, 'Hanya ada satu Moon dan satu Earth → the.'),
        pick('G02', 2, '(Marine Life) Scientists have discovered ___ new species of jellyfish.', ['a', 'an', 'the'], 0, 'Disebut pertama kali, countable singular → a.'),
        pick('G02', 3, '(Art) She is ___ artist whose paintings sell for millions.', ['a', 'an', 'the'], 1, '“artist” diawali bunyi vokal → an.'),
        pick('G02', 4, '(Sport) ___ football is ___ most popular sport in Brazil.', ['The / the', 'Ø / the', 'Ø / a'], 1, 'Olahraga secara umum tanpa article; superlative memakai the.'),
        pick('G02', 5, '(Music) ___ Beatles were ___ British band from Liverpool.', ['The / a', 'Ø / a', 'The / the'], 0, 'Nama band jamak memakai the; “a British band” = salah satu band.'),
      ]),
      pickGroup('G02', 'B', 'Countable / uncountable & plural – pilih jawaban yang benar.', [
        pick('G02', 6, '(Family) My grandparents gave me some useful ___.', ['advice', 'advices'], 0, '“advice” uncountable, tidak ada bentuk advices.'),
        pick('G02', 7, '(Energy) How ___ electricity does a fridge use per day?', ['many', 'much'], 1, '“electricity” uncountable → much.'),
        pick('G02', 8, '(Language) There are ___ young speakers of Javanese than before.', ['fewer', 'less'], 0, '“speakers” countable → fewer.'),
        pick('G02', 9, '(History) Archaeologists found several ___ and two ___.', ['tooths / knifes', 'teeth / knives', 'teeth / knifes'], 1, 'Plural tidak beraturan: teeth, knives.'),
        pick('G02', 10, '(Fashion) She bought three items of ___.', ['clothing', 'clothings'], 0, '“clothing” uncountable; hitung dengan “items of”.'),
      ]),
      pickGroup('G02', 'C', 'Quantifiers – pilih jawaban yang benar.', [
        pick('G02', 11, '(Water) We should all save ___ water every day.', ['a few', 'a little'], 1, '“water” uncountable → a little.'),
        pick('G02', 12, '(Wildlife) ___ Sumatran tigers remain, so the species is critically endangered.', ['Few', 'A few'], 0, '“Few” bermakna negatif (hampir tidak ada), sesuai “critically endangered”.'),
        pick('G02', 13, '(Advertising) Companies spend ___ of money on adverts.', ['a large number', 'a large amount'], 1, '“money” uncountable → a large amount.'),
      ]),
      rewriteGroup('G02', 'D', 'Koreksi – tulis ulang kalimat yang benar.', [
        fill('G02', 14, '(Banking) Many people in rural areas do not have an access to banks.', 'Many people in rural areas do not have access to banks.', '“access” uncountable, tanpa “an”.'),
        fill('G02', 15, '(Volunteering) She does a voluntary works at a hospital every weekend.', 'She does voluntary work at a hospital every weekend.', '“work” (pekerjaan) uncountable: tanpa “a” dan tanpa -s.'),
      ]),
    ],
    passMark: PASS_MARK,
  },

  // ─────────────────────────── G03 ───────────────────────────
  {
    id: 'G03',
    title: 'Subject–Verb Agreement',
    level: 'beginner',
    topicKey: 'subject_verb_agreement',
    summary: 'Menentukan subjek inti, each/everyone, a number of vs the number of, neither…nor.',
    objectives: ['Menemukan subjek inti dalam kalimat panjang.', 'Menyesuaikan verb dengan subjek tunggal/jamak, termasuk each, everyone, dan neither…nor.', 'Membedakan “a number of” dan “the number of” untuk deskripsi data.'],
    lesson: [
      { heading: 'Cari subjek inti', body: 'Verb menyesuaikan dengan subjek inti, bukan dengan frasa keterangan di antaranya (of…, on…, with…, as well as…).', examples: ['The cost of space missions is high.', 'The solar panels on our roof produce enough power.', 'English, as well as Mandarin, is widely spoken.'] },
      { heading: 'Selalu tunggal', body: 'each (of), every, everyone, everybody, one of + plural, uncountable noun, nama mata pelajaran berakhiran -s (mathematics, economics), jumlah uang/ukuran/waktu.', examples: ['Each of the temples attracts visitors.', 'One of the volunteers has worked here…', 'Two litres of water a day is recommended.'] },
      { heading: 'A number of vs the number of', body: 'a number of + plural = “banyak” → verb jamak. the number of + plural = “jumlahnya” → verb tunggal (sering di Writing Task 1).', examples: ['A number of athletes have failed drug tests.', 'The number of single-parent families has increased.'] },
      { heading: 'There is/are & neither…nor', body: 'Setelah there, verb mengikuti noun sesudahnya. Pada either…or / neither…nor, verb mengikuti subjek yang paling dekat.', examples: ['There are fewer than 400 tigers left.', 'Neither the painting nor the sculptures were damaged.'] },
    ],
    exercises: [
      pickGroup('G03', 'A', 'Pilih bentuk verb yang benar.', [
        pick('G03', 1, '(Space) The cost of space missions ___ extremely high.', ['is', 'are'], 0, 'Subjek inti “the cost” (tunggal).'),
        pick('G03', 2, '(Marine Life) Plastic in the oceans ___ thousands of turtles each year.', ['kill', 'kills'], 1, 'Subjek “plastic” (uncountable → tunggal).'),
        pick('G03', 3, '(Art) Neither the painting nor the sculptures ___ damaged in the fire.', ['was', 'were'], 1, 'Neither…nor: verb mengikuti subjek terdekat (sculptures).'),
        pick('G03', 4, '(Sport) A number of athletes ___ failed drug tests this year.', ['has', 'have'], 1, '“A number of” + plural = banyak → jamak.'),
        pick('G03', 5, '(Family) The number of single-parent families ___ increased.', ['has', 'have'], 0, '“The number of” = jumlahnya → tunggal.'),
        pick('G03', 6, '(Energy) The solar panels on our roof ___ enough power for the house.', ['produce', 'produces'], 0, 'Subjek “the solar panels” (jamak); “on our roof” hanya keterangan.'),
        pick('G03', 7, '(Language) English, as well as Mandarin, ___ widely spoken in Singapore.', ['is', 'are'], 0, 'Subjek inti “English”; “as well as Mandarin” tidak menambah subjek.'),
        pick('G03', 8, '(History) Each of the ancient temples ___ thousands of visitors.', ['attract', 'attracts'], 1, '“Each of” → tunggal.'),
        pick('G03', 9, '(Water) Two litres of water a day ___ recommended for adults.', ['is', 'are'], 0, 'Jumlah/ukuran dianggap satu kesatuan.'),
        pick('G03', 10, '(Wildlife) There ___ fewer than 400 Sumatran tigers left in the wild.', ['is', 'are'], 1, 'Setelah “there”, verb mengikuti noun sesudahnya (tigers).'),
        pick('G03', 11, '(Advertising) Everyone ___ hundreds of adverts every day.', ['see', 'sees'], 1, '“Everyone” tunggal.'),
        pick('G03', 12, '(Education) Mathematics ___ compulsory in all Indonesian schools.', ['is', 'are'], 0, 'Nama mata pelajaran berakhiran -s tetap tunggal.'),
        pick('G03', 13, '(Music) People who listen to music while studying ___ better, according to some studies.', ['concentrate', 'concentrates'], 0, 'Subjek inti “people” (jamak).'),
      ]),
      rewriteGroup('G03', 'B', 'Koreksi – tulis ulang kalimat yang benar.', [
        fill('G03', 14, '(Fashion) The fashion industry produce about 10% of global carbon emissions.', 'The fashion industry produces about 10% of global carbon emissions.', 'Subjek “the fashion industry” tunggal → produces.'),
        fill('G03', 15, '(Volunteering) One of the volunteers have been working here for ten years.', 'One of the volunteers has been working here for ten years.', 'Subjek inti “one” → has.'),
      ]),
    ],
    passMark: PASS_MARK,
  },

  // ─────────────────────────── G04 ───────────────────────────
  {
    id: 'G04',
    title: 'Present Tenses',
    level: 'intermediate',
    topicKey: 'tenses',
    summary: 'Present simple, continuous, perfect, dan perfect continuous; stative verbs.',
    objectives: ['Membedakan present simple dan present continuous sesuai konteks.', 'Memakai present perfect (continuous) dengan since, for, so far, dan in recent years.', 'Menghindari bentuk -ing pada stative verbs.'],
    lesson: [
      { heading: 'Present simple', body: 'Fakta umum/ilmiah, kebiasaan, jadwal. Subjek tunggal + verb-s.', examples: ['Water boils at 100°C.', 'The gallery opens at 9 a.m. every day.'] },
      { heading: 'Present continuous', body: 'Sedang terjadi sekarang (Look!, now), kegiatan sementara (this month), dan tren yang sedang berubah (nowadays, increasingly).', examples: ['Look! The dolphins are jumping.', 'More couples are choosing to have fewer children.'] },
      { heading: 'Present perfect (have/has + V3)', body: 'Pengalaman (ever/never), hasil sampai sekarang (so far), dan periode yang belum selesai (since, for, in recent years). Jangan dipakai dengan waktu lampau spesifik (in 2019, yesterday).', examples: ['She has won three gold medals so far.', 'Mobile banking apps have become popular in recent years.'] },
      { heading: 'Present perfect continuous & stative verbs', body: 'have/has been + V-ing menekankan durasi kegiatan yang masih berlangsung. Stative verbs (want, know, believe, like, own) tidak memakai bentuk -ing.', examples: ['I have been learning English for six years.', 'I want a new jacket. (bukan: I am wanting)'] },
    ],
    exercises: [
      fillGroup('G04', 'A', 'Present simple vs present continuous – isi bentuk verb yang tepat.', [
        pick('G04', 1, '(Space) The Earth ___ round the Sun once a year.', ['goes', 'is going'], 0, 'Fakta ilmiah → present simple.'),
        fill('G04', 2, '(Marine Life) Look! The dolphins ___ (jump) out of the water.', 'are jumping', 'Sedang terjadi sekarang (Look!).'),
        fill('G04', 3, '(Art) The gallery ___ (open) at 9 a.m. every day.', 'opens', 'Jadwal/kebiasaan.'),
        fill('G04', 4, '(Water) Water ___ (boil) at 100°C at sea level.', 'boils', 'Fakta ilmiah.'),
        fill('G04', 5, '(Wildlife) Scientists ___ (study) orangutans in Kalimantan this month.', 'are studying', 'Kegiatan sementara (this month).'),
      ]),
      fillGroup('G04', 'B', 'Present perfect & present perfect continuous – isi bentuk verb yang tepat.', [
        fill('G04', 6, '(Sport) She ___ (win) three gold medals so far.', 'has won', 'Hasil hingga sekarang (so far).'),
        fill('G04', 7, '(Energy) Since 2010, the price of solar panels ___ (fall) dramatically.', 'has fallen', '“Since” + titik waktu → present perfect.'),
        fill('G04', 8, '(Language) I ___ (learn) English for six years, and I’m still learning.', ['have been learning', 'have learned', 'have learnt'], 'Kegiatan yang masih berlangsung (have learned juga diterima).'),
        fill('G04', 9, '(History) This castle ___ (stand) on the hill for over 500 years.', ['has stood', 'has been standing'], 'Durasi hingga sekarang.'),
        fill('G04', 10, '(Advertising) I ___ (never / see) such a clever advert before.', 'have never seen', 'Pengalaman sampai sekarang.'),
      ]),
      fillGroup('G04', 'C', 'Campuran – isi atau pilih bentuk verb yang tepat.', [
        fill('G04', 11, '(Family) Nowadays, more couples ___ (choose) to have fewer children.', 'are choosing', 'Tren yang sedang berubah (nowadays).'),
        pick('G04', 12, '(Banking) Mobile banking apps ___ very popular in recent years.', ['became', 'have become'], 1, '“In recent years” → present perfect.'),
        fill('G04', 13, '(Music) He ___ (play) the guitar since he was ten.', ['has played', 'has been playing'], '“Since” → present perfect (continuous).'),
      ]),
      rewriteGroup('G04', 'D', 'Koreksi – tulis ulang kalimat yang benar.', [
        fill('G04', 14, '(Fashion) I am wanting a new jacket for the winter.', 'I want a new jacket for the winter.', '“want” adalah stative verb, tidak memakai -ing.'),
        fill('G04', 15, '(Volunteering) She volunteers at the animal shelter since 2020.', ['She has volunteered at the animal shelter since 2020.', 'She has been volunteering at the animal shelter since 2020.'], '“Since 2020” → present perfect (continuous).'),
      ]),
    ],
    passMark: PASS_MARK,
  },

  // ─────────────────────────── G05 ───────────────────────────
  {
    id: 'G05',
    title: 'Past & Future Tenses',
    level: 'intermediate',
    topicKey: 'tenses',
    summary: 'Past simple, continuous, perfect (continuous), dan bentuk future; tenses untuk grafik Task 1.',
    objectives: ['Memakai past simple, past continuous, dan past perfect secara tepat.', 'Memilih tenses yang benar untuk data lampau dan proyeksi di Writing Task 1.', 'Membedakan will dan be going to.'],
    lesson: [
      { heading: 'Past simple & past continuous', body: 'Past simple untuk peristiwa selesai dengan waktu lampau jelas (in 1969, last year). Past continuous untuk kegiatan yang sedang berlangsung lalu terpotong peristiwa lain.', examples: ['Neil Armstrong walked on the Moon in 1969.', 'While the divers were exploring the reef, a shark appeared.'] },
      { heading: 'Past perfect (had + V3)', body: 'Peristiwa yang terjadi sebelum peristiwa lampau lain, atau dengan “by + waktu lampau”. Past perfect continuous (had been + V-ing) menekankan durasinya.', examples: ['By the time the police arrived, the thieves had taken the painting.', 'She had been practising for hours before the concert started.'] },
      { heading: 'Tenses untuk grafik', body: 'Data lampau → past simple (rose, fell, peaked). Data proyeksi → will / is expected to / is predicted to.', examples: ['Coal use peaked in 2014 and then declined slightly.', 'By 2030, water demand is expected to rise by 30%.'] },
      { heading: 'Future', body: 'will = prediksi/pendapat atau keputusan spontan. be going to = rencana yang sudah diputuskan atau prediksi berdasarkan bukti.', examples: ['I believe wild tigers will disappear unless we act now.', 'Next year the bank is going to open a new branch.'] },
    ],
    exercises: [
      fillGroup('G05', 'A', 'Past simple, past continuous, past perfect – isi bentuk verb yang tepat.', [
        fill('G05', 1, '(Space) Neil Armstrong ___ (walk) on the Moon in 1969.', 'walked', 'Waktu lampau jelas (1969).'),
        fill('G05', 2, '(Marine Life) While the divers ___ (explore) the reef, a shark appeared.', 'were exploring', 'Kegiatan berlangsung lalu terpotong (appeared).'),
        fill('G05', 3, '(Art) By the time the police arrived, the thieves ___ (take) the painting.', 'had taken', 'Terjadi sebelum peristiwa lampau lain.'),
        fill('G05', 4, '(Sport) Indonesia ___ (host) the Asian Games in 2018.', 'hosted', '2018 → past simple.'),
        fill('G05', 5, '(History) The Second World War ___ (end) in 1945.', 'ended', '1945 → past simple.'),
      ]),
      fillGroup('G05', 'B', 'Tenses untuk grafik (Task 1) – isi bentuk verb yang tepat.', [
        fill('G05', 6, '(Energy) Global coal use ___ (peak) in 2014 and then ___ (decline) slightly.', 'peaked, declined', 'Rangkaian peristiwa lampau.', { blanks: 2 }),
        fill('G05', 7, '(Language) By 2010, the number of English learners worldwide ___ (exceed) one billion.', 'had exceeded', '“By + waktu lampau” → past perfect.'),
        fill('G05', 8, '(Advertising) Spending on online adverts ___ (rise) steadily from 2015 to 2020.', 'rose', 'Periode lampau yang selesai.'),
        fill('G05', 9, '(Family) In 1970, the average Indonesian family ___ (have) five or more children.', 'had', '1970 → past simple.'),
        fill('G05', 10, '(Water) By 2030, global water demand ___ (expect) to rise by around 30%.', 'is expected', 'Prediksi dalam bentuk pasif.'),
      ]),
      fillGroup('G05', 'C', 'Future & past perfect continuous – isi bentuk verb yang tepat.', [
        fill('G05', 11, '(Wildlife) I believe wild tigers ___ (disappear) unless we act now.', 'will disappear', 'Prediksi/pendapat → will.'),
        fill('G05', 12, '(Banking) The bank has already decided: next year it ___ (open) a new branch in Pare.', 'is going to open', 'Rencana yang sudah diputuskan → be going to.'),
        fill('G05', 13, '(Music) She ___ (practise) for hours before the concert started.', ['had been practising', 'had been practicing'], 'Durasi sebelum peristiwa lampau.'),
      ]),
      rewriteGroup('G05', 'D', 'Koreksi – tulis ulang kalimat yang benar.', [
        fill('G05', 14, '(Fashion) In 2019, the company has opened 50 new stores.', 'In 2019, the company opened 50 new stores.', 'Ada waktu lampau spesifik → past simple.'),
        fill('G05', 15, '(Volunteering) Last year, more than 2,000 people volunteer at the festival.', 'Last year, more than 2,000 people volunteered at the festival.', '“Last year” → past simple.'),
      ]),
    ],
    passMark: PASS_MARK,
  },

  // ─────────────────────────── G06 ───────────────────────────
  {
    id: 'G06',
    title: 'Passive Voice',
    level: 'intermediate',
    topicKey: 'passive',
    summary: 'be + V3 di semua tenses, kapan memakai “by”, it is believed that…, pasif untuk diagram proses.',
    objectives: ['Membentuk kalimat pasif di berbagai tenses dan dengan modal.', 'Menentukan kapan “by + pelaku” perlu dipertahankan.', 'Memakai pasif impersonal dan pasif untuk diagram proses.'],
    lesson: [
      { heading: 'Rumus pasif', body: 'Objek kalimat aktif menjadi subjek, verb menjadi be + V3. Tenses ditunjukkan oleh be: is/are done, was/were done, has/have been done, is being done, will be done, must be done.', examples: ['NASA launched the telescope. → The telescope was launched (by NASA).', 'They are building a stadium. → A stadium is being built.'] },
      { heading: 'Kapan memakai “by”', body: 'Hapus pelaku bila tidak penting atau sudah jelas (people, someone, they). Pertahankan bila informasinya penting.', examples: ['More than 700 languages are spoken in Indonesia.', 'This fort was built by the Dutch.'] },
      { heading: 'Pasif impersonal', body: 'Untuk pendapat umum yang hati-hati: It is believed/thought/estimated that… atau Subjek + is believed to be…', examples: ['It is believed that the Javan tiger is extinct.', 'The Javan tiger is believed to be extinct.'] },
      { heading: 'Pasif untuk diagram proses (Task 1)', body: 'Proses produksi hampir selalu ditulis dalam present simple passive.', examples: ['First, the advert is designed by a creative team.', 'The cotton is then grown and harvested.'] },
    ],
    exercises: [
      rewriteGroup('G06', 'A', 'Ubah ke kalimat pasif.', [
        fill('G06', 1, '(Space) NASA launched the James Webb telescope in 2021.', ['The James Webb telescope was launched by NASA in 2021.', 'The James Webb telescope was launched in 2021.', 'The James Webb telescope was launched in 2021 by NASA.'], 'Past simple → was launched.'),
        fill('G06', 2, '(Marine Life) Fishermen catch millions of sharks every year.', ['Millions of sharks are caught every year.', 'Millions of sharks are caught by fishermen every year.', 'Millions of sharks are caught every year by fishermen.'], 'Present simple → are caught (by fishermen bisa dihapus).'),
        fill('G06', 3, '(Art) Someone has stolen a famous painting from the museum.', 'A famous painting has been stolen from the museum.', 'Present perfect → has been stolen.'),
        fill('G06', 4, '(Sport) They are building a new stadium in the city centre.', 'A new stadium is being built in the city centre.', 'Present continuous → is being built.'),
        fill('G06', 5, '(Family) Grandparents often look after young children in Indonesia.', ['Young children are often looked after by grandparents in Indonesia.', 'In Indonesia, young children are often looked after by grandparents.'], 'Phrasal verb tetap utuh: are looked after.'),
        fill('G06', 6, '(Energy) The government will close the old coal plant next year.', 'The old coal plant will be closed next year.', 'Future → will be closed.'),
        fill('G06', 7, '(Language) People speak more than 700 languages in Indonesia.', 'More than 700 languages are spoken in Indonesia.', '“People” tidak penting → hapus.'),
        fill('G06', 8, '(History) The Dutch built this fort in the 17th century.', ['This fort was built by the Dutch in the 17th century.', 'This fort was built in the 17th century by the Dutch.'], '“by the Dutch” dipertahankan karena penting.'),
        fill('G06', 9, '(Water) We must protect rivers from industrial pollution.', 'Rivers must be protected from industrial pollution.', 'Modal → must be + V3.'),
        fill('G06', 10, '(Wildlife) People believe that the Javan tiger is extinct. (mulai dengan “It” atau “The Javan tiger”)', ['It is believed that the Javan tiger is extinct.', 'The Javan tiger is believed to be extinct.'], 'Pasif impersonal.'),
      ]),
      fillGroup('G06', 'B', 'Isi dengan bentuk pasif yang tepat.', [
        fill('G06', 11, '(Advertising) First, the advert ___ (design) by a creative team. (process)', 'is designed', 'Diagram proses → present simple passive.'),
        fill('G06', 12, '(Banking) Customers’ details ___ (check) before a loan is approved.', 'are checked', 'Subjek jamak → are checked.'),
        fill('G06', 13, '(Music) The song ___ (download) over a million times since its release.', 'has been downloaded', '“Since” → present perfect passive.'),
      ]),
      rewriteGroup('G06', 'C', 'Koreksi – tulis ulang kalimat yang benar.', [
        fill('G06', 14, '(Fashion) Most of the cotton is grow in India and China.', 'Most of the cotton is grown in India and China.', 'Pasif = be + V3 (grown).'),
        fill('G06', 15, '(Volunteering) The volunteers were gave free meals after the event.', 'The volunteers were given free meals after the event.', 'V3 dari give = given.'),
      ]),
    ],
    passMark: PASS_MARK,
  },

  // ─────────────────────────── G07 ───────────────────────────
  {
    id: 'G07',
    title: 'Modal Verbs & Hedging',
    level: 'upper_intermediate',
    topicKey: 'modals',
    summary: 'must, mustn’t, don’t have to, should, could, may; hedging agar klaim akademik lebih hati-hati.',
    objectives: ['Membedakan must, mustn’t, don’t have to, should, dan have to.', 'Mengungkapkan kemungkinan dengan may, might, could.', 'Menulis klaim akademik yang hati-hati (hedging) tanpa hedging ganda.'],
    lesson: [
      { heading: 'Keharusan dan larangan', body: 'must / have to = wajib. mustn’t = dilarang. don’t have to = tidak wajib. should / ought to = saran. Modal selalu diikuti verb dasar tanpa “to” (kecuali ought to).', examples: ['Visitors mustn’t touch the paintings.', 'Students don’t have to join a club.', 'Advertising should be banned near schools.'] },
      { heading: 'Kemungkinan', body: 'must = hampir pasti. may / might / could = mungkin. may not = mungkin tidak. can = kemampuan atau kemungkinan umum.', examples: ['Overfishing could lead to the collapse of fish stocks.', 'The pyramids may not have been built by slaves.'] },
      { heading: 'Hedging di Writing Task 2', body: 'Hindari klaim mutlak. Gunakan may/can/could, tend to, is likely to, it is possible that, some evidence suggests. Cukup satu penanda hedging per klaim.', examples: ['Solar power is likely to replace coal in the future.', 'Bilingual children tend to perform better in some cognitive tasks.', 'Volunteering can reduce stress.'] },
    ],
    exercises: [
      pickGroup('G07', 'A', 'Pilih modal yang tepat.', [
        pick('G07', 1, '(Space) Astronauts ___ exercise every day in space to keep their muscles strong.', ['must', 'might'], 0, 'Keharusan → must.'),
        pick('G07', 2, '(Marine Life) Overfishing ___ lead to the collapse of fish stocks.', ['could', 'must'], 0, 'Kemungkinan → could (must terlalu kuat).'),
        pick('G07', 3, '(Art) Visitors ___ touch the paintings – it is forbidden.', ['mustn’t', 'don’t have to'], 0, 'Larangan → mustn’t.'),
        pick('G07', 4, '(Sport) Students ___ join a sports club, but it is recommended.', ['don’t have to', 'mustn’t'], 0, 'Tidak wajib → don’t have to.'),
        pick('G07', 5, '(Water) In some regions, people ___ walk for hours to get water.', ['have to', 'should'], 0, 'Keharusan karena keadaan → have to.'),
      ]),
      rewriteGroup('G07', 'B', 'Hedging – tulis ulang agar klaimnya lebih hati-hati.', [
        fill('G07', 6, '(Energy) Solar power will replace coal.', ['Solar power is likely to replace coal in the future.', 'Solar power may replace coal in the future.', 'Solar power is likely to replace coal.', 'Solar power may replace coal.', 'Solar power could replace coal.'], 'Contoh: is likely to / may replace coal (in the future).'),
        fill('G07', 7, '(Language) Bilingual children are smarter than monolingual children.', ['Bilingual children tend to perform better in some cognitive tasks.', 'Bilingual children tend to perform better than monolingual children in some cognitive tasks.'], 'Contoh: tend to perform better in some cognitive tasks.'),
        fill('G07', 8, '(Music) Music improves concentration.', ['Music can improve concentration.', 'Music may improve concentration.'], 'Contoh: Music can/may improve concentration.'),
      ]),
      pickGroup('G07', 'C', 'Pilih jawaban yang tepat.', [
        pick('G07', 9, '(History) The pyramids ___ have been built by slaves; new evidence suggests paid workers built them.', ['may not', 'must'], 0, '“may not” = mungkin tidak.'),
        pick('G07', 10, '(Wildlife) Governments ___ ban the trade in ivory.', ['ought to', 'ought'], 0, '“ought” selalu diikuti “to”.'),
      ]),
      rewriteGroup('G07', 'D', 'Koreksi – tulis ulang kalimat yang benar.', [
        fill('G07', 11, '(Advertising) Advertising should to be banned near schools.', 'Advertising should be banned near schools.', 'Modal + verb dasar tanpa “to”.'),
        fill('G07', 12, '(Banking) Nowadays, people can to pay with their phones.', 'Nowadays, people can pay with their phones.', 'can + verb dasar.'),
        fill('G07', 13, '(Family) Parents would spend more time with their children. (maksud: saran)', 'Parents should spend more time with their children.', 'Saran memakai should.'),
        fill('G07', 14, '(Fashion) Consumers must to buy fewer clothes.', ['Consumers should buy fewer clothes.', 'Consumers must buy fewer clothes.'], 'must/should + verb dasar.'),
        fill('G07', 15, '(Volunteering) It is possible that volunteering can reduce stress. (double hedging)', ['Volunteering can reduce stress.', 'It is possible that volunteering reduces stress.'], 'Cukup satu penanda hedging.'),
      ]),
    ],
    passMark: PASS_MARK,
  },

  // ─────────────────────────── G08 ───────────────────────────
  {
    id: 'G08',
    title: 'Comparatives & Superlatives',
    level: 'intermediate',
    topicKey: 'comparison',
    summary: '-er/more, -est/most, bentuk tak beraturan, as…as, three times higher, that/those of.',
    objectives: ['Membentuk comparative dan superlative, termasuk bentuk tak beraturan.', 'Memakai struktur perbandingan untuk data (as…as, three times higher than).', 'Membandingkan hal yang setara dengan that of / those of.'],
    lesson: [
      { heading: 'Bentuk dasar', body: 'Adjective pendek: -er / the -est (deep → deeper → the deepest). Adjective panjang: more / the most (controversial). Jangan gabung more + -er. Tak beraturan: good → better → the best, bad → worse → the worst.', examples: ['Jupiter is the largest planet.', 'Fast fashion is cheaper (bukan more cheaper).'] },
      { heading: 'Struktur perbandingan untuk Task 1', body: 'as … as (sama), three times higher than / three times as high as, much/significantly/slightly + comparative, the second most + adjective.', examples: ['Wind power is now as cheap as solar power.', 'Badminton is the second most popular sport.'] },
      { heading: 'Bandingkan hal yang setara', body: 'Gunakan that of (tunggal) / those of (jamak) atau ulangi preposisi agar yang dibandingkan setara.', examples: ['The population of rhinos is lower than that of elephants.', 'The number in 2025 was higher than that in 2020.'] },
      { heading: 'The more…, the more…', body: 'Menunjukkan dua hal yang berubah bersamaan.', examples: ['The more adverts children see, the more snacks they want.'] },
    ],
    exercises: [
      fillGroup('G08', 'A', 'Isi bentuk comparative / superlative.', [
        fill('G08', 1, '(Space) Jupiter is ___ (large) planet in our solar system.', 'the largest', 'Superlative: the largest.'),
        fill('G08', 2, '(Marine Life) The Pacific Ocean is ___ (deep) than the Atlantic.', 'deeper', 'Adjective pendek + -er.'),
        fill('G08', 3, '(Art) Modern art is often ___ (controversial) than classical art.', 'more controversial', 'Adjective panjang memakai more.'),
        fill('G08', 4, '(Family) Families today are ___ (small) than they were fifty years ago.', 'smaller', 'Adjective pendek + -er.'),
        fill('G08', 5, '(History) Prambanan is ___ (old) than most colonial buildings in Java.', 'older', 'Adjective pendek + -er.'),
      ]),
      fillGroup('G08', 'B', 'Struktur perbandingan Task 1.', [
        fill('G08', 6, '(Energy) In some countries, wind power is now ___ (cheap) as solar power. (as…as)', 'as cheap', 'Pola as cheap as.'),
        fill('G08', 7, '(Water) Water use in agriculture is three times ___ (high) than in industry.', 'higher', 'three times higher than.'),
        pick('G08', 8, '(Wildlife) The population of rhinos is much lower than ___ of elephants.', ['that', 'those'], 0, '“that” menggantikan “the population” (tunggal).'),
        pick('G08', 9, '(Advertising) The more adverts children see, ___ snacks they want.', ['the more', 'more'], 0, 'Pola the more…, the more….'),
        fill('G08', 10, '(Banking) Online banking is ___ (good) than queueing at a branch.', 'better', 'Bentuk tak beraturan dari good.'),
      ]),
      fillGroup('G08', 'C', 'Campuran.', [
        fill('G08', 11, '(Language) English spelling is ___ (difficult) than Indonesian spelling.', 'more difficult', 'Adjective panjang memakai more.'),
        fill('G08', 12, '(Music) Loud music is ___ (bad) for concentration than silence.', 'worse', 'Bentuk tak beraturan dari bad.'),
        fill('G08', 13, '(Sport) Badminton is ___ (popular) sport in Indonesia after football. (the second…)', 'the second most popular', 'the second most + adjective.'),
      ]),
      rewriteGroup('G08', 'D', 'Koreksi – tulis ulang kalimat yang benar.', [
        fill('G08', 14, '(Fashion) Fast fashion is more cheaper than designer brands.', 'Fast fashion is cheaper than designer brands.', 'Jangan pakai more + -er.'),
        fill('G08', 15, '(Volunteering) The number of volunteers in 2025 was higher than 2020.', ['The number of volunteers in 2025 was higher than that in 2020.', 'The number of volunteers in 2025 was higher than in 2020.'], 'Bandingkan hal yang setara: than (that) in 2020.'),
      ]),
    ],
    passMark: PASS_MARK,
  },

  // ─────────────────────────── G09 ───────────────────────────
  {
    id: 'G09',
    title: 'Prepositions',
    level: 'intermediate',
    topicKey: 'prepositions',
    summary: 'Preposisi waktu & tempat, preposisi angka di Task 1, dan kata + preposisi.',
    objectives: ['Memilih preposisi waktu dan tempat (at/on/in, since/for).', 'Memakai preposisi angka di Task 1 (from…to, by, at, of, in).', 'Menghafal pasangan kata + preposisi yang umum.'],
    lesson: [
      { heading: 'Waktu dan tempat', body: 'at + jam/titik (at 10 p.m.), on + hari/tanggal (on 5 May), in + bulan/tahun/abad (in the 14th century). in + pulau/kota/negara. since + titik waktu, for + durasi.', examples: ['The rocket was launched at 10 p.m. on 5 May.', 'She has volunteered there for five years.'] },
      { heading: 'Preposisi angka (Task 1)', body: 'rose from X to Y, fell by 20% (selisih), stood at 150 (nilai pada satu titik), a peak of 2 million, an increase in sales (hal yang naik), an increase of 5% (besarnya).', examples: ['Prices rose from 8 cents to 12 cents.', 'The number of branches fell by 20%.'] },
      { heading: 'Kata + preposisi', body: 'Hafalkan sebagai satu paket: depend on, differ from, argue with (someone), obsessed with, interested in, responsible for, on display.', examples: ['Many species depend on coral reefs.', 'Javanese differs from Indonesian.'] },
    ],
    exercises: [
      fillGroup('G09', 'A', 'Preposisi waktu & tempat – isi preposisi yang tepat.', [
        fill('G09', 1, '(Space) The rocket was launched ___ 10 p.m. ___ 5 May.', 'at, on', 'at + jam, on + tanggal.', { blanks: 2 }),
        fill('G09', 2, '(Art) The exhibition is ___ display until the end of June.', 'on', 'on display.'),
        fill('G09', 3, '(History) The city was founded ___ the 14th century.', 'in', 'in + abad.'),
        fill('G09', 4, '(Wildlife) Orangutans are found only ___ Borneo and Sumatra.', 'in', 'in + pulau/negara.'),
        fill('G09', 5, '(Music) He has been playing ___ the band ___ 2015.', 'in, since', 'play in a band; since + titik waktu.', { blanks: 2 }),
      ]),
      fillGroup('G09', 'B', 'Preposisi dalam Task 1.', [
        fill('G09', 6, '(Energy) Electricity prices rose ___ 8 cents ___ 12 cents per unit.', 'from, to', 'from … to ….', { blanks: 2 }),
        fill('G09', 7, '(Water) Water consumption stood ___ 150 litres per person per day.', 'at', 'stood at.'),
        fill('G09', 8, '(Advertising) There was a sharp increase ___ online advertising after 2020.', 'in', 'increase in + hal yang naik.'),
        fill('G09', 9, '(Banking) The number of bank branches fell ___ 20% (selisih penurunan).', 'by', 'by + selisih.'),
        fill('G09', 10, '(Sport) Ticket sales reached a peak ___ 2 million in 2024.', 'of', 'a peak of + angka.'),
      ]),
      fillGroup('G09', 'C', 'Kata + preposisi (collocation).', [
        fill('G09', 11, '(Marine Life) Many species depend ___ coral reefs for food.', 'on', 'depend on.'),
        fill('G09', 12, '(Family) Children often argue ___ their siblings.', 'with', 'argue with someone.'),
        fill('G09', 13, '(Language) Javanese differs ___ Indonesian in many ways.', 'from', 'differ from.'),
      ]),
      rewriteGroup('G09', 'D', 'Koreksi – tulis ulang kalimat yang benar.', [
        fill('G09', 14, '(Fashion) Many young people are obsessed about designer brands.', 'Many young people are obsessed with designer brands.', 'obsessed with.'),
        fill('G09', 15, '(Volunteering) She has volunteered at the shelter during five years.', 'She has volunteered at the shelter for five years.', 'for + durasi.'),
      ]),
    ],
    passMark: PASS_MARK,
  },

  // ─────────────────────────── G10 ───────────────────────────
  {
    id: 'G10',
    title: 'Jenis Kalimat, Konjungsi & Tanda Baca',
    level: 'upper_intermediate',
    topicKey: 'sentence_types',
    summary: 'Phrase, clause, simple/compound/complex sentence, konjungsi, fragment dan comma splice.',
    objectives: ['Membedakan phrase, clause, dan kalimat lengkap.', 'Menyusun kalimat compound dan complex dengan konjungsi yang tepat.', 'Memperbaiki fragment, comma splice, dan tanda baca penghubung.'],
    lesson: [
      { heading: 'Phrase, clause, sentence', body: 'Phrase = kelompok kata tanpa S+V (because of habitat loss). Clause = punya S+V (because the ocean is getting warmer). Kalimat lengkap butuh minimal satu independent clause; dependent clause saja = fragment.', examples: ['Fragment: Because the ocean is getting warmer.', 'Benar: Coral is dying because the ocean is getting warmer.'] },
      { heading: 'Jenis kalimat', body: 'Simple (1 klausa), compound (2 klausa + and/but/so), complex (klausa utama + although/because/while/when…). Band 7 butuh campuran ketiganya.', examples: ['Although space travel is expensive, many countries invest in it.', 'Solar energy is not only clean but also cheap.'] },
      { heading: 'Konjungsi vs preposisi', body: 'although/because/while + klausa (S+V). despite/because of/due to + noun atau V-ing. Jangan pakai although … but sekaligus.', examples: ['Despite living far away, she calls every day.', 'Many animals are endangered because of habitat loss.'] },
      { heading: 'Tanda baca', body: 'However/Therefore/Moreover menghubungkan dua kalimat: pakai titik atau titik koma, lalu koma (…cheap; however, it…). Koma saja di antara dua klausa = comma splice. Beri koma setelah keterangan di awal kalimat.', examples: ['Fast fashion is cheap; however, it harms workers.', 'In 1945, Indonesia declared its independence.'] },
    ],
    exercises: [
      rewriteGroup('G10', 'A', 'Gabungkan kalimat dengan kata dalam kurung.', [
        fill('G10', 1, '(Space) Space travel is expensive. Many countries invest in it. (although)', ['Although space travel is expensive, many countries invest in it.', 'Many countries invest in space travel although it is expensive.'], 'Although + klausa, klausa utama.'),
        fill('G10', 2, '(Energy) Solar energy is clean. It is cheap. (not only… but also)', 'Solar energy is not only clean but also cheap.', 'not only X but also Y.'),
        fill('G10', 3, '(Water) Water is scarce in this region. It must be used carefully. (therefore)', ['Water is scarce in this region. Therefore, it must be used carefully.', 'Water is scarce in this region; therefore, it must be used carefully.'], 'Therefore setelah titik/titik koma, diikuti koma.'),
        fill('G10', 4, '(Advertising) Adverts can be entertaining. They are often misleading. (while)', 'While adverts can be entertaining, they are often misleading.', 'While = kontras.'),
        fill('G10', 5, '(Art) Art classes are important. They develop creativity. (because)', 'Art classes are important because they develop creativity.', 'because + klausa.'),
      ]),
      pickGroup('G10', 'B', 'Pilih konjungsi/penghubung yang tepat.', [
        pick('G10', 6, '(Sport) Football is very popular. ___, match tickets are expensive.', ['However', 'But'], 0, 'Di awal kalimat diikuti koma → However.'),
        pick('G10', 7, '(Language) ___ learning English is hard, millions of people do it.', ['Despite', 'Although'], 1, 'Diikuti klausa (S + V) → Although.'),
        pick('G10', 8, '(Wildlife) Many animals are endangered ___ habitat loss.', ['because', 'because of'], 1, 'Diikuti noun phrase → because of.'),
        pick('G10', 9, '(Music) Music can reduce stress; ___, it can improve sleep quality.', ['moreover', 'however'], 0, 'Menambah poin searah → moreover.'),
        pick('G10', 10, '(Family) ___ living far away, she calls her parents every day.', ['Although', 'Despite'], 1, 'Diikuti V-ing → Despite.'),
      ]),
      rewriteGroup('G10', 'C', 'Perbaiki fragment, comma splice & tanda baca.', [
        fill('G10', 11, '(Marine Life) Because the ocean is getting warmer.', 'Coral is dying because the ocean is getting warmer.', 'Fragment: tambahkan klausa utama.'),
        fill('G10', 12, '(History) In 1945 Indonesia declared its independence.', 'In 1945, Indonesia declared its independence.', 'Koma setelah keterangan di awal kalimat.'),
        fill('G10', 13, '(Banking) For example, mobile banking.', 'Many services are now digital, for example, mobile banking.', 'Fragment: lengkapi dengan klausa utama.'),
        fill('G10', 14, '(Fashion) Fast fashion is cheap, however it harms workers.', ['Fast fashion is cheap; however, it harms workers.', 'Fast fashion is cheap. However, it harms workers.'], 'Comma splice: pakai ; atau titik, lalu koma setelah however.'),
        fill('G10', 15, '(Volunteering) Although volunteering is unpaid, but it is very rewarding.', 'Although volunteering is unpaid, it is very rewarding.', 'Hapus but.'),
      ]),
    ],
    passMark: PASS_MARK,
  },

  // ─────────────────────────── G11 ───────────────────────────
  {
    id: 'G11',
    title: 'Relative Clauses',
    level: 'upper_intermediate',
    topicKey: 'relative_clauses',
    summary: 'who, which, whose, where, when; defining vs non-defining; reduced relative clause.',
    objectives: ['Memilih who/which/whose/where/when dengan tepat.', 'Membedakan defining dan non-defining relative clause beserta komanya.', 'Meringkas relative clause dan memakai “, which” untuk merujuk seluruh klausa.'],
    lesson: [
      { heading: 'Kata penghubung', body: 'who = orang, which = benda, whose = kepemilikan, where = tempat, when = waktu. that dapat menggantikan who/which hanya pada defining clause.', examples: ['The artist whose paintings were stolen gave an interview.', 'This is the stadium where the final was held.'] },
      { heading: 'Defining vs non-defining', body: 'Defining = informasi penting, tanpa koma. Non-defining = informasi tambahan, diapit koma, tidak boleh memakai that.', examples: ['Farmers who waste water should pay more. (hanya petani yang boros)', 'Bali, which is a popular destination, needs volunteers.'] },
      { heading: 'which merujuk seluruh kalimat & reduced clause', body: '“, which” dapat merujuk seluruh klausa sebelumnya. Klausa pasif/aktif dapat diringkas: who are kept → kept, who live → living.', examples: ['Many students listen to music, which helps them relax.', 'Animals kept in zoos often suffer from stress.'] },
      { heading: 'Kesalahan umum', body: 'Jangan mengulang subjek setelah who/which (who they make). Bedakan whose (milik) dan who’s (who is).', examples: ['The workers who make our clothes are paid little.'] },
    ],
    exercises: [
      pickGroup('G11', 'A', 'Pilih who / which / whose / where / when.', [
        pick('G11', 1, '(Space) Astronauts ___ live on the International Space Station carry out experiments.', ['who', 'which', 'whose', 'where'], 0, 'Orang → who.'),
        pick('G11', 2, '(Marine Life) The Great Barrier Reef, ___ lies off the coast of Australia, is bleaching.', ['who', 'which', 'that', 'where'], 1, 'Benda, non-defining (ada koma) → which.'),
        pick('G11', 3, '(Art) The artist ___ paintings were stolen gave an interview yesterday.', ['who', 'which', 'whose', 'who’s'], 2, 'Kepemilikan → whose.'),
        pick('G11', 4, '(Sport) This is the stadium ___ the 2018 Asian Games final was held.', ['which', 'where', 'when', 'whose'], 1, 'Tempat → where.'),
        pick('G11', 5, '(Family) 1998 was the year ___ my parents got married.', ['which', 'where', 'when', 'who'], 2, 'Waktu → when.'),
      ]),
      rewriteGroup('G11', 'B', 'Gabungkan kalimat dengan relative clause.', [
        fill('G11', 6, '(Energy) Wind turbines are being built in many countries. They do not produce emissions. (which – non-defining)', 'Wind turbines, which do not produce emissions, are being built in many countries.', 'Non-defining → diapit koma.'),
        fill('G11', 7, '(Language) Some children learn two languages. They often find it easier to learn a third. (who)', 'Children who learn two languages often find it easier to learn a third.', 'Defining clause, tanpa koma.'),
        fill('G11', 8, '(History) Soekarno was Indonesia’s first president. He proclaimed independence in 1945. (who – non-defining)', 'Soekarno, who proclaimed independence in 1945, was Indonesia’s first president.', 'Non-defining → diapit koma.'),
        fill('G11', 9, '(Music) Many students listen to music while studying. This helps them relax. (which – merujuk seluruh kalimat)', 'Many students listen to music while studying, which helps them relax.', '“, which” merujuk seluruh klausa.'),
        fill('G11', 10, '(Wildlife) Animals are kept in zoos. They often suffer from stress. (reduced relative clause)', 'Animals kept in zoos often suffer from stress.', 'who are kept → kept.'),
      ]),
      pickGroup('G11', 'C', 'Pilih jawaban yang tepat.', [
        pick('G11', 11, '(Water) “Farmers who waste water should pay more.” Perlu koma di sekitar “who waste water”?', ['Tanpa koma (defining)', 'Pakai koma (non-defining)'], 0, 'Defining: hanya petani yang boros air yang harus membayar lebih.'),
        pick('G11', 12, '(Advertising) Adverts ___ target children should be banned.', ['which', 'who'], 0, '“adverts” benda → which.'),
        pick('G11', 13, '(Banking) Customers ___ accounts were hacked received compensation.', ['whose', 'who’s'], 0, 'Kepemilikan → whose (who’s = who is).'),
      ]),
      rewriteGroup('G11', 'D', 'Koreksi – tulis ulang kalimat yang benar.', [
        fill('G11', 14, '(Fashion) The garment workers who they make our clothes are paid very little.', 'The garment workers who make our clothes are paid very little.', 'Hapus “they”.'),
        fill('G11', 15, '(Volunteering) Bali, that is a popular destination, needs volunteers to clean its beaches.', 'Bali, which is a popular destination, needs volunteers to clean its beaches.', '“that” tidak dipakai di non-defining clause.'),
      ]),
    ],
    passMark: PASS_MARK,
  },

  // ─────────────────────────── G12 ───────────────────────────
  {
    id: 'G12',
    title: 'Conditionals',
    level: 'upper_intermediate',
    topicKey: 'conditionals',
    summary: 'Zero, first, second, third conditional, dan unless.',
    objectives: ['Memakai zero dan first conditional serta unless.', 'Membentuk second conditional untuk situasi hipotesis.', 'Membentuk third conditional untuk masa lalu yang tidak terjadi.'],
    lesson: [
      { heading: 'Zero & first conditional', body: 'Zero: If + present, present (fakta umum). First: If + present, will + V1 (kemungkinan nyata di masa depan). Jangan pakai will di klausa if. unless = if … not.', examples: ['Water freezes if the temperature drops below 0°C.', 'If poaching continues, rhinos will become extinct.', 'Unless we switch to renewables, emissions will keep rising.'] },
      { heading: 'Second conditional', body: 'If + past simple, would + V1 (situasi tidak nyata/hipotesis sekarang). Gaya formal: were untuk semua subjek.', examples: ['If museums were free, more people would visit them.', 'If I were you, I would practise every day.'] },
      { heading: 'Third conditional', body: 'If + past perfect, would have + V3 (masa lalu yang tidak terjadi).', examples: ['If he had trained harder, he would have won the race.'] },
    ],
    exercises: [
      fillGroup('G12', 'A', 'Zero & first conditional – isi bentuk verb yang tepat.', [
        fill('G12', 1, '(Space) If an astronaut ___ (stay) in space for months, their bones become weaker. (zero)', 'stays', 'Zero conditional: fakta umum.'),
        fill('G12', 2, '(Water) Water ___ (freeze) if the temperature drops below 0°C.', 'freezes', 'Zero conditional.'),
        fill('G12', 3, '(Marine Life) If we ___ (not stop) overfishing, many species will disappear.', ['do not stop', 'don’t stop', "don't stop"], 'First conditional: if + present.'),
        fill('G12', 4, '(Wildlife) If poaching ___ (continue), rhinos will become extinct in the wild.', 'continues', 'First conditional.'),
        fill('G12', 5, '(Energy) Unless we ___ (switch) to renewables, emissions will keep rising.', 'switch', 'unless + present.'),
      ]),
      fillGroup('G12', 'B', 'Second & third conditional – isi bentuk verb yang tepat.', [
        fill('G12', 6, '(Art) If museums ___ (be) free, more people would visit them.', 'were', 'Second conditional (were untuk semua subjek).'),
        fill('G12', 7, '(Family) If I ___ (have) more time, I would visit my grandparents more often.', 'had', 'Second conditional.'),
        fill('G12', 8, '(Language) If I ___ (be) you, I would practise speaking every day.', 'were', 'Ungkapan saran If I were you.'),
        fill('G12', 9, '(Sport) If he had trained harder, he ___ (win) the race.', 'would have won', 'Third conditional.'),
        fill('G12', 10, '(History) If Indonesia had not been colonised, its history ___ (be) very different.', 'would have been', 'Third conditional.'),
      ]),
      rewriteGroup('G12', 'C', 'Gabungkan kalimat & koreksi.', [
        fill('G12', 11, '(Advertising) Junk food adverts are banned. Children will eat more healthily. (if – first)', 'If junk food adverts are banned, children will eat more healthily.', 'First conditional.'),
        fill('G12', 12, '(Banking) People do not save money. They will have problems when they retire. (unless)', 'Unless people save money, they will have problems when they retire.', 'unless = if … not.'),
        fill('G12', 13, '(Music) She did not practise. She failed the audition. (if – third)', ['If she had practised, she would not have failed the audition.', 'If she had practised, she wouldn’t have failed the audition.', 'If she had practised, she would have passed the audition.'], 'Third conditional.'),
        fill('G12', 14, '(Fashion) Koreksi: If people will buy fewer clothes, there will be less waste.', 'If people buy fewer clothes, there will be less waste.', 'Jangan pakai will di klausa if.'),
        fill('G12', 15, '(Volunteering) Koreksi: If more people volunteered, communities will be stronger.', 'If more people volunteered, communities would be stronger.', 'Second conditional → would.'),
      ]),
    ],
    passMark: PASS_MARK,
  },

  // ─────────────────────────── G13 ───────────────────────────
  {
    id: 'G13',
    title: 'Gerund, Infinitive & Noun Phrases',
    level: 'advanced',
    topicKey: 'gerund_infinitive',
    summary: 'Verb + to-infinitive atau V-ing, setelah preposisi, dan nominalisasi untuk gaya akademik.',
    objectives: ['Memilih to-infinitive atau gerund setelah verb tertentu.', 'Memakai gerund setelah preposisi dan sebagai subjek.', 'Mengubah klausa menjadi noun phrase (nominalisasi) untuk gaya akademik.'],
    lesson: [
      { heading: 'Verb + to-infinitive', body: 'plan, agree, need, decide, hope, want, encourage someone to, It is + adjective + to-infinitive.', examples: ['Several countries plan to send astronauts to Mars.', 'It is important to save energy.'] },
      { heading: 'Verb + V-ing & setelah preposisi', body: 'avoid, enjoy, consider, suggest, look forward to + V-ing. Setelah preposisi (in, by, of, about) selalu V-ing. Gerund dapat menjadi subjek.', examples: ['Divers should avoid touching the coral.', 'I look forward to meeting native speakers.', 'Visiting museums broadens the mind.'] },
      { heading: 'help & noun phrase (nominalisasi)', body: 'help someone (to) do. Nominalisasi mengubah klausa menjadi noun phrase agar lebih ringkas dan akademik: spending increased sharply → the sharp increase in spending.', examples: ['Volunteering helps young people (to) develop new skills.', 'The failure of many banks in 2008 caused a crisis.'] },
    ],
    exercises: [
      pickGroup('G13', 'A', 'Gerund atau infinitive?', [
        pick('G13', 1, '(Space) Several countries plan ___ astronauts to Mars.', ['to send', 'sending'], 0, 'plan + to-infinitive.'),
        pick('G13', 2, '(Marine Life) Divers should avoid ___ the coral.', ['to touch', 'touching'], 1, 'avoid + V-ing.'),
        pick('G13', 3, '(Art) ___ museums broadens the mind.', ['Visit', 'Visiting'], 1, 'Gerund sebagai subjek.'),
        pick('G13', 4, '(Sport) She is interested in ___ a football club.', ['to join', 'joining'], 1, 'Setelah preposisi (in) → V-ing.'),
        pick('G13', 5, '(Family) Parents should encourage their children ___ every day.', ['to read', 'reading'], 0, 'encourage someone to do.'),
        pick('G13', 6, '(Energy) It is important ___ energy at home.', ['to save', 'saving'], 0, 'It is + adjective + to-infinitive.'),
        pick('G13', 7, '(Language) I look forward to ___ native speakers in London.', ['meet', 'meeting'], 1, '“to” di sini preposisi → V-ing.'),
        pick('G13', 8, '(History) Students learn about the past by ___ historical sites.', ['to visit', 'visiting'], 1, 'Setelah preposisi by → V-ing.'),
        pick('G13', 9, '(Water) We need ___ the amount of water we waste.', ['to reduce', 'reducing'], 0, 'need + to-infinitive.'),
        pick('G13', 10, '(Wildlife) The government agreed ___ the forest.', ['to protect', 'protecting'], 0, 'agree + to-infinitive.'),
      ]),
      rewriteGroup('G13', 'B', 'Noun phrase (nominalisasi) & koreksi – tulis kalimat lengkapnya.', [
        fill('G13', 11, '(Advertising) Ubah jadi noun phrase: “Spending on advertising increased sharply.” → The ___ caused…', ['The sharp increase in advertising spending', 'The sharp increase in spending on advertising'], 'Nominalisasi: The sharp increase in advertising spending.'),
        fill('G13', 12, '(Banking) Ubah jadi noun phrase: “Many banks failed in 2008, which caused a crisis.” → The ___ in 2008 caused a crisis.', ['The failure of many banks in 2008 caused a crisis.', 'The failure of many banks'], 'Nominalisasi: The failure of many banks.'),
        fill('G13', 13, '(Music) Ubah dengan gerund sebagai subjek: “Students who listen to calm music concentrate better.” → ___ helps students concentrate.', ['Listening to calm music helps students concentrate.', 'Listening to calm music'], 'Gerund sebagai subjek.'),
        fill('G13', 14, '(Fashion) Koreksi: Many people enjoy to buy new clothes online.', 'Many people enjoy buying new clothes online.', 'enjoy + V-ing.'),
        fill('G13', 15, '(Volunteering) Koreksi: Volunteering helps young people developing new skills.', ['Volunteering helps young people develop new skills.', 'Volunteering helps young people to develop new skills.'], 'help someone (to) do.'),
      ]),
    ],
    passMark: PASS_MARK,
  },
];

export default grammarModules;
