/**
 * readingQuestions.js
 * Hierarki: Test → Passage → QuestionGroup → Question (sama dengan Listening; `passage` menggantikan `audio`).
 * Contoh Academic dimigrasikan dari "Reading Full Test 1" (Drive IELTS/Reading/Full Test).
 * Teks passage dipotong (…) di contoh ini; saat migrasi salin teks lengkap.
 */

export const readingTests = [
  {
    id: 'R-T1',
    title: 'Reading Full Test 1',
    mode: 'full_test',
    sampleOnly: true, // contoh skema memuat sebagian soal; hapus setelah 40 soal lengkap
    module: 'academic',
    level: 'upper_intermediate',
    durationMin: 60,
    source: { kind: 'drive', title: 'Reading Full Test 1', id: '1yXhCCUravgp9Ga5mTI6eJU9GFx0VInzRHVbLJ8zrGms' },
    passages: [
      // ───────────────────────── PASSAGE 1 ─────────────────────────
      {
        id: 'R-T1-P1',
        number: 1,
        title: 'The Umbrella: A Short History',
        suggestedMin: 17,
        wordCount: 640,
        topicTags: ['history', 'design'],
        paragraphs: [
          { label: null, text: 'The umbrella is so ordinary today that it is easy to forget how long and unusual its history has been. The earliest umbrellas were not designed to keep people dry at all. …' },
          { label: null, text: 'It was the Chinese who are generally credited with making the first waterproof umbrella. …' },
          // …paragraf lainnya
        ],
        groups: [
          {
            id: 'R-T1-P1-G1',
            type: 'tfng',
            instruction: 'Do the following statements agree with the information given in Reading Passage 1? Write TRUE, FALSE or NOT GIVEN.',
            questions: [
              { id: 'R-T1-Q01', number: 1, prompt: 'The first umbrellas were used as protection from the sun.', answer: ['TRUE'], evidence: 'The earliest umbrellas were not designed to keep people dry … protect them from the sun', explanation: 'Teks menyatakan payung awal untuk melindungi dari matahari.' },
              { id: 'R-T1-Q02', number: 2, prompt: 'In some ancient societies, only important people were allowed to use a parasol.', answer: ['TRUE'], skillTags: ['paraphrase'], evidence: 'often restricted to members of the royal family and high officials', explanation: '“restricted to … royal family and high officials” = only important people.' },
              { id: 'R-T1-Q03', number: 3, prompt: 'The Chinese were the first to make an umbrella that could be closed.', answer: ['NOT GIVEN'], trap: 'Yang disebut “credited with” adalah payung tahan air, bukan rangka lipat pertama.', explanation: 'Orang Cina mengembangkan rangka lipat, tetapi tidak dikatakan mereka yang pertama.' },
              { id: 'R-T1-Q04', number: 4, prompt: 'Roman men commonly carried sunshades without criticism.', answer: ['FALSE'], evidence: 'men who used them were sometimes mocked', explanation: 'Bertentangan: laki-laki yang membawa payung diejek.' },
              { id: 'R-T1-Q05', number: 5, prompt: 'Jonas Hanway invented the rain umbrella.', answer: ['FALSE'], explanation: 'Hanway orang pertama yang membawa payung secara rutin di London, bukan penemu.' },
              { id: 'R-T1-Q06', number: 6, prompt: 'Coach drivers objected to umbrellas for financial reasons.', answer: ['TRUE'], skillTags: ['paraphrase'], explanation: 'Sopir khawatir orang tidak lagi membayar coach.' },
              { id: 'R-T1-Q07', number: 7, prompt: 'Some umbrella-sharing schemes failed because people did not give the umbrellas back.', answer: ['TRUE'], evidence: 'several of these have failed because users did not return the umbrellas', explanation: '“did not return” = did not give back.' },
            ],
          },
          {
            id: 'R-T1-P1-G2',
            type: 'completion',
            variant: 'note',
            instruction: 'Complete the notes below. Choose ONE WORD ONLY from the passage for each answer.',
            wordLimit: { words: 1, number: false },
            answerMode: 'text',
            fromPassage: true,
            template: {
              title: 'Development of the umbrella',
              lines: [
                'Early European umbrellas: frame of wood or {{8}}, covered with oiled canvas',
                '1852: Samuel Fox used steel originally made for {{9}}',
                '1928: Hans Haupt created a {{10}} folding umbrella',
                'After WWII: {{11}} replaced cotton and silk',
                'Today: umbrellas difficult to {{12}} because they combine several materials',
                'Some designers now offer {{13}} services',
              ],
            },
            questions: [
              { id: 'R-T1-Q08', number: 8, answer: ['whalebone'], explanation: '“frames were made of wood or whalebone”.' },
              { id: 'R-T1-Q09', number: 9, answer: ['corsets'], skillTags: ['plural'], explanation: 'Harus plural sesuai teks: “women’s corsets”.' },
              { id: 'R-T1-Q10', number: 10, answer: ['compact'], explanation: '“a compact folding umbrella”.' },
              { id: 'R-T1-Q11', number: 11, answer: ['nylon'], explanation: '“Nylon began to replace cotton and silk”.' },
              { id: 'R-T1-Q12', number: 12, answer: ['recycle'], explanation: '“very difficult to recycle”.' },
              { id: 'R-T1-Q13', number: 13, answer: ['repair'], explanation: '“offering repair services”.' },
            ],
          },
        ],
      },

      // ───────────────────────── PASSAGE 2 ─────────────────────────
      {
        id: 'R-T1-P2',
        number: 2,
        title: 'Sleep Across the Animal Kingdom',
        suggestedMin: 20,
        topicTags: ['biology', 'science'],
        paragraphs: [
          { label: 'A', text: 'For a long time, sleep was considered a feature mainly of mammals and birds … even jellyfish, which have no brain at all. …' },
          { label: 'B', text: 'Defining sleep in animals is not straightforward. … known as sleep rebound …' },
          { label: 'C', text: 'Using these criteria, Ravi Nath and his colleagues … studied the upside-down jellyfish Cassiopea in 2017. …' },
          { label: 'D', text: 'The amount of sleep animals need varies enormously. …' },
          { label: 'E', text: 'Some animals have developed remarkable ways of sleeping without losing awareness … unihemispheric sleep …' },
          { label: 'F', text: 'Why, then, do animals sleep at all? Several theories exist. …' },
        ],
        groups: [
          {
            id: 'R-T1-P2-G1',
            type: 'matching_headings',
            instruction: 'Reading Passage 2 has six paragraphs, A–F. Choose the correct heading for each paragraph from the list below.',
            allowReuse: false,
            options: [
              { key: 'i', text: 'Ways of remaining alert while asleep' },
              { key: 'ii', text: 'Possible explanations for why sleep exists' },
              { key: 'iii', text: 'How scientists recognise sleep without asking' },
              { key: 'iv', text: 'Dangers of sleeping in the wild' },
              { key: 'v', text: 'Evidence that sleep may pre-date the brain' },
              { key: 'vi', text: 'Sleep found in unexpected species' },
              { key: 'vii', text: 'Wide differences in sleep requirements' },
              { key: 'viii', text: 'Why humans need more sleep than animals' },
            ],
            questions: [
              { id: 'R-T1-Q14', number: 14, paragraph: 'A', prompt: 'Paragraph A', answer: ['vi'], explanation: 'Tidur ditemukan pada ikan, serangga, bahkan ubur-ubur.' },
              { id: 'R-T1-Q15', number: 15, paragraph: 'B', prompt: 'Paragraph B', answer: ['iii'], explanation: 'Peneliti memakai tanda perilaku karena tidak bisa bertanya pada hewan.' },
              { id: 'R-T1-Q16', number: 16, paragraph: 'C', prompt: 'Paragraph C', answer: ['v'], explanation: '“sleep may have evolved before brains did”.' },
              { id: 'R-T1-Q17', number: 17, paragraph: 'D', prompt: 'Paragraph D', answer: ['vii'], trap: 'iv (predator hanya detail pendukung)', explanation: 'Ide utama: kebutuhan tidur sangat bervariasi.' },
              { id: 'R-T1-Q18', number: 18, paragraph: 'E', prompt: 'Paragraph E', answer: ['i'], explanation: 'Unihemispheric sleep = tetap waspada saat tidur.' },
              { id: 'R-T1-Q19', number: 19, paragraph: 'F', prompt: 'Paragraph F', answer: ['ii'], explanation: 'Beberapa teori fungsi tidur.' },
            ],
          },
          {
            id: 'R-T1-P2-G2',
            type: 'matching',
            variant: 'features',
            instruction: 'Look at the following statements and the list of researchers below. Match each statement with the correct researcher, A, B or C.',
            allowReuse: true,
            options: [{ key: 'A', text: 'Ravi Nath' }, { key: 'B', text: 'Niels Rattenborg' }, { key: 'C', text: 'Maiken Nedergaard' }],
            questions: [
              { id: 'R-T1-Q20', number: 20, prompt: 'Sleep may help the brain to remove waste.', answer: ['C'], explanation: 'Paragraf F: otak membersihkan limbah saat tidur.' },
              { id: 'R-T1-Q21', number: 21, prompt: 'An animal without a brain showed signs of sleep.', answer: ['A'], explanation: 'Paragraf C: ubur-ubur Cassiopea.' },
              { id: 'R-T1-Q22', number: 22, prompt: 'Some birds sleep very little during long flights.', answer: ['B'], explanation: 'Paragraf E: frigatebird tidur <1 jam sehari saat terbang.' },
            ],
          },
          {
            id: 'R-T1-P2-G3',
            type: 'completion',
            variant: 'summary',
            instruction: 'Complete the summary below. Choose NO MORE THAN TWO WORDS from the passage for each answer.',
            wordLimit: { words: 2, number: false },
            answerMode: 'text',
            fromPassage: true,
            template: {
              text: 'To decide whether an animal is sleeping, scientists look for reduced movement, a typical resting {{23}} and a weaker response to stimuli. The most convincing evidence is {{24}}, when an animal rests longer after being kept awake. Large plant-eaters generally sleep less than meat-eaters, possibly because their food is low in energy and because sleep leaves them open to attack by {{25}}. Some dolphins and birds can let only one half of the brain sleep, which is called {{26}} sleep.',
            },
            questions: [
              { id: 'R-T1-Q23', number: 23, answer: ['position'], explanation: '“a typical resting position”.' },
              { id: 'R-T1-Q24', number: 24, answer: ['sleep rebound'], explanation: 'Dua kata, masih dalam batas.' },
              { id: 'R-T1-Q25', number: 25, answer: ['predators'], skillTags: ['plural'], explanation: '“vulnerable to predators”.' },
              { id: 'R-T1-Q26', number: 26, answer: ['unihemispheric'], skillTags: ['spelling'], explanation: 'Istilah dari paragraf E.' },
            ],
          },
        ],
      },

      // ───────────────────────── PASSAGE 3 ─────────────────────────
      {
        id: 'R-T1-P3',
        number: 3,
        title: 'The Paradox of Choice',
        suggestedMin: 23,
        level: 'advanced',
        topicTags: ['psychology', 'economics'],
        paragraphs: [{ label: null, text: 'Modern consumers face a range of options that would have astonished earlier generations. …' }],
        groups: [
          {
            id: 'R-T1-P3-G1',
            type: 'mcq',
            instruction: 'Choose the correct letter, A, B, C or D.',
            questions: [
              { id: 'R-T1-Q27', number: 27, prompt: 'According to conventional economic theory, a large number of options', options: [{ key: 'A', text: 'confuses most consumers.' }, { key: 'B', text: 'benefits consumers because unwanted ones can be ignored.' }, { key: 'C', text: 'is mainly an advantage for businesses.' }, { key: 'D', text: 'reduces the quality of products.' }], answer: ['B'], evidence: 'At worst, extra choices can simply be ignored.', explanation: 'Teori ekonomi konvensional: pilihan tambahan bisa diabaikan.' },
              { id: 'R-T1-Q28', number: 28, prompt: 'In the jam study, the larger display', options: [{ key: 'A', text: 'led to more purchases.' }, { key: 'B', text: 'was ignored by most shoppers.' }, { key: 'C', text: 'attracted more people but resulted in fewer sales.' }, { key: 'D', text: 'was preferred by shoppers who already knew what they wanted.' }], answer: ['C'], explanation: '60% berhenti, tetapi hanya 3% membeli.' },
            ],
          },
          {
            id: 'R-T1-P3-G2',
            type: 'ynng',
            instruction: 'Do the following statements agree with the claims of the writer in Reading Passage 3? Write YES, NO or NOT GIVEN.',
            questions: [
              { id: 'R-T1-Q32', number: 32, prompt: 'The jam study was the first research ever carried out on consumer choice.', answer: ['NOT GIVEN'], explanation: 'Penulis tidak menyebut riset pertama.' },
              { id: 'R-T1-Q33', number: 33, prompt: 'Some businesses benefited from offering fewer products.', answer: ['YES'], explanation: '“several reported increased sales as a result”.' },
              { id: 'R-T1-Q35', number: 35, prompt: 'Setting a default option removes people’s freedom to choose.', answer: ['NO'], evidence: 'without removing anyone’s freedom', explanation: 'Penulis menyatakan sebaliknya.' },
            ],
          },
          {
            id: 'R-T1-P3-G3',
            type: 'matching',
            variant: 'sentence_endings',
            instruction: 'Complete each sentence with the correct ending, A–F, below.',
            allowReuse: false,
            options: [
              { key: 'A', text: 'because people already have clear preferences.' },
              { key: 'B', text: 'because people can imagine a better alternative they rejected.' },
              { key: 'C', text: 'because people do not need to make an active decision.' },
              { key: 'D', text: 'because businesses lower their prices.' },
              { key: 'E', text: 'so even good outcomes may seem disappointing.' },
              { key: 'F', text: 'because the options are easy to compare.' },
            ],
            questions: [
              { id: 'R-T1-Q37', number: 37, prompt: 'Regret is more likely when there are many options', answer: ['B'], explanation: 'Mudah membayangkan pilihan yang ditolak lebih baik.' },
              { id: 'R-T1-Q38', number: 38, prompt: 'Expectations rise with more options', answer: ['E'], explanation: 'Hasil bagus pun terasa mengecewakan.' },
              { id: 'R-T1-Q39', number: 39, prompt: 'A coffee drinker with a favourite brand is not troubled by many options', answer: ['A'], explanation: 'Preferensi sudah jelas.' },
              { id: 'R-T1-Q40', number: 40, prompt: 'Automatic enrolment increases participation in pension plans', answer: ['C'], explanation: 'Default = tidak perlu keputusan aktif.' },
            ],
          },
        ],
      },
    ],
  },

  // Contoh GENERAL TRAINING (konten baru; Drive belum punya materi GT).
  {
    id: 'R-GT-PR-01',
    title: 'GT Section 1 – Community Swimming Pool Notice',
    mode: 'practice',
    module: 'general',
    level: 'beginner',
    durationMin: 8,
    source: { kind: 'original', note: 'Ditulis baru untuk contoh skema.' },
    passages: [
      {
        id: 'R-GT-PR-01-P1',
        number: 1,
        title: 'Westfield Community Pool – Summer Timetable',
        paragraphs: [
          { label: null, text: 'From 1 June the pool opens at 6.30 a.m. on weekdays and 8 a.m. at weekends. Lane swimming for adults only takes place before 9 a.m. Children under eight must be accompanied by an adult in the water. Lockers require a £1 coin, which is returned. The café is closed for refurbishment until 15 July.' },
        ],
        groups: [
          {
            id: 'R-GT-PR-01-G1',
            type: 'tfng',
            instruction: 'Do the following statements agree with the information given in the text? Write TRUE, FALSE or NOT GIVEN.',
            questions: [
              { id: 'R-GT-PR-01-Q1', number: 1, prompt: 'The pool opens earlier on Saturdays than on Mondays.', answer: ['FALSE'], explanation: 'Akhir pekan buka 8 a.m., hari kerja 6.30 a.m.' },
              { id: 'R-GT-PR-01-Q2', number: 2, prompt: 'A seven-year-old may swim without an adult.', answer: ['FALSE'], explanation: 'Anak di bawah delapan tahun wajib didampingi.' },
              { id: 'R-GT-PR-01-Q3', number: 3, prompt: 'Swimming lessons are available for children.', answer: ['NOT GIVEN'], explanation: 'Tidak ada informasi tentang kursus renang.' },
            ],
          },
          {
            id: 'R-GT-PR-01-G2',
            type: 'completion',
            variant: 'short_answer',
            instruction: 'Answer the questions below. Choose NO MORE THAN TWO WORDS AND/OR A NUMBER from the text for each answer.',
            wordLimit: { words: 2, number: true },
            answerMode: 'text',
            questions: [
              { id: 'R-GT-PR-01-Q4', number: 4, prompt: 'What do you need to use a locker?', answer: ['£1 coin', '1 coin', 'a £1 coin'], explanation: '“Lockers require a £1 coin”.' },
              { id: 'R-GT-PR-01-Q5', number: 5, prompt: 'Until what date is the café closed?', answer: ['15 July', 'July 15'], explanation: '“closed for refurbishment until 15 July”.' },
            ],
          },
        ],
      },
    ],
  },

  // Contoh DIAGRAM LABELLING (teks) + SUMMARY dengan kotak kata (huruf).
  {
    id: 'R-PR-DIAG-01',
    title: 'Latihan Diagram Labelling – Rain Umbrella',
    mode: 'practice',
    module: 'academic',
    level: 'intermediate',
    durationMin: 6,
    source: { kind: 'derived', note: 'Dari Reading Full Test 1, Passage 1.' },
    passages: [
      {
        id: 'R-PR-DIAG-01-P1',
        number: 1,
        title: 'The Umbrella: A Short History (cuplikan)',
        paragraphs: [{ label: null, text: 'Early European umbrellas were heavy and awkward. Their frames were made of wood or whalebone and covered with oiled canvas … Samuel Fox designed a frame made of steel ribs. …' }],
        groups: [
          {
            id: 'R-PR-DIAG-01-G1',
            type: 'labelling',
            variant: 'diagram',
            instruction: 'Label the diagram below. Choose ONE WORD ONLY from the passage for each answer.',
            wordLimit: { words: 1, number: false },
            answerMode: 'text',
            image: {
              src: 'images/reading/umbrella-1852.svg',
              alt: 'Payung tahun 1852 dengan rangka dan penutup.',
              hotspots: [{ key: '1', x: 50, y: 20 }, { key: '2', x: 30, y: 45 }],
            },
            questions: [
              { id: 'R-PR-DIAG-01-Q1', number: 1, prompt: 'Covering: oiled ___', hotspot: '1', answer: ['canvas'], explanation: '“covered with oiled canvas”.' },
              { id: 'R-PR-DIAG-01-Q2', number: 2, prompt: 'Ribs made of ___ (after 1852)', hotspot: '2', answer: ['steel'], explanation: '“a frame made of steel ribs”.' },
            ],
          },
          {
            id: 'R-PR-DIAG-01-G2',
            type: 'completion',
            variant: 'summary',
            instruction: 'Complete the summary using the list of words, A–E, below.',
            answerMode: 'letter',
            allowReuse: false,
            options: [{ key: 'A', text: 'lighter' }, { key: 'B', text: 'cheaper' }, { key: 'C', text: 'heavier' }, { key: 'D', text: 'corsets' }, { key: 'E', text: 'coaches' }],
            template: { text: 'Before 1852 umbrellas were {{3}}. Fox used steel intended for {{4}} to make a {{5}} frame.' },
            questions: [
              { id: 'R-PR-DIAG-01-Q3', number: 3, answer: ['C'], explanation: '“heavy and awkward” → heavier.' },
              { id: 'R-PR-DIAG-01-Q4', number: 4, answer: ['D'], explanation: 'Baja untuk korset.' },
              { id: 'R-PR-DIAG-01-Q5', number: 5, answer: ['A'], explanation: '“a much lighter and stronger frame”.' },
            ],
          },
        ],
      },
    ],
  },
];

export default readingTests;
