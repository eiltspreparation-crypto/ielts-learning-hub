/** mock.js — menyusun bagian mock test dan menghitung rapor skor (estimasi, bukan skor resmi). */
import { overallBand, writingBand } from './scoring.js'

/** Ambil soal setiap bagian untuk tipe ujian tertentu. */
export function resolveMock(mock, examType, banks) {
  const { listeningTests, readingTests, writingTopics, speakingFullTests } = banks
  const readingId = mock.reading[examType] ?? mock.reading.academic
  const [w1, w2] = mock.writing[examType] ?? mock.writing.academic
  return {
    listening: listeningTests.find((t) => t.id === mock.listening),
    reading: readingTests.find((t) => t.id === readingId),
    writing1: writingTopics.find((t) => t.id === w1),
    writing2: writingTopics.find((t) => t.id === w2),
    speaking: speakingFullTests.find((t) => t.id === mock.speaking),
    readingFallback: examType === 'general' && !mock.reading.general,
  }
}

/** Band per skill + overall dari hasil bagian-bagian mock test. */
export function mockReport(results) {
  const bands = {
    listening: results.listening?.band ?? null,
    reading: results.reading?.band ?? null,
    writing: writingBand(results.writing1?.band, results.writing2?.band),
    speaking: results.speaking?.band ?? null,
  }
  return { bands, overall: overallBand(bands) }
}
