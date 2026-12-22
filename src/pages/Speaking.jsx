import { Link, Navigate, useParams } from 'react-router-dom'
import { Target, BookOpen, Mic, MessageSquare, FileText, Users, Trophy, CheckCircle2, Clock, MessagesSquare, ArrowRight } from 'lucide-react'
import { LEVELS } from '../data/schema'
import { speakingTopics, speakingFullTests, speakingLessons } from '../data/speakingTopics'
import { useAppState } from '../hooks/useAppState'
import LevelBadge from '../components/LevelBadge'
import LessonPage from '../components/LessonPage'
import ExaminerChat from '../components/speaking/ExaminerChat'
import SpeakingRunner from '../components/speaking/SpeakingRunner'

const INTRO = 'Latihan Speaking dengan examiner virtual: pertanyaan dibacakan oleh suara AI, jawaban Anda direkam dan ditranskrip otomatis. Setelah itu Anda mendapat metrik kelancaran dan kosakata, menilai diri dengan 4 kriteria, lalu membandingkan dengan contoh jawaban band 7.'
const OBJECTIVES = [
  'Mengenal format Part 1, 2 dan 3 beserta batas waktunya',
  'Menjawab dengan panjang yang tepat dan ide yang tersambung',
  'Mengurangi filler dan jeda panjang',
  'Menilai rekaman sendiri dengan 4 kriteria penilaian Speaking',
]
const byLevel = (a, b) => LEVELS[a.level].order - LEVELS[b.level].order

/** Data tiap jenis latihan: judul, tujuan, durasi perkiraan. */
function describe(kind, item) {
  if (kind === 'part1') return {
    title: item.topic, sub: `${item.questions.length} pertanyaan`, minutes: Math.ceil(item.questions.length * 0.6),
    objectives: [`Menjawab ${item.questions.length} pertanyaan tentang "${item.topic.toLowerCase()}" dengan 2–3 kalimat`, 'Memberi alasan atau contoh singkat di setiap jawaban'],
  }
  if (kind === 'part2') return {
    title: item.cueCard.title, sub: '1 menit persiapan + 2 menit bicara', minutes: 3,
    objectives: ['Membuat catatan kata kunci dalam 1 menit', 'Bicara 1–2 menit dan membahas semua poin kartu'],
  }
  if (kind === 'part3') return {
    title: item.theme, sub: `${item.questions.length} pertanyaan diskusi`, minutes: Math.ceil(item.questions.length * 1.3),
    objectives: ['Menjawab pertanyaan abstrak dengan jawaban langsung, alasan dan contoh', 'Membandingkan sudut pandang dan memberi konsesi'],
  }
  return {
    title: item.title, sub: 'Part 1 + Part 2 + Part 3', minutes: 14,
    objectives: ['Menyelesaikan simulasi Speaking 11–14 menit tanpa berhenti', 'Menjaga kualitas jawaban dari Part 1 sampai Part 3'],
  }
}

const SECTIONS = [
  { kind: 'test', title: 'Tes penuh', icon: Users, desc: 'Simulasi lengkap 11–14 menit', items: speakingFullTests },
  { kind: 'part1', title: 'Part 1: Introduction & Interview', icon: MessageSquare, desc: 'Pertanyaan pendek tentang diri Anda · 20–40 detik per jawaban', items: speakingTopics.part1 },
  { kind: 'part2', title: 'Part 2: Cue Card', icon: FileText, desc: '1 menit persiapan, bicara 1–2 menit', items: speakingTopics.part2 },
  { kind: 'part3', title: 'Part 3: Discussion', icon: Mic, desc: 'Diskusi abstrak · 40–90 detik per jawaban', items: speakingTopics.part3 },
]
const lists = { part1: speakingTopics.part1, part2: speakingTopics.part2, part3: speakingTopics.part3, test: speakingFullTests }

