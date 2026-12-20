/**
 * Checklist self-assessment per kriteria (4 kriteria publik IELTS Writing).
 * auto: item dicentang/dikunci otomatis dari analisis teks.
 * cap: bila item ini TIDAK terpenuhi, band kriteria dibatasi maksimal nilai ini.
 */
export const writingChecklists = {
  task1_academic: {
    TA: [
      { id: 'overview', text: 'Ada overview (Overall, …) tanpa angka detail', auto: 'overview', cap: 5 },
      { id: 'key', text: 'Fitur utama dipilih, bukan semua angka disebut' },
      { id: 'compare', text: 'Perbandingan dibuat bila relevan' },
      { id: 'words', text: 'Minimal 150 kata', auto: 'words', cap: 5 },
    ],
    CC: [
      { id: 'paras', text: 'Paragraf jelas (intro, overview, 2 body)', auto: 'paragraphs' },
      { id: 'group', text: 'Data dikelompokkan secara logis' },
      { id: 'link', text: 'Linking bervariasi dan tepat', auto: 'linking' },
    ],
    LR: [
      { id: 'trend', text: 'Bahasa tren/perbandingan bervariasi (rise, decline, peak, twice as…)' },
      { id: 'para', text: 'Judul grafik diparafrase di intro' },
      { id: 'spell', text: 'Ejaan sudah dicek' },
    ],
    GRA: [
      { id: 'mix', text: 'Campuran kalimat sederhana dan kompleks' },
      { id: 'tense', text: 'Tenses sesuai waktu data' },
      { id: 'errors', text: 'Sedikit kesalahan grammar (artikel, plural, verb -s)', auto: 'grammar' },
    ],
  },
  task1_general: {
    TA: [
      { id: 'purpose', text: 'Tujuan surat jelas di paragraf pertama' },
      { id: 'bullets', text: 'Ketiga bullet point dibahas', cap: 5 },
      { id: 'tone', text: 'Nada dan salam/penutup sesuai (formal, semi-formal, informal)', auto: 'letterTone' },
      { id: 'words', text: 'Minimal 150 kata', auto: 'words', cap: 5 },
    ],
    CC: [
      { id: 'paras', text: 'Satu paragraf per bullet point', auto: 'paragraphs' },
      { id: 'open', text: 'Pembuka dan penutup sesuai nada' },
      { id: 'link', text: 'Linking bervariasi dan tepat', auto: 'linking' },
    ],
    LR: [
      { id: 'phrases', text: 'Ungkapan surat tepat (I am writing to…, I look forward to…)' },
      { id: 'range', text: 'Kosakata cukup bervariasi, tidak mengulang kata yang sama' },
      { id: 'spell', text: 'Ejaan sudah dicek' },
    ],
    GRA: [
      { id: 'polite', text: 'Kalimat permintaan sopan (Could you…, I would be grateful if…)' },
      { id: 'tense', text: 'Tenses akurat' },
      { id: 'errors', text: 'Sedikit kesalahan grammar', auto: 'grammar' },
    ],
  },
  task2: {
    TR: [
      { id: 'all', text: 'Semua bagian pertanyaan dijawab', cap: 5 },
      { id: 'position', text: 'Posisi jelas dari intro sampai kesimpulan' },
      { id: 'develop', text: 'Ide dikembangkan dengan alasan dan contoh' },
      { id: 'words', text: 'Minimal 250 kata', auto: 'words', cap: 5 },
    ],
    CC: [
      { id: 'paras', text: 'Satu ide utama per paragraf (4–5 paragraf)', auto: 'paragraphs' },
      { id: 'topic', text: 'Topic sentence di setiap body' },
      { id: 'link', text: 'Linking alami dan bervariasi', auto: 'linking' },
    ],
    LR: [
      { id: 'topicvocab', text: 'Kosakata topik tepat' },
      { id: 'colloc', text: 'Kolokasi alami' },
      { id: 'repeat', text: 'Tidak mengulang kata kunci soal terus-menerus' },
    ],
    GRA: [
      { id: 'complex', text: 'Kalimat kompleks bervariasi (although, which, if…)' },
      { id: 'errors', text: 'Sedikit kesalahan grammar', auto: 'grammar' },
      { id: 'punct', text: 'Tanda baca benar' },
    ],
  },
}

/**
 * Aturan grammar checker berbasis regex (tanpa API), dari W02 "Kesalahan umum penutur Indonesia".
 * group: indeks grup yang dicek terhadap exceptions. examples: kalimat uji untuk validator.
 */
