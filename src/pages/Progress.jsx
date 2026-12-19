import ComingSoon from '../components/ComingSoon'

const FEATURES = [
  'Nilai Listening & Reading',
  'Evaluasi Writing & Speaking',
  'Estimasi Overall Band',
  'Riwayat latihan',
  'Grafik perkembangan',
  'Rekomendasi materi',
]

export default function Progress() {
  return <ComingSoon moduleKey="progress" features={FEATURES} />
}
