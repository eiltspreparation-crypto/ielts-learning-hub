import { Navigate, useParams } from 'react-router-dom'
import { readingTests } from '../data/readingQuestions'
import { useAppState } from '../hooks/useAppState'
import TestList from '../components/test/TestList'
import TestRunner from '../components/test/TestRunner'

const INTRO = 'Latihan Reading dengan teks orisinal. Mulai dari latihan pendek tingkat Beginner, lalu tes penuh 3 passage (60 menit, 40 soal) yang menghasilkan estimasi band.'
const OBJECTIVES = [
  "Mengenali tipe soal Reading IELTS dan strategi masing-masing",
  "Melatih skimming untuk ide utama dan scanning untuk detail",
  "Mengelola waktu sekitar 20 menit per passage",
]

export default function Reading() {
  const { testId } = useParams()
  const { attempts, profile } = useAppState()
  if (testId) {
    const test = readingTests.find((t) => t.id === testId)
    if (!test) return <Navigate to="/reading" replace />
    return <TestRunner key={test.id} test={test} skill="reading" backTo="/reading" />
  }
  return <TestList tests={readingTests} basePath="/reading" attempts={attempts.filter((a) => a.skill === 'reading')} examType={profile.examType} intro={INTRO} objectives={OBJECTIVES} />
}
