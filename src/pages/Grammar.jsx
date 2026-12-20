import ComingSoon from '../components/ComingSoon'

const FEATURES = [
  'Tenses',
  'Parts of Speech',
  'Phrase, Clause, Sentence',
  'Subject-Verb Agreement',
  'Comparative & Superlative',
  'Countable & Uncountable',
]

export default function Grammar() {
  return <ComingSoon moduleKey="grammar" features={FEATURES} />
}
