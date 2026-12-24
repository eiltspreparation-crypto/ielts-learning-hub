import {
  LayoutDashboard, Headphones, BookOpen, PenLine, Mic, BookMarked, Library, Timer, TrendingUp, Settings, GraduationCap, UserRound,
} from 'lucide-react'

/**
 * Tipe ujian yang sudah punya paket mock test. Menu Mock Test disembunyikan untuk tipe lain;
 * tambahkan 'general' setelah paket General Training diimpor (dicek oleh `npm test`).
 */
export const MOCK_EXAM_TYPES = ['academic']

/** Menu untuk tipe ujian pengguna. */
export const modulesFor = (examType) => MODULES.filter((m) => m.key !== 'mocktest' || MOCK_EXAM_TYPES.includes(examType))

/** Satu sumber data untuk menu sidebar, judul halaman, dan kartu dashboard. */
export const MODULES = [
  { path: '/', key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'main',
    description: 'Ringkasan belajar dan estimasi band.' },
  { path: '/listening', key: 'listening', label: 'Listening', icon: Headphones, group: 'skills', color: 'sky', stage: 3,
    description: 'Section 1–4, multiple choice, matching, labelling, form completion.' },
  { path: '/reading', key: 'reading', label: 'Reading', icon: BookOpen, group: 'skills', color: 'emerald', stage: 3,
    description: 'Academic & General, T/F/NG, matching headings, sentence completion.' },
  { path: '/writing', key: 'writing', label: 'Writing', icon: PenLine, group: 'skills', color: 'amber', stage: 4,
    description: 'Task 1 (grafik/surat) dan Task 2 (essay) dengan checklist kriteria.' },
  { path: '/speaking', key: 'speaking', label: 'Speaking', icon: Mic, group: 'skills', color: 'rose', stage: 5,
    description: 'Part 1–3, cue card, timer, rekaman suara, dan speech-to-text.' },
  { path: '/materi', key: 'course', label: 'Basic IELTS', icon: BookMarked, group: 'foundation', color: 'violet', stage: 2,
    description: '32 unit: dasar bahasa Inggris, empat skill, kosakata, dan latihan ujian.' },
  { path: '/vocabulary', key: 'vocabulary', label: 'Kosakata', icon: Library, group: 'foundation', color: 'teal', stage: 2,
    description: 'Flashcard kata dari setiap unit Basic IELTS, dengan pelafalan UK dan US.' },
  { path: '/mock-test', key: 'mocktest', label: 'Mock Test', icon: Timer, group: 'exam', color: 'indigo', stage: 6,
    description: 'Simulasi ujian lengkap dengan batas waktu resmi.' },
  { path: '/progress', key: 'progress', label: 'Progress', icon: TrendingUp, group: 'exam', color: 'fuchsia', stage: 7,
    description: 'Riwayat latihan, grafik, dan rekomendasi materi.' },
  { path: '/review', key: 'review', label: 'Penilaian Guru', icon: GraduationCap, group: 'other',
    description: 'Kirim jawaban ke guru lewat tautan dan terima nilainya kembali.' },
  { path: '/akun', key: 'account', label: 'Akun', icon: UserRound, group: 'other',
    description: 'Masuk atau daftar gratis agar progres tersimpan di akun dan bisa dipakai di perangkat lain.' },
  { path: '/settings', key: 'settings', label: 'Pengaturan', icon: Settings, group: 'other',
    description: 'Profil, target band, backup dan reset data.' },
]

export const MENU_GROUPS = [
  { key: 'main', label: null },
  { key: 'skills', label: 'IELTS Skills' },
  { key: 'foundation', label: 'Materi Dasar' },
  { key: 'exam', label: 'Ujian & Evaluasi' },
  { key: 'other', label: 'Lainnya' },
]

// Palet biru-putih: semua modul memakai nuansa biru; ikon yang membedakan modul.
// Kelas Tailwind ditulis lengkap agar tidak terhapus saat build.
const BLUE = 'bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-200'
const SKY = 'bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-200'
export const COLOR_CLASSES = {
  sky: BLUE, emerald: BLUE, amber: BLUE, rose: BLUE,
  violet: SKY, teal: SKY,
  indigo: BLUE, fuchsia: BLUE,
}

export const findModule = (pathname) =>
  MODULES.find((m) => m.path === pathname) ??
  MODULES.find((m) => m.path !== '/' && pathname.startsWith(`${m.path}/`)) ??
  MODULES[0]
