/**
 * Bank soal Speaking. Sumber (semua milik pemilik proyek, orisinal):
 * - "speaking.json" (Speaking Test 1–4, termasuk contoh jawaban kandidat)
 * - "speaking_bank.json" (topik Part 1, cue card Part 2 + pertanyaan Part 3)
 * - "S06 – Mock Speaking Test" (Mock Test 2)
 * Contoh jawaban = contoh band 7 untuk latihan, bukan skor resmi.
 */

const FT = (n) => ({ kind: 'drive', title: 'speaking.json', test: `Speaking Test ${n}` })
const BANK = { kind: 'drive', title: 'speaking_bank.json' }

export const speakingConfig = {
  part1: { durationMin: [4, 5], answerSec: [20, 40], maxSec: 45, minWords: 15 },
  part2: { prepSec: 60, speakMinSec: 60, speakMaxSec: 120 },
  part3: { durationMin: [4, 5], answerSec: [40, 90], maxSec: 90, minWords: 30 },
  // Metrik otomatis dari Speech-to-Text (Web Speech API). Perkiraan untuk latihan, bukan skor resmi.
  autoMetrics: {
    wordsPerMinute: { target: [90, 170] },
    fillerWords: ['um', 'umm', 'uh', 'uhm', 'er', 'erm', 'hmm', 'eee', 'emm', 'you know'],
    maxFillersPer100: 4,
    longPauseSec: 3,
    maxLongPausesPerMin: 1,
    guiraudMin: 5, // jumlah kata unik / √(jumlah kata), lebih stabil daripada type-token ratio untuk teks pendek
    minConfidence: 0.75,
  },
}

