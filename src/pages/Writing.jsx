import ComingSoon from '../components/ComingSoon'

const FEATURES = [
  'Task 1 Academic (grafik, tabel, peta, proses)',
  'Task 1 General (surat)',
  'Task 2 (essay)',
  'Materi Intro, Body, Conclusion',
  'Grammar checker berbasis aturan',
  'Word counter & timer',
  'Checklist 4 kriteria IELTS',
]

export default function Writing() {
  return <ComingSoon moduleKey="writing" features={FEATURES} />
}
