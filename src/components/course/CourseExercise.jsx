import { useState } from 'react'
import { CheckCircle2, XCircle, RotateCcw, Eye, EyeOff } from 'lucide-react'
import Markdown, { Inline } from './Markdown'
import CourseTrack from './CourseTrack'
import { gradeExercise } from '../../utils/course'

const BASE = import.meta.env.BASE_URL

export function CourseImage({ block }) {
  return (
    <figure>
      <a href={BASE + block.img} target="_blank" rel="noreferrer" title="Buka gambar ukuran penuh">
        <img src={BASE + block.img} alt={block.alt} loading="lazy" className="mx-auto max-h-[32rem] rounded-xl border border-slate-200 bg-white dark:border-slate-700" />
      </a>
    </figure>
  )
}

/** Contoh jawaban yang dibuka setelah pengguna mencoba sendiri. */
export function SampleAnswer({ text }) {
  const [open, setOpen] = useState(false)
  return (
    <div>
      <button type="button" className="btn border border-slate-300 dark:border-slate-700" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {open ? <EyeOff size={16} /> : <Eye size={16} />} {open ? 'Tutup contoh jawaban' : 'Lihat contoh jawaban'}
      </button>
      {open && <div lang="en" className="mt-3 space-y-3 rounded-xl bg-emerald-50 p-4 text-sm dark:bg-emerald-500/10"><Markdown text={text} /></div>}
    </div>
  )
}

const chip = (selected, result, isKey) => {
  if (result && isKey) return 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200'
  if (result && selected) return 'border-red-400 bg-red-50 text-red-800 dark:bg-red-500/15 dark:text-red-200'
  if (selected) return 'border-brand-600 bg-brand-600 text-white'
  return 'border-slate-300 hover:border-brand-500 dark:border-slate-700'
}

function Question({ label, n, question, value, onChange, result, onMark }) {
  const { prompt, options, choices, accept, why, self } = question
  const picks = choices ?? options?.map((o) => ({ key: o }))
  const checked = Boolean(result)
  const name = `${label}, nomor ${n}`
  return (
    <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
      <div className="flex items-start gap-3">
        <span className="grid h-7 min-w-7 shrink-0 place-items-center rounded-lg bg-slate-100 px-1.5 text-xs font-bold tabular-nums dark:bg-slate-800">{n}</span>
        <div className="min-w-0 flex-1 space-y-2">
          {prompt && <div lang="en" className="pt-0.5"><Markdown text={prompt} /></div>}
          {picks ? (
            <div role="radiogroup" aria-label={name} lang="en" className={choices ? 'grid gap-2' : 'flex flex-wrap gap-2'}>
              {picks.map(({ key, text }) => (
                <button key={key} type="button" role="radio" aria-checked={value === key} disabled={checked} onClick={() => onChange(key)}
                  className={`min-h-9 rounded-lg border px-3 py-1.5 text-left text-sm transition disabled:cursor-default ${chip(value === key, result, accept.includes(key))}`}>
                  {text ? <><strong className="mr-2">{key}</strong><Inline text={text} /></> : <Inline text={key} />}
                </button>
              ))}
            </div>
          ) : (
            <input value={value ?? ''} disabled={checked} onChange={(e) => onChange(e.target.value)} aria-label={name} lang="en"
              autoComplete="off" autoCapitalize="off" spellCheck={false} placeholder="Jawaban Anda"
              className={`w-full rounded-lg border bg-white px-3 py-1.5 text-base sm:text-sm dark:bg-slate-900 ${!checked ? 'border-slate-300 dark:border-slate-700' : result.correct ? 'border-emerald-500' : 'border-red-400'}`} />
          )}
          {checked && (
            <div className="space-y-1.5 text-sm">
              <p className={`flex items-start gap-1.5 font-medium ${result.correct ? 'text-emerald-700 dark:text-emerald-300' : 'text-red-700 dark:text-red-300'}`}>
                {result.correct ? <CheckCircle2 size={16} className="mt-0.5 shrink-0" /> : <XCircle size={16} className="mt-0.5 shrink-0" />}
                <span>{result.self ? 'Ditandai setara. ' : result.correct ? 'Benar. ' : value ? 'Belum tepat. ' : 'Tidak dijawab. '}Kunci: <span lang="en"><Inline text={accept[0]} /></span></span>
              </p>
              {why && <div lang="en" className="text-slate-600 dark:text-slate-300"><Markdown text={why} /></div>}
              {self && value && (!result.correct || result.self) && (
                <label className="flex items-center gap-2 text-xs">
                  <input type="checkbox" className="accent-brand-600" checked={Boolean(result.self)} onChange={(e) => onMark(e.target.checked)} /> Jawaban saya setara dengan kunci (hitung sebagai benar)
                </label>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/** Satu latihan materi: soal bernilai (diperiksa sekali per percobaan) atau tugas terbuka dengan contoh jawaban. */
export default function CourseExercise({ exercise, tracks, best, onResult, checks }) {
  const { questions, body, label, sample } = exercise
  const [answers, setAnswers] = useState({})
  const [marked, setMarked] = useState(null) // null = belum diperiksa
  const checked = marked !== null
  const grade = checked ? gradeExercise(questions, answers, marked) : null
  const total = questions ? Object.keys(questions).length : 0
  const filled = questions ? Object.keys(questions).filter((n) => String(answers[n] ?? '').trim()).length : 0

  const check = () => {
    if (checked) return
    setMarked({})
    onResult(gradeExercise(questions, answers), { countAttempt: true })
  }
  const mark = (n, on) => {
    const next = { ...marked, [n]: on }
    setMarked(next)
    onResult(gradeExercise(questions, answers, next), { countAttempt: false })
  }

  return (
    <article className="card space-y-4" aria-label={label}>
      {body.map((b, i) => {
        if (typeof b === 'string') return <div key={i} lang="en" className="space-y-3"><Markdown text={b} checks={checks} /></div>
        if (b.img) return <CourseImage key={i} block={b} />
        if (b.audio) return <CourseTrack key={i} id={b.audio} track={tracks[b.audio]} locked={Boolean(questions) && !checked} />
        const compact = b.q.every((n) => !questions[n].prompt && !questions[n].choices)
        return (
          <div key={i} className={`grid gap-3 ${compact ? 'sm:grid-cols-2' : ''}`}>
            {b.q.map((n) => (
              <Question key={n} label={label} n={n} question={questions[n]} value={answers[n]} result={grade?.results[n]}
                onChange={(v) => setAnswers((a) => ({ ...a, [n]: v }))} onMark={(on) => mark(n, on)} />
            ))}
          </div>
        )
      })}
      {questions && (
        <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          {checked ? (
            <>
              <p role="status" className="font-semibold">Skor {grade.score}/{grade.total}</p>
              <button type="button" className="btn border border-slate-300 dark:border-slate-700" onClick={() => { setAnswers({}); setMarked(null) }}><RotateCcw size={16} /> Ulangi</button>
            </>
          ) : (
            <>
              <button type="button" className="btn-primary" disabled={!filled} onClick={check}>Periksa jawaban</button>
              <span className="text-sm text-slate-500 dark:text-slate-400">{filled}/{total} terisi</span>
            </>
          )}
          {best && <span className="ml-auto text-xs text-slate-500 dark:text-slate-400">Skor terbaik {best.bestScore}/{best.total}</span>}
        </div>
      )}
      {sample && (!questions || checked) && <SampleAnswer text={sample} />}
    </article>
  )
}
