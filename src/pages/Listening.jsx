import ComingSoon from '../components/ComingSoon'

const FEATURES = [
  'Section 1–4',
  'Audio percakapan & monolog',
  'Multiple Choice',
  'Matching',
  'Map/Plan/Diagram Labelling',
  'Form Completion',
  'Transcript & pembahasan',
  'Penilaian otomatis',
]

export default function Listening() {
  return <ComingSoon moduleKey="listening" features={FEATURES} />
}
