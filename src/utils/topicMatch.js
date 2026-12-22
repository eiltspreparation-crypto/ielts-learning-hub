/**
 * topicMatch.js — cek kesesuaian topik tanpa AI.
 * Kata kunci soal (judul, pertanyaan, bullet, label grafik) dan sinonimnya dicocokkan dengan jawaban,
 * dibantu kosakata dari contoh jawaban. Cek ini hanya menandai jawaban yang jelas melenceng:
 * ia tidak memahami isi, jadi lolos cek bukan bukti bahwa jawaban sudah tepat.
 */

const STOP = new Set(`a an the and or but if of to in on at by for from with without as is are was were be been being am do does did done have has had having
it its this that these those they them their there here he she his her him you your yours i me my we our us who whom which what when where why how than then so
not no nor only own same too very can could will would shall should may might must about into over under between through during before after above below up down
out off again further once all any both each few more most other some such also just even many much people person thing things some one ones two three four five
first second get got make made making go going take use used using like
write give reasons answer include relevant examples knowledge experience extent agree disagree discuss views opinion believe think say summarise information
selecting reporting main features comparisons compare shows show below chart graph table diagram bar line pie map plan process letter dear sir madam words least
describe explain however overall according case way ways different better good become important number percentage proportion period year years begin follows need
addresses minutes spend task advantages disadvantages outweigh problem problems solution solutions cause causes reason positive negative development topic often
usually really lot want new others yes well maybe because example talk tell`.split(/\s+/))

/** Kelompok kata bertema sama. Kata kunci soal dianggap terpenuhi bila ada anggota kelompoknya di jawaban. */
const SYNONYM_GROUPS = [
  'children child kids teenagers young youth adolescents boys girls',
  'parents family mother father relatives household home',
  'elderly old older ageing retired pensioners seniors',
  'school schools education university college student students pupils teacher teachers classroom course lesson lessons study learn learning academic degree',
  'work job jobs employment employee employees employer career occupation profession staff worker workers office company workplace',
  'money cost costs price prices expensive cheap pay income salary wage spending budget afford fund funding financial',
  'government state authorities politicians policy law laws public council tax taxes',
  'environment pollution climate nature natural emissions carbon ecological green waste recycling recycle rubbish litter plastic',
  'energy electricity power fuel solar wind coal gas oil renewable',
  'transport traffic car cars vehicle vehicles bus buses train trains rail road roads driving drive commute cycling bicycle congestion',
  'technology computer computers internet online digital phone phones smartphone device devices software app apps robot robots machine machines artificial',
  'media news newspaper newspapers television tv social advertising advertisement advertisements journalists',
  'health healthy medical doctor doctors hospital disease illness medicine fitness exercise obesity diet',
  'food eat eating meal meals cook cooking restaurant vegetables fruit meat diet breakfast lunch dinner',
  'city cities urban town towns metropolitan downtown',
  'countryside rural village villages farm farmers farming agriculture agricultural',
  'house houses housing flat flats apartment building buildings accommodation rent room',
  'travel tourism tourist tourists trip holiday holidays visit visitors abroad journey vacation destination flight airport',
  'culture cultural tradition traditions traditional customs heritage museum museums history historical',
  'art arts music musical paintings artist artists theatre film films movie movies concert',
  'sport sports football game games team athletes exercise gym match',
  'crime crimes criminal criminals prison police punishment offenders sentence',
  'animal animals wildlife species zoo zoos pets endangered',
  'shop shops shopping buy purchase customers consumer consumers goods products store stores retail supermarket',
  'language languages english speak vocabulary translation communicate communication',
  'book books read reading library libraries literature novel',
  'water rain river rivers lake sea ocean drought',
  'friend friends friendship neighbours neighbour community',
  'population inhabitants residents citizens',
  'increase rise rose grew growth climbed', 'decrease decline fall fell dropped reduction',
]