/* ───────────── PART 1 ───────────── */
// samples: { [indeks pertanyaan]: jawaban contoh }
const part1 = [
  {
    id: 'S-P1-HOME', topic: 'Where you live', level: 'beginner', source: FT(1),
    intro: "Let's talk about where you live.",
    questions: ['Do you live in a house or an apartment?', 'What do you like most about the area where you live?'],
    samples: {
      0: "At the moment I'm staying in a small boarding house in Pare, because I'm on an English course here. But back home, I live in a house with my parents, in quite a quiet neighbourhood.",
      1: "I'd say it's the sense of community. Everyone knows each other, so if you need help, your neighbours are always willing to lend a hand. It's also close to a traditional market, which is really convenient.",
    },
  },
  {
    id: 'S-P1-BREAKFAST', topic: 'Breakfast', level: 'beginner', source: FT(1),
    intro: "Let's talk about breakfast.",
    questions: ['What do you usually have for breakfast?', 'Has your breakfast changed since you were a child?'],
    samples: {
      0: "These days I try to eat something light, like boiled eggs and a banana, especially because I go running early in the morning. Before that, I'm afraid I used to have fried rice almost every day.",
      1: "Quite a lot, actually. When I was a child, my mother always made a proper breakfast, rice with vegetables and some kind of protein. Now I'm usually in a hurry, so it's much simpler, although probably healthier than the fried rice phase!",
    },
  },
  {
    id: 'S-P1-WALKING', topic: 'Walking', level: 'beginner', source: FT(1),
    intro: "Let's talk about walking.",
    questions: ['Do you walk a lot in your daily life?', 'Would you like to walk more in the future?'],
    samples: {
      0: "Not as much as I should, to be honest. Like most people in my city, I tend to ride a motorbike even for short distances. But here in Pare, almost everyone walks or cycles to class, so I'm walking far more than usual.",
      1: "Definitely. I've realised that it's good for both my health and my mood. When I go home, I'm planning to walk to places that are less than a kilometre away, instead of automatically taking the motorbike.",
    },
  },
  {
    id: 'S-P1-STUDY', topic: 'Work or study', level: 'beginner', source: { ...FT(2), note: 'Pertanyaan 3–4 dari speaking_bank.json' },
    intro: "Let's talk about your studies.",
    questions: ['What are you studying, or what did you study?', 'Why did you choose that subject?', 'What is the most difficult part of your studies or work?', 'What would you like to do in the future?'],
    samples: {
      0: "I graduated in civil engineering about two years ago, and at the moment I'm preparing to apply for a master's degree, which is why I'm taking IELTS.",
      1: "Mainly because I've always been fascinated by how big structures like bridges are built. My uncle is an engineer, and when I was a teenager he took me to visit one of his construction sites. I think that experience really shaped my decision.",
    },
  },
  {
    id: 'S-P1-MUSIC', topic: 'Music', level: 'beginner', source: { ...FT(2), note: 'Pertanyaan 3–4 dari speaking_bank.json' },
    intro: "Let's talk about music.",
    questions: ['What kind of music do you enjoy?', 'Did you learn to play an instrument as a child?', 'When do you usually listen to music?', 'Is traditional music popular in your country?'],
    samples: {
      0: "I listen to quite a wide range, but I'd say I mostly enjoy acoustic pop. It's relaxing, so I often play it in the background when I'm studying, as long as the lyrics aren't too distracting.",
      1: "I had a few guitar lessons when I was around twelve, but I gave up after a couple of months because I found practising boring. Now I regret it a bit. I'd love to be able to play songs with friends.",
    },
  },
  {
    id: 'S-P1-WEATHER', topic: 'Weather', level: 'beginner', source: { ...FT(2), note: 'Pertanyaan 3–4 dari speaking_bank.json' },
    intro: "Let's talk about the weather.",
    questions: ['What is the weather usually like where you live?', 'Does the weather affect your mood?', 'What kind of weather do you like best?', 'Has the weather changed in recent years?'],
    samples: {
      0: "It's tropical, so it's hot and humid all year round. We basically have two seasons, the dry season and the rainy season. During the rainy season, there are heavy downpours almost every afternoon.",
      1: "Somewhat, yes. When it rains for several days in a row, I tend to feel a bit lazy and unmotivated. On the other hand, a cool, rainy evening is perfect for staying in and reading, so it's not all bad.",
    },
  },
  {
    id: 'S-P1-FREETIME', topic: 'Free time', level: 'beginner', source: FT(3),
    intro: "Let's talk about your free time.",
    questions: ['What do you like to do when you have free time?', 'Do you prefer spending free time alone or with other people?'],
    samples: {
      0: "Honestly, I don't have much free time at the moment because of my course. But when I do, I like watching films, playing games to relax, and sometimes going for a walk around the rice fields near my boarding house.",
      1: "It depends on my mood. After a long day of classes, I usually need some time alone to recharge. But at weekends, I really enjoy going out to eat with friends, because it's a chance to practise speaking English in a relaxed way.",
    },
  },
  {
    id: 'S-P1-PHONES', topic: 'Mobile phones', level: 'beginner', source: { ...FT(3), note: 'Pertanyaan 3–4 dari speaking_bank.json' },
    intro: "Let's talk about mobile phones.",
    questions: ['How often do you use your phone?', 'Is there anything you dislike about mobile phones?', 'What do you mainly use your phone for?', 'Do you think people use phones too much?'],
    samples: {
      0: "Far too often, I'm afraid! I'd guess around five or six hours a day, although a lot of that is for studying, like using vocabulary apps and listening to podcasts.",
      1: "Yes, I think they're very distracting. It's so easy to pick up your phone to check one message and then find that thirty minutes have passed scrolling through social media. That's why I leave my phone in another room when I'm writing essays.",
    },
  },
  {
    id: 'S-P1-COOKING', topic: 'Cooking', level: 'intermediate', source: FT(3),
    intro: "Let's talk about cooking.",
    questions: ['Do you enjoy cooking?', 'What dish would you like to learn to cook?'],
    samples: {
      0: "I do, although I'm not particularly good at it. I can make a few simple dishes, like stir-fried vegetables and omelettes, which are useful now that I'm trying to eat more healthily.",
      1: "I'd love to learn how to make rendang, the slow-cooked beef dish from West Sumatra. It takes hours to prepare and the spice mixture is quite complicated, but it's one of my favourite foods, and I think it would be a great dish to cook for friends abroad.",
    },
  },
  {
    id: 'S-P1-HOMETOWN', topic: 'Hometown', level: 'beginner', source: { ...FT(4), note: 'Pertanyaan 3–4 dari speaking_bank.json' },
    intro: "Let's talk about your hometown.",
    questions: ['Where is your hometown?', 'How has it changed in recent years?', 'What do you like most about your hometown?', 'Would you like to live there in the future?'],
    samples: {
      0: "I'm from Makassar, which is a large port city in South Sulawesi, on the eastern side of Indonesia. It's famous for its seafood and for Losari Beach, where people go to watch the sunset.",
      1: "It's grown very rapidly. There are many new shopping malls, toll roads and housing estates, and the airport has been expanded. Unfortunately, traffic has also become much worse, and some of the older buildings in the city centre have been replaced by modern ones.",
    },
  },
  {
    id: 'S-P1-SHOPPING', topic: 'Shopping', level: 'beginner', source: { ...FT(4), note: 'Pertanyaan 3–4 dari speaking_bank.json' },
    intro: "Let's talk about shopping.",
    questions: ['Do you prefer shopping online or in shops?', 'What was the last thing you bought?', 'Do you enjoy shopping?', 'Are there any shops you visit often?'],
    samples: {
      0: "For most things, I prefer online shopping, because it's quicker and you can compare prices easily. But for clothes and shoes, I still like going to a shop, because I want to try them on first. I've been disappointed by online clothes too many times.",
      1: "A new pair of running shoes, actually. I started running every morning here in Pare, and my old trainers were giving me sore feet, so I decided it was worth investing in a proper pair.",
    },
  },
  {
    id: 'S-P1-SLEEP', topic: 'Sleep', level: 'beginner', source: { ...FT(4), note: 'Pertanyaan 3–4 dari speaking_bank.json' },
    intro: "Let's talk about sleep.",
    questions: ['How many hours do you usually sleep?', 'Do you ever take naps during the day?', "What do you do if you can't sleep?", 'Has your sleep changed in recent years?'],
    samples: {
      0: "At the moment, only about six hours, because my first class starts at five in the morning. I try to go to bed by ten o'clock, but it doesn't always happen.",
      1: "Yes, almost every day now. I have a break in the afternoon, so I take a twenty-minute nap. It makes a huge difference to my concentration in the evening study sessions.",
    },
  },
  {
    id: 'S-P1-FOOD', topic: 'Food', level: 'beginner', source: BANK, intro: "Let's talk about food.",
    questions: ['What kind of food do you like?', 'Do you prefer eating at home or eating out?', 'Did you eat different food when you were a child?', "Is there any food you don't like?"],
  },
  {
    id: 'S-P1-READING', topic: 'Reading', level: 'beginner', source: BANK, intro: "Let's talk about reading.",
    questions: ['Do you like reading?', 'What kind of books do you read?', 'Do you prefer reading on paper or on a screen?', 'Did you read a lot when you were a child?'],
  },
  {
    id: 'S-P1-SPORT', topic: 'Sport & exercise', level: 'beginner', source: BANK, intro: "Let's talk about sport and exercise.",
    questions: ['Do you do any sport?', 'How often do you exercise?', 'What sports are popular in your country?', 'Did you do more sport when you were younger?'],
  },
  {
    id: 'S-P1-HOLIDAYS', topic: 'Holidays', level: 'intermediate', source: BANK, intro: "Let's talk about holidays.",
    questions: ['What do you usually do on holiday?', 'Do you prefer the beach or the mountains?', 'Where did you go on your last holiday?', 'Where would you like to go in the future?'],
  },
  {
    id: 'S-P1-FRIENDS', topic: 'Friends', level: 'intermediate', source: BANK, intro: "Let's talk about friends.",
    questions: ['Do you have many friends?', 'How often do you meet your friends?', 'What do you usually do together?', 'Is it easy to make new friends as an adult?'],
  },
]

