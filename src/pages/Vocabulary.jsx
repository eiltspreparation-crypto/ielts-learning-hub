import ComingSoon from '../components/ComingSoon'

const FEATURES = [
  'Academic Vocabulary',
  'Synonyms & Paraphrasing',
  'Collocations',
  'Phrasal Verbs',
  'Flashcard & kuis',
]

export default function Vocabulary() {
  return <ComingSoon moduleKey="vocabulary" features={FEATURES} />
}