/** Pemotongan akhiran sederhana agar "recycled", "recycling" dan "recycles" dianggap sama. */
export function stem(word) {
  let w = word.toLowerCase().replace(/['’]s?$/, '')
  for (const [end, to] of [['ies', 'y'], ['ing', ''], ['ied', 'y'], ['ed', ''], ['ation', 'at'], ['ment', ''], ['ly', ''], ['es', ''], ['s', ''], ['e', '']]) {
    if (w.endsWith(end) && w.length - end.length >= 3 && !(end === 's' && w.endsWith('ss'))) { w = w.slice(0, -end.length) + to; break }
  }
  if (w.length > 4 && w.endsWith('e')) w = w.slice(0, -1)
  if (w.length > 4 && /([b-df-hj-np-tv-z])\1$/.test(w)) w = w.slice(0, -1)
  return w
}

/** Kata umum esai/deskripsi yang muncul di topik apa pun; tidak dihitung sebagai kosakata topik. */
const GENERIC = new Set(`time while help day days changed every conclusion conclude i’d less small it’s part although live living especially almost feel feeling
increased start long view cleared addition several life benefit benefits hour hours finally still others now remained stayed keep contrast share around reduce far figure
figures ending rather large big hand find high low higher lower popular area place argue support see followed significantly depend improve improving reaching reached rose
allow result results mainly week next declining later practical choose provide create sometimes hard asked month months real saw common limit someone little illustrate ago
together instead simple world short activity activities everyone bring moved needs always felt trend relatively half growth last don’t know look difficult offer encourage
gives leaves means doubled apply personally strong opportunity opportunities pressure build call check face group groups showed cannot secondly never understand focus value
careful grow quickly useful mistakes easy level numbers try morning great enjoy terms lead furthermore choice idea back sharply similar early evening past completely
interested role afternoon prefer including point modern attracting serious career enough independent prepared largest interest something went throughout accounted whereas pattern
among steadily basic themselves receive whether moreover approach alone essential steps proud stable particular based stage stages becomes can’t recent another certain easier
six ten twenty solve decision decisions achieve lose side third i’ve i’m they’re definitely probably therefore firstly society individual individuals effect effects issue
issues impact affect consider main clear believe strongly able future success successful`.split(/\s+/).map(stem))

const GROUPS = SYNONYM_GROUPS.map((g) => new Set(g.split(' ').map(stem)))

/** Kata bermakna dalam teks: Map akar kata → bentuk aslinya. */
export function contentWords(text) {
  const out = new Map()
  for (const w of String(text ?? '').match(/[A-Za-z][A-Za-z'’]+/g) ?? []) {
    const lower = w.toLowerCase()
    if (w.length > 2 && !STOP.has(lower) && !out.has(stem(w))) out.set(stem(w), lower)
  }
  return out
}

/** Teks label di dalam grafik/tabel/proses (tanpa alamat file gambar dan kunci teknis). */
function visualText(v) {
  if (v == null) return ''
  if (typeof v === 'string') return /\.(png|jpe?g|svg|webp)$/i.test(v) ? '' : v
  if (Array.isArray(v)) return v.map(visualText).join(' ')
  if (typeof v === 'object') return Object.entries(v).filter(([k]) => !['src', 'kind', 'xKey', 'unit', 'color', 'id'].includes(k)).map(([, x]) => visualText(x)).join(' ')
  return ''
}

export const MIN_WORDS_TO_CHECK = 40
const OFF = { coverage: 0.3, vocab: 0.15 }
const LOW = { coverage: 0.4, vocab: 0.22 }

/**
 * Cocokkan jawaban dengan soal.
 * @returns {null | { status: 'ok'|'low'|'off', matched: string[], missing: string[], coverage: number }}
 *          null bila teks terlalu pendek atau soal tidak punya cukup kata kunci untuk dinilai.
 */
export function matchTopic(answer, { question, support = '' }) {
  const words = contentWords(answer)
  const keys = contentWords(question)
  if ((String(answer).match(/\S+/g)?.length ?? 0) < MIN_WORDS_TO_CHECK || keys.size < 3) return null
  const hit = (k) => words.has(k) || GROUPS.some((g) => g.has(k) && [...g].some((m) => words.has(m)))
  const matched = []
  const missing = []
  for (const [k, label] of keys) (hit(k) ? matched : missing).push(label)
  // Grafik dan proses punya banyak label; jawaban yang baik tidak menyebut semuanya
  const coverage = Math.min(1, matched.length / Math.min(keys.size, 20))
  // Porsi kata bermakna di jawaban yang memang kosakata topik ini (soal + contoh jawaban)
  const topicWords = new Set([...keys.keys(), ...contentWords(support).keys()])
  const specific = [...words.keys()].filter((w) => !GENERIC.has(w))
  const vocab = specific.filter((w) => topicWords.has(w)).length / Math.max(1, specific.length)
  const under = (t) => coverage < t.coverage && vocab < t.vocab
  return { status: under(OFF) ? 'off' : under(LOW) ? 'low' : 'ok', matched, missing, coverage, vocab }
}

export const matchWriting = (text, topic) => matchTopic(text, {
  question: [topic.title, topic.prompt, ...(topic.bulletPoints ?? []), visualText(topic.visual)].join(' '),
  support: [...(topic.usefulLanguage ?? []), ...(topic.modelAnswer?.paragraphs ?? [])].join(' '),
})

const matchTurns = (turns) => matchTopic(turns.map((t) => t.transcript ?? '').join(' '), {
  question: turns.map((t) => [t.prompt, ...(t.cueCard?.bullets ?? [])].join(' ')).join(' '),
  support: turns.map((t) => t.sample ?? '').join(' '),
})

/**
 * Speaking dicek per part karena topiknya berbeda. Jawaban Part 1 pendek dan bebas
 * (mis. "nasi goreng" untuk soal sarapan), jadi Part 1 tidak dicek.
 * turns: giliran yang sudah ditranskrip. Mengembalikan hasil part yang paling melenceng, atau null.
 */
export function matchSpeaking(turns) {
  const order = { off: 0, low: 1, ok: 2 }
  return [2, 3]
    .map((part) => ({ part, turns: turns.filter((t) => t.part === part && t.transcript) }))
    .map(({ part, turns: list }) => { const m = list.length ? matchTurns(list) : null; return m && { ...m, part } })
    .filter(Boolean)
    .sort((a, b) => order[a.status] - order[b.status])[0] ?? null
}