function Hub({ attempts, lessons }) {
  const best = (id) => attempts.filter((a) => a.testId === id && typeof a.band === 'number').reduce((m, a) => Math.max(m, a.band), -1)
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
          {speakingLessons.map((l) => (
            <Link key={l.id} to={`/speaking/lesson/${l.id}`} className="card block transition hover:-translate-y-0.5 hover:shadow-md">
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

      <Link to={`/speaking/chat/${speakingTopics.part3[0].id}`} className="card group flex items-center gap-4 transition hover:border-brand-500">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-600 text-white"><MessagesSquare size={20} /></span>
        <span className="flex-1">
          <span className="block font-semibold">Percakapan dengan penguji AI</span>
          <span className="block text-sm text-slate-600 dark:text-slate-300">Penguji mendengar jawaban Anda, lalu bertanya lagi seperti di Part 3.</span>
        </span>
        <ArrowRight size={18} className="shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-brand-600" />
      </Link>

      {SECTIONS.map(({ kind, title, icon: Icon, desc, items }) => (
        <section key={kind}>
          <div className="mb-3 flex flex-wrap items-baseline gap-x-3">
            <h2 className="flex items-center gap-2 text-lg font-semibold"><Icon size={18} className="text-brand-600" /> {title}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">{desc}</p>
          </div>
          <div className={`grid gap-3 ${kind === 'part1' ? 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'md:grid-cols-2 xl:grid-cols-3'}`}>
            {[...items].sort(byLevel).map((it) => {
              const d = describe(kind, it)
              const b = best(it.id)
              const hasSample = kind === 'part2' ? Boolean(it.sample) : kind === 'test' ? Boolean(it.sampleAudio) : Boolean(it.samples)
              return (
                <Link key={it.id} to={`/speaking/${kind}/${it.id}`} className="card block p-4 transition hover:-translate-y-0.5 hover:shadow-md">
                  <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                    <LevelBadge level={it.level} />
                    {hasSample && <span className="badge bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">Ada contoh jawaban</span>}
                  </div>
                  <h3 className="font-semibold leading-snug">{d.title}</h3>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1"><Clock size={13} /> ±{d.minutes} menit</span>
                    <span>{d.sub}</span>
                    {b >= 0 && <span className="flex items-center gap-1 font-medium text-brand-700 dark:text-brand-200"><Trophy size={13} /> {b.toFixed(1)}</span>}
                  </div>
                </Link>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}

export default function Speaking() {
  const { kind, itemId, lessonId } = useParams()
  const { attempts, lessons } = useAppState()
  if (lessonId) {
    const lesson = speakingLessons.find((l) => l.id === lessonId)
    if (!lesson) return <Navigate to="/speaking" replace />
    const practice = lesson.id === 'S-LS-PART2'
      ? speakingTopics.part2.filter((c) => c.sample).slice(0, 3).map((c) => ({ to: `/speaking/part2/${c.id}`, label: c.cueCard.title }))
      : [{ to: `/speaking/part1/${speakingTopics.part1[0].id}`, label: 'Latihan Part 1' }, { to: `/speaking/test/${speakingFullTests[0].id}`, label: speakingFullTests[0].title }]
    return <LessonPage lesson={lesson} done={Boolean(lessons[lesson.id]?.completed)} backTo="/speaking" backLabel="Kembali ke Speaking" practice={practice} />
  }
  if (kind === 'chat') {
    const item = speakingTopics.part3.find((x) => x.id === itemId)
    return item ? <ExaminerChat key={item.id} item={item} /> : <Navigate to="/speaking" replace />
  }
  if (kind) {
    const item = lists[kind]?.find((x) => x.id === itemId)
    if (!item) return <Navigate to="/speaking" replace />
    const d = describe(kind, item)
    return <SpeakingRunner key={`${kind}-${item.id}`} kind={kind} item={item} title={d.title} objectives={d.objectives} backTo="/speaking" />
  }
  return <Hub attempts={attempts.filter((a) => a.skill === 'speaking')} lessons={lessons} />
}
