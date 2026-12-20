/**
 * Materi Speaking (dari Drive "S01 – Pengenalan Speaking" dan "S06 – Mock Speaking Test & Frasa Berguna")
 * dan checklist penilaian diri 4 kriteria.
 */
export const speakingLessons = [
  {
    id: 'S-LS-INTRO',
    title: 'Format Speaking dan 4 Kriteria Penilaian',
    level: 'beginner',
    source: { kind: 'drive', title: 'S01 – Pengenalan Speaking dan Kriteria Penilaian' },
    objectives: ['Mengetahui susunan dan durasi Part 1, 2 dan 3', 'Memahami 4 kriteria penilaian Speaking', 'Membedakan mitos dan fakta tentang tes Speaking'],
    sections: [
      { heading: 'Format (11–14 menit, tatap muka, direkam)', body: 'Part 1 (4–5 menit): pertanyaan pendek tentang diri Anda. Part 2 (3–4 menit): kartu topik, **1 menit persiapan** (boleh mencatat), lalu bicara **1–2 menit** tanpa interupsi. Part 3 (4–5 menit): diskusi lebih abstrak terkait topik Part 2.', examples: [] },
      { heading: 'Mitos dan fakta', body: 'Yang dinilai **kejelasan**, bukan aksen British/American. Ini tes bahasa, bukan tes kejujuran, jadi boleh mengarang cerita yang lebih mudah diceritakan. Kata yang **tepat dan alami** lebih baik daripada kata sulit yang salah. Jawaban "Yes/No" saja menurunkan Fluency, jadi kembangkan jawaban.', examples: ['Sorry, could you repeat the question, please?'] },
      { heading: 'Ungkapan penyelamat', body: 'Pakai saat butuh waktu berpikir atau lupa kata. Hindari diam lama, "eee…" panjang, dan menerjemahkan kata per kata dari Bahasa Indonesia.', examples: ["That's an interesting question. Let me think…", "I've never really thought about that before, but I'd say…", 'Well, it depends. On the one hand…', 'What I mean is…', "I can't remember the exact word, but it's a kind of…"] },
    ],
    table: {
      head: ['Kriteria (25% masing-masing)', 'Artinya', 'Untuk band 6.5–7'],
      rows: [
        ['Fluency & Coherence', 'Lancar, sedikit jeda panjang, ide tersambung', 'Bicara panjang tanpa usaha berlebihan; penghubung (because, so, on the other hand) alami'],
        ['Lexical Resource', 'Kosakata', 'Cukup luas untuk berbagai topik, ada idiom/collocation, mampu paraphrase saat lupa kata'],
        ['Grammatical Range & Accuracy', 'Variasi dan ketepatan grammar', 'Campuran kalimat sederhana dan kompleks; kesalahan ada tetapi tidak sering'],
        ['Pronunciation', 'Kejelasan, stress, intonasi', 'Mudah dipahami; intonasi dan penekanan kata baik; aksen Indonesia tidak masalah selama jelas'],
      ],
    },
  },
  {
    id: 'S-LS-PART2',
    title: 'Strategi Part 2: Satu Menit Persiapan, Dua Menit Bicara',
    level: 'intermediate',
    source: { kind: 'original', note: 'Disusun dari pola contoh jawaban Speaking Test 1–4.' },
    objectives: ['Membuat catatan kata kunci dalam 1 menit', 'Menjawab semua poin kartu secara berurutan', 'Memperpanjang jawaban sampai mendekati 2 menit'],
    sections: [
      { heading: 'Catatan 1 menit', body: 'Tulis **kata kunci**, bukan kalimat: satu baris untuk setiap poin di kartu. Tambahkan satu detail konkret (angka, nama tempat, waktu) dan satu perasaan.', examples: ['goal → IELTS 6.5 · set → 3 months ago, scholarship · did → Pare course, schedule, error log · feel → proud, relieved'] },
      { heading: 'Pembuka langsung', body: 'Kalimat pertama langsung menyebut topik. Jangan membaca ulang kartu.', examples: ["I'd like to talk about…", 'The place I\'d like to recommend is…'] },
      { heading: 'Ikuti poin kartu', body: 'Bahas poin sesuai urutan dengan 2–3 kalimat per poin. Poin terakhir ("explain why…") adalah tempat terbaik untuk alasan berlapis.', examples: ['The most obvious reason is… But I\'ve also noticed… And perhaps most importantly…'] },
      { heading: 'Memperpanjang jawaban', body: 'Bila waktu masih ada: bandingkan dulu dan sekarang (past–present–future), tambahkan contoh, atau ceritakan satu momen spesifik. Bila examiner menghentikan Anda di 2 menit, itu normal.', examples: ['Looking back, …', 'If I had the chance, I would…'] },
    ],
  },
  {
    id: 'S-LS-PHRASES',
    title: 'Frasa Berguna dan Idiom Aman',
    level: 'intermediate',
    source: { kind: 'drive', title: 'S06 – Mock Speaking Test dan Frasa Berguna' },
    objectives: ['Memakai frasa pembuka, contoh dan alasan secara alami', 'Memilih idiom yang aman dan tidak berlebihan', 'Bersiap untuk hari ujian'],
    sections: [
      { heading: 'Memulai jawaban', body: 'Hindari mulai dengan "Yes." saja.', examples: ['Well, …', 'Actually, …', 'To be honest, …', "I'd say that…"] },
      { heading: 'Contoh dan alasan', body: 'Setiap jawaban Part 3 idealnya: jawaban langsung → alasan → contoh.', examples: ['For instance, …', 'Take … for example.', 'The main reason is that…', 'This is mainly because…'] },
      { heading: 'Membandingkan, masa lalu, masa depan', body: 'Variasi waktu menunjukkan Grammatical Range.', examples: ['Compared to…', '…is far more … than…', 'When I was younger, I used to…', "I'm hoping to… / In the long run…"] },
      { heading: 'Perasaan dan idiom aman', body: 'Pakai secukupnya dan dalam konteks yang tepat.', examples: ['I was over the moon / absolutely exhausted / It was a real eye-opener.', 'a piece of cake · hit the books · once in a blue moon · keep an eye on · on the go · a blessing in disguise'] },
      { heading: 'Hari ujian', body: 'Pemanasan bicara bahasa Inggris 10 menit sebelumnya. Senyum, kontak mata, bicara cukup keras. Jika examiner memotong, itu bagian dari prosedur.', examples: ['Could you rephrase that, please?'] },
    ],
  },
]