export const grammarRules = [
  { id: 'GR-001', pattern: '\\b(people|children|students|police) (is|was|has)\\b', flags: 'gi', message: 'Subjek plural memerlukan verb plural.', suggestion: 'are / were / have', moduleRef: 'G03', examples: { bad: 'People is busy.', good: 'People are busy.' } },
  { id: 'GR-002', pattern: '\\ba ([aeiou]\\w+)', flags: 'gi', group: 1, exceptions: ['university', 'universities', 'universal', 'european', 'one', 'once', 'useful', 'use', 'used', 'user', 'users', 'unique', 'unit', 'united', 'union', 'uniform', 'usual', 'usually', 'euro', 'utility', 'ubiquitous', 'unanimous'], message: 'Gunakan "an" sebelum bunyi vokal.', suggestion: 'an', moduleRef: 'G02', examples: { bad: 'It is a important issue.', good: 'It is a useful tool and an important issue.' } },
  { id: 'GR-003', pattern: '\\b(informations|advices|knowledges|equipments|researches|furnitures|luggages|homeworks|evidences|feedbacks|peoples)\\b', flags: 'gi', message: 'Uncountable noun (atau "people") tidak memakai -s.', suggestion: 'information / advice / knowledge / equipment / research / people', moduleRef: 'G02', examples: { bad: 'They gave us many informations.', good: 'They gave us a lot of information.' } },
  { id: 'GR-004', pattern: '\\b(more|most) (\\w+er|\\w+est)\\b', flags: 'gi', group: 2, exceptions: ['other', 'others', 'over', 'power', 'water', 'paper', 'member', 'number', 'number', 'computer', 'consumer', 'customer', 'interest', 'teacher', 'teachers', 'manner', 'matter', 'proper', 'clever', 'tender', 'modest', 'honest'], message: 'Comparative/superlative ganda.', suggestion: 'hapus more/most', moduleRef: 'G08', examples: { bad: 'This city is more bigger.', good: 'This city is bigger and more interesting.' } },
  { id: 'GR-005', pattern: '\\b(\\w+) \\1\\b', flags: 'gi', group: 1, exceptions: ['that', 'had'], message: 'Kata ganda berurutan.', suggestion: 'hapus salah satu', moduleRef: null, examples: { bad: 'The the government spends money.', good: 'The government spends money.' } },
  { id: 'GR-006', pattern: '\\bmore (busy|easy|happy|big|cheap|fast|large|small|high|low|old|young|rich|poor|safe|hot|cold)\\b', flags: 'gi', message: 'Adjektiva pendek memakai -er, bukan "more".', suggestion: 'busier / easier / bigger …', moduleRef: 'G08', examples: { bad: 'People are more busy than before.', good: 'People are busier than before.' } },
  { id: 'GR-007', pattern: '\\b(makes?|made|let|lets) (people|them|us|me|him|her|students|children|workers|it) to (?!the\\b)\\w+', flags: 'gi', message: '"make/let" + objek + verb dasar, tanpa "to".', suggestion: 'makes people feel', moduleRef: 'G13', examples: { bad: 'It makes people to feel happy.', good: 'It makes people feel happy.' } },
  { id: 'GR-008', pattern: '\\bthe number of \\w+ (are|have|were)\\b', flags: 'gi', message: '"The number of …" adalah subjek tunggal.', suggestion: 'is / has / was', moduleRef: 'G03', examples: { bad: 'The number of cars have doubled.', good: 'The number of cars has doubled.' } },
  { id: 'GR-009', pattern: '\\bone of the (\\w+ )?\\w+s (are|were|have)\\b', flags: 'gi', message: '"One of the …" memakai verb tunggal.', suggestion: 'is / was / has', moduleRef: 'G03', examples: { bad: 'One of the biggest problems are traffic.', good: 'One of the biggest problems is traffic.' } },
  { id: 'GR-010', pattern: '(?:^|[.!?]\\s+)(However|Moreover|Furthermore|In addition|Therefore|Nevertheless|For example|For instance|In conclusion|On the other hand|Overall|Firstly|Secondly|Finally)\\s+(?!to\\b)(?=[a-zA-Z])', flags: 'gm', message: 'Tambahkan koma setelah kata penghubung di awal kalimat.', suggestion: 'However, …', moduleRef: 'G10', examples: { bad: 'Cars are useful. However they cause pollution.', good: 'Cars are useful. However, they cause pollution.' } },
  { id: 'GR-011', pattern: '(?:^|[.!?]\\s+)Because [^,.!?]+[.!?]', flags: 'gm', message: 'Kalimat diawali "Because" tanpa klausa utama (fragment).', suggestion: 'Gabungkan: Many people avoid it because …', moduleRef: 'G10', examples: { bad: 'Many people avoid it. Because it is expensive.', good: 'Because it is expensive, many people avoid it.' } },
  { id: 'GR-012', pattern: '\\b(can|should|will|must|may|might|could|would) (makes|gives|helps|causes|has|does|goes|takes|gets|uses|needs|wants|becomes)\\b', flags: 'gi', message: 'Setelah modal, gunakan verb dasar.', suggestion: 'can help / should give …', moduleRef: 'G07', examples: { bad: 'Exercise can helps people.', good: 'Exercise can help people.' } },
  { id: 'GR-013', pattern: '\\b(discuss|discussed|discusses|discussing) about\\b', flags: 'gi', message: '"discuss" tidak memakai "about".', suggestion: 'discuss the issue', moduleRef: 'G09', examples: { bad: 'We will discuss about this problem.', good: 'We will discuss this problem.' } },
  { id: 'GR-014', pattern: '\\b[Ii]n (my country|[A-Z][a-z]+),? (have|has) (many|a lot|lots)\\b', flags: 'g', message: 'Untuk menyatakan keberadaan, gunakan "there is/are".', suggestion: 'In Jakarta, there are many …', moduleRef: 'G01', examples: { bad: 'In Jakarta have many cars.', good: 'In Jakarta, there are many cars.' } },
  { id: 'GR-015', pattern: '\\b(people|they|we|students|children) (more|very|so) (interested|busy|worried|concerned|aware)\\b', flags: 'gi', message: 'Kemungkinan kurang to be (are) sebelum adjektiva.', suggestion: 'people are more interested', moduleRef: 'G01', examples: { bad: 'People more interested in online shopping.', good: 'People are more interested in online shopping.' } },
]
