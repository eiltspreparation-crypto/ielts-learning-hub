/**
 * vocabulary.js
 * Kata disimpan sekali (vocabulary), lalu dikelompokkan ke set dan latihan yang merujuk id kata.
 * Latihan memakai QuestionGroup yang sama dengan Listening/Reading, jadi dinilai oleh scoring.js.
 * Sumber: "R08 - Kosakata Akademik 4 Set Mingguan" (Drive IELTS/Reading) dan
 * "W08 - Cohesion Paraphrasing dan Kosakata Topik" (Drive IELTS/Writing). Set phrasal verbs disusun baru.
 *
 * category: academic | topic | attitude | synonym | collocation | phrasal_verb
 */

export const vocabSets = [
  { id: 'V-SET1', title: 'Kata Kerja & Kata Umum Akademik', week: 1, level: 'intermediate', category: 'academic', objective: 'Mengenali dan memakai 25 kata akademik umum (AWL) dalam kalimat.' },
  { id: 'V-SET2', title: 'Sebab-Akibat, Perubahan & Perbandingan', week: 2, level: 'intermediate', category: 'academic', objective: 'Menjelaskan sebab-akibat, perubahan, dan perbandingan data dengan kosakata yang tepat.' },
  { id: 'V-SET3', title: 'Topik Essay Populer', week: 3, level: 'upper_intermediate', category: 'topic', objective: 'Menguasai kosakata topik essay populer: pendidikan, teknologi, lingkungan, kesehatan, dan masyarakat.' },
  { id: 'V-SET4', title: 'Kata Sikap Penulis', week: 4, level: 'advanced', category: 'attitude', objective: 'Mengenali sikap penulis (positif, negatif, ragu) untuk soal Yes/No/Not Given dan Multiple Choice.' },
  { id: 'V-SET5', title: 'Synonyms & Paraphrasing', week: 5, level: 'intermediate', category: 'synonym', objective: 'Mengganti kata sederhana dengan sinonim akademik untuk paraphrasing.' },
  { id: 'V-SET6', title: 'Collocations per Topik', week: 6, level: 'upper_intermediate', category: 'collocation', objective: 'Memakai collocation per topik agar Lexical Resource terdengar alami.' },
  { id: 'V-SET7', title: 'Phrasal Verbs Akademik', week: 7, level: 'intermediate', category: 'phrasal_verb', objective: 'Memahami dan memakai phrasal verbs yang sering muncul di teks akademik dan Task 1.' },
];

const slug = (w) => w.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** w(set, word, pos, meaningId, example, extra) → entri kosakata; id = "V-" + slug kecuali diberi extra.id. */
const w = (set, word, pos, meaningId, example, extra = {}) => ({
  id: `V-${slug(word)}`, word, pos, set, meaningId, example, ...extra,
});

const SET1 = 'V-SET1', SET2 = 'V-SET2', SET3 = 'V-SET3', SET4 = 'V-SET4', SET5 = 'V-SET5', SET6 = 'V-SET6', SET7 = 'V-SET7';
const L = { i: 'intermediate', u: 'upper_intermediate', a: 'advanced' };

