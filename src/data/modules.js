import {
  LayoutDashboard, Headphones, BookOpen, PenLine, Mic, SpellCheck, Library, Timer, TrendingUp, Settings,
} from 'lucide-react'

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
  { path: '/grammar', key: 'grammar', label: 'Grammar', icon: SpellCheck, group: 'foundation', color: 'violet', stage: 2,
    description: 'Tenses, parts of speech, clause, agreement, comparison.' },
  { path: '/vocabulary', key: 'vocabulary', label: 'Vocabulary', icon: Library, group: 'foundation', color: 'teal', stage: 2,
    description: 'Academic word list, sinonim, paraphrasing, collocations.' },
  { path: '/mock-test', key: 'mocktest', label: 'Mock Test', icon: Timer, group: 'exam', color: 'indigo', stage: 6,
    description: 'Simulasi ujian lengkap dengan batas waktu resmi.' },
  { path: '/progress', key: 'progress', label: 'Progress', icon: TrendingUp, group: 'exam', color: 'fuchsia', stage: 7,
    description: 'Riwayat latihan, grafik, dan rekomendasi materi.' },
  { path: '/settings', key: 'settings', label: 'Pengaturan', icon: Settings, group: 'other',
    description: 'Profil, target band, backup dan reset data.' },
]

export const MENU_GROUPS = [
  { key: 'main', label: null },
  { key: 'skills', label: 'IELTS Skills' },
  { key: 'foundation', label: 'Fondasi' },
  { key: 'exam', label: 'Ujian & Evaluasi' },
  { key: 'other', label: 'Lainnya' },
]

// Kelas Tailwind ditulis lengkap agar tidak terhapus saat build.
export const COLOR_CLASSES = {
  sky: 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
  emerald: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  amber: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
  rose: 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
  violet: 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300',
  teal: 'bg-teal-100 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300',
  indigo: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300',
  fuchsia: 'bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-500/15 dark:text-fuchsia-300',
}

export const findModule = (pathname) =>
  MODULES.find((m) => m.path === pathname) ?? MODULES[0]
