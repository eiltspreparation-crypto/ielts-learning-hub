import ComingSoon from '../components/ComingSoon'

const FEATURES = [
  'Academic Reading',
  'General Training Reading',
  'True / False / Not Given',
  'Yes / No / Not Given',
  'Matching Headings',
  'Sentence Completion',
  'Multiple Choice',
  'Timer & evaluasi',
]

export default function Reading() {
  return <ComingSoon moduleKey="reading" features={FEATURES} />
}