/* ───────────── PART 2 ───────────── */
const part2 = [
  {
    id: 'S-P2-GOAL', level: 'intermediate', source: FT(1), linkedPart3: 'S-P3-GOALS',
    cueCard: { title: 'Describe a goal you set for yourself that you worked hard to achieve.', bullets: ['what the goal was', 'when you set it', 'what you did to achieve it'], explain: 'and explain how you felt when you achieved it (or how you will feel).' },
    followUp: 'Do you often set goals for yourself?',
    ideaPrompts: ['skor IELTS 6.5', 'syarat beasiswa', 'kursus intensif', 'jadwal belajar', 'error log'],
    sample: {
      band: 7,
      audio: 'audio/speaking/test1-part2.mp3',
      paragraphs: [
        "I'd like to talk about a goal that I'm actually working towards right now, which is getting a band score of six point five in IELTS.",
        'I set this goal a few months ago, when I started looking at scholarship requirements for postgraduate study abroad. Almost all of them required at least six point five, and I realised that my English was nowhere near that level, especially my writing.',
        "So I decided to take it seriously. I registered for a one-month intensive course here in Pare, which is a small town in East Java famous for its English schools. My day is extremely busy. I have classes from five in the morning until five in the afternoon, and then in the evening I study on my own for another three hours. I've made a detailed schedule, and every evening I focus on reading and writing, because those are my weakest skills. I also keep an error log, where I write down every mistake I make in practice tests, so that I can see patterns.",
        "To be honest, it's been exhausting at times, and there were days in the first week when I wondered whether I could keep going. But I've noticed real progress already, particularly in reading speed.",
        "If I achieve the goal, I think I'll feel incredibly proud and relieved, because it will open the door to studying overseas, which has been my dream since university. And even if I don't get it the first time, I'll know exactly what to improve.",
      ],
      whyBand: 'Menjawab semua poin berurutan · campuran tense (present perfect, past, future) · detail konkret (jam belajar, error log) · ungkapan alami (nowhere near, to be honest, open the door to).',
    },
  },
  {
    id: 'S-P2-RECOMMEND', level: 'intermediate', source: FT(2), linkedPart3: 'S-P3-TOURISM',
    cueCard: { title: 'Describe a place in your country that you would recommend to visitors.', bullets: ['where it is', 'how you know about it', 'what visitors can do there'], explain: 'and explain why you would recommend it.' },
    followUp: 'Do many tourists visit that place?',
    ideaPrompts: ['lokasi + fakta unik', 'pertama tahu dari mana', '3 aktivitas', 'alam + budaya', 'momen berkesan'],
    sample: {
      band: 7,
      audio: 'audio/speaking/test2-part2.mp3',
      paragraphs: [
        "The place I'd like to recommend is Lake Toba, in North Sumatra. It's the largest volcanic lake in the world, formed by a massive eruption tens of thousands of years ago, and right in the middle of it there's an island called Samosir, which is roughly the size of Singapore.",
        "I first heard about it at school, in a geography lesson, but I didn't actually visit until about three years ago, when I went there with a group of university friends after our final exams.",
        "There's a lot to do there. You can take a ferry across to Samosir and stay in one of the small guesthouses by the water. Visitors can swim in the lake, rent a motorbike to explore the island, or hike up to viewpoints where you can see the whole lake surrounded by mountains. It's also a great place to learn about Batak culture. There are traditional villages with beautiful wooden houses with curved roofs, and if you're lucky, you can see traditional dances and music.",
        "The reason I'd recommend it is that it offers a combination of natural beauty and culture that's hard to find anywhere else. Unlike Bali, it's still relatively quiet, so it feels peaceful and authentic. The air is cool because of the altitude, which is a nice change from the heat of the cities. And honestly, watching the sunset over the lake was one of the most memorable moments of my life.",
      ],
      whyBand: 'Struktur jelas mengikuti poin kartu · relative clause (which is…, where you can…) · perbandingan (Unlike Bali…) · kosakata deskriptif (authentic, altitude, memorable).',
    },
  },
  {
    id: 'S-P2-LEARN', level: 'upper_intermediate', source: FT(3), linkedPart3: 'S-P3-LEARNING',
    cueCard: { title: 'Describe a time when you had to learn something new quickly.', bullets: ['what you had to learn', 'why you had to learn it quickly', 'how you learned it'], explain: 'and explain how you felt about the experience.' },
    followUp: 'Do you enjoy learning new things?',
    ideaPrompts: ['software baru di kantor', 'tenggat 4 hari', 'video tutorial + tanya rekan', 'checklist langkah', 'lega & bangga'],
    sample: {
      band: 7,
      audio: 'audio/speaking/test3-part2.mp3',
      paragraphs: [
        "I'd like to talk about the time I had to learn how to use a completely new accounting software at my first job, which was about two years ago.",
        "I'd just joined a medium-sized company as an administrative assistant, and on my second day, my manager told me that the person who usually prepared the monthly financial reports had suddenly gone on maternity leave, earlier than expected. The report was due at the end of the week, and I was the only person available to do it. The problem was that I had never used that software before.",
        "So I had about four days to learn it. First, I watched several tutorial videos on the company's website during my lunch breaks. Then I asked a colleague from another department, who had used the programme before, to show me the basic steps. In the evenings, I practised entering data from the previous month's report, so that I could compare my results with the original and check whether I was doing it correctly. I also made a short checklist of every step, which I kept next to my computer.",
        "At first, I felt quite stressed and honestly a bit angry that I'd been put in that situation so early. But when I submitted the report on time and my manager said it was accurate, I felt incredibly relieved and proud. Looking back, it was a valuable experience, because it showed me that I can learn complicated things quickly if I break them down into small steps, which is exactly what I'm trying to do with IELTS now.",
      ],
      whyBand: 'Narasi masa lalu dengan past perfect (had suddenly gone, had never used) · urutan jelas (First, Then, In the evenings) · refleksi di akhir (Looking back…).',
    },
  },
  {
    id: 'S-P2-HABIT', level: 'intermediate', source: FT(4), linkedPart3: 'S-P3-HEALTH',
    cueCard: { title: 'Describe a healthy habit that you have or would like to start.', bullets: ['what the habit is', 'when you started it (or want to start it)', 'how you do it'], explain: 'and explain why it is important to you.' },
    followUp: 'Do your friends have the same habit?',
    ideaPrompts: ['lari pagi', 'mulai sebulan lalu', 'program lari-jalan bertahap', 'kesehatan + fokus belajar', 'disiplin'],
    sample: {
      band: 7,
      audio: 'audio/speaking/test4-part2.mp3',
      paragraphs: [
        "I'd like to talk about a healthy habit I started recently, which is running early in the morning.",
        "I started it about a month ago, when I arrived in Pare for an intensive English course. To be honest, I'd been meaning to start exercising for years, because I've put on quite a lot of weight since I started working, but I always had an excuse, usually that I was too busy or too tired.",
        "The way I do it is quite structured. Every morning, straight after dawn prayers, at around twenty past four, I go out for about thirty minutes. Because I'm a beginner, I don't run the whole time. I follow a programme that alternates running and walking, so in the first week I ran for one minute and walked for one and a half minutes, and each week the running periods get a bit longer. I run three times a week, and on the other days I do brisk walking and some simple strength exercises, with one day of complete rest.",
        "It's important to me for several reasons. The most obvious one is my health, since I want to lose weight gradually and reduce my risk of illnesses like diabetes. But I've also noticed that it helps my studying. After a run, I feel more alert in my morning classes, and I sleep better at night. And perhaps most importantly, it's given me a sense of discipline. If I can get up at four in the morning to run, I feel I can manage the challenges of IELTS too.",
      ],
      whyBand: 'Alasan berlapis (The most obvious one… But I\'ve also noticed… perhaps most importantly) · past perfect continuous (I\'d been meaning to) · kolokasi (put on weight, brisk walking, reduce my risk).',
    },
  },
  {
    id: 'S-P2-PERSON', level: 'intermediate', source: BANK, linkedPart3: 'S-P3-ROLEMODELS',
    cueCard: { title: 'Describe a person who has influenced you.', bullets: ['who this person is', 'how you know them', 'what they have done'], explain: 'and explain why they influenced you.' },
    ideaPrompts: ['guru / orang tua / kakak', 'sejak kapan kenal', 'satu kejadian spesifik', 'pelajaran yang Anda ambil'],
  },
  {
    id: 'S-P2-RETURN', level: 'beginner', source: BANK, linkedPart3: 'S-P3-TRAVEL',
    cueCard: { title: 'Describe a place you visited that you would like to go back to.', bullets: ['where it is', 'when you went there', 'what you did there'], explain: 'and explain why you would like to return.' },
    ideaPrompts: ['nama & lokasi', 'dengan siapa, kapan', '2–3 aktivitas', 'apa yang belum sempat dilakukan'],
  },
  {
    id: 'S-P2-SKILL', level: 'intermediate', source: BANK, linkedPart3: 'S-P3-SKILLS',
    cueCard: { title: 'Describe a skill you learned that is useful in your daily life.', bullets: ['what the skill is', 'when and how you learned it', 'how often you use it'], explain: 'and explain why it is useful.' },
    ideaPrompts: ['memasak / mengemudi / mengetik cepat', 'siapa yang mengajari', 'contoh pemakaian minggu ini', 'hemat waktu / uang'],
  },
  {
    id: 'S-P2-STORY', level: 'upper_intermediate', source: BANK, linkedPart3: 'S-P3-STORIES',
    cueCard: { title: 'Describe a book or film that made you think.', bullets: ['what it was', 'when you read or saw it', 'what it was about'], explain: 'and explain why it made you think.' },
    ideaPrompts: ['judul + genre', 'ringkas alur dalam 2–3 kalimat', 'pertanyaan yang muncul', 'perubahan cara pandang'],
  },
  {
    id: 'S-P2-HELP', level: 'intermediate', source: BANK, linkedPart3: 'S-P3-HELPING',
    cueCard: { title: 'Describe a time when you helped someone.', bullets: ['who you helped', 'what the situation was', 'how you helped'], explain: 'and explain how you felt afterwards.' },
    ideaPrompts: ['teman / tetangga / orang asing', 'masalahnya apa', 'langkah yang Anda ambil', 'perasaan sesudahnya'],
  },
  {
    id: 'S-P2-DECISION', level: 'upper_intermediate', source: BANK, linkedPart3: 'S-P3-DECISIONS',
    cueCard: { title: 'Describe an important decision you made.', bullets: ['what the decision was', 'when you made it', 'how you made it'], explain: 'and explain why it was important.' },
    ideaPrompts: ['pilihan jurusan / pekerjaan / pindah kota', 'pilihan lain yang ditimbang', 'siapa yang dimintai saran', 'dampaknya sekarang'],
  },
  {
    id: 'S-P2-TECH', level: 'intermediate', source: BANK, linkedPart3: 'S-P3-TECHNOLOGY',
    cueCard: { title: 'Describe a piece of technology you find useful.', bullets: ['what it is', 'when you started using it', 'what you use it for'], explain: 'and explain why it is useful.' },
    ideaPrompts: ['aplikasi / gawai', 'mulai pakai kapan', '3 kegunaan', 'hidup tanpa itu akan bagaimana'],
  },
  {
    id: 'S-P2-FESTIVAL', level: 'intermediate', source: BANK, linkedPart3: 'S-P3-FESTIVALS',
    cueCard: { title: 'Describe a celebration or festival in your country.', bullets: ['what it is', 'when it happens', 'what people do'], explain: 'and explain why it is important.' },
    ideaPrompts: ['Idul Fitri / 17 Agustus / festival daerah', 'mudik, makanan khas', 'tradisi keluarga Anda', 'makna sosial'],
  },
  {
    id: 'S-P2-BUSY', level: 'upper_intermediate', source: { ...BANK, note: 'Juga Part 2 di S06 Mock Test 2' }, linkedPart3: 'S-P3-BUSY',
    cueCard: { title: 'Describe a time when you were very busy.', bullets: ['when it was', 'why you were busy', 'what you had to do'], explain: 'and explain how you managed.' },
    ideaPrompts: ['ujian / proyek / acara keluarga', 'daftar tugas', 'strategi mengatur waktu', 'hasil akhirnya'],
  },
]