export const vocabulary = [
  // ── Set 1: Kata Kerja & Kata Umum Akademik ──
  w(SET1, 'analyse', 'verb', 'menganalisis', 'Researchers analysed data from 2,000 students.', { level: L.i, awl: true, wordFamily: ['analysis', 'analytical', 'analyst'], synonyms: ['examine', 'study'], collocations: ['analyse data', 'carefully analyse'] }),
  w(SET1, 'approach', 'noun', 'pendekatan', 'A new approach to teaching reading.', { level: L.i, awl: true }),
  w(SET1, 'assess', 'verb', 'menilai', 'It is difficult to assess the long-term effects.', { level: L.i, awl: true, synonyms: ['evaluate'] }),
  w(SET1, 'benefit', 'noun/verb', 'manfaat / menguntungkan', 'Exercise benefits mental health.', { level: L.i, awl: true }),
  w(SET1, 'consequence', 'noun', 'akibat', 'Pollution has serious consequences.', { level: L.i, awl: true }),
  w(SET1, 'contribute (to)', 'verb', 'berkontribusi', 'Several factors contribute to obesity.', { id: 'V-contribute', level: L.i, awl: true }),
  w(SET1, 'decline', 'noun/verb', 'menurun / penurunan', 'a decline in birth rates', { level: L.i, awl: true, synonyms: ['decrease', 'fall', 'drop'], collocations: ['a steady decline', 'decline sharply'], usedIn: ['writing_task1'] }),
  w(SET1, 'demonstrate', 'verb', 'menunjukkan', 'The study demonstrates a clear link.', { level: L.i, awl: true }),
  w(SET1, 'emerge', 'verb', 'muncul', 'New problems emerged after the change.', { level: L.i, awl: true }),
  w(SET1, 'enhance', 'verb', 'meningkatkan (kualitas)', 'Technology can enhance learning.', { level: L.i, awl: true }),
  w(SET1, 'estimate', 'verb/noun', 'memperkirakan', 'It is estimated that 40% of students work part-time.', { level: L.i, awl: true }),
  w(SET1, 'evidence', 'noun', 'bukti', 'There is little evidence that the policy works.', { level: L.i, awl: true }),
  w(SET1, 'factor', 'noun', 'faktor', 'a key factor in success', { level: L.i, awl: true }),
  w(SET1, 'impact', 'noun', 'dampak', 'the impact of tourism on Bali', { level: L.i, awl: true }),
  w(SET1, 'indicate', 'verb', 'menunjukkan / mengindikasikan', 'Figures indicate a rise in unemployment.', { level: L.i, awl: true, synonyms: ['show', 'suggest'] }),
  w(SET1, 'issue', 'noun', 'masalah / isu', 'a controversial issue', { level: L.i, awl: true }),
  w(SET1, 'maintain', 'verb', 'mempertahankan', 'maintain a healthy weight', { level: L.i, awl: true }),
  w(SET1, 'obtain', 'verb', 'memperoleh', 'obtain information', { level: L.i, awl: true }),
  w(SET1, 'occur', 'verb', 'terjadi', 'Most accidents occur at night.', { level: L.i, awl: true }),
  w(SET1, 'policy', 'noun', 'kebijakan', 'government policy on education', { level: L.i, awl: true }),
  w(SET1, 'significant', 'adjective', 'signifikan / penting', 'a significant increase', { level: L.i, awl: true }),
  w(SET1, 'source', 'noun', 'sumber', 'a major source of income', { level: L.i, awl: true }),
  w(SET1, 'strategy', 'noun', 'strategi', 'an effective strategy', { level: L.i, awl: true }),
  w(SET1, 'sufficient', 'adjective', 'cukup', 'sufficient funding', { level: L.i, awl: true }),
  w(SET1, 'trend', 'noun', 'tren', 'an upward trend', { level: L.i, awl: true }),

  // ── Set 2: Sebab-Akibat, Perubahan & Perbandingan ──
  w(SET2, 'accelerate', 'verb', 'mempercepat', 'Urbanisation accelerated after 1990.', { level: L.i }),
  w(SET2, 'alter', 'verb', 'mengubah', 'alter the course of history', { level: L.i, awl: true }),
  w(SET2, 'attribute (to)', 'verb', 'menghubungkan (sebab) ke', 'The rise is attributed to lower prices.', { id: 'V-attribute', level: L.i, awl: true }),
  w(SET2, 'comparable', 'adjective', 'sebanding', 'comparable figures', { level: L.i }),
  w(SET2, 'considerable', 'adjective', 'cukup besar', 'considerable progress', { level: L.i, awl: true }),
  w(SET2, 'constant', 'adjective', 'tetap / konstan', 'The figure remained constant.', { level: L.i, awl: true }),
  w(SET2, 'derive (from)', 'verb', 'berasal dari', 'Many English words derive from Latin.', { id: 'V-derive', level: L.i, awl: true }),
  w(SET2, 'diminish', 'verb', 'berkurang', 'diminish the risk', { level: L.i, awl: true }),
  w(SET2, 'dramatic', 'adjective', 'drastis', 'a dramatic fall', { level: L.i, usedIn: ['writing_task1'] }),
  w(SET2, 'eliminate', 'verb', 'menghilangkan', 'eliminate poverty', { level: L.i, awl: true }),
  w(SET2, 'exceed', 'verb', 'melebihi', 'Demand exceeded supply.', { level: L.i, awl: true }),
  w(SET2, 'fluctuate', 'verb', 'naik-turun', 'Prices fluctuated throughout the year.', { level: L.i, awl: true, usedIn: ['writing_task1'] }),
  w(SET2, 'gradual', 'adjective', 'bertahap', 'a gradual improvement', { level: L.i }),
  w(SET2, 'inevitable', 'adjective', 'tak terhindarkan', 'Change is inevitable.', { level: L.u, awl: true }),
  w(SET2, 'lead to', 'verb', 'menyebabkan', 'Stress can lead to illness.', { level: L.i }),
  w(SET2, 'marginal', 'adjective', 'sedikit sekali', 'a marginal increase', { level: L.u }),
  w(SET2, 'outweigh', 'verb', 'melebihi (nilai/bobot)', 'The benefits outweigh the drawbacks.', { level: L.u, usedIn: ['writing_task2'] }),
  w(SET2, 'peak', 'noun/verb', 'puncak', 'reached a peak in 2010', { level: L.i, usedIn: ['writing_task1'] }),
  w(SET2, 'proportion', 'noun', 'proporsi', 'a large proportion of students', { level: L.i, awl: true }),
  w(SET2, 'result in', 'verb', 'berakibat', 'The policy resulted in higher prices.', { level: L.i }),
  w(SET2, 'similarly', 'adverb', 'demikian pula', 'Similarly, Japan has an ageing population.', { level: L.i, awl: true }),
  w(SET2, 'substantial', 'adjective', 'besar / substansial', 'a substantial amount', { level: L.u }),
  w(SET2, 'trigger', 'verb', 'memicu', 'trigger a crisis', { level: L.u, awl: true }),
  w(SET2, 'whereas', 'conjunction', 'sedangkan', 'Men prefer X, whereas women prefer Y.', { level: L.i }),
  w(SET2, 'widespread', 'adjective', 'meluas', 'widespread support', { level: L.u }),

  // ── Set 3: Topik Essay Populer ──
  w(SET3, 'curriculum', 'noun', 'kurikulum', 'Coding should be part of the school curriculum.', { level: L.u, topic: 'education' }),
  w(SET3, 'compulsory', 'adjective', 'wajib', 'Mathematics is compulsory in all schools.', { level: L.u, topic: 'education' }),
  w(SET3, 'tuition fees', 'noun', 'biaya kuliah', 'High tuition fees discourage poorer students.', { level: L.u, topic: 'education' }),
  w(SET3, 'literacy', 'noun', 'kemampuan baca-tulis', 'Adult literacy rates have improved.', { level: L.u, topic: 'education' }),
  w(SET3, 'vocational training', 'noun', 'pelatihan kejuruan', 'Vocational training prepares students for skilled jobs.', { level: L.u, topic: 'education' }),
  w(SET3, 'automation', 'noun', 'otomatisasi', 'Automation may replace many factory jobs.', { level: L.u, topic: 'technology' }),
  w(SET3, 'innovation', 'noun', 'inovasi', 'Innovation drives economic growth.', { level: L.u, topic: 'technology' }),
  w(SET3, 'privacy', 'noun', 'privasi', 'Social media threatens online privacy.', { level: L.u, topic: 'technology' }),
  w(SET3, 'reliance on', 'noun', 'ketergantungan pada', 'Our reliance on smartphones is growing.', { level: L.u, topic: 'technology' }),
  w(SET3, 'obsolete', 'adjective', 'usang', 'Many skills quickly become obsolete.', { level: L.u, topic: 'technology' }),
  w(SET3, 'emissions', 'noun', 'emisi', 'Cars are a major source of carbon emissions.', { level: L.u, topic: 'environment' }),
  w(SET3, 'renewable energy', 'noun', 'energi terbarukan', 'Governments should invest in renewable energy.', { level: L.u, topic: 'environment' }),
  w(SET3, 'deforestation', 'noun', 'penggundulan hutan', 'Deforestation threatens orangutans.', { level: L.u, topic: 'environment' }),
  w(SET3, 'sustainable', 'adjective', 'berkelanjutan', 'sustainable tourism', { level: L.u, topic: 'environment' }),
  w(SET3, 'biodiversity', 'noun', 'keanekaragaman hayati', 'Indonesia has rich biodiversity.', { level: L.u, topic: 'environment' }),
  w(SET3, 'sedentary lifestyle', 'noun phrase', 'gaya hidup kurang gerak', 'A sedentary lifestyle increases the risk of obesity.', { id: 'V-sedentary', level: L.u, topic: 'health' }),
  w(SET3, 'obesity', 'noun', 'obesitas', 'Childhood obesity is rising.', { level: L.u, topic: 'health' }),
  w(SET3, 'life expectancy', 'noun', 'angka harapan hidup', 'Life expectancy has increased worldwide.', { level: L.u, topic: 'health' }),
  w(SET3, 'preventive measures', 'noun', 'tindakan pencegahan', 'Preventive measures are cheaper than treatment.', { level: L.u, topic: 'health' }),
  w(SET3, 'well-being', 'noun', 'kesejahteraan', 'Exercise improves mental well-being.', { level: L.u, topic: 'health' }),
  w(SET3, 'urbanisation', 'noun', 'urbanisasi', 'Rapid urbanisation puts pressure on housing.', { level: L.u, topic: 'society' }),
  w(SET3, 'infrastructure', 'noun', 'infrastruktur', 'Rural areas need better infrastructure.', { level: L.u, topic: 'society' }),
  w(SET3, 'inequality', 'noun', 'ketidaksetaraan', 'Income inequality is widening.', { level: L.u, topic: 'society' }),
  w(SET3, 'unemployment', 'noun', 'pengangguran', 'Youth unemployment remains high.', { level: L.u, topic: 'work' }),
  w(SET3, 'work-life balance', 'noun', 'keseimbangan kerja-hidup', 'Remote working can improve work-life balance.', { level: L.u, topic: 'work' }),

  // ── Set 4: Kata Sikap Penulis ──
  w(SET4, 'advocate', 'verb', 'mendukung', 'She advocates a ban on single-use plastics.', { level: L.a, attitude: 'positive' }),
  w(SET4, 'endorse', 'verb', 'menyetujui', 'The report endorses the new policy.', { level: L.a, attitude: 'positive' }),
  w(SET4, 'praise', 'verb', 'memuji', 'He praises the scheme for its simplicity.', { level: L.a, attitude: 'positive' }),
  w(SET4, 'acknowledge', 'verb', 'mengakui', 'The author acknowledges the limitations of the study.', { level: L.a, attitude: 'neutral' }),
  w(SET4, 'concede', 'verb', 'mengakui (dengan enggan)', 'Critics concede that the plan has some merit.', { level: L.a, attitude: 'neutral' }),
  w(SET4, 'assert / claim', 'verb', 'menegaskan / mengklaim', 'The company claims that its products are safe.', { id: 'V-assert-claim', level: L.a, attitude: 'neutral' }),
  w(SET4, 'speculate', 'verb', 'berspekulasi', 'Researchers speculate that the effect may be temporary.', { level: L.a, attitude: 'doubtful' }),
  w(SET4, 'tentative', 'adjective', 'belum pasti', 'The findings are tentative.', { level: L.a, attitude: 'doubtful' }),
  w(SET4, 'sceptical', 'adjective', 'skeptis', 'Critics are sceptical of the government’s claims.', { level: L.a, attitude: 'negative', usedIn: ['reading_ynng'] }),
  w(SET4, 'dismiss', 'verb', 'menolak (anggap tak penting)', 'The author dismisses the theory as unrealistic.', { level: L.a, attitude: 'negative' }),
  w(SET4, 'challenge', 'verb', 'menantang (ide)', 'New data challenge this view.', { level: L.a, attitude: 'negative' }),
  w(SET4, 'criticise', 'verb', 'mengkritik', 'The plan was widely criticised.', { level: L.a, attitude: 'negative' }),
  w(SET4, 'overestimate', 'verb', 'melebih-lebihkan', 'Earlier studies overestimated the benefits.', { level: L.a, attitude: 'negative' }),
  w(SET4, 'flawed', 'adjective', 'cacat / bermasalah', 'The method was seriously flawed.', { level: L.a, attitude: 'negative' }),
  w(SET4, 'controversial', 'adjective', 'kontroversial', 'a controversial decision', { level: L.a }),
  w(SET4, 'admittedly', 'adverb', 'memang (diakui)', 'Admittedly, the policy is expensive.', { level: L.a, attitude: 'concession' }),
  w(SET4, 'nevertheless', 'adverb', 'namun demikian', 'It is costly. Nevertheless, it is worth it.', { level: L.a, attitude: 'contrast' }),
  w(SET4, 'arguably', 'adverb', 'dapat dikatakan', 'It is arguably the best solution.', { level: L.a, attitude: 'opinion' }),
  w(SET4, 'undoubtedly', 'adverb', 'tidak diragukan', 'Technology has undoubtedly changed education.', { level: L.a, attitude: 'certain' }),
  w(SET4, 'presumably', 'adverb', 'mungkin (diduga)', 'Presumably, prices will rise.', { level: L.a, attitude: 'doubtful' }),

  // ── Set 5: Synonyms & Paraphrasing (kata sederhana → akademik) ──
  w(SET5, 'beneficial', 'adjective', 'bermanfaat (pengganti good)', 'Regular exercise is beneficial to health.', { level: L.i, category: 'synonym', replaces: 'good', synonyms: ['positive', 'advantageous'] }),
  w(SET5, 'detrimental', 'adjective', 'merugikan (pengganti bad)', 'Smoking is detrimental to health.', { level: L.u, category: 'synonym', replaces: 'bad', synonyms: ['harmful', 'negative'] }),
  w(SET5, 'substantial', 'adjective', 'besar (pengganti big)', 'a substantial rise in prices', { id: 'V-substantial-syn', level: L.u, category: 'synonym', replaces: 'big', synonyms: ['significant', 'considerable'] }),
  w(SET5, 'a great deal of', 'quantifier', 'banyak (uncountable; pengganti a lot of)', 'a great deal of money', { level: L.i, category: 'synonym', replaces: 'a lot of', synonyms: ['numerous (countable)', 'a large number of (countable)'] }),
  w(SET5, 'acquire', 'verb', 'memperoleh (pengganti get)', 'Children acquire language quickly.', { level: L.i, category: 'synonym', replaces: 'get', synonyms: ['obtain', 'gain'] }),
  w(SET5, 'illustrate', 'verb', 'menggambarkan (pengganti show)', 'The graph illustrates changes in water use.', { level: L.i, category: 'synonym', replaces: 'show', synonyms: ['demonstrate', 'reveal'] }),
  w(SET5, 'argue', 'verb', 'berpendapat (pengganti think)', 'Some people argue that zoos are cruel.', { level: L.i, category: 'synonym', replaces: 'think', synonyms: ['believe', 'maintain'] }),
  w(SET5, 'crucial', 'adjective', 'sangat penting (pengganti very important)', 'Education is crucial for development.', { level: L.i, category: 'synonym', replaces: 'very important', synonyms: ['essential', 'vital'] }),
  w(SET5, 'assist', 'verb', 'membantu (pengganti help)', 'Technology can assist elderly people.', { level: L.i, category: 'synonym', replaces: 'help', synonyms: ['support', 'enable'] }),
  w(SET5, 'in recent years', 'phrase', 'beberapa tahun terakhir (pengganti nowadays)', 'In recent years, online learning has grown.', { level: L.i, category: 'synonym', replaces: 'nowadays', synonyms: ['currently'] }),
  w(SET5, 'young people', 'noun phrase', 'anak muda (pengganti children/teenagers)', 'Young people spend hours online.', { level: L.i, category: 'synonym', replaces: 'children', synonyms: ['the younger generation', 'adolescents'] }),
  w(SET5, 'purchase', 'verb', 'membeli (pengganti buy)', 'Consumers purchase products they do not need.', { level: L.i, category: 'synonym', replaces: 'buy', synonyms: ['acquire'] }),

  // ── Set 6: Collocations per topik ──
  w(SET6, 'acquire knowledge', 'collocation', 'memperoleh pengetahuan', 'Students acquire knowledge through practice.', { level: L.u, category: 'collocation', topic: 'education' }),
  w(SET6, 'critical thinking', 'collocation', 'berpikir kritis', 'Debates develop critical thinking.', { level: L.u, category: 'collocation', topic: 'education' }),
  w(SET6, 'rote learning', 'collocation', 'belajar hafalan', 'Rote learning does not encourage creativity.', { level: L.u, category: 'collocation', topic: 'education' }),
  w(SET6, 'drop out of school', 'collocation', 'putus sekolah', 'Poverty forces many children to drop out of school.', { level: L.u, category: 'collocation', topic: 'education' }),
  w(SET6, 'broaden one’s horizons', 'collocation', 'memperluas wawasan', 'Studying abroad broadens your horizons.', { id: 'V-broaden-horizons', level: L.u, category: 'collocation', topic: 'education' }),
  w(SET6, 'digital literacy', 'collocation', 'literasi digital', 'Digital literacy is an essential skill.', { level: L.u, category: 'collocation', topic: 'technology' }),
  w(SET6, 'screen time', 'collocation', 'waktu di depan layar', 'Parents should limit children’s screen time.', { level: L.u, category: 'collocation', topic: 'technology' }),
  w(SET6, 'become over-reliant on', 'collocation', 'terlalu bergantung pada', 'Students may become over-reliant on AI tools.', { level: L.u, category: 'collocation', topic: 'technology' }),
  w(SET6, 'the digital divide', 'collocation', 'kesenjangan digital', 'The digital divide between cities and villages remains.', { level: L.u, category: 'collocation', topic: 'technology' }),
  w(SET6, 'greenhouse gas emissions', 'collocation', 'emisi gas rumah kaca', 'Greenhouse gas emissions must be cut.', { level: L.u, category: 'collocation', topic: 'environment' }),
  w(SET6, 'carbon footprint', 'collocation', 'jejak karbon', 'Flying increases your carbon footprint.', { level: L.u, category: 'collocation', topic: 'environment' }),
  w(SET6, 'take drastic measures', 'collocation', 'mengambil langkah tegas', 'Governments must take drastic measures to cut pollution.', { level: L.u, category: 'collocation', topic: 'environment' }),
  w(SET6, 'raise public awareness', 'collocation', 'meningkatkan kesadaran masyarakat', 'Campaigns can raise public awareness of recycling.', { level: L.u, category: 'collocation', topic: 'environment' }),
  w(SET6, 'balanced diet', 'collocation', 'pola makan seimbang', 'A balanced diet prevents many diseases.', { level: L.u, category: 'collocation', topic: 'health' }),
  w(SET6, 'take regular exercise', 'collocation', 'berolahraga teratur', 'Adults should take regular exercise.', { level: L.u, category: 'collocation', topic: 'health' }),
  w(SET6, 'put a strain on', 'collocation', 'membebani', 'An ageing population puts a strain on hospitals.', { level: L.u, category: 'collocation', topic: 'health' }),
  w(SET6, 'job security', 'collocation', 'jaminan pekerjaan', 'Many young workers lack job security.', { level: L.u, category: 'collocation', topic: 'work' }),
  w(SET6, 'the cost of living', 'collocation', 'biaya hidup', 'The cost of living in Jakarta is rising.', { level: L.u, category: 'collocation', topic: 'work' }),
  w(SET6, 'implement policies', 'collocation', 'menerapkan kebijakan', 'Governments should implement policies to reduce waste.', { level: L.u, category: 'collocation', topic: 'society' }),
  w(SET6, 'traffic congestion', 'collocation', 'kemacetan lalu lintas', 'Traffic congestion is a major problem in big cities.', { level: L.u, category: 'collocation', topic: 'cities' }),
  w(SET6, 'deter criminals', 'collocation', 'mencegah pelaku kejahatan', 'Longer sentences may not deter criminals.', { level: L.u, category: 'collocation', topic: 'crime' }),

  // ── Set 7: Phrasal verbs akademik ──
  w(SET7, 'carry out', 'phrasal verb', 'melaksanakan', 'The survey was carried out in 2019.', { level: L.i, category: 'phrasal_verb', synonyms: ['conduct'] }),
  w(SET7, 'set up', 'phrasal verb', 'mendirikan', 'The charity was set up in 2005.', { level: L.i, category: 'phrasal_verb', synonyms: ['establish'] }),
  w(SET7, 'cut down on', 'phrasal verb', 'mengurangi', 'We should cut down on sugar.', { level: L.i, category: 'phrasal_verb', synonyms: ['reduce'] }),
  w(SET7, 'deal with', 'phrasal verb', 'menangani', 'Governments must deal with unemployment.', { level: L.i, category: 'phrasal_verb', synonyms: ['tackle', 'address'] }),
  w(SET7, 'look into', 'phrasal verb', 'menyelidiki', 'The police are looking into the case.', { level: L.i, category: 'phrasal_verb', synonyms: ['investigate'] }),
  w(SET7, 'point out', 'phrasal verb', 'menunjukkan / menyatakan', 'The author points out that costs are rising.', { level: L.i, category: 'phrasal_verb', synonyms: ['note', 'indicate'] }),
  w(SET7, 'bring about', 'phrasal verb', 'menyebabkan (perubahan)', 'Technology has brought about major changes.', { level: L.u, category: 'phrasal_verb', synonyms: ['cause'] }),
  w(SET7, 'phase out', 'phrasal verb', 'menghapus bertahap', 'Coal plants will be phased out by 2040.', { level: L.u, category: 'phrasal_verb', synonyms: ['gradually eliminate'] }),
  w(SET7, 'rely on', 'phrasal verb', 'bergantung pada', 'Many families rely on one income.', { level: L.i, category: 'phrasal_verb', synonyms: ['depend on'] }),
  w(SET7, 'take up', 'phrasal verb', 'mulai menekuni', 'More adults are taking up cycling.', { level: L.i, category: 'phrasal_verb', synonyms: ['start'] }),
  w(SET7, 'give up', 'phrasal verb', 'berhenti', 'It is hard to give up smoking.', { level: L.i, category: 'phrasal_verb', synonyms: ['quit', 'abandon'] }),
  w(SET7, 'level off', 'phrasal verb', 'menjadi stabil', 'Sales levelled off after 2015.', { level: L.u, category: 'phrasal_verb', synonyms: ['stabilise', 'plateau'], usedIn: ['writing_task1'] }),
];

