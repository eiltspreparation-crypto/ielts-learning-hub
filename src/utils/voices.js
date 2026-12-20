/**
 * voices.js — memilih suara Web Speech API yang paling natural dan beragam aksennya
 * untuk audio Listening tanpa MP3 (gratis, tanpa server).
 * IELTS asli memakai berbagai aksen (British, Australia, Amerika, Kanada, dll.).
 */

const ACCENTS = ['en-AU', 'en-GB', 'en-US', 'en-CA', 'en-IE', 'en-NZ', 'en-IN', 'en-ZA']
const FEMALE = /female|woman|zira|susan|hazel|sonia|libby|maisie|natasha|aria|jenny|michelle|samantha|karen|moira|tessa|serena|kate|fiona|catherine|veena|neerja|clara|emily|emma|ava|allison|ana|annette|elsie|freya|joanna|kimberly|salli|amy|olivia|nicole|sara|leah|molly|heather|victoria/i
const MALE = /\bmale\b|david|mark|george|ryan|william|guy|daniel|alex|fred|thomas|oliver|rishi|prabhat|liam|connor|eric|brian|matthew|justin|joey|russell|darren|ken|duncan|mitchell|luke|tom|aaron|arthur|gordon|reed|rocko/i

/** Perkiraan gender suara dari namanya: 'female' | 'male' | null. */
export function voiceGender(voice) {
  const name = voice?.name ?? ''
  if (FEMALE.test(name)) return 'female'
  if (MALE.test(name)) return 'male'
  return null
}

/** Skor kualitas: suara neural/online (mis. Microsoft Edge "Natural", Google) didahulukan. */
export function voiceQuality(voice) {
  const n = voice?.name ?? ''
  let s = 0
  if (/natural|neural|online/i.test(n)) s += 4
  if (/premium|enhanced/i.test(n)) s += 3
  if (/google/i.test(n)) s += 2
  if (voice?.localService === false) s += 1
  if (/compact|espeak/i.test(n)) s -= 3
  return s
}

const normLang = (l) => String(l ?? '').replace('_', '-')

/**
 * Tetapkan suara untuk tiap pembicara.
 * @param speakers daftar nama pembicara (urutan kemunculan)
 * @param voices hasil speechSynthesis.getVoices()
 * @param hints opsional { [speaker]: { gender: 'female'|'male', accent: 'en-AU' } }
 * @returns { [speaker]: SpeechSynthesisVoice | null }
 */
export function assignVoices(speakers, voices, hints = {}) {
  const en = voices.filter((v) => normLang(v.lang).toLowerCase().startsWith('en'))
  const result = {}
  if (!en.length) {
    for (const s of speakers) result[s] = null
    return result
  }
  const byQuality = (a, b) => voiceQuality(b) - voiceQuality(a)
  const used = new Set()
  const pick = ({ accent, gender }) => {
    const pools = [
      (v) => normLang(v.lang) === accent && (!gender || voiceGender(v) === gender),
      (v) => normLang(v.lang) === accent,
      (v) => !gender || voiceGender(v) === gender,
      () => true,
    ]
    for (const ok of pools) {
      const fresh = en.filter((v) => ok(v) && !used.has(v.voiceURI ?? v.name)).sort(byQuality)
      if (fresh.length) return fresh[0]
    }
    return [...en].sort(byQuality)[0]
  }
  let accentIdx = 0
  for (const s of speakers) {
    const hint = hints[s] ?? {}
    const accent = hint.accent ?? (s === 'Narrator' ? 'en-GB' : ACCENTS[accentIdx++ % ACCENTS.length])
    const v = pick({ accent, gender: hint.gender })
    used.add(v.voiceURI ?? v.name)
    result[s] = v
  }
  return result
}

/** true bila tidak ada suara berkualitas tinggi (untuk menampilkan saran memakai Edge/Chrome). */
export const hasNaturalVoice = (voices) => voices.some((v) => normLang(v.lang).startsWith('en') && voiceQuality(v) >= 2)