/**
 * Checklist penilaian diri per kriteria Speaking.
 * auto: dinilai dari rekaman/transkrip bila tersedia; bila tidak (mis. browser tanpa Speech-to-Text), item menjadi centang manual.
 * autoOnly: item dihilangkan bila metriknya tidak tersedia.
 * cap: bila tidak terpenuhi, band kriteria dibatasi maksimal nilai ini.
 */
export const speakingChecklist = {
  FC: [
    { id: 'length', text: 'Jawaban cukup panjang (Part 1 ≥ 2 kalimat, Part 2 ≥ 1 menit, Part 3 dikembangkan)', auto: 'length', cap: 5 },
    { id: 'pace', text: 'Kecepatan bicara wajar, tidak terburu-buru atau terlalu lambat', auto: 'pace' },
    { id: 'fillers', text: 'Sedikit "um/uh/eee"', auto: 'fillers' },
    { id: 'pauses', text: 'Jarang diam lama di tengah jawaban', auto: 'pauses' },
    { id: 'linkers', text: 'Ide tersambung dengan penghubung (because, so, on the other hand)', auto: 'linkers' },
  ],
  LR: [
    { id: 'variety', text: 'Kosakata bervariasi, tidak mengulang kata yang sama', auto: 'variety' },
    { id: 'topic', text: 'Memakai kosakata khusus topik' },
    { id: 'paraphrase', text: 'Bisa paraphrase saat lupa kata' },
    { id: 'idiom', text: 'Ada collocation/idiom yang alami' },
  ],
  GRA: [
    { id: 'grammar', text: 'Sedikit kesalahan grammar umum', auto: 'grammar' },
    { id: 'complex', text: 'Ada kalimat kompleks (because, which, if, although)' },
    { id: 'tenses', text: 'Tenses tepat (masa lalu, sekarang, masa depan)' },
  ],
  P: [
    { id: 'clarity', text: 'Ucapan dikenali dengan baik oleh Speech-to-Text', auto: 'clarity', autoOnly: true },
    { id: 'replay', text: 'Saat diputar ulang, ucapan saya jelas dan mudah dipahami' },
    { id: 'stress', text: 'Intonasi naik-turun dan penekanan kata tepat, tidak datar' },
    { id: 'endings', text: 'Akhiran kata (-s, -ed) terdengar' },
  ],
}
