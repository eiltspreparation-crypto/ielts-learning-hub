/**
 * Mock test: setiap paket berisi satu tes penuh Listening, Reading, Writing (Task 1 + Task 2) dan Speaking.
 * Di sini hanya daftar paketnya. Isi soal ada di src/data/packages/pNNN.json dan dimuat saat paket dibuka
 * (lihat src/utils/mockPackages.js). Paket baru ditambahkan dengan scripts/import-packages.mjs.
 */
import { packages } from './packages/index.js'

export const mockTests = packages

/** Judul paket lama yang sudah dihapus; hanya dipakai untuk menampilkan riwayat pengguna. */
const RETIRED_TITLES = { 'MOCK-1': 'Mock Test 1', 'MOCK-2': 'Mock Test 2', 'MOCK-3': 'Mock Test 3', 'MOCK-4': 'Mock Test 4' }

export const mockTitle = (id) => mockTests.find((m) => m.id === id)?.title ?? (RETIRED_TITLES[id] ? `${RETIRED_TITLES[id]} (soal lama)` : id)

/** Urutan bagian dalam satu mock test (sama seperti ujian asli: L, R, W, lalu Speaking). */
export const MOCK_STEPS = [
  { key: 'listening', label: 'Listening', minutes: 30 },
  { key: 'reading', label: 'Reading', minutes: 60 },
  { key: 'writing1', label: 'Writing Task 1', minutes: 20 },
  { key: 'writing2', label: 'Writing Task 2', minutes: 40 },
  { key: 'speaking', label: 'Speaking', minutes: 14 },
]
