import { Link } from 'react-router-dom'
import { ArrowLeft, Target, CheckCircle2, PenLine } from 'lucide-react'
import { writingTopics } from '../../data/writingTopics'
import { markLesson } from '../../utils/storage'
import LevelBadge from '../LevelBadge'
import RichText from '../RichText'

/** Halaman materi Writing: tujuan, bagian-bagian, tabel ringkas, lalu tautan ke latihan terkait. */
export default function WritingLesson({ lesson, done }) {
  const practice = writingTopics.filter((t) => t.task === lesson.task && (lesson.task === 'task2' || t.module === lesson.module)).slice(0, 3)
  return (
    <div className="space-y-5">
      <Link to="/writing" className="btn-ghost -ml-2 px-2"><ArrowLeft size={16} /> Kembali ke Writing</Link>
      <div className="card space-y-3">
        <div className="flex flex-wrap items-center gap-2"><LevelBadge level={lesson.level} /></div>
        <h1 className="text-xl font-bold">{lesson.title}</h1>
        <div>
          <p className="mb-1 flex items-center gap-2 text-sm font-semibold"><Target size={16} className="text-brand-600" /> Tujuan pembelajaran</p>
          <ul className="list-disc space-y-0.5 pl-6 text-sm">{lesson.objectives.map((o) => <li key={o}>{o}</li>)}</ul>
        </div>
      </div>

      {lesson.sections.map((s) => (
        <section key={s.heading} className="card">
          <h2 className="font-semibold text-brand-700 dark:text-brand-200">{s.heading}</h2>
          <RichText as="p" text={s.body} className="mt-1 text-sm leading-relaxed" />
          {s.examples?.length > 0 && (
            <ul className="mt-2 space-y-1">
              {s.examples.map((e) => <li key={e} className="rounded-lg bg-brand-50/70 px-3 py-1.5 text-sm italic dark:bg-slate-800/60">{e}</li>)}
            </ul>
          )}
        </section>
      ))}

      {lesson.table && (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead><tr className="border-b-2 border-slate-200 dark:border-slate-700">{lesson.table.head.map((h) => <th key={h} className="px-3 py-2 font-semibold">{h}</th>)}</tr></thead>
            <tbody>
              {lesson.table.rows.map((r) => (
                <tr key={r[0]} className="border-b border-slate-100 dark:border-slate-800">{r.map((c, i) => <td key={i} className={`px-3 py-2 ${i ? '' : 'font-medium'}`}>{c}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="card flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {practice.map((t) => <Link key={t.id} to={`/writing/${t.id}`} className="btn-ghost border border-slate-200 dark:border-slate-700"><PenLine size={14} /> {t.title}</Link>)}
        </div>
        <button type="button" className={done ? 'btn-ghost' : 'btn-primary'} onClick={() => markLesson(lesson.id, !done)}>
          <CheckCircle2 size={16} /> {done ? 'Sudah selesai (batalkan)' : 'Tandai selesai'}
        </button>
      </div>
    </div>
  )
}
