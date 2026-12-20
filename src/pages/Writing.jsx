import { Link, Navigate, useParams } from 'react-router-dom'
import { Target, Clock, PenLine, BookOpen, Trophy, FileEdit, CheckCircle2 } from 'lucide-react'
import { LEVELS } from '../data/schema'
import { writingTopics, writingLessons } from '../data/writingTopics'
import { useAppState } from '../hooks/useAppState'
import LevelBadge from '../components/LevelBadge'
import WritingEditor from '../components/writing/WritingEditor'
import WritingLesson from '../components/writing/WritingLesson'

const INTRO = 'Latihan Writing dengan soal orisinal: Task 1 Academic (grafik, tabel, proses, peta), Task 1 General Training (surat) dan Task 2 (essay). Setelah menulis, jawaban dicek otomatis (jumlah kata, paragraf, linking, grammar) lalu Anda menilai diri dengan checklist 4 kriteria untuk mendapat estimasi band.'
const OBJECTIVES = [
  'Memahami struktur jawaban Task 1 dan Task 2',
  'Menulis dalam batas waktu dan jumlah kata minimum',
  'Menilai tulisan sendiri dengan 4 kriteria penilaian IELTS',
  'Belajar dari model answer dan alasan band-nya',
]
const GROUPS = [
  { key: 'task1_academic', title: 'Task 1 Academic', desc: 'Grafik, tabel, proses, peta · 20 menit · min. 150 kata', match: (t) => t.task === 'task1' && t.module === 'academic', module: 'academic' },
  { key: 'task1_general', title: 'Task 1 General Training', desc: 'Surat formal, semi-formal, informal · 20 menit · min. 150 kata', match: (t) => t.task === 'task1' && t.module === 'general', module: 'general' },
  { key: 'task2', title: 'Task 2 (Academic & General)', desc: 'Essay · 40 menit · min. 250 kata', match: (t) => t.task === 'task2', module: 'both' },
]
const byLevel = (a, b) => LEVELS[a.level].order - LEVELS[b.level].order

function Hub({ attempts, profile, writing, lessons }) {
  const best = (id) => attempts.filter((a) => a.testId === id && typeof a.band === 'number').reduce((m, a) => Math.max(m, a.band), -1)
  const groups = [...GROUPS].sort((a, b) => (b.module === profile.examType) - (a.module === profile.examType))
  return (
    <div className="space-y-6">
      <div className="card space-y-3">
        <p className="text-sm text-slate-600 dark:text-slate-300">{INTRO}</p>
        <div>
          <p className="mb-1 flex items-center gap-2 text-sm font-semibold"><Target size={16} className="text-brand-600" /> Tujuan pembelajaran modul</p>
          <ul className="list-disc space-y-0.5 pl-6 text-sm text-slate-700 dark:text-slate-200">{OBJECTIVES.map((o) => <li key={o}>{o}</li>)}</ul>
        </div>
      </div>

      <section>
        <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold"><BookOpen size={18} className="text-brand-600" /> Materi</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {[...writingLessons].sort(byLevel).map((l) => (
            <Link key={l.id} to={`/writing/lesson/${l.id}`} className="card block transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="mb-2 flex items-center gap-2">
                <LevelBadge level={l.level} />
                {lessons[l.id]?.completed && <span className="badge bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-200"><CheckCircle2 size={12} className="mr-1" />Selesai</span>}
              </div>
              <h3 className="font-semibold">{l.title}</h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{l.objectives[0]}</p>
            </Link>
          ))}
        </div>
      </section>

      {groups.map((g) => {
        const relevant = g.module === 'both' || g.module === profile.examType
        return (
          <section key={g.key}>
            <div className="mb-3 flex flex-wrap items-baseline gap-x-3">
              <h2 className="flex items-center gap-2 text-lg font-semibold"><PenLine size={18} className="text-brand-600" /> {g.title}</h2>
              {relevant && g.module !== 'both' && <span className="badge bg-brand-600 text-white">Sesuai tipe ujian Anda</span>}
              <p className="text-sm text-slate-500 dark:text-slate-400">{g.desc}</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {writingTopics.filter(g.match).sort(byLevel).map((t) => {
                const b = best(t.id)
                const draft = writing[t.id]?.draft
                return (
                  <Link key={t.id} to={`/writing/${t.id}`} className="card block transition hover:-translate-y-0.5 hover:shadow-md">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <LevelBadge level={t.level} showBand />
                    </div>
                    <h3 className="font-semibold">{t.title}</h3>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{t.objectives[0]}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1"><Clock size={14} /> {t.timeMin} menit</span>
                      <span>min. {t.minWords} kata</span>
                      {draft && <span className="flex items-center gap-1 text-amber-700 dark:text-amber-300"><FileEdit size={14} /> Ada draf</span>}
                      {b >= 0 && <span className="flex items-center gap-1 font-medium text-brand-700 dark:text-brand-200"><Trophy size={14} /> Estimasi terbaik {b.toFixed(1)}</span>}
                    </div>
                  </Link>
                )
              })}
            </div>
          </section>
        )
      })}
    </div>
  )
}

export default function Writing() {
  const { topicId, lessonId } = useParams()
  const { attempts, profile, writing, lessons } = useAppState()
  if (lessonId) {
    const lesson = writingLessons.find((l) => l.id === lessonId)
    if (!lesson) return <Navigate to="/writing" replace />
    return <WritingLesson lesson={lesson} done={Boolean(lessons[lesson.id]?.completed)} />
  }
  if (topicId) {
    const topic = writingTopics.find((t) => t.id === topicId)
    if (!topic) return <Navigate to="/writing" replace />
    return <WritingEditor key={topic.id} topic={topic} />
  }
  return <Hub attempts={attempts.filter((a) => a.skill === 'writing')} profile={profile} writing={writing ?? {}} lessons={lessons} />
}
