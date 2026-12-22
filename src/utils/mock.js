/** mock.js — menghitung rapor skor (estimasi, bukan skor resmi). */
import { overallBand, writingBand } from './scoring.js'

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