/* ───────────── PART 3 ───────────── */
const part3 = [
  {
    id: 'S-P3-GOALS', theme: 'Personal goals', level: 'upper_intermediate', source: FT(1),
    questions: ['Why do some people find it difficult to achieve their goals?', 'Is it better to set short-term or long-term goals?', 'Do you think young people today have more opportunities to achieve their goals than their parents did?', 'Should schools teach students how to set goals?'],
    samples: {
      0: 'I think there are a few reasons. One is that people often set goals that are too vague, like "I want to be healthier", without a clear plan. Another is a lack of consistency. Many people start enthusiastically, but when they don\'t see results quickly, they give up. And of course, some people face real obstacles, such as financial problems or family responsibilities, which make it much harder.',
      1: "I'd say you need both. Long-term goals give you a sense of direction, but they can feel overwhelming. Short-term goals break the big goal into manageable steps. For example, my long-term goal is to study abroad, but my short-term goal this week is simply to complete two practice essays.",
      2: 'In many ways, yes. Thanks to the internet, young people can access free courses and information that their parents could only dream of. Having said that, competition is also much tougher now. When my father graduated, a degree almost guaranteed a good job, whereas today many graduates struggle to find work. So there are more opportunities, but also more pressure.',
      3: "Absolutely. In my experience, schools focus on what to learn, but rarely on how to plan or manage time. If students learned these skills early, I think they'd be much more independent at university and at work.",
    },
  },
  {
    id: 'S-P3-TOURISM', theme: 'Tourism', level: 'upper_intermediate', source: FT(2),
    questions: ['What kinds of places do tourists in your country usually visit?', 'What are the advantages and disadvantages of tourism for local communities?', 'How might tourism change in the future?', 'Should famous natural sites limit the number of visitors?'],
    samples: {
      0: 'International tourists mostly go to Bali, and increasingly to places like Labuan Bajo and Yogyakarta. Domestic tourists, on the other hand, tend to visit places that are within driving distance, such as mountain resorts or beaches near big cities, especially during long holidays like Eid.',
      1: "The biggest advantage is obviously economic. Tourism creates jobs, not just in hotels but also for drivers, guides and small businesses selling food or crafts. However, it can also cause problems. In popular areas, land prices rise so much that local people can no longer afford to live there, and there's often a lot of waste and traffic. In some cases, traditional culture becomes more like a performance for tourists than a genuine way of life.",
      2: "I suspect it will become more digital and more personalised. People already use apps to plan everything, and I imagine artificial intelligence will soon create custom itineraries. I also think there'll be more interest in eco-tourism, as travellers become more aware of their environmental impact, although cheap flights will probably keep mass tourism popular.",
      3: "I believe they should, yes. Places like Komodo Island have very fragile ecosystems, and if too many people visit, the damage might be permanent. Limiting numbers, perhaps through a booking system and higher entrance fees, would protect the environment and also give visitors a better experience, because the sites wouldn't be overcrowded.",
    },
  },
  {
    id: 'S-P3-LEARNING', theme: 'Learning', level: 'upper_intermediate', source: FT(3),
    questions: ['What skills do you think are most important for young people to learn today?', 'Do people learn better from teachers or by themselves?', 'How has technology changed the way people learn?', 'Is it ever too late to learn something new?'],
    samples: {
      0: "Apart from the obvious ones like digital literacy and English, I'd say the ability to keep learning is the most important. Technology changes so fast that the specific skills you learn at university might be outdated in ten years. Communication and problem-solving skills are also crucial, because those are things machines still can't do very well.",
      1: "I think it depends on the stage of learning. When you're a beginner, a good teacher is extremely valuable, because they can explain things clearly and correct your mistakes before they become habits. But once you have the basics, a lot of progress comes from independent practice. In my case, my teachers here show me strategies, but I only really improve when I practise them on my own in the evening.",
      2: 'Enormously. People can now learn almost anything online, often for free, from coding to cooking. Apps make it possible to study in short sessions, for example on the bus. The downside is that online learning requires a lot of self-discipline, and many people sign up for courses but never finish them.',
      3: "I don't think so. It may be harder to learn certain things, like the pronunciation of a new language, as you get older, but adults have advantages too, such as more life experience and better study strategies. My grandmother learned to use a smartphone in her seventies so she could video-call her grandchildren, and she's now more active online than I am!",
    },
  },
  {
    id: 'S-P3-HEALTH', theme: 'Health', level: 'upper_intermediate', source: FT(4),
    questions: ['Why do many people find it hard to maintain healthy habits?', 'Should the government be responsible for encouraging people to be healthy?', 'Do you think people today are healthier than people in the past?', "How can workplaces support employees' health?"],
    samples: {
      0: "I think the main reason is that the benefits of healthy habits are slow to appear, whereas the pleasure of unhealthy ones is immediate. If you eat fried food, you enjoy it right now, but if you exercise, you might not see any results for weeks. On top of that, modern lifestyles are very busy, so people often feel they don't have the time or energy.",
      1: 'To some extent, yes. Individuals are ultimately responsible for their own choices, but governments can make healthy choices easier. For example, they can build safe parks and cycle lanes, tax sugary drinks, and run health campaigns. These measures help everyone, especially people on low incomes, who may not be able to afford gym memberships.',
      2: "It's a mixed picture. On the one hand, people live much longer thanks to better medical care and vaccines. On the other hand, lifestyle diseases such as obesity and diabetes have become far more common, because we eat more processed food and move much less. So I'd say we're better at treating illness, but not necessarily better at staying healthy.",
      3: 'There are quite a few simple things they could do. They could offer flexible working hours so employees have time to exercise, provide healthy food in the canteen, and encourage people to take short breaks instead of sitting at their desks all day. Some companies in Jakarta now have sports clubs or free health check-ups, which I think is a great idea, because healthy employees are also more productive.',
    },
  },
  { id: 'S-P3-ROLEMODELS', theme: 'Role models', level: 'upper_intermediate', source: BANK, questions: ['What qualities make someone a good role model?', 'Do celebrities have a positive influence on young people?', 'Who has more influence on children: parents or teachers?'] },
  { id: 'S-P3-TRAVEL', theme: 'Travel', level: 'intermediate', source: BANK, questions: ['Why do people like to travel?', 'How has tourism changed in your country?', 'Should tourist sites limit the number of visitors?'] },
  { id: 'S-P3-SKILLS', theme: 'Skills and education', level: 'upper_intermediate', source: BANK, questions: ['What skills should schools teach?', 'Is it better to learn skills from a teacher or online?', 'Do older people find it harder to learn new skills?'] },
  { id: 'S-P3-STORIES', theme: 'Stories and films', level: 'advanced', source: BANK, questions: ['Why do people enjoy stories?', 'Are films more popular than books nowadays?', 'Should films based on true events be completely accurate?'] },
  { id: 'S-P3-HELPING', theme: 'Helping others', level: 'upper_intermediate', source: BANK, questions: ['Why do some people do voluntary work?', 'Should helping others be taught at school?', 'Are people less helpful than they were in the past?'] },
  { id: 'S-P3-DECISIONS', theme: 'Decision-making', level: 'advanced', source: BANK, questions: ['Do young people make decisions differently from older people?', 'Should parents make important decisions for their children?', 'Why do some people find it hard to make decisions?'] },
  { id: 'S-P3-TECHNOLOGY', theme: 'Technology', level: 'advanced', source: BANK, questions: ['How has technology changed the way people communicate?', 'Is there any technology that does more harm than good?', 'Will robots replace human workers?'] },
  { id: 'S-P3-FESTIVALS', theme: 'Festivals and traditions', level: 'upper_intermediate', source: BANK, questions: ['Why are traditional festivals important?', 'Are festivals becoming too commercial?', 'How do young people celebrate differently from older people?'] },
  { id: 'S-P3-BUSY', theme: 'Busy lives', level: 'advanced', source: { ...BANK, note: 'Juga Part 3 di S06 Mock Test 2' }, questions: ['Why are people busier today than in the past?', 'Is it good for children to have busy schedules?', 'How can people achieve a good work-life balance?'] },
]

