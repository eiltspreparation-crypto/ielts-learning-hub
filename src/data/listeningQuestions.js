/**
 * listeningQuestions.js
 * Hierarki: Test → Section (Part 1–4) → QuestionGroup → Question.
 * Contoh berikut dimigrasikan dari "Listening Full Test 1" (folder Drive IELTS/Listening/Full Test).
 * Audio: salin MP3 dari Drive ke public/audio/listening/ dengan nama di field `audio`.
 */

import listeningT2 from './fulltests/listening-t2.js';
import listeningT3 from './fulltests/listening-t3.js';
import listeningT4 from './fulltests/listening-t4.js';
import listeningT5 from './fulltests/listening-t5.js';

export const listeningTests = [
  {
    id: 'L-T1',
    objectives: [
      "Mengerjakan 4 part Listening (40 soal) dalam 30 menit",
      "Menangkap ejaan nama dan angka dengan tepat",
      "Mengenali distractor (jawaban yang dikoreksi pembicara)",
      "Mengikuti arah pada peta dan catatan kuliah",
    ],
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
          { speaker: "Narrator", text: "IELTS Listening practice. Test one. Part one. You will hear a woman phoning a fitness centre to join as a new member. First, you have some time to look at questions one to six." },
          { speaker: "Narrator", text: "Now listen carefully and answer questions one to six." },
          { speaker: "Emma (receptionist)", text: "Good morning, Riverside Fitness Centre, Emma speaking. How can I help?" },
          { speaker: "Sophie", text: "Oh, hello. I’d like to become a member, please. I was told I could register over the phone." },
          { speaker: "Emma (receptionist)", text: "Yes, of course. I just need to take a few details. Could I have your name, please?" },
          { speaker: "Sophie", text: "It’s Sophie Hargreaves." },
          { speaker: "Emma (receptionist)", text: "Could you spell your surname for me?" },
          { speaker: "Sophie", text: "Sure. It’s H, A, R, G, R, E, A, V, E, S." },
          { speaker: "Emma (receptionist)", text: "Thank you. And your address?" },
          { speaker: "Sophie", text: "Forty-one Marlow Road, in Kingsbridge." },
          { speaker: "Emma (receptionist)", text: "Is that Marlow, M, A, R, L, O, W?" },
          { speaker: "Sophie", text: "That’s right." },
          { speaker: "Emma (receptionist)", text: "Lovely. And your date of birth?" },
          { speaker: "Sophie", text: "The third of August, nineteen ninety-eight." },
          { speaker: "Emma (receptionist)", text: "Thanks. And can I ask what you do for a living? We sometimes have discounts for certain professions." },
          { speaker: "Sophie", text: "I’m a nurse. I work at the hospital in town." },
          { speaker: "Emma (receptionist)", text: "Ah, then you might be interested in our shift-worker options. Let me explain the memberships. We have three types. Gold membership gives you access at any time and includes all classes. That’s forty-five pounds a month." },
          { speaker: "Sophie", text: "Hmm, that sounds good, but it’s a bit expensive." },
          { speaker: "Emma (receptionist)", text: "Then there’s Off-peak, which is twenty-eight pounds, but you can only come between ten in the morning and four in the afternoon on weekdays." },
          { speaker: "Sophie", text: "That won’t work, I’m afraid. My shifts change every week, so sometimes I’m working during the day." },
          { speaker: "Emma (receptionist)", text: "In that case, the Standard membership might be best. You can come any time, but some of the more popular classes cost extra." },
          { speaker: "Sophie", text: "How much is that one?" },
          { speaker: "Emma (receptionist)", text: "It’s thirty-two pounds a month." },
          { speaker: "Sophie", text: "OK, I’ll go for Standard, then." },
          { speaker: "Narrator", text: "Before you hear the rest of the conversation, you have some time to look at questions seven to ten." },
          { speaker: "Narrator", text: "Now listen and answer questions seven to ten." },
          { speaker: "Emma (receptionist)", text: "Now, are there any classes you’re particularly interested in?" },
          { speaker: "Sophie", text: "Yes, I was hoping to do Pilates on Tuesday evenings." },
          { speaker: "Emma (receptionist)", text: "I’m sorry, the Tuesday Pilates class is completely full at the moment. But there’s a yoga class at the same time, and there are still a few places." },
          { speaker: "Sophie", text: "Oh, yoga would be fine, actually. I’ve done it before." },
          { speaker: "Emma (receptionist)", text: "Great, I’ll put you down for that. Is there anything our instructors should know about – any health problems or injuries?" },
          { speaker: "Sophie", text: "Well, I had a back problem a few years ago, but that’s completely better now. The thing that still bothers me sometimes is my knee. I injured it playing football at university." },
          { speaker: "Emma (receptionist)", text: "OK, I’ll make a note of that so the instructors are aware. And as a new member, you’re entitled to a free session with one of our personal trainers." },
          { speaker: "Sophie", text: "Oh, is that a training session?" },
          { speaker: "Emma (receptionist)", text: "Not exactly. It’s a fitness assessment. They’ll check things like your heart rate and flexibility and then suggest a programme for you." },
          { speaker: "Sophie", text: "That sounds really useful." },
          { speaker: "Emma (receptionist)", text: "Finally, if you want to use a locker, you’ll need to pay a deposit for the key." },
          { speaker: "Sophie", text: "Is that ten pounds? That’s what my old gym charged." },
          { speaker: "Emma (receptionist)", text: "No, it’s only five pounds here, and you get it back when you return the key." },
          { speaker: "Sophie", text: "Perfect. Thank you so much." },
          { speaker: "Narrator", text: "That is the end of part one. You now have thirty seconds to check your answers to part one." },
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
        transcript: [
          { speaker: "Narrator", text: "Part two. You will hear a man talking to a group of volunteers about a community festival. First, you have some time to look at questions eleven to fourteen." },
          { speaker: "Narrator", text: "Now listen carefully and answer questions eleven to fourteen." },
          { speaker: "Organiser", text: "Good evening, everyone, and thank you all for coming. As most of you know, I’m one of the organisers of the Woodhill Community Festival, and I’m delighted to see so many new faces here tonight." },
          { speaker: "Organiser", text: "Let me start with some important news. For the last ten years, the festival has always been held in Woodhill Park. Unfortunately, after the heavy rain this autumn, parts of the park are still flooded, and the council has told us it won’t be safe. We did consider the town square, but it’s simply too small. So, this year, we’ll be using the field behind Woodhill Secondary School, and the head teacher has very kindly agreed to let us use some of the school facilities as well." },
          { speaker: "Organiser", text: "Now, some people think the festival is mainly a fundraising event. It’s true that last year we made some money for the library, and local businesses certainly benefit from the extra customers. But that’s not really why we started it. Woodhill has grown enormously in the last few years, with hundreds of new families moving into the area, and the main purpose of the festival is to help those newcomers get to know people who’ve lived here all their lives." },
          { speaker: "Organiser", text: "As for tickets, they’ll cost four pounds for adults, and children under twelve get in free. We had planned to sell tickets online at a discount this year, but the website isn’t ready, so you’ll just pay at the gate on the day. There’s no need to book." },
          { speaker: "Organiser", text: "And finally, what we need from you. We have plenty of people for the clean-up at the end of the day, and the local ambulance service is providing trained staff for first aid. What we’re really short of is people to help with parking. Because the school car park is quite small, we’ll need volunteers to direct cars to the overflow area on Mill Lane. If you can help with that, please put your name on the list at the back." },
          { speaker: "Narrator", text: "Before you hear the rest of the talk, you have some time to look at questions fifteen to twenty." },
          { speaker: "Narrator", text: "Now listen and answer questions fifteen to twenty." },
          { speaker: "Organiser", text: "Now, if you look at the map I’ve given you, I’ll explain where everything will be. You’ll see the main gate at the bottom of the map, and the school building along the top." },
          { speaker: "Organiser", text: "As you come through the main gate, immediately on your right, you’ll find the first aid point. We’ve put it there so the ambulance can get in and out easily." },
          { speaker: "Organiser", text: "If you walk straight ahead from the gate, you’ll come to the big oak tree, and just beyond it, right in the middle of the field, are the food stalls. That’s always the busiest area, so we wanted plenty of space around it." },
          { speaker: "Organiser", text: "The music stage will be at the top of the field, in the centre, with its back to the school building. That way, the sound will be directed away from the houses on the left." },
          { speaker: "Organiser", text: "The craft tent will be on the left-hand side of the field, halfway up, next to the hedge." },
          { speaker: "Organiser", text: "Now, last year a few children got separated from their parents, so this year we’re having a special lost children point. That will be in the top right-hand corner, near the school’s side entrance, where it’s a bit quieter." },
          { speaker: "Organiser", text: "And finally, toilets. Last year we had portable toilets by the main gate, on the left, and people complained about the queues blocking the entrance. So this year we’ll be using the school’s own toilets instead. You get to them through the door in the top left-hand corner of the field, beside the building." },
          { speaker: "Organiser", text: "Right, are there any questions so far?" },
          { speaker: "Narrator", text: "That is the end of part two. You now have thirty seconds to check your answers to part two." },
        ],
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
        transcript: [
          { speaker: "Narrator", text: "Part three. You will hear two students, Liam and Priya, discussing a presentation they are preparing on urban farming. First, you have some time to look at questions twenty-one to twenty-five." },
          { speaker: "Narrator", text: "Now listen carefully and answer questions twenty-one to twenty-five." },
          { speaker: "Liam", text: "So, Priya, I think we should finalise the plan for our presentation today." },
          { speaker: "Priya", text: "Good idea. I’m still really happy we chose urban farming." },
          { speaker: "Liam", text: "Me too. Although, to be honest, when Doctor Evans suggested we look at renewable energy, I nearly agreed." },
          { speaker: "Priya", text: "I know, but everyone’s doing renewable energy. And for me, urban farming is personal. My grandfather grew almost all his vegetables on the roof of his flat in Mumbai, and I used to help him every summer." },
          { speaker: "Liam", text: "Right, that’s what convinced me. Even though there isn’t actually that much research on it yet." },
          { speaker: "Priya", text: "True. Speaking of research, what did you think of that first book we found?" },
          { speaker: "Liam", text: "The one about Japan? Well, it only looks at one country, but that’s not necessarily a problem, because the examples are really detailed. The real issue is that it came out in two thousand and five, and so much has changed since then." },
          { speaker: "Priya", text: "Yes, we’ll need more recent sources. Did you read about the rooftop farm in Singapore?" },
          { speaker: "Liam", text: "I did. They said it was quite expensive to build." },
          { speaker: "Priya", text: "It was, but I expected that. What amazed me was the amount it produces. Apparently it supplies vegetables to over a hundred families every week, from a single car park roof!" },
          { speaker: "Liam", text: "That is impressive. And they run it mostly with volunteers, which I suppose keeps costs down." },
          { speaker: "Priya", text: "So, how should we start the presentation? I was thinking of a short video clip." },
          { speaker: "Liam", text: "Hmm, the last group did that and the sound didn’t work. What about opening with some statistics about food imports?" },
          { speaker: "Priya", text: "That might be a bit dry for the start. How about we ask the audience a question, like, how far do you think the food on your plate today has travelled?" },
          { speaker: "Liam", text: "Oh, I like that. It gets people involved straight away. Let’s do that, and we can put the statistics later." },
          { speaker: "Priya", text: "Agreed. Now, the slides. I’m happy to do them, but I have three assignments due next week." },
          { speaker: "Liam", text: "Don’t worry, I’ll make the slides. You did most of the reading, after all." },
          { speaker: "Priya", text: "Thanks, Liam. I’ll check them before the presentation." },
          { speaker: "Narrator", text: "Before you hear the rest of the discussion, you have some time to look at questions twenty-six to thirty." },
          { speaker: "Narrator", text: "Now listen and answer questions twenty-six to thirty." },
          { speaker: "Priya", text: "OK, next we need to say something about each type of urban farming. Let’s start with rooftop gardens." },
          { speaker: "Liam", text: "Well, the interesting thing I found was how many schools have them now. There are at least six in our city alone, and the children seem to love them." },
          { speaker: "Priya", text: "Good point. Then vertical farms. These are the huge indoor buildings with plants stacked on shelves." },
          { speaker: "Liam", text: "Right. I’d assumed you’d need a team of experts to run them, but actually most of it is automated now. The real barrier is the initial investment. Building one costs millions." },
          { speaker: "Priya", text: "OK. Hydroponics next, growing plants in water instead of soil." },
          { speaker: "Liam", text: "Some websites say anyone can easily do it in their kitchen, but I’m not convinced. The kits are quite complicated." },
          { speaker: "Priya", text: "Maybe. But the main advantage, and this is well documented, is that it needs far less water than traditional farming, up to ninety per cent less in some studies." },
          { speaker: "Liam", text: "Then community allotments." },
          { speaker: "Priya", text: "These are the ones I find most appealing. The food they produce isn’t huge, but they bring neighbours together. People who’d never normally speak to each other end up sharing tools and recipes." },
          { speaker: "Liam", text: "And finally, aquaponics, where fish and plants are grown together." },
          { speaker: "Priya", text: "It’s clever, but it seems quite demanding. You can’t just rely on volunteers. You need someone who really understands fish health and water chemistry." },
          { speaker: "Liam", text: "Yes, that came up in every case study. OK, I think we’ve got enough for that section." },
          { speaker: "Narrator", text: "That is the end of part three. You now have thirty seconds to check your answers to part three." },
        ],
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
        transcript: [
          { speaker: "Narrator", text: "Part four. You will hear a lecture about the history of salt. First, you have some time to look at questions thirty-one to forty." },
          { speaker: "Narrator", text: "Now listen carefully and answer questions thirty-one to forty." },
          { speaker: "Lecturer", text: "Good morning, everyone. Today I want to look at a substance that most of us take completely for granted, but which has shaped human history in remarkable ways: salt." },
          { speaker: "Lecturer", text: "Let’s begin with the ancient world. Before refrigeration, the biggest problem people faced was how to stop food from going bad. Salt was the answer. It draws water out of food, which prevents bacteria from growing. Meat was salted, of course, but the most important use by far was for fish, which could then be transported hundreds of kilometres inland." },
          { speaker: "Lecturer", text: "Salt was so valuable that it was sometimes used almost like money. There is a popular story that Roman soldiers were paid in salt, and that this is where the English word salary comes from. Historians argue about whether soldiers really received salt instead of money, but the connection between the words is generally accepted." },
          { speaker: "Lecturer", text: "In ancient China, as early as two thousand years ago, salt was produced by boiling seawater in large iron pans. This required huge amounts of fuel, and so salt production was closely linked to the cutting down of forests." },
          { speaker: "Lecturer", text: "Moving on to methods of production. There are essentially two. The first is evaporation. In hot, dry coastal areas, seawater is let into shallow ponds, and the sun and the wind gradually evaporate the water, leaving the salt behind. This method is still widely used today because, once the ponds are built, the energy is free." },
          { speaker: "Lecturer", text: "The second method is used for rock salt, which formed when ancient seas dried up millions of years ago. This salt is extracted by mining, just like coal. One of the most famous examples is the Wieliczka mine near Krakow in Poland, which operated for over seven hundred years. Visitors today can see not only tunnels and lakes, but even an entire chapel carved out of salt, including the floor, the walls and the chandeliers." },
          { speaker: "Lecturer", text: "Now, because salt was essential, governments quickly realised that it was an easy thing to tax. Salt taxes caused resentment in many countries, and in some cases they became a political symbol. The best-known example is in India. In nineteen thirty, Mahatma Gandhi led a march of around four hundred kilometres to the sea, where he and his followers made their own salt, in protest against the British tax. This was a key moment in the movement for Indian independence." },
          { speaker: "Lecturer", text: "Salt also created great wealth. The city of Venice, for example, became one of the richest in Europe partly because it controlled the salt trade in the Mediterranean, buying salt cheaply and selling it at high prices across the region." },
          { speaker: "Lecturer", text: "Finally, what about salt today? You might assume that most of it ends up on our dinner plates. In fact, only around six per cent of the salt produced globally is eaten. The majority is used in industry, especially in the chemical industry, where it’s needed to make products such as plastics and paper." },
          { speaker: "Lecturer", text: "Another large share is spread on roads during the winter in colder countries. Salt lowers the freezing point of water, so it prevents ice from forming, which makes roads much safer, although it can damage cars and the environment." },
          { speaker: "Lecturer", text: "So, a simple mineral, but one with an extraordinary history. Next week, we’ll look at another everyday substance: sugar." },
          { speaker: "Narrator", text: "That is the end of part four. You now have ten minutes to transfer your answers to the answer sheet. Check your spelling and make sure you have answered every question." },
        ],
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
    objectives: [
      "Memilih DUA jawaban dari lima pilihan",
      "Membedakan informasi yang sudah cukup dan yang masih dibutuhkan",
    ],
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
                id: 'L-PR-MCQM-01-Q1', number: 1, numbers: [1, 2], marks: 2,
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

listeningTests.push(listeningT2, listeningT3, listeningT4, listeningT5);

export default listeningTests;
