/**
 * Paket mock test: satu tes penuh Listening, Reading, Writing (Task 1 + Task 2) dan Speaking.
 * Semua bagian diambil dari bank soal orisinal yang sudah ada. reading.general = null berarti
 * tes penuh Reading General Training belum tersedia, sehingga dipakai Reading Academic (ditandai di rapor).
 */
export const mockTests = [
  {
    id: 'MOCK-1', title: 'Mock Test 1', level: 'intermediate',
    listening: 'L-T1',
    reading: { academic: 'R-T1', general: null },
    writing: { academic: ['W-T1-A-002', 'W-T2-003'], general: ['W-T1-G-002', 'W-T2-003'] },
    speaking: 'S-T1',
  },
  {
    id: 'MOCK-2', title: 'Mock Test 2', level: 'upper_intermediate',
    listening: 'L-T2',
    reading: { academic: 'R-T2', general: null },
    writing: { academic: ['W-T1-A-001', 'W-T2-001'], general: ['W-T1-G-003', 'W-T2-001'] },
    speaking: 'S-T2',
  },
  {
    id: 'MOCK-3', title: 'Mock Test 3', level: 'upper_intermediate',
    listening: 'L-T3',
    reading: { academic: 'R-T3', general: null },
    writing: { academic: ['W-T1-A-005', 'W-T2-002'], general: ['W-T1-G-005', 'W-T2-002'] },
    speaking: 'S-T3',
  },
  {
    id: 'MOCK-4', title: 'Mock Test 4', level: 'advanced',
    listening: 'L-T4',
    reading: { academic: 'R-T5', general: null },
    writing: { academic: ['W-T1-A-006', 'W-T2-004'], general: ['W-T1-G-001', 'W-T2-004'] },
    speaking: 'S-T4',
  },
]

/** Urutan bagian dalam satu mock test (sama seperti ujian asli: L, R, W, lalu Speaking). */
export const MOCK_STEPS = [
  { key: 'listening', label: 'Listening', minutes: 30 },
  { key: 'reading', label: 'Reading', minutes: 60 },
  { key: 'writing1', label: 'Writing Task 1', minutes: 20 },
  { key: 'writing2', label: 'Writing Task 2', minutes: 40 },
  { key: 'speaking', label: 'Speaking', minutes: 14 },
]
