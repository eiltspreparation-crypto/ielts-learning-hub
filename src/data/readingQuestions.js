/**
 * readingQuestions.js
 * Hierarki: Test → Passage → QuestionGroup → Question (sama dengan Listening; `passage` menggantikan `audio`).
 * Contoh Academic dimigrasikan dari "Reading Full Test 1" (Drive IELTS/Reading/Full Test).
 * Teks passage dipotong (…) di contoh ini; saat migrasi salin teks lengkap.
 */

import readingT2 from './fulltests/reading-t2.js';
import readingT3 from './fulltests/reading-t3.js';
import readingT4 from './fulltests/reading-t4.js';
import readingT5 from './fulltests/reading-t5.js';
import readingT6 from './fulltests/reading-t6.js';
import readingGtT1 from './fulltests/reading-gt-t1.js';
import readingGtT2 from './fulltests/reading-gt-t2.js';

export const readingTests = [
  {
    id: 'R-T1',
    objectives: [
      "Mengerjakan 3 passage Academic (40 soal) dalam 60 menit",
      "Membedakan TRUE/FALSE/NOT GIVEN dan YES/NO/NOT GIVEN",
      "Mencocokkan heading dengan ide utama paragraf",
      "Melengkapi catatan & ringkasan dengan kata persis dari teks",
    ],
    title: 'Reading Full Test 1',
    mode: 'full_test',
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
          { label: null, text: "The umbrella is so ordinary today that it is easy to forget how long and unusual its history has been. The earliest umbrellas were not designed to keep people dry at all. In ancient Egypt, Assyria and China more than 3,000 years ago, large canopies made of palm leaves, feathers or silk were carried over kings and nobles to protect them from the sun. In these societies, shade was a sign of status, and the right to be shaded by a servant holding a parasol was often restricted to members of the royal family and high officials." },
          { label: null, text: "It was the Chinese who are generally credited with making the first waterproof umbrella. According to one account, around the 4th century AD, they began coating paper parasols with wax and lacquer so that they could be used in the rain. The Chinese also developed a collapsible frame made of bamboo, which allowed the umbrella to be opened and closed – a feature that remains essentially unchanged today." },
          { label: null, text: "In Europe, the umbrella had a much more uncertain career. The ancient Greeks and Romans used sunshades, but mainly women carried them, and men who used them were sometimes mocked. After the fall of the Roman Empire, the umbrella largely disappeared from European life for many centuries. It returned in the 16th and 17th centuries, first in Italy and then in France, where small, decorative parasols became fashionable among wealthy women." },
          { label: null, text: "Rain umbrellas took longer to be accepted, particularly in Britain. The traveller and writer Jonas Hanway is often said to have been the first man to carry an umbrella regularly in London, in the 1750s. For around thirty years he was laughed at in the streets. Coach drivers, in particular, insulted him, because they feared that if umbrellas became popular, fewer people would pay for coaches to avoid the rain. By the time Hanway died in 1786, however, the umbrella had become a respectable item for men, and was sometimes even called a “Hanway”." },
          { label: null, text: "Early European umbrellas were heavy and awkward. Their frames were made of wood or whalebone and covered with oiled canvas, and a large umbrella could weigh several kilograms. The key technical breakthrough came in 1852, when the English engineer Samuel Fox designed a frame made of steel ribs. Fox’s company had a supply of steel originally intended for women’s corsets, and he realised it could be used to produce a much lighter and stronger frame. Within a few years, steel-ribbed umbrellas had replaced almost all older types." },
          { label: null, text: "The 20th century brought further changes. In 1928, a German inventor, Hans Haupt, developed a compact folding umbrella that could fit into a bag. Nylon began to replace cotton and silk as a covering material after the Second World War, making umbrellas cheaper and quicker to dry. Mass production, largely in China, meant that by the end of the century umbrellas had become so inexpensive that many people treated them as disposable." },
          { label: null, text: "This has created an environmental problem. Millions of broken umbrellas are thrown away every year, and because they combine metal, plastic and fabric, they are very difficult to recycle. Some designers are now trying to address this by creating umbrellas from a single type of material, or by offering repair services. Others have experimented with umbrella-sharing schemes in cities, similar to bicycle-sharing, although several of these have failed because users did not return the umbrellas." },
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
          { label: 'A', text: "For a long time, sleep was considered a feature mainly of mammals and birds – animals with large, complex brains. Over the past two decades, however, researchers have found sleep-like states in a surprisingly wide range of creatures, including fish, insects and even jellyfish, which have no brain at all. This has led many scientists to conclude that sleep is far older, in evolutionary terms, than previously believed, and that it must serve some very basic biological function." },
          { label: 'B', text: "Defining sleep in animals is not straightforward. Researchers cannot ask a fish whether it feels tired, and they cannot always record brain activity. Instead, they rely on a set of behavioural signs: a period of reduced movement, a typical resting position, a reduced response to stimuli such as light or touch, and – crucially – the fact that if the animal is prevented from resting, it rests longer afterwards to “catch up”. This last feature, known as sleep rebound, is considered strong evidence that a state is genuinely sleep rather than simple inactivity." },
          { label: 'C', text: "Using these criteria, Ravi Nath and his colleagues at the California Institute of Technology studied the upside-down jellyfish Cassiopea in 2017. They found that at night the jellyfish pulsed about a third less often, responded more slowly when they were moved, and pulsed less the following day if they had been disturbed during the night. As jellyfish have a simple nerve net rather than a brain, the study suggested that sleep may have evolved before brains did." },
          { label: 'D', text: "The amount of sleep animals need varies enormously. Brown bats may sleep for up to twenty hours a day, while giraffes in the wild often sleep for less than five hours, usually in very short periods. Large plant-eating animals tend to sleep less than meat-eaters, possibly because they need to spend many hours eating low-energy food and because sleeping makes them vulnerable to predators. However, body size alone does not explain the differences, and some researchers argue that diet, safety and brain size all interact in complex ways." },
          { label: 'E', text: "Some animals have developed remarkable ways of sleeping without losing awareness of their surroundings. Dolphins and many birds can engage in “unihemispheric sleep”, in which one half of the brain sleeps while the other remains awake. Niels Rattenborg, working at the Max Planck Institute in Germany, attached small devices to frigatebirds and discovered that they sleep in flight during journeys lasting several weeks, often with only one half of the brain asleep. In total, however, they slept for less than an hour a day while flying, compared with over twelve hours on land." },
          { label: 'F', text: "Why, then, do animals sleep at all? Several theories exist. One suggests that sleep saves energy. Another proposes that sleep allows the body to repair tissues. A third, supported by research by Maiken Nedergaard at the University of Rochester, holds that during sleep the brain clears away waste products that build up during waking hours. Her team found that in mice, the spaces between brain cells increased by about 60% during sleep, allowing fluid to wash away harmful proteins more efficiently. Most scientists now believe that sleep probably serves several functions rather than just one." },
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
        paragraphs: [
          { label: null, text: "Modern consumers face a range of options that would have astonished earlier generations. A typical large supermarket in the United States stocks over 30,000 different products; an online bookshop offers millions of titles; and streaming services present viewers with thousands of films. Conventional economic theory assumes that this is entirely good news. If people are rational and know what they want, then more options can only increase the likelihood that each person will find something that matches their preferences exactly. At worst, extra choices can simply be ignored." },
          { label: null, text: "In the early 2000s, however, a series of studies challenged this assumption. The best known was conducted by the psychologists Sheena Iyengar and Mark Lepper. In a supermarket in California, they set up a tasting stand offering either six or twenty-four varieties of jam. The larger display attracted more attention: 60% of passing shoppers stopped, compared with 40% at the smaller display. Yet when it came to buying, the pattern was reversed. Only 3% of those who saw twenty-four jams made a purchase, while 30% of those who saw six did so. Iyengar and Lepper concluded that too much choice can be “demotivating”, leading people to avoid making a decision at all." },
          { label: null, text: "The psychologist Barry Schwartz popularised these ideas in his book The Paradox of Choice. Schwartz argued that an abundance of options imposes several hidden costs. First, gathering information about many alternatives takes time and effort. Second, the more options there are, the more likely we are to regret our decision, because it is easy to imagine that one of the rejected options might have been better. Third, a large number of options raises our expectations, so that even a good outcome may feel disappointing. Schwartz also distinguished between two types of decision-makers: “maximisers”, who try to find the best possible option, and “satisficers”, who are content with an option that is good enough. In his research, maximisers often achieved objectively better outcomes – for example, higher starting salaries after graduation – but reported feeling less satisfied with them." },
          { label: null, text: "These findings were widely reported and influenced business practice. Some companies reduced the number of products they offered, and several reported increased sales as a result. Yet the scientific picture has since become more complicated. When other researchers tried to repeat the jam study and similar experiments, they often failed to find the same effect. In 2010, Benjamin Scheibehenne and colleagues combined the results of fifty studies on the topic and found that, on average, the size of the choice set had virtually no effect on people’s satisfaction or willingness to choose. Some studies showed a negative effect of large choice sets, but others showed a positive one." },
          { label: null, text: "How can these contradictory findings be explained? A more recent analysis, published in 2015 by Alexander Chernev and colleagues, suggested that the answer lies in the circumstances of the choice. Large assortments appear to cause problems mainly when certain conditions are present: when the options are complex and difficult to compare, when people do not have clear preferences in advance, when they are under time pressure, and when the decision feels important. A person who knows exactly which brand of coffee they like will not be troubled by a wide selection. Someone choosing a pension plan for the first time, on the other hand, may well find dozens of complicated options overwhelming." },
          { label: null, text: "This more nuanced view has practical implications. Rather than simply cutting the number of options, organisations can make choice easier by organising options into clear categories, providing recommendations, or setting a sensible default that people receive unless they actively choose something else. Research on retirement savings, for instance, has shown that automatically enrolling employees in a reasonable plan, while allowing them to opt out, greatly increases participation without removing anyone’s freedom." },
          { label: null, text: "It would be a mistake, then, to conclude that choice is bad. For most people, the ability to choose is closely linked to a sense of control and well-being. The real lesson of the research may be that the design of choices matters as much as their number." },
        ],
        groups: [
          {
            id: 'R-T1-P3-G1',
            type: 'mcq',
            instruction: 'Choose the correct letter, A, B, C or D.',
            questions: [
              { id: 'R-T1-Q27', number: 27, prompt: 'According to conventional economic theory, a large number of options', options: [{ key: 'A', text: 'confuses most consumers.' }, { key: 'B', text: 'benefits consumers because unwanted ones can be ignored.' }, { key: 'C', text: 'is mainly an advantage for businesses.' }, { key: 'D', text: 'reduces the quality of products.' }], answer: ['B'], evidence: 'At worst, extra choices can simply be ignored.', explanation: 'Teori ekonomi konvensional: pilihan tambahan bisa diabaikan.' },
              { id: 'R-T1-Q28', number: 28, prompt: 'In the jam study, the larger display', options: [{ key: 'A', text: 'led to more purchases.' }, { key: 'B', text: 'was ignored by most shoppers.' }, { key: 'C', text: 'attracted more people but resulted in fewer sales.' }, { key: 'D', text: 'was preferred by shoppers who already knew what they wanted.' }], answer: ['C'], explanation: '60% berhenti, tetapi hanya 3% membeli.' },
              { id: 'R-T1-Q29', number: 29, prompt: 'According to Schwartz, maximisers', options: [{ key: 'A', text: 'are generally happier than satisficers.' }, { key: 'B', text: 'tend to make worse decisions than satisficers.' }, { key: 'C', text: 'may achieve better results but feel less satisfied.' }, { key: 'D', text: 'avoid making decisions altogether.' }], answer: ['C'], evidence: 'maximisers often achieved objectively better outcomes … but reported feeling less satisfied with them', explanation: 'Hasil objektif lebih baik, tetapi kepuasan lebih rendah.' },
              { id: 'R-T1-Q30', number: 30, prompt: 'What did Scheibehenne and colleagues find?', options: [{ key: 'A', text: 'Large choice sets consistently reduce satisfaction.' }, { key: 'B', text: 'Overall, the number of options made little difference.' }, { key: 'C', text: 'The jam study had been carried out incorrectly.' }, { key: 'D', text: 'Large choice sets increase willingness to buy.' }], answer: ['B'], evidence: 'the size of the choice set had virtually no effect', explanation: '“virtually no effect” = made little difference.', trap: 'A (hanya sebagian studi menunjukkan efek negatif)' },
              { id: 'R-T1-Q31', number: 31, prompt: 'The example of the pension plan is used to illustrate', options: [{ key: 'A', text: 'a situation in which many options may be overwhelming.' }, { key: 'B', text: 'the importance of financial education.' }, { key: 'C', text: 'why people prefer familiar brands.' }, { key: 'D', text: 'a decision that can be made quickly.' }], answer: ['A'], evidence: 'may well find dozens of complicated options overwhelming', explanation: 'Contoh situasi kompleks yang membuat banyak pilihan terasa membebani.' },
            ],
          },
          {
            id: 'R-T1-P3-G2',
            type: 'ynng',
            instruction: 'Do the following statements agree with the claims of the writer in Reading Passage 3? Write YES, NO or NOT GIVEN.',
            questions: [
              { id: 'R-T1-Q32', number: 32, prompt: 'The jam study was the first research ever carried out on consumer choice.', answer: ['NOT GIVEN'], explanation: 'Penulis tidak menyebut riset pertama.' },
              { id: 'R-T1-Q33', number: 33, prompt: 'Some businesses benefited from offering fewer products.', answer: ['YES'], explanation: '“several reported increased sales as a result”.' },
              { id: 'R-T1-Q34', number: 34, prompt: 'Later research supported the original findings in every case.', answer: ['NO'], evidence: 'they often failed to find the same effect', explanation: 'Penelitian lanjutan sering gagal menemukan efek yang sama.' },
              { id: 'R-T1-Q35', number: 35, prompt: 'Setting a default option removes people’s freedom to choose.', answer: ['NO'], evidence: 'without removing anyone’s freedom', explanation: 'Penulis menyatakan sebaliknya.' },
              { id: 'R-T1-Q36', number: 36, prompt: 'The way choices are presented is as important as how many there are.', answer: ['YES'], evidence: 'the design of choices matters as much as their number', explanation: '“design … matters as much as their number”.' },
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
    objectives: [
      "Memindai (scanning) informasi praktis pada pengumuman",
      "Menjawab TRUE/FALSE/NOT GIVEN tingkat dasar",
      "Menjawab short answer sesuai batas kata",
    ],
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
    objectives: [
      "Membaca diagram dan mencocokkan label dengan teks",
      "Melengkapi ringkasan dengan memilih dari daftar kata",
    ],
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
        paragraphs: [
          { label: null, text: "Early European umbrellas were heavy and awkward. Their frames were made of wood or whalebone and covered with oiled canvas, and a large umbrella could weigh several kilograms. The key technical breakthrough came in 1852, when the English engineer Samuel Fox designed a frame made of steel ribs. Fox’s company had a supply of steel originally intended for women’s corsets, and he realised it could be used to produce a much lighter and stronger frame. Within a few years, steel-ribbed umbrellas had replaced almost all older types." },
        ],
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

readingTests.push(readingT2, readingT3, readingT4, readingT5, readingT6, readingGtT1, readingGtT2);

export default readingTests;