const pad = (n) => String(n);
const LETTERS = 'ABCD';
const q = (ex, n, prompt, answer, explanation, extra = {}) => ({ id: `${ex}-Q${pad(n)}`, number: n, prompt, answer: [].concat(answer), explanation, ...extra });
const mc = (ex, n, prompt, choices, correct, explanation, extra = {}) => ({
  id: `${ex}-Q${pad(n)}`, number: n, prompt, options: choices.map((text, i) => ({ key: LETTERS[i], text })), answer: [LETTERS[correct]], explanation, ...extra,
});

/** Latihan kosakata = QuestionGroup biasa. */
export const vocabExercises = [
  {
    id: 'V-EX-SET1',
    set: 'V-SET1',
    groups: [
      {
        id: 'V-EX-SET1-G1',
        type: 'completion',
        variant: 'sentence',
        instruction: 'Isi dengan kata yang tepat (ubah bentuk jika perlu).',
        answerMode: 'text',
        wordLimit: { words: 1, number: false },
        questions: [
          q('V-EX-SET1', 1, 'The report ___ that unemployment fell slightly last year.', ['indicates', 'indicated'], 'Subjek tunggal → indicates (atau indicated).', { wordRef: 'V-indicate' }),
          q('V-EX-SET1', 2, 'Lack of sleep can ___ to weight gain.', 'contribute', 'contribute to = berkontribusi pada.', { wordRef: 'V-contribute' }),
          q('V-EX-SET1', 3, 'There has been a steady ___ in the number of farmers.', 'decline', '“a steady decline” = kolokasi umum.', { wordRef: 'V-decline' }),
          q('V-EX-SET1', 4, 'Teachers need ___ time to prepare lessons.', 'sufficient', 'sufficient = cukup (adjective sebelum noun).', { wordRef: 'V-sufficient' }),
          q('V-EX-SET1', 5, 'It is ___ that two million people visit the park each year.', 'estimated', 'Pola pasif: It is estimated that….', { wordRef: 'V-estimate' }),
          q('V-EX-SET1', 6, 'The new ___ aims to reduce plastic waste.', 'policy', 'policy = kebijakan.', { wordRef: 'V-policy' }),
        ],
      },
    ],
  },
  {
    id: 'V-EX-SET2',
    set: 'V-SET2',
    groups: [
      {
        id: 'V-EX-SET2-G1',
        type: 'mcq',
        instruction: 'Pilih kata yang tepat.',
        questions: [
          mc('V-EX-SET2', 1, 'Sales ___ between 200 and 300 units.', ['fluctuated', 'eliminated'], 0, 'fluctuate = naik-turun.', { wordRef: 'V-fluctuate' }),
          mc('V-EX-SET2', 2, 'The success was ___ to good management.', ['attributed', 'derived'], 0, 'be attributed to = disebabkan oleh.', { wordRef: 'V-attribute' }),
          mc('V-EX-SET2', 3, 'In my opinion, the advantages ___ the disadvantages.', ['exceed', 'outweigh'], 1, 'outweigh = lebih besar bobotnya (untuk kelebihan/kekurangan).', { wordRef: 'V-outweigh' }),
          mc('V-EX-SET2', 4, 'Car ownership increased ___ from 5% to 45%.', ['dramatically', 'constantly'], 0, 'Kenaikan besar → dramatically.', { wordRef: 'V-dramatic' }),
          mc('V-EX-SET2', 5, 'Unemployment reached a ___ of 12% in 2009.', ['peak', 'proportion'], 0, 'reach a peak of = mencapai puncak.', { wordRef: 'V-peak' }),
          mc('V-EX-SET2', 6, 'Coffee consumption rose, ___ tea consumption fell.', ['whereas', 'similarly'], 0, 'whereas = sedangkan (kontras).', { wordRef: 'V-whereas' }),
        ],
      },
    ],
  },
  {
    id: 'V-EX-SET3',
    set: 'V-SET3',
    groups: [
      {
        id: 'V-EX-SET3-G1',
        type: 'matching',
        variant: 'classification',
        instruction: 'Kelompokkan kata ke topik essay yang paling sesuai.',
        allowReuse: true,
        options: [
          { key: 'A', text: 'Education' }, { key: 'B', text: 'Technology' }, { key: 'C', text: 'Environment' }, { key: 'D', text: 'Health' },
        ],
        questions: [
          q('V-EX-SET3', 1, 'vocational training', 'A', 'Pelatihan kejuruan → Education.', { wordRef: 'V-vocational-training' }),
          q('V-EX-SET3', 2, 'biodiversity', 'C', 'Keanekaragaman hayati → Environment.', { wordRef: 'V-biodiversity' }),
          q('V-EX-SET3', 3, 'life expectancy', 'D', 'Angka harapan hidup → Health.', { wordRef: 'V-life-expectancy' }),
          q('V-EX-SET3', 4, 'automation', 'B', 'Otomatisasi → Technology.', { wordRef: 'V-automation' }),
          q('V-EX-SET3', 5, 'tuition fees', 'A', 'Biaya kuliah → Education.', { wordRef: 'V-tuition-fees' }),
          q('V-EX-SET3', 6, 'deforestation', 'C', 'Penggundulan hutan → Environment.', { wordRef: 'V-deforestation' }),
        ],
      },
    ],
  },
  {
    id: 'V-EX-SET4',
    set: 'V-SET4',
    groups: [
      {
        id: 'V-EX-SET4-G1',
        type: 'matching',
        variant: 'classification',
        instruction: 'Positif (P), Negatif (N), atau Ragu (R)?',
        allowReuse: true,
        options: [{ key: 'P', text: 'Positif' }, { key: 'N', text: 'Negatif' }, { key: 'R', text: 'Ragu' }],
        questions: [
          q('V-EX-SET4', 1, 'The author dismisses the theory as unrealistic.', 'N', '“dismiss” = menolak.', { wordRef: 'V-dismiss' }),
          q('V-EX-SET4', 2, 'The findings are tentative.', 'R', '“tentative” = belum pasti.', { wordRef: 'V-tentative' }),
          q('V-EX-SET4', 3, 'She advocates a ban on single-use plastics.', 'P', '“advocate” = mendukung.', { wordRef: 'V-advocate' }),
          q('V-EX-SET4', 4, 'Critics are sceptical of the government’s claims.', 'N', '“sceptical” = skeptis.', { wordRef: 'V-sceptical' }),
          q('V-EX-SET4', 5, 'He praises the scheme for its simplicity.', 'P', '“praise” = memuji.', { wordRef: 'V-praise' }),
          q('V-EX-SET4', 6, 'The researchers speculate that the effect may be temporary.', 'R', '“speculate” = berspekulasi.', { wordRef: 'V-speculate' }),
        ],
      },
    ],
  },
  {
    id: 'V-EX-SET5',
    set: 'V-SET5',
    groups: [
      {
        id: 'V-EX-SET5-G1',
        type: 'mcq',
        instruction: 'Pilih paraphrase akademik terbaik untuk kata yang dicetak tebal.',
        questions: [
          mc('V-EX-SET5', 1, 'Exercise is **good** for mental health.', ['beneficial', 'nice', 'big'], 0, 'good → beneficial.', { wordRef: 'V-beneficial' }),
          mc('V-EX-SET5', 2, 'Fast food is **bad** for children’s health.', ['detrimental', 'terrible', 'small'], 0, 'bad → detrimental / harmful.', { wordRef: 'V-detrimental' }),
          mc('V-EX-SET5', 3, 'The chart **shows** the number of tourists.', ['illustrates', 'looks', 'sees'], 0, 'show → illustrate / demonstrate.', { wordRef: 'V-illustrate' }),
          mc('V-EX-SET5', 4, 'Students **get** valuable skills at university.', ['acquire', 'take', 'make'], 0, 'get → acquire / gain.', { wordRef: 'V-acquire' }),
          mc('V-EX-SET5', 5, 'Clean water is **very important** for health.', ['crucial', 'big', 'a lot'], 0, 'very important → crucial / essential.', { wordRef: 'V-crucial' }),
          mc('V-EX-SET5', 6, 'Companies spend **a lot of** money on advertising.', ['a great deal of', 'numerous', 'a large number of'], 0, '“money” uncountable → a great deal of.', { wordRef: 'V-a-great-deal-of' }),
        ],
      },
    ],
  },
  {
    id: 'V-EX-SET6',
    set: 'V-SET6',
    groups: [
      {
        id: 'V-EX-SET6-G1',
        type: 'completion',
        variant: 'sentence',
        instruction: 'Lengkapi collocation dengan SATU kata.',
        answerMode: 'text',
        wordLimit: { words: 1, number: false },
        questions: [
          q('V-EX-SET6', 1, 'Governments must take drastic ___ to cut pollution.', 'measures', 'take drastic measures.', { wordRef: 'V-take-drastic-measures' }),
          q('V-EX-SET6', 2, 'Parents should limit children’s screen ___.', 'time', 'screen time.', { wordRef: 'V-screen-time' }),
          q('V-EX-SET6', 3, 'Campaigns can raise public ___ of recycling.', 'awareness', 'raise public awareness.', { wordRef: 'V-raise-public-awareness' }),
          q('V-EX-SET6', 4, 'An ageing population puts a ___ on hospitals.', 'strain', 'put a strain on.', { wordRef: 'V-put-a-strain-on' }),
          q('V-EX-SET6', 5, 'A ___ diet prevents many diseases.', 'balanced', 'balanced diet.', { wordRef: 'V-balanced-diet' }),
          q('V-EX-SET6', 6, 'Flying increases your carbon ___.', 'footprint', 'carbon footprint.', { wordRef: 'V-carbon-footprint' }),
        ],
      },
    ],
  },
  {
    id: 'V-EX-SET7',
    set: 'V-SET7',
    groups: [
      {
        id: 'V-EX-SET7-G1',
        type: 'mcq',
        instruction: 'Pilih phrasal verb yang tepat.',
        questions: [
          mc('V-EX-SET7', 1, 'The survey was ___ in 2019.', ['carried out', 'given up', 'set off'], 0, 'carry out = conduct.', { wordRef: 'V-carry-out' }),
          mc('V-EX-SET7', 2, 'Coal plants will be ___ by 2040.', ['phased out', 'looked into', 'taken up'], 0, 'phase out = menghapus bertahap.', { wordRef: 'V-phase-out' }),
          mc('V-EX-SET7', 3, 'Sales ___ after 2015 at around 500 units.', ['levelled off', 'brought about', 'pointed out'], 0, 'level off = menjadi stabil (Task 1).', { wordRef: 'V-level-off' }),
          mc('V-EX-SET7', 4, 'Governments must ___ youth unemployment.', ['deal with', 'give up', 'set up'], 0, 'deal with = tackle.', { wordRef: 'V-deal-with' }),
          mc('V-EX-SET7', 5, 'The author ___ that costs are rising.', ['points out', 'cuts down on', 'relies on'], 0, 'point out = menyatakan.', { wordRef: 'V-point-out' }),
          mc('V-EX-SET7', 6, 'We should ___ sugar to stay healthy.', ['cut down on', 'carry out', 'look into'], 0, 'cut down on = reduce.', { wordRef: 'V-cut-down-on' }),
        ],
      },
    ],
  },
];

export default vocabulary;