export const speakingTopics = { part1, part2, part3 }

/** Kerangka jawaban Part 3 (dipakai sebagai panduan). */
export const part3Frame = ['Jawaban langsung', 'Alasan', 'Contoh', 'Pandangan lain / konsesi']

/* ───────────── TES PENUH ───────────── */
// part1: [{ topic, q: [indeks pertanyaan] }], mengikuti urutan ujian asli.
export const speakingFullTests = [
  { id: 'S-T1', title: 'Speaking Full Test 1', level: 'intermediate', source: { ...FT(1), id: '1OXo74exUI3qbLe1XTe4MoWVFYw07TsYgPi7_9Slcko0' },
    part1: [{ topic: 'S-P1-HOME', q: [0, 1] }, { topic: 'S-P1-BREAKFAST', q: [0, 1] }, { topic: 'S-P1-WALKING', q: [0, 1] }], part2: 'S-P2-GOAL', part3: 'S-P3-GOALS',
    sampleAudio: { part1: 'audio/speaking/test1-part1.mp3', part2: 'audio/speaking/test1-part2.mp3', part3: 'audio/speaking/test1-part3.mp3' } },
  { id: 'S-T2', title: 'Speaking Full Test 2', level: 'intermediate', source: { ...FT(2), id: '1v_-rlFYY1gc6qj7XSkNI7dr0_bgRr9RUR0N1-xChmqc' },
    part1: [{ topic: 'S-P1-STUDY', q: [0, 1] }, { topic: 'S-P1-MUSIC', q: [0, 1] }, { topic: 'S-P1-WEATHER', q: [0, 1] }], part2: 'S-P2-RECOMMEND', part3: 'S-P3-TOURISM',
    sampleAudio: { part1: 'audio/speaking/test2-part1.mp3', part2: 'audio/speaking/test2-part2.mp3', part3: 'audio/speaking/test2-part3.mp3' } },
  { id: 'S-T3', title: 'Speaking Full Test 3', level: 'upper_intermediate', source: { ...FT(3), id: '1DB9Xkstt29ydnilE8pSkFAm18s6Fwh2KNElDzStYopc' },
    part1: [{ topic: 'S-P1-FREETIME', q: [0, 1] }, { topic: 'S-P1-PHONES', q: [0, 1] }, { topic: 'S-P1-COOKING', q: [0, 1] }], part2: 'S-P2-LEARN', part3: 'S-P3-LEARNING',
    sampleAudio: { part1: 'audio/speaking/test3-part1.mp3', part2: 'audio/speaking/test3-part2.mp3', part3: 'audio/speaking/test3-part3.mp3' } },
  { id: 'S-T4', title: 'Speaking Full Test 4', level: 'upper_intermediate', source: { ...FT(4), id: '1mpTLU0dtxdMBer43kvpHUrU8SsM_4HGwDTbcY5IfVw4' },
    part1: [{ topic: 'S-P1-HOMETOWN', q: [0, 1] }, { topic: 'S-P1-SHOPPING', q: [0, 1] }, { topic: 'S-P1-SLEEP', q: [0, 1] }], part2: 'S-P2-HABIT', part3: 'S-P3-HEALTH',
    sampleAudio: { part1: 'audio/speaking/test4-part1.mp3', part2: 'audio/speaking/test4-part2.mp3', part3: 'audio/speaking/test4-part3.mp3' } },
  { id: 'S-T5', title: 'Mock Speaking Test (Busy lives)', level: 'advanced', source: { kind: 'drive', title: 'S06 – Mock Speaking Test', test: 'Mock Test 2' },
    part1: [{ topic: 'S-P1-STUDY', q: [0, 2] }, { topic: 'S-P1-READING', q: [0, 1] }, { topic: 'S-P1-WEATHER', q: [2, 3] }], part2: 'S-P2-BUSY', part3: 'S-P3-BUSY' },
]
