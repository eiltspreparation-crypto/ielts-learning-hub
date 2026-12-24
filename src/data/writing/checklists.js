/**
 * Checklist self-assessment per kriteria (4 kriteria publik IELTS Writing).
 * auto: item dicentang/dikunci otomatis dari analisis teks.
 * Item tanpa auto harus disertai bukti: pengguna memilih kalimat, lalu membandingkannya dengan contoh.
 * hint: petunjuk memilih bukti. model: bagian contoh pembanding (first | body | all; bawaan body).
 * cap: bila item ini TIDAK terpenuhi, band kriteria dibatasi maksimal nilai ini.
 */
export const writingChecklists = {
  task1_academic: {
    TA: [
      { id: 'overview', text: 'Ada overview (Overall, …) tanpa angka detail', auto: 'overview', cap: 5 },
      { id: 'key', text: 'Fitur utama dipilih, bukan semua angka disebut', hint: 'Pilih kalimat yang menyebut fitur utama', model: 'body' },
      { id: 'compare', text: 'Perbandingan dibuat bila relevan' },
      { id: 'words', text: 'Minimal 150 kata', auto: 'words', cap: 5 },
    ],
    CC: [
      { id: 'paras', text: 'Paragraf jelas (intro, overview, 2 body)', auto: 'paragraphs' },
      { id: 'group', text: 'Data dikelompokkan secara logis', hint: 'Pilih kalimat yang mengelompokkan beberapa data sekaligus', model: 'body' },
      { id: 'link', text: 'Linking bervariasi dan tepat', auto: 'linking' },
    ],
    LR: [
      { id: 'trend', text: 'Bahasa tren/perbandingan bervariasi (rise, decline, peak, twice as…)' },
      { id: 'para', text: 'Judul grafik diparafrase di intro', hint: 'Pilih kalimat intro Anda', model: 'first' },
      { id: 'spell', text: 'Ejaan sudah dicek', hint: 'Pilih kalimat yang ejaannya paling Anda ragukan, lalu periksa kata per kata' },
    ],
    GRA: [
      { id: 'mix', text: 'Campuran kalimat sederhana dan kompleks', hint: 'Pilih satu kalimat kompleks', model: 'body' },
      { id: 'tense', text: 'Tenses sesuai waktu data' },
      { id: 'errors', text: 'Sedikit kesalahan grammar (artikel, plural, verb -s)', auto: 'grammar' },
    ],
  },
  task1_general: {
    TA: [
      { id: 'purpose', text: 'Tujuan surat jelas di paragraf pertama', hint: 'Pilih kalimat yang menyebut tujuan surat', model: 'first' },
      { id: 'bullets', text: 'Ketiga bullet point dibahas', cap: 5, hint: 'Pilih kalimat yang membahas bullet point terakhir', model: 'all' },
      { id: 'tone', text: 'Nada dan salam/penutup sesuai (formal, semi-formal, informal)', auto: 'letterTone' },
      { id: 'words', text: 'Minimal 150 kata', auto: 'words', cap: 5 },
    ],
    CC: [
      { id: 'paras', text: 'Satu paragraf per bullet point', auto: 'paragraphs' },
      { id: 'open', text: 'Pembuka dan penutup sesuai nada', hint: 'Pilih kalimat pembuka atau penutup', model: 'all' },
      { id: 'link', text: 'Linking bervariasi dan tepat', auto: 'linking' },
    ],
    LR: [
      { id: 'phrases', text: 'Ungkapan surat tepat (I am writing to…, I look forward to…)' },
      { id: 'range', text: 'Kosakata cukup bervariasi, tidak mengulang kata yang sama', hint: 'Pilih kalimat dengan pilihan kata terbaik' },
      { id: 'spell', text: 'Ejaan sudah dicek', hint: 'Pilih kalimat yang ejaannya paling Anda ragukan, lalu periksa kata per kata' },
    ],
    GRA: [
      { id: 'polite', text: 'Kalimat permintaan sopan (Could you…, I would be grateful if…)', hint: 'Pilih kalimat permintaan Anda', model: 'all' },
      { id: 'tense', text: 'Tenses akurat' },
      { id: 'errors', text: 'Sedikit kesalahan grammar', auto: 'grammar' },
    ],
  },
  task2: {
    TR: [
      { id: 'all', text: 'Semua bagian pertanyaan dijawab', cap: 5, hint: 'Pilih kalimat yang menjawab bagian terakhir pertanyaan', model: 'all' },
      { id: 'position', text: 'Posisi jelas dari intro sampai kesimpulan', hint: 'Pilih kalimat yang menyatakan posisi Anda', model: 'first' },
      { id: 'develop', text: 'Ide dikembangkan dengan alasan dan contoh', hint: 'Pilih kalimat yang memberi alasan atau contoh', model: 'body' },
      { id: 'words', text: 'Minimal 250 kata', auto: 'words', cap: 5 },
    ],
    CC: [
      { id: 'paras', text: 'Satu ide utama per paragraf (4–5 paragraf)', auto: 'paragraphs' },
      { id: 'topic', text: 'Topic sentence di setiap body', hint: 'Pilih satu topic sentence', model: 'body' },
      { id: 'link', text: 'Linking alami dan bervariasi', auto: 'linking' },
    ],
    LR: [
      { id: 'topicvocab', text: 'Kosakata topik tepat' },
      { id: 'colloc', text: 'Kolokasi alami' },
      { id: 'repeat', text: 'Tidak mengulang kata kunci soal terus-menerus', hint: 'Pilih kalimat yang mengganti kata kunci soal dengan sinonim' },
    ],
    GRA: [
      { id: 'complex', text: 'Kalimat kompleks bervariasi (although, which, if…)' },
      { id: 'errors', text: 'Sedikit kesalahan grammar', auto: 'grammar' },
      { id: 'punct', text: 'Tanda baca benar', hint: 'Pilih kalimat terpanjang, lalu periksa koma dan titiknya' },
    ],
  },
}

