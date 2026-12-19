import { useMemo, useRef, useState } from 'react'
import { RotateCcw, Send, Trophy, AlertTriangle } from 'lucide-react'
import QuestionCard from '../QuestionCard'
import { scoreGroups } from '../../utils/scoring'

/**
 * Menjalankan sekumpulan QuestionGroup: menjawab → periksa → pembahasan → ulangi.
 * onResult({ score, total, passed }, { countAttempt }) dipanggil saat diperiksa dan saat jawaban ditandai setara.
 */
export default function ExerciseRunner({ groups, passMark = 0.8, onResult }) {
  const [answers, setAnswers] = useState({})
  const [selfMarked, setSelfMarked] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [round, setRound] = useState(0)
  const submittingRef = useRef(false) // cegah submit ganda (klik dua kali / Enter berulang)

  const questions = groups.flatMap((g) => g.questions)
  const answeredCount = questions.filter((q) => {
    const v = answers[q.id]
    return Array.isArray(v) ? v.length : String(v ?? '').replace(/[,\s]/g, '').length > 0
  }).length
  const score = useMemo(() => scoreGroups(groups, answers, selfMarked), [groups, answers, selfMarked])
  const passed = score.max > 0 && score.raw / score.max >= passMark - 1e-9

  const submit = () => {
    if (submittingRef.current) return
    submittingRef.current = true
    setSubmitted(true)
    onResult?.({ score: score.raw, total: score.max, passed }, { countAttempt: true })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const selfMark = (id) => {
    if (selfMarked[id]) return
    const nextMarked = { ...selfMarked, [id]: true }
    setSelfMarked(nextMarked)
    const next = scoreGroups(groups, answers, nextMarked)
    onResult?.({ score: next.raw, total: next.max, passed: next.raw / next.max >= passMark - 1e-9 }, { countAttempt: false })
  }

  const reset = () => {
    submittingRef.current = false
    setAnswers({})
    setSelfMarked({})
    setSubmitted(false)
    setRound((r) => r + 1)
  }

  return (
    <div className="space-y-6" key={round}>
      {submitted && (
        <div className={`card flex flex-col gap-4 sm:flex-row sm:items-center ${passed ? 'border-emerald-300 dark:border-emerald-500/40' : 'border-amber-300 dark:border-amber-500/40'}`} role="status">
          <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl ${passed ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' : 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'}`}>
            {passed ? <Trophy size={26} /> : <AlertTriangle size={26} />}
          </span>
          <div className="flex-1">
            <p className="text-2xl font-bold tabular-nums">{score.raw} / {score.max}</p>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {passed
                ? 'Siap lanjut ke modul berikutnya.'
                : score.raw / score.max >= 10 / 15 - 1e-9
                  ? 'Hampir. Pelajari pembahasan soal yang salah lalu ulangi.'
                  : 'Baca ulang materi, lalu coba lagi.'}
              {' '}Untuk soal tulis ulang, bandingkan jawaban Anda dengan kunci dan tandai bila setara.
            </p>
          </div>
          <button type="button" className="btn-primary" onClick={reset}><RotateCcw size={16} /> Ulangi</button>
        </div>
      )}

      {groups.map((g) => (
        <section key={g.id} className="space-y-3">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">{g.instruction}</h3>
          {g.questions.map((q) => (
            <QuestionCard key={q.id} group={g} question={q} value={answers[q.id]}
              onChange={(v) => setAnswers((a) => ({ ...a, [q.id]: v }))}
              result={submitted ? score.results[q.id] : null}
              onSelfMark={() => selfMark(q.id)} />
          ))}
        </section>
      ))}

      {!submitted && (
        <div className="sticky bottom-4 z-10 flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/90 p-3 shadow-lg backdrop-blur dark:border-slate-700 dark:bg-slate-900/90">
          <span className="text-sm text-slate-600 dark:text-slate-300">{answeredCount} / {questions.length} dijawab</span>
          <button type="button" className="btn-primary" onClick={submit} disabled={answeredCount === 0}>
            <Send size={16} /> Periksa jawaban
          </button>
        </div>
      )}
    </div>
  )
}
