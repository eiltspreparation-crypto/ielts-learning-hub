import ComingSoon from '../components/ComingSoon'

const FEATURES = [
  'Simulasi Listening 30 menit',
  'Simulasi Reading 60 menit',
  'Simulasi Writing 60 menit',
  'Simulasi Speaking',
  'Skor & band otomatis',
]

export default function MockTest() {
  return <ComingSoon moduleKey="mocktest" features={FEATURES} />
}