/**
 * Aturan grammar checker berbasis regex (tanpa API), dari W02 "Kesalahan umum penutur Indonesia".
 * group: indeks grup yang dicek terhadap exceptions. examples: kalimat uji untuk validator.
 */
export const grammarRules = [
  { id: 'GR-001', pattern: '\\b(people|children|students|police) (is|was|has)\\b', flags: 'gi', message: 'Subjek plural memerlukan verb plural.', suggestion: 'are / were / have', moduleRef: 'U03', examples: { bad: 'People is busy.', good: 'People are busy.' } },
  { id: 'GR-002', pattern: '\\ba ([aeiou]\\w+)', flags: 'gi', group: 1, exceptions: ['university', 'universities', 'universal', 'european', 'one', 'once', 'useful', 'use', 'used', 'user', 'users', 'unique', 'unit', 'united', 'union', 'uniform', 'usual', 'usually', 'euro', 'utility', 'ubiquitous', 'unanimous'], message: 'Gunakan "an" sebelum bunyi vokal.', suggestion: 'an', moduleRef: 'U04', examples: { bad: 'It is a important issue.', good: 'It is a useful tool and an important issue.' } },
  { id: 'GR-003', pattern: '\\b(informations|advices|knowledges|equipments|researches|furnitures|luggages|homeworks|evidences|feedbacks|peoples)\\b', flags: 'gi', message: 'Uncountable noun (atau "people") tidak memakai -s.', suggestion: 'information / advice / knowledge / equipment / research / people', moduleRef: 'U04', examples: { bad: 'They gave us many informations.', good: 'They gave us a lot of information.' } },
  { id: 'GR-004', pattern: '\\b(more|most) (\\w+er|\\w+est)\\b', flags: 'gi', group: 2, exceptions: ['other', 'others', 'over', 'power', 'water', 'paper', 'member', 'number', 'number', 'computer', 'consumer', 'customer', 'interest', 'teacher', 'teachers', 'manner', 'matter', 'proper', 'clever', 'tender', 'modest', 'honest'], message: 'Comparative/superlative ganda.', suggestion: 'hapus more/most', moduleRef: 'U04', examples: { bad: 'This city is more bigger.', good: 'This city is bigger and more interesting.' } },
  { id: 'GR-005', pattern: '\\b(\\w+) \\1\\b', flags: 'gi', group: 1, exceptions: ['that', 'had'], message: 'Kata ganda berurutan.', suggestion: 'hapus salah satu', moduleRef: null, examples: { bad: 'The the government spends money.', good: 'The government spends money.' } },
  { id: 'GR-006', pattern: '\\bmore (busy|easy|happy|big|cheap|fast|large|small|high|low|old|young|rich|poor|safe|hot|cold)\\b', flags: 'gi', message: 'Adjektiva pendek memakai -er, bukan "more".', suggestion: 'busier / easier / bigger …', moduleRef: 'U04', examples: { bad: 'People are more busy than before.', good: 'People are busier than before.' } },
  { id: 'GR-007', pattern: '\\b(makes?|made|let|lets) (people|them|us|me|him|her|students|children|workers|it) to (?!the\\b)\\w+', flags: 'gi', message: '"make/let" + objek + verb dasar, tanpa "to".', suggestion: 'makes people feel', moduleRef: 'U26', examples: { bad: 'It makes people to feel happy.', good: 'It makes people feel happy.' } },
  { id: 'GR-008', pattern: '\\bthe number of \\w+ (are|have|were)\\b', flags: 'gi', message: '"The number of …" adalah subjek tunggal.', suggestion: 'is / has / was', moduleRef: 'U03', examples: { bad: 'The number of cars have doubled.', good: 'The number of cars has doubled.' } },
  { id: 'GR-009', pattern: '\\bone of the (\\w+ )?\\w+s (are|were|have)\\b', flags: 'gi', message: '"One of the …" memakai verb tunggal.', suggestion: 'is / was / has', moduleRef: 'U03', examples: { bad: 'One of the biggest problems are traffic.', good: 'One of the biggest problems is traffic.' } },
  { id: 'GR-010', pattern: '(?:^|[.!?]\\s+)(However|Moreover|Furthermore|In addition|Therefore|Nevertheless|For example|For instance|In conclusion|On the other hand|Overall|Firstly|Secondly|Finally)\\s+(?!to\\b)(?=[a-zA-Z])', flags: 'gm', message: 'Tambahkan koma setelah kata penghubung di awal kalimat.', suggestion: 'However, …', moduleRef: 'U05', examples: { bad: 'Cars are useful. However they cause pollution.', good: 'Cars are useful. However, they cause pollution.' } },
  { id: 'GR-011', pattern: '(?:^|[.!?]\\s+)Because [^,.!?]+[.!?]', flags: 'gm', message: 'Kalimat diawali "Because" tanpa klausa utama (fragment).', suggestion: 'Gabungkan: Many people avoid it because …', moduleRef: 'U05', examples: { bad: 'Many people avoid it. Because it is expensive.', good: 'Because it is expensive, many people avoid it.' } },
  { id: 'GR-012', pattern: '\\b(can|should|will|must|may|might|could|would) (makes|gives|helps|causes|has|does|goes|takes|gets|uses|needs|wants|becomes)\\b', flags: 'gi', message: 'Setelah modal, gunakan verb dasar.', suggestion: 'can help / should give …', moduleRef: 'U15', examples: { bad: 'Exercise can helps people.', good: 'Exercise can help people.' } },
  { id: 'GR-013', pattern: '\\b(discuss|discussed|discusses|discussing) about\\b', flags: 'gi', message: '"discuss" tidak memakai "about".', suggestion: 'discuss the issue', moduleRef: 'U04', examples: { bad: 'We will discuss about this problem.', good: 'We will discuss this problem.' } },
  { id: 'GR-014', pattern: '\\b[Ii]n (my country|[A-Z][a-z]+),? (have|has) (many|a lot|lots)\\b', flags: 'g', message: 'Untuk menyatakan keberadaan, gunakan "there is/are".', suggestion: 'In Jakarta, there are many …', moduleRef: 'U02', examples: { bad: 'In Jakarta have many cars.', good: 'In Jakarta, there are many cars.' } },
  { id: 'GR-015', pattern: '\\b(people|they|we|students|children) (more|very|so) (interested|busy|worried|concerned|aware)\\b', flags: 'gi', message: 'Kemungkinan kurang to be (are) sebelum adjektiva.', suggestion: 'people are more interested', moduleRef: 'U02', examples: { bad: 'People more interested in online shopping.', good: 'People are more interested in online shopping.' } },
  // ── Aturan tambahan (perluasan): subject–verb agreement, bentuk verb, kolokasi preposisi, artikel, ejaan umum ──
  { id: 'GR-016', pattern: '(?<!\\b(?:does|did|doesn\'t|didn\'t|can|could|will|would|should|may|might|must|to|let|lets|help|helps|make|makes|made|why|how)\\s)\\b(he|she|it) (have|do|go|want|need|think|say|like|make|seem|become)\\b', flags: 'gi', message: 'Subjek he/she/it (present simple) memerlukan verb + -s.', suggestion: 'it has / she wants / he thinks', moduleRef: 'U03', examples: { bad: 'She have a lot of experience.', good: 'She has a lot of experience, and it helps her team.' } },
  { id: 'GR-017', pattern: '\\b(people|children|students|many countries|they|we) (does|doesn\'t|wants|needs|thinks|believes|says|likes|prefers|spends|uses|seems)\\b', flags: 'gi', message: 'Subjek plural tidak memakai verb + -s.', suggestion: 'people want / they think', moduleRef: 'U03', examples: { bad: 'Many people thinks that cities are noisy.', good: 'Many people think that cities are noisy.' } },
  { id: 'GR-018', pattern: '\\b(a|an|each|every|another) (people|children|men|women|students|countries|cities|problems|advantages|disadvantages|reasons|things)\\b', flags: 'gi', message: 'Setelah a/an/each/every/another gunakan noun tunggal.', suggestion: 'each student / every country', moduleRef: 'U04', examples: { bad: 'Every students should learn to swim.', good: 'Every student should learn to swim.' } },
  { id: 'GR-019', pattern: '\\b(many|several|few|various|these|those|both|two|three) (problem|country|city|student|reason|advantage|disadvantage|factor|year|child)\\b', flags: 'gi', message: 'Setelah many/several/these/two … gunakan noun plural.', suggestion: 'many problems / these countries', moduleRef: 'U04', examples: { bad: 'There are many reason for this trend.', good: 'There are many reasons for this trend.' } },
  { id: 'GR-020', pattern: '\\bmuch (people|students|cars|problems|countries|things|jobs|children|vehicles)\\b', flags: 'gi', message: '"much" untuk uncountable; noun plural memakai "many".', suggestion: 'many people', moduleRef: 'U04', examples: { bad: 'There are too much cars in the city.', good: 'There are too many cars in the city.' } },
  { id: 'GR-021', pattern: '\\bless (people|students|cars|problems|countries|jobs|children|vehicles|hours|workers)\\b', flags: 'gi', message: 'Untuk noun plural (countable) gunakan "fewer", bukan "less".', suggestion: 'fewer people', moduleRef: 'U04', examples: { bad: 'Less people use buses today.', good: 'Fewer people use buses today.' } },
  { id: 'GR-022', pattern: '\\b(didn\'t|did not|doesn\'t|does not|don\'t|do not) (\\w+ed|went|had|made|took|got|came|saw|gave)\\b', flags: 'gi', group: 2, exceptions: ['need', 'feed', 'proceed', 'succeed', 'exceed', 'speed', 'breed', 'shed', 'embed', 'heed', 'bleed', 'seed', 'weed', 'wed', 'bed', 'shred'], message: 'Setelah do/does/did (not) gunakan verb dasar.', suggestion: 'did not go / does not need', moduleRef: 'U03', examples: { bad: 'The government did not provided enough money.', good: 'The government did not provide enough money.' } },
  { id: 'GR-023', pattern: '\\bto (went|did|made|took|gave|came|saw|wrote|bought|thought|ate|chose)\\b', flags: 'gi', message: 'Setelah "to" (infinitive) gunakan verb dasar.', suggestion: 'to go / to make', moduleRef: 'U26', examples: { bad: 'They decided to went abroad.', good: 'They decided to go abroad.' } },
  { id: 'GR-024', pattern: '\\b(enjoy|enjoys|enjoyed|avoid|avoids|avoided|suggest|suggests|suggested|consider|considers|considered|finish|finished|mind|admit|admitted|deny|denied|practise|practice) to (?!the\\b|them\\b|him\\b|her\\b|me\\b|us\\b|you\\b|be\\b)[a-z]+', flags: 'gi', message: 'Verb ini diikuti gerund (-ing), bukan "to + verb".', suggestion: 'enjoy reading / avoid using', moduleRef: 'U26', examples: { bad: 'Many people avoid to use public transport.', good: 'Many people avoid using public transport.' } },
  { id: 'GR-025', pattern: '\\blook(?:ing)? forward to (meet|see|hear|receive|work|visit|discuss|get|start|join)\\b', flags: 'gi', message: '"look forward to" diikuti -ing.', suggestion: 'look forward to hearing from you', moduleRef: 'U26', examples: { bad: 'I look forward to hear from you.', good: 'I look forward to hearing from you.' } },
  { id: 'GR-026', pattern: '\\b(depend|depends|depended|depending) (of|from)\\b', flags: 'gi', message: '"depend" memakai preposisi "on".', suggestion: 'depend on', moduleRef: 'U04', examples: { bad: 'Success depends of hard work.', good: 'Success depends on hard work.' } },
  { id: 'GR-027', pattern: '\\barriv(e|es|ed|ing) to\\b', flags: 'gi', message: '"arrive" memakai "at" (tempat kecil) atau "in" (kota/negara).', suggestion: 'arrive at the station / arrive in Jakarta', moduleRef: 'U04', examples: { bad: 'We arrived to the airport late.', good: 'We arrived at the airport late.' } },
  { id: 'GR-028', pattern: '\\bexplain(s|ed|ing)? (me|us|him|her|them)\\b', flags: 'gi', message: '"explain" + to + orang.', suggestion: 'explain to me', moduleRef: 'U04', examples: { bad: 'Please explain me the problem.', good: 'Please explain the problem to me.' } },
  { id: 'GR-029', pattern: '\\b(emphasi[sz]e|emphasi[sz]es|emphasi[sz]ed|stress|stresses|stressed|mention|mentions|mentioned) (on|about)\\b', flags: 'gi', message: 'Verb ini langsung diikuti objek, tanpa preposisi.', suggestion: 'emphasise the need / mention the problem', moduleRef: 'U04', examples: { bad: 'The report emphasises on safety.', good: 'The report emphasises safety.' } },
  { id: 'GR-030', pattern: '(?<!\\b(?:a|the|this|its|their|his|her|our|any|no|total|complete|general)\\s)\\b(lacks|lacked|lacking) of\\b', flags: 'gi', message: 'Verb "lack" tanpa "of" (noun: "a lack of").', suggestion: 'The city lacks parks / a lack of parks', moduleRef: 'U04', examples: { bad: 'The city lacks of green space.', good: 'The city lacks green space because of a lack of planning.' } },
  { id: 'GR-031', pattern: '\\bin (Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)s?\\b', flags: 'g', message: 'Hari memakai preposisi "on".', suggestion: 'on Monday', moduleRef: 'U04', examples: { bad: 'The shop is closed in Sunday.', good: 'The shop is closed on Sunday.' } },
  { id: 'GR-032', pattern: '\\bon (19|20)\\d\\d\\b', flags: 'gi', message: 'Tahun memakai preposisi "in".', suggestion: 'in 2020', moduleRef: 'U04', examples: { bad: 'Sales peaked on 2015.', good: 'Sales peaked in 2015.' } },
  { id: 'GR-033', pattern: '\\bsince (\\d+|two|three|four|five|six|seven|eight|nine|ten|several|many) (years|months|weeks|days|decades)\\b', flags: 'gi', message: 'Untuk durasi gunakan "for"; "since" untuk titik waktu.', suggestion: 'for five years / since 2019', moduleRef: 'U03', examples: { bad: 'I have lived here since five years.', good: 'I have lived here for five years.' } },
  { id: 'GR-034', pattern: '\\b(I|we|they|you|he|she) (am|are|is|was|were) (agree|disagree)\\b', flags: 'gi', message: '"agree" adalah verb, tanpa to be.', suggestion: 'I agree / I disagree', moduleRef: 'U02', examples: { bad: 'I am agree with this view.', good: 'I agree with this view.' } },
  { id: 'GR-035', pattern: '\\b(it|this|that) (is|was) (depend|depends)\\b', flags: 'gi', message: '"depend" adalah verb, tanpa to be.', suggestion: 'it depends on', moduleRef: 'U02', examples: { bad: 'It is depend on the situation.', good: 'It depends on the situation.' } },
  { id: 'GR-036', pattern: '\\b(\\w+er|more \\w+|less \\w+) then\\b', flags: 'gi', group: 1, exceptions: ['together', 'after', 'ever', 'never', 'over', 'whether', 'neither', 'either', 'other', 'order', 'consider', 'remember', 'number', 'water', 'summer', 'winter', 'later', 'earlier', 'however', 'rather', 'further', 'letter', 'paper', 'chapter', 'quarter', 'november', 'december', 'october', 'september', 'register', 'answer', 'enter', 'offer', 'suffer', 'gather', 'matter', 'power', 'border', 'semester', 'center', 'centre', 'year', 'per', 'her', 'under'], message: 'Perbandingan memakai "than", bukan "then".', suggestion: 'bigger than / more expensive than', moduleRef: 'U04', examples: { bad: 'Trains are faster then buses.', good: 'Trains are faster than buses.' } },
  { id: 'GR-037', pattern: '\\b(can|could|should|must|will|would|may|might) to (?!the\\b)[a-z]+', flags: 'gi', message: 'Modal verb tidak diikuti "to".', suggestion: 'can go / should consider', moduleRef: 'U15', examples: { bad: 'Students should to study every day.', good: 'Students should study every day.' } },
  { id: 'GR-038', pattern: '\\b(can|could|should|must|will|would|may|might) (not )?(\\w+ed)\\b', flags: 'gi', group: 3, exceptions: ['need', 'feed', 'proceed', 'succeed', 'exceed', 'speed', 'breed', 'shed', 'embed', 'heed', 'bleed', 'seed', 'weed', 'wed', 'bed', 'shred', 'red'], message: 'Setelah modal gunakan verb dasar (bukan bentuk -ed).', suggestion: 'can reduce / will improve', moduleRef: 'U15', examples: { bad: 'This policy will reduced traffic.', good: 'This policy will reduce traffic and could succeed.' } },
  { id: 'GR-039', pattern: '\\b(has|have|had|having) (went|came|took|gave|wrote|ate|saw|did|began|ran|spoke|chose|drove|grew|threw|knew|flew|broke|forgot|stole|became|fell|rose)\\b', flags: 'gi', message: 'Perfect tense memakai past participle (V3).', suggestion: 'have gone / has risen / had become', moduleRef: 'U03', examples: { bad: 'Prices have rose sharply.', good: 'Prices have risen sharply.' } },
  { id: 'GR-040', pattern: '\\b(is|are|was|were|been|be|being) (gave|took|wrote|ate|saw|did|spoke|chose|drove|grew|threw|knew|broke|stole|forgot|began)\\b', flags: 'gi', message: 'Passive voice memakai past participle (V3).', suggestion: 'was given / were taken', moduleRef: 'U05', examples: { bad: 'The prize was gave to the best student.', good: 'The prize was given to the best student.' } },
  { id: 'GR-041', pattern: '\\b(is|are|was|were|been|be) (happen|happened|exist|existed|occur|occurred|consist|consisted|belong|belonged|die|died|arrive|arrived)\\b', flags: 'gi', message: 'Verb intransitif ini tidak bisa dipasifkan (tanpa to be).', suggestion: 'it happened / the problem exists', moduleRef: 'U05', examples: { bad: 'The accident was happened at night.', good: 'The accident happened at night.' } },
  { id: 'GR-042', pattern: '\\b(we|they|you) was\\b', flags: 'gi', message: 'we/they/you memakai "were".', suggestion: 'they were', moduleRef: 'U03', examples: { bad: 'They was very helpful.', good: 'They were very helpful.' } },
  { id: 'GR-043', pattern: '\\bthere (is|was) (many|several|a lot of|lots of|some|two|three|four|five|various|numerous) (\\w+s)\\b', flags: 'gi', group: 3, exceptions: ['progress', 'news', 'success', 'access', 'business', 'stress', 'process', 'address', 'loss', 'gas', 'grass', 'glass', 'physics', 'economics', 'mathematics', 'politics', 'series', 'species', 'means', 'fitness', 'awareness', 'happiness', 'illness'], message: 'Noun plural memakai "there are/were".', suggestion: 'there are many cars', moduleRef: 'U03', examples: { bad: 'There is many cars on the road.', good: 'There are many cars on the road, and there is some progress.' } },
  { id: 'GR-044', pattern: '\\bthere (are|were) (a|an) (?!(?:number|lot|few|variety|range|couple|majority|wide|total|series|host|growing|large|small|huge|significant|increasing|great|good|whole)\\b)', flags: 'gi', message: 'Noun tunggal memakai "there is/was".', suggestion: 'there is a problem', moduleRef: 'U03', examples: { bad: 'There are a park near my house.', good: 'There is a park near my house, and there are a number of shops.' } },
  { id: 'GR-045', pattern: '\\bdespite of\\b|\\b(despite|in spite of) (he|she|it|they|we|I|there|people|students) (is|are|was|were|has|have|had|can|will)\\b', flags: 'gi', message: '"despite" + noun/-ing, atau "despite the fact that" + klausa; tanpa "of".', suggestion: 'despite the cost / although they are', moduleRef: 'U05', examples: { bad: 'Despite of the rain, we went out.', good: 'Despite the rain, we went out.' } },
  { id: 'GR-046', pattern: '\\balthough\\b[^.!?]*,\\s*but\\b', flags: 'gi', message: '"although" dan "but" tidak dipakai bersamaan.', suggestion: 'hapus "but" atau "although"', moduleRef: 'U05', examples: { bad: 'Although cars are fast, but they pollute the air.', good: 'Although cars are fast, they pollute the air.' } },
  { id: 'GR-047', pattern: '\\bbecause of (he|she|it|they|we|I|there|people) (is|are|was|were|has|have|can|will|do|does)\\b', flags: 'gi', message: '"because of" + noun; untuk klausa gunakan "because".', suggestion: 'because they are / because of the cost', moduleRef: 'U05', examples: { bad: 'Many people stay home because of it is cheaper.', good: 'Many people stay home because it is cheaper.' } },
  { id: 'GR-048', pattern: '\\baccording to (me|my opinion|my view)\\b', flags: 'gi', message: '"according to" untuk sumber lain, bukan pendapat sendiri.', suggestion: 'In my opinion, …', moduleRef: 'U04', examples: { bad: 'According to me, cities are safer.', good: 'In my view, cities are safer.' } },
  { id: 'GR-049', pattern: '\\bin the other hand\\b', flags: 'gi', message: 'Frasa yang benar: "On the other hand".', suggestion: 'On the other hand,', moduleRef: 'U05', examples: { bad: 'In the other hand, it is costly.', good: 'On the other hand, it is costly.' } },
  { id: 'GR-050', pattern: '\\b\\d+(\\.\\d+)? percents\\b|\\b(two|three|four|five|six|seven|eight|nine|ten|\\d+(\\.\\d+)?) (hundreds|thousands|millions|billions) (?!of\\b)', flags: 'gi', message: 'Setelah angka: "percent", "million", "thousand" tanpa -s.', suggestion: '20 percent / two million people', moduleRef: 'U04', examples: { bad: 'About two millions people live there.', good: 'About two million people live there, and millions of tourists visit.' } },
  { id: 'GR-051', pattern: '\\b(a|an) (information|advice|knowledge|equipment|furniture|luggage|homework|evidence|feedback)\\b(?! (?:project|team|centre|center|form|desk|system|report|economy|club|session|base)\\b)', flags: 'gi', message: 'Uncountable noun tidak memakai a/an.', suggestion: 'some advice / a piece of advice', moduleRef: 'U04', examples: { bad: 'She gave me an advice.', good: 'She gave me some advice.' } },
  { id: 'GR-052', pattern: '\\bnow a ?days\\b|\\balot\\b|\\beveryday(?=[.!?,])', flags: 'gi', message: 'Ejaan: nowadays, a lot, every day (keterangan waktu).', suggestion: 'nowadays / a lot / every day', moduleRef: null, examples: { bad: 'Now a days, alot of students study everyday.', good: 'Nowadays, a lot of students study every day.' } },
  { id: 'GR-053', pattern: '(?:^|[\\s(])i(?=[\\s\'’])', flags: 'g', message: 'Kata ganti "I" selalu huruf besar.', suggestion: 'I', moduleRef: null, examples: { bad: 'In my view, i think it is useful.', good: 'In my view, it is useful.' } },
  { id: 'GR-054', pattern: '\\bsuch (problem|issue|situation|thing|case|person|place|reason|policy|change)\\b', flags: 'gi', message: '"such" + noun tunggal countable memerlukan "a".', suggestion: 'such a problem', moduleRef: 'U04', examples: { bad: 'Such problem is hard to solve.', good: 'Such a problem is hard to solve.' } },
  { id: 'GR-055', pattern: '\\bits (is|was|has|will)\\b|\\btheir (is|are|was|were)\\b|\\byour welcome\\b|\\b(could|should|would|must|might) of\\b', flags: 'gi', message: 'Kata yang mirip bunyi tertukar (its/it\'s, their/there, your/you\'re, could have).', suggestion: "it's / there are / you're / could have", moduleRef: null, examples: { bad: 'Their are many options and its is clear.', good: 'There are many options and it is clear.' } },
  { id: 'GR-056', pattern: '\\bin (my|our) (opinion|view),? (I|we) (think|believe|feel)\\b', flags: 'gi', message: 'Redundan: "In my opinion" sudah berarti "I think".', suggestion: 'In my opinion, … / I believe …', moduleRef: null, examples: { bad: 'In my opinion, I think tourism is useful.', good: 'In my opinion, tourism is useful.' } },
  { id: 'GR-057', pattern: '\\b(the )?same with\\b|\\bdifferent with\\b', flags: 'gi', message: 'Gunakan "the same as" dan "different from".', suggestion: 'the same as / different from', moduleRef: 'U04', examples: { bad: 'My answer is different with yours.', good: 'My answer is different from yours.' } },
  { id: 'GR-058', pattern: '\\breason (why )?(\\w+ )?is because\\b', flags: 'gi', message: 'Redundan: "The reason is that …" (bukan "is because").', suggestion: 'The reason is that …', moduleRef: 'U05', examples: { bad: 'The main reason is because prices rose.', good: 'The main reason is that prices rose.' } },
]
