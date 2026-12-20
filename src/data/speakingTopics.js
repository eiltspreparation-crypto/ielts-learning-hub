/**
 * speakingTopics.js
 * Tiga bank (part1, part2, part3) yang saling merujuk lewat id, plus fullTests yang merangkai satu sesi ujian.
 * Contoh dimigrasikan dari "Speaking Full Test 1" (Drive IELTS/Speaking/Full Test).
 */

export const speakingConfig = {
  part1: { durationMin: [4, 5], answerSec: [20, 40] },
  part2: { prepSec: 60, speakMinSec: 60, speakMaxSec: 120 },
  part3: { durationMin: [4, 5], answerSec: [40, 90] },
  // Evaluasi otomatis terbatas dari hasil Speech-to-Text (Web Speech API), bukan skor resmi.
  autoMetrics: {
    wordsPerMinute: { target: [110, 160] },
    fillerWords: ['um', 'uh', 'er', 'like', 'you know', 'actually'],
    longPauseSec: 3,
    lexicalVarietyMin: 0.45, // type-token ratio
  },
};

export const speakingTopics = {
  part1: [
    {
      id: 'S-P1-HOME',
      topic: 'Where you live',
      level: 'beginner',
      questions: ['Do you live in a house or an apartment?', 'What do you like most about the area where you live?'],
      sampleAnswers: [
        { q: 1, band: 7, text: 'At the moment I’m staying in a small boarding house in Pare, because I’m on an English course here. …' },
      ],
    },
    {
      id: 'S-P1-BREAKFAST',
      topic: 'Breakfast',
      level: 'beginner',
      questions: ['What do you usually have for breakfast?', 'Has your breakfast changed since you were a child?'],
    },
    {
      id: 'S-P1-WALKING',
      topic: 'Walking',
      level: 'beginner',
      questions: ['Do you walk a lot in your daily life?', 'Would you like to walk more in the future?'],
    },
  ],
  part2: [
    {
      id: 'S-P2-GOAL',
      level: 'intermediate',
      cueCard: {
        title: 'Describe a goal you set for yourself that you worked hard to achieve.',
        bullets: ['what the goal was', 'when you set it', 'what you did to achieve it'],
        explain: 'and explain how you felt when you achieved it (or how you will feel).',
      },
      followUp: 'Do you often set goals for yourself?', // rounding-off question (opsional)
      ideaPrompts: ['IELTS 6.5', 'syarat beasiswa', 'kursus intensif di Pare', 'error log'],
      linkedPart3: 'S-P3-GOALS',
      sample: {
        band: 7,
        audio: 'audio/speaking/test1-part2-sample.mp3',
        transcript: 'I’d like to talk about a goal that I’m actually working towards right now, which is getting a band score of six point five in IELTS. …',
      },
    },
  ],
  part3: [
    {
      id: 'S-P3-GOALS',
      theme: 'Personal goals',
      level: 'upper_intermediate',
      questions: [
        'Why do some people find it difficult to achieve their goals?',
        'Is it better to set short-term or long-term goals?',
        'Do you think young people today have more opportunities to achieve their goals than their parents did?',
        'Should schools teach students how to set goals?',
      ],
      answerFrame: ['Jawaban langsung', 'Alasan', 'Contoh', 'Pandangan lain / konsesi'],
    },
  ],
};

export const speakingFullTests = [
  {
    id: 'S-T1',
    title: 'Speaking Full Test 1',
    source: { kind: 'drive', title: 'Speaking Full Test 1', id: '1OXo74exUI3qbLe1XTe4MoWVFYw07TsYgPi7_9Slcko0' },
    part1: ['S-P1-HOME', 'S-P1-BREAKFAST', 'S-P1-WALKING'],
    part2: 'S-P2-GOAL',
    part3: 'S-P3-GOALS',
    sampleAudio: {
      part1: 'audio/speaking/test1-part1-sample.mp3',
      part2: 'audio/speaking/test1-part2-sample.mp3',
      part3: 'audio/speaking/test1-part3-sample.mp3',
    },
  },
];

export default speakingTopics;
