/**
 * listeningQuestions.js
 * Hierarki: Test → Section (Part 1–4) → QuestionGroup → Question.
 * Contoh berikut dimigrasikan dari "Listening Full Test 1" (folder Drive IELTS/Listening/Full Test).
 * Audio: salin MP3 dari Drive ke public/audio/listening/ dengan nama di field `audio`.
 */

export const listeningTests = [
  {
    id: 'L-T1',
    title: 'Listening Full Test 1',
    mode: 'full_test', // 'full_test' | 'practice'
    module: 'both',
    level: 'upper_intermediate',
    durationMin: 30,
    transferMin: 10, // waktu memindahkan jawaban (mode kertas)
    source: { kind: 'drive', title: 'Listening Full Test 1', id: '1xwWL3ue2DOxVNI-Uos6f_5CJc81AoUEYzZxGiELfxI0' },
    sections: [
      // ───────────────────────── PART 1 ─────────────────────────
      {
        id: 'L-T1-P1',
        part: 1,
        context: 'Percakapan telepon: seorang perempuan mendaftar sebagai anggota pusat kebugaran.',
        audio: 'audio/listening/test1-part1.mp3',
        transcript: [
          { speaker: 'Speaker A', text: 'Good morning, Riverside Fitness Centre, Emma speaking. How can I help?' },
          { speaker: 'Speaker B', text: 'It’s Sophie Hargreaves.' },
          { speaker: 'Speaker B', text: 'Sure. It’s H, A, R, G, R, E, A, V, E, S.' },
          // …transkrip lengkap disalin dari dokumen Drive
        ],
        groups: [
          {
            id: 'L-T1-P1-G1',
            type: 'completion',
            variant: 'form',
            instruction: 'Complete the form below. Write ONE WORD AND/OR A NUMBER for each answer.',
            wordLimit: { words: 1, number: true },
            answerMode: 'text',
            template: {
              title: 'RIVERSIDE FITNESS CENTRE – NEW MEMBER FORM',
              rows: [
                ['First name', 'Sophie'],
                ['Surname', '{{1}}'],
                ['Address', '41 {{2}} Road, Kingsbridge'],
                ['Date of birth', '3rd {{3}} 1998'],
                ['Occupation', '{{4}}'],
                ['Type of membership', '{{5}}'],
                ['Monthly cost', '£{{6}}'],
              ],
            },
            questions: [
              { id: 'L-T1-Q01', number: 1, prompt: 'Surname', answer: ['Hargreaves'], skillTags: ['spelling'], explanation: 'Nama dieja huruf per huruf: H-A-R-G-R-E-A-V-E-S. Ejaan salah = salah.', evidence: 'It’s H, A, R, G, R, E, A, V, E, S.' },
              { id: 'L-T1-Q02', number: 2, prompt: 'Address: 41 ___ Road', answer: ['Marlow'], skillTags: ['spelling'], explanation: 'Petugas mengonfirmasi ejaan M-A-R-L-O-W.', evidence: 'Is that Marlow, M, A, R, L, O, W?' },
              { id: 'L-T1-Q03', number: 3, prompt: 'Date of birth: 3rd ___ 1998', answer: ['August'], skillTags: ['dates'], explanation: '“The third of August” → isian bulan saja.', evidence: 'The third of August, nineteen ninety-eight.' },
              { id: 'L-T1-Q04', number: 4, prompt: 'Occupation', answer: ['nurse'], explanation: 'Pekerjaan disebut langsung.', evidence: 'I’m a nurse.' },
              { id: 'L-T1-Q05', number: 5, prompt: 'Type of membership', answer: ['Standard'], skillTags: ['distractor'], explanation: 'Gold dan Off-peak disebut lebih dulu tetapi ditolak.', trap: 'Gold (terlalu mahal) dan Off-peak (jam tidak cocok).', evidence: 'OK, I’ll go for Standard, then.' },
              { id: 'L-T1-Q06', number: 6, prompt: 'Monthly cost: £___', answer: ['32', 'thirty-two'], skillTags: ['numbers', 'distractor'], explanation: 'Harga Standard = £32. £45 dan £28 milik paket lain.', trap: '45 (Gold), 28 (Off-peak).' },
            ],
          },
          {
            id: 'L-T1-P1-G2',
            type: 'completion',
            variant: 'note',
            instruction: 'Complete the notes below. Write ONE WORD AND/OR A NUMBER for each answer.',
            wordLimit: { words: 1, number: true },
            answerMode: 'text',
            template: {
              title: 'Notes',
              lines: [
                'Would like to join the {{7}} class on Tuesday evenings',
                'Has an old {{8}} injury – inform instructors',
                'Entitled to a free fitness {{9}} with a personal trainer',
                'Locker key deposit: £{{10}}',
              ],
            },
            questions: [
              { id: 'L-T1-Q07', number: 7, answer: ['yoga'], skillTags: ['distractor'], explanation: 'Pilates penuh, ia beralih ke yoga.', trap: 'Pilates' },
              { id: 'L-T1-Q08', number: 8, answer: ['knee'], skillTags: ['distractor'], explanation: 'Masalah punggung sudah sembuh; yang masih mengganggu adalah lutut.', trap: 'back' },
              { id: 'L-T1-Q09', number: 9, answer: ['assessment'], skillTags: ['spelling'], explanation: '“Not exactly [a training session]. It’s a fitness assessment.”', trap: 'session / training' },
              { id: 'L-T1-Q10', number: 10, answer: ['5', 'five'], skillTags: ['numbers', 'distractor'], explanation: '£10 adalah biaya di gym lama; di sini hanya £5.', trap: '10' },
            ],
          },
        ],
      },

      // ───────────────────────── PART 2 ─────────────────────────
      {
        id: 'L-T1-P2',
        part: 2,
        context: 'Monolog: panitia menjelaskan Woodhill Community Festival kepada relawan.',
        audio: 'audio/listening/test1-part2.mp3',
        groups: [
          {
            id: 'L-T1-P2-G1',
            type: 'mcq',
            instruction: 'Choose the correct letter, A, B or C.',
            questions: [
              {
                id: 'L-T1-Q11', number: 11, prompt: 'This year the festival will take place',
                options: [{ key: 'A', text: 'in Woodhill Park.' }, { key: 'B', text: 'on the school field.' }, { key: 'C', text: 'in the town square.' }],
                answer: ['B'], explanation: 'Taman banjir dan alun-alun terlalu kecil, jadi dipindah ke lapangan sekolah.', trap: 'A (lokasi 10 tahun terakhir), C (dipertimbangkan lalu ditolak).',
              },
              {
                id: 'L-T1-Q12', number: 12, prompt: 'What is the main aim of the festival?',
                options: [{ key: 'A', text: 'to raise money for the library' }, { key: 'B', text: 'to bring together new and long-term residents' }, { key: 'C', text: 'to promote local businesses' }],
                answer: ['B'], skillTags: ['paraphrase'], explanation: '“help those newcomers get to know people who’ve lived here all their lives” = new and long-term residents.',
              },
              {
                id: 'L-T1-Q13', number: 13, prompt: 'What does the speaker say about tickets?',
                options: [{ key: 'A', text: 'Children under 12 do not have to pay.' }, { key: 'B', text: 'They must be bought in advance.' }, { key: 'C', text: 'They are cheaper online.' }],
                answer: ['A'], explanation: '“children under twelve get in free”. Penjualan online dibatalkan.', trap: 'C',
              },
              {
                id: 'L-T1-Q14', number: 14, prompt: 'Volunteers are most urgently needed to help with',
                options: [{ key: 'A', text: 'car parking.' }, { key: 'B', text: 'cleaning up.' }, { key: 'C', text: 'first aid.' }],
                answer: ['A'], explanation: '“What we’re really short of is people to help with parking.”',
              },
            ],
          },
          {
            id: 'L-T1-P2-G2',
            type: 'labelling',
            variant: 'map',
            instruction: 'Label the map below. Write the correct letter, A–H, next to Questions 15–20.',
            answerMode: 'letter',
            options: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].map((k) => ({ key: k, text: k })),
            allowReuse: false,
            image: {
              src: 'images/listening/test1-woodhill-map.svg', // perlu dibuat (belum ada di Drive)
              alt: 'Peta lapangan festival: gerbang di bawah, gedung sekolah di atas.',
              // koordinat dalam persen (0–100) untuk menaruh huruf di atas gambar
              hotspots: [
                { key: 'A', x: 30, y: 90 }, { key: 'B', x: 62, y: 88 }, { key: 'C', x: 10, y: 50 },
                { key: 'D', x: 50, y: 50 }, { key: 'E', x: 88, y: 60 }, { key: 'F', x: 8, y: 12 },
                { key: 'G', x: 50, y: 12 }, { key: 'H', x: 92, y: 12 },
              ],
            },
            questions: [
              { id: 'L-T1-Q15', number: 15, prompt: 'Food stalls', answer: ['D'], explanation: 'Lurus dari gerbang, lewat pohon oak, di tengah lapangan.' },
              { id: 'L-T1-Q16', number: 16, prompt: 'Music stage', answer: ['G'], explanation: 'Di atas tengah, membelakangi gedung sekolah.' },
              { id: 'L-T1-Q17', number: 17, prompt: 'Craft tent', answer: ['C'], explanation: 'Sisi kiri, setengah jalan ke atas, dekat pagar tanaman.' },
              { id: 'L-T1-Q18', number: 18, prompt: 'First aid', answer: ['B'], explanation: 'Langsung di kanan setelah masuk gerbang.' },
              { id: 'L-T1-Q19', number: 19, prompt: 'Lost children point', answer: ['H'], explanation: 'Pojok kanan atas, dekat pintu samping sekolah.' },
              { id: 'L-T1-Q20', number: 20, prompt: 'Toilets', answer: ['F'], trap: 'A (lokasi toilet tahun lalu)', explanation: 'Tahun ini memakai toilet sekolah, pintu pojok kiri atas.' },
            ],
          },
        ],
      },

      // ───────────────────────── PART 3 ─────────────────────────
      {
        id: 'L-T1-P3',
        part: 3,
        context: 'Diskusi dua mahasiswa (Liam & Priya) tentang presentasi urban farming.',
        audio: 'audio/listening/test1-part3.mp3',
        groups: [
          {
            id: 'L-T1-P3-G1',
            type: 'mcq',
            instruction: 'Choose the correct letter, A, B or C.',
            questions: [
              { id: 'L-T1-Q21', number: 21, prompt: 'Why did Liam and Priya choose urban farming as their topic?', options: [{ key: 'A', text: 'One of them has personal experience of it.' }, { key: 'B', text: 'Their tutor recommended it.' }, { key: 'C', text: 'A lot of research is available on it.' }], answer: ['A'], trap: 'B (tutor menyarankan energi terbarukan)', explanation: 'Priya membantu kakeknya bertani di atap rumah di Mumbai.' },
              { id: 'L-T1-Q22', number: 22, prompt: 'What was the problem with the first source they found?', options: [{ key: 'A', text: 'It was out of date.' }, { key: 'B', text: 'It was too short.' }, { key: 'C', text: 'It focused on only one country.' }], answer: ['A'], trap: 'C (“not necessarily a problem”)', explanation: 'Terbit 2005, “so much has changed since then”.' },
              { id: 'L-T1-Q23', number: 23, prompt: 'What surprised Priya most about the rooftop farm in Singapore?', options: [{ key: 'A', text: 'how little it cost' }, { key: 'B', text: 'how much food it produced' }, { key: 'C', text: 'how many volunteers it had' }], answer: ['B'], explanation: '“What amazed me was the amount it produces.”' },
              { id: 'L-T1-Q24', number: 24, prompt: 'The students agree to begin their presentation with', options: [{ key: 'A', text: 'a short video.' }, { key: 'B', text: 'a question to the audience.' }, { key: 'C', text: 'some statistics.' }], answer: ['B'], trap: 'A dan C diusulkan lalu ditolak.', explanation: 'Keduanya setuju membuka dengan pertanyaan kepada audiens.' },
              { id: 'L-T1-Q25', number: 25, prompt: 'Who will prepare the slides?', options: [{ key: 'A', text: 'Liam' }, { key: 'B', text: 'Priya' }, { key: 'C', text: 'both students' }], answer: ['A'], explanation: '“Don’t worry, I’ll make the slides.” (Liam)' },
            ],
          },
          {
            id: 'L-T1-P3-G2',
            type: 'matching',
            variant: 'features',
            instruction: 'What comment do the students make about each type of urban farming? Choose FIVE answers from the box and write the correct letter, A–G, next to Questions 26–30.',
            allowReuse: false,
            options: [
              { key: 'A', text: 'expensive to set up' }, { key: 'B', text: 'popular with schools' },
              { key: 'C', text: 'strengthens community ties' }, { key: 'D', text: 'uses less water' },
              { key: 'E', text: 'easy to do at home' }, { key: 'F', text: 'requires specialist staff' },
              { key: 'G', text: 'too noisy for residential areas' },
            ],
            questions: [
              { id: 'L-T1-Q26', number: 26, prompt: 'rooftop gardens', answer: ['B'], explanation: 'Minimal enam sekolah di kota mereka punya rooftop garden.' },
              { id: 'L-T1-Q27', number: 27, prompt: 'vertical farms', answer: ['A'], trap: 'F (ternyata sebagian besar otomatis)', explanation: '“The real barrier is the initial investment.”' },
              { id: 'L-T1-Q28', number: 28, prompt: 'hydroponics', answer: ['D'], trap: 'E (diragukan pembicara)', explanation: '“needs far less water … up to ninety per cent less”.' },
              { id: 'L-T1-Q29', number: 29, prompt: 'community allotments', answer: ['C'], explanation: '“they bring neighbours together”.' },
              { id: 'L-T1-Q30', number: 30, prompt: 'aquaponics', answer: ['F'], explanation: '“You need someone who really understands fish health and water chemistry.”' },
            ],
          },
        ],
      },

      // ───────────────────────── PART 4 ─────────────────────────
      {
        id: 'L-T1-P4',
        part: 4,
        context: 'Kuliah: sejarah garam.',
        audio: 'audio/listening/test1-part4.mp3',
        groups: [
          {
            id: 'L-T1-P4-G1',
            type: 'completion',
            variant: 'note',
            instruction: 'Complete the notes below. Write ONE WORD ONLY for each answer.',
            wordLimit: { words: 1, number: false },
            answerMode: 'text',
            template: {
              title: 'The History of Salt',
              headings: [
                { text: 'Salt in the ancient world', lines: ['Mainly used to preserve food, especially {{31}}', 'Roman soldiers were sometimes given salt – possible origin of the word {{32}}', 'In ancient China, salt was produced by boiling {{33}}'] },
                { text: 'Methods of production', lines: ['Evaporation ponds rely on the {{34}} and the wind', 'Rock salt is obtained through {{35}}', 'The Wieliczka mine in Poland contains a {{36}} carved out of salt'] },
                { text: 'Salt, trade and politics', lines: ['In 1930, Gandhi led a {{37}} to the sea to protest against the British salt tax', 'The city of Venice grew rich by controlling the salt {{38}}'] },
                { text: 'Salt today', lines: ['Most salt is used not in food but in {{39}}', 'Also spread on roads in winter to prevent {{40}}'] },
              ],
            },
            questions: [
              { id: 'L-T1-Q31', number: 31, answer: ['fish'], explanation: '“the most important use by far was for fish”.', trap: 'meat' },
              { id: 'L-T1-Q32', number: 32, answer: ['salary'], skillTags: ['spelling'], explanation: 'Asal kata “salary”.' },
              { id: 'L-T1-Q33', number: 33, answer: ['seawater', 'sea-water'], explanation: '“boiling seawater in large iron pans”.' },
              { id: 'L-T1-Q34', number: 34, answer: ['sun'], explanation: '“the sun and the wind gradually evaporate the water”.' },
              { id: 'L-T1-Q35', number: 35, answer: ['mining'], explanation: '“extracted by mining, just like coal”.' },
              { id: 'L-T1-Q36', number: 36, answer: ['chapel'], explanation: '“an entire chapel carved out of salt”.' },
              { id: 'L-T1-Q37', number: 37, answer: ['march'], explanation: '“Gandhi led a march of around four hundred kilometres”.' },
              { id: 'L-T1-Q38', number: 38, answer: ['trade'], explanation: '“it controlled the salt trade in the Mediterranean”.' },
              { id: 'L-T1-Q39', number: 39, answer: ['industry'], skillTags: ['paraphrase'], explanation: 'Hanya ±6% dimakan; mayoritas dipakai industri.' },
              { id: 'L-T1-Q40', number: 40, answer: ['ice'], explanation: '“it prevents ice from forming”.' },
            ],
          },
        ],
      },
    ],
  },

  // Contoh mode PRACTICE: set pendek per tipe soal (mis. untuk L06 atau latihan Beginner).
  {
    id: 'L-PR-MCQM-01',
    title: 'Latihan Multiple Choice (pilih dua) – Woodhill Festival',
    mode: 'practice',
    module: 'both',
    level: 'intermediate',
    durationMin: 5,
    source: { kind: 'derived', note: 'Soal baru dari transkrip Listening Full Test 1 Part 2.' },
    sections: [
      {
        id: 'L-PR-MCQM-01-S1',
        part: 2,
        audio: 'audio/listening/test1-part2.mp3',
        audioRange: { startSec: 0, endSec: 150 }, // putar potongan saja
        groups: [
          {
            id: 'L-PR-MCQM-01-G1',
            type: 'mcq_multi',
            choose: 2,
            instruction: 'Choose TWO letters, A–E.',
            questions: [
              {
                id: 'L-PR-MCQM-01-Q1', number: 1, marks: 2,
                prompt: 'Which TWO tasks does the speaker say already have enough people?',
                options: [{ key: 'A', text: 'directing cars' }, { key: 'B', text: 'cleaning up' }, { key: 'C', text: 'first aid' }, { key: 'D', text: 'selling tickets' }, { key: 'E', text: 'setting up stalls' }],
                answer: ['B', 'C'],
                explanation: 'Clean-up sudah banyak relawan dan first aid ditangani ambulans. Yang kurang adalah parkir (A). Setiap huruf benar = 1 poin.',
              },
            ],
          },
        ],
      },
    ],
  },
];

export default listeningTests;
