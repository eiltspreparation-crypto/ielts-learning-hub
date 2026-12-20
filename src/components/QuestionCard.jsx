import { CheckCircle2, XCircle } from 'lucide-react'

/**
 * Kartu soal pilihan ganda dasar. Tahap 3 akan menambah tipe soal lain
 * (matching, completion, T/F/NG) dengan pola props yang sama.
 * Props: number, question { prompt, options, answer, explanation }, value, onChange, reveal
 */
export default function QuestionCard({ number, question, value, onChange, reveal = false }) {
  const correct = reveal && value === question.answer
  return (
    <div className="card">
      <p className="mb-3 font-medium">
        <span className="mr-2 text-brand-600">{number}.</span>
        {question.prompt}
      </p>
      <div className="space-y-2">
        {question.options?.map((opt) => {
          const selected = value === opt
          const isAnswer = reveal && opt === question.answer
          return (
            <label
              key={opt}
              className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2 text-sm transition ${
                isAnswer
                  ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-500/10'
                  : selected
                    ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10'
                    : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800'
              }`}
            >
              <input
                type="radio"
                className="accent-brand-600"
                checked={selected}
                onChange={() => onChange?.(opt)}
                disabled={reveal}
              />
              {opt}
            </label>
          )
        })}
      </div>
      {reveal && (
        <div className={`mt-3 flex gap-2 text-sm ${correct ? 'text-emerald-600' : 'text-rose-600'}`}>
          {correct ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
          <span>
            {correct ? 'Benar.' : `Jawaban: ${question.answer}.`}{' '}
            <span className="text-slate-600 dark:text-slate-300">{question.explanation}</span>
          </span>
        </div>
      )}
    </div>
  )
}
