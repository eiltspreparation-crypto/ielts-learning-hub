import ComingSoon from '../components/ComingSoon'

const FEATURES = [
  'Part 1: Introduction & Interview',
  'Part 2: Cue Card',
  'Part 3: Discussion',
  'Timer persiapan & bicara',
  'Rekam suara di browser',
  'Speech-to-Text',
  'Evaluasi fluency, vocab, grammar',
]

export default function Speaking() {
  return <ComingSoon moduleKey="speaking" features={FEATURES} />
}
