import { Navigate, useParams } from 'react-router-dom'
import { listeningTests } from '../data/listeningQuestions'
import { useAppState } from '../hooks/useAppState'
import TestList from '../components/test/TestList'
import TestRunner from '../components/test/TestRunner'

const INTRO = 'Latihan Listening dengan audio atau suara browser (Web Speech API). Tes penuh 4 part (30 menit, 40 soal) menghasilkan estimasi band.'
const OBJECTIVES = [
  "Mengenali format Part 1 sampai Part 4",
  "Menangkap ejaan, angka, dan koreksi pembicara (distractor)",
  "Menulis jawaban sesuai batas kata",
]

export default function Listening() {
  const { testId } = useParams()
  const { attempts, profile } = useAppState()
  if (testId) {
    const test = listeningTests.find((t) => t.id === testId)
    if (!test) return <Navigate to="/listening" replace />
    return <TestRunner key={test.id} test={test} skill="listening" backTo="/listening" />
  }
  return <TestList tests={listeningTests} basePath="/listening" attempts={attempts.filter((a) => a.skill === 'listening')} examType={profile.examType} intro={INTRO} objectives={OBJECTIVES} />
}
