import { CheckCircle2, XCircle, ThumbsUp, Flag } from 'lucide-react'
import { QUESTION_TYPES } from '../data/schema'
import RichText from './RichText'

/**
 * Satu soal dari QuestionGroup (skema bank soal). Mendukung:
 * pilihan per soal (mcq / question.options), pilihan bersama group (matching, classification, headings),
 * TRUE/FALSE/NOT GIVEN & YES/NO/NOT GIVEN, mcq_multi, isian teks (termasuk beberapa isian) dan tulis ulang kalimat.
 *
 * Props: group, question, value, onChange, result ({correct, self, reason}) setelah dinilai, onSelfMark
 */

const TOPIC_TAG = /^\(([^)]+)\)\s*/

function answerText(group, question, key) {
  const opts = question.options ?? group.options
  const hit = opts?.find((o) => o.key === key)
  return hit ? hit.text : key
}

function ChoiceButton({ active, disabled, state, onClick, children }) {
  const tone =
    state === 'correct'
      ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200'
      : state === 'wrong'
        ? 'border-rose-400 bg-rose-50 text-rose-800 dark:bg-rose-500/10 dark:text-rose-200'
        : active
          ? 'border-brand-500 bg-brand-50 text-brand-800 dark:bg-brand-500/15 dark:text-brand-100'
          : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800'
  return (
    <button type="button" disabled={disabled} onClick={onClick} aria-pressed={active}
      className={`rounded-xl border px-3 py-2 text-left text-sm transition disabled:cursor-default ${tone}`}>
      {children}
    </button>
  )
}

export default function QuestionCard({ group, question, value, onChange, result, onSelfMark, flagged, onFlag }) {
  const reveal = Boolean(result)
  const def = QUESTION_TYPES[group.type]
  const match = String(question.prompt ?? '').match(TOPIC_TAG)
  const topic = match?.[1]
  const prompt = match ? question.prompt.slice(match[0].length) : question.prompt

  const choiceState = (key) => {
    if (!reveal) return undefined
    if (question.answer.includes(key)) return 'correct'
    if (key === value || (Array.isArray(value) && value.includes(key))) return 'wrong'
    return undefined
  }

  let input
  const ownOptions = question.options
  const sharedOptions = ['matching', 'matching_headings'].includes(group.type) || group.answerMode === 'letter' ? group.options : null

  if (group.type === 'mcq_multi') {
    const picked = Array.isArray(value) ? value : []
    const toggle = (key) => onChange(picked.includes(key) ? picked.filter((k) => k !== key) : [...picked, key].slice(-(group.choose ?? 2)))
    input = (
      <div className="grid gap-2">
        {(ownOptions ?? group.options).map((o) => (
          <ChoiceButton key={o.key} active={picked.includes(o.key)} disabled={reveal} state={choiceState(o.key)} onClick={() => toggle(o.key)}>
            <span className="mr-2 font-semibold">{o.key}</span>{o.text}
          </ChoiceButton>
        ))}
      </div>
    )
  } else if (ownOptions || sharedOptions || def?.options) {
    const opts = ownOptions ?? sharedOptions ?? def.options.map((o) => ({ key: o, text: o }))
    const showKey = !ownOptions && opts.some((o) => o.key !== o.text)
    // pilihan huruf saja (mis. label peta A–H) ditampilkan sebagai tombol kecil sebaris
    const lettersOnly = !showKey && opts.every((o) => String(o.text).length <= 2)
    const layout = lettersOnly ? 'grid-cols-4 sm:grid-cols-8 max-w-md' : opts.length > 4 || ownOptions ? 'sm:grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'
    input = (
      <div className={`grid gap-2 ${layout}`}>
        {opts.map((o) => (
          <ChoiceButton key={o.key} active={value === o.key} disabled={reveal} state={choiceState(o.key)} onClick={() => onChange(o.key)}>
            {showKey && <span className="mr-2 font-semibold">{o.key}</span>}
            {lettersOnly ? <span className="block text-center font-semibold">{o.text}</span> : <RichText text={o.text} />}
          </ChoiceButton>
        ))}
      </div>
    )
  } else if (question.blanks > 1) {
    const parts = String(value ?? '').split(', ')
    input = (
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: question.blanks }, (_, i) => (
          <input key={i} disabled={reveal} value={parts[i] ?? ''} aria-label={`Isian ${i + 1}`}
            onChange={(e) => { const next = [...parts]; next[i] = e.target.value.replace(/,/g, ''); onChange(Array.from({ length: question.blanks }, (_, j) => (next[j] ?? '').trim()).join(', ')) }}
            className="w-36 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900" placeholder={`Isian ${i + 1}`} />
        ))}
      </div>
    )
  } else if (group.selfCheck) {
    input = (
      <textarea rows={2} disabled={reveal} value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder="Tulis kalimat yang benar…"
        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900" />
    )
  } else {
    input = (
      <input disabled={reveal} value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder="Jawaban…" autoComplete="off" spellCheck={false}
        className="w-full max-w-sm rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900" />
    )
  }

  const correct = result?.correct
  return (
    <div id={`q-${question.id}`} className={`scroll-mt-52 lg:scroll-mt-36 rounded-2xl border p-4 transition ${flagged && !reveal ? 'ring-2 ring-amber-300 dark:ring-amber-500/50 ' : ''}${reveal ? (correct ? 'border-emerald-200 dark:border-emerald-500/30' : 'border-rose-200 dark:border-rose-500/30') : 'border-slate-200 dark:border-slate-800'}`}>
      <div className="mb-3 flex gap-3">
        <span className="grid h-7 min-w-7 shrink-0 place-items-center rounded-lg bg-slate-100 px-1 text-xs font-bold dark:bg-slate-800">{question.numbers ? `${question.numbers[0]}–${question.numbers.at(-1)}` : question.number}</span>
        <div className="text-sm leading-relaxed">
          {topic && <span className="badge mb-1 mr-2 bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">{topic}</span>}
          <RichText text={prompt} />
        </div>
        {onFlag && !reveal && (
          <button type="button" onClick={onFlag} aria-pressed={Boolean(flagged)} title="Tandai untuk ditinjau"
            className={`ml-auto h-7 shrink-0 rounded-lg px-1.5 ${flagged ? 'text-amber-600' : 'text-slate-300 hover:text-slate-500 dark:text-slate-600'}`}>
            <Flag size={16} fill={flagged ? 'currentColor' : 'none'} /><span className="sr-only">Tandai untuk ditinjau</span>
          </button>
        )}
      </div>
      <div className="pl-10">{input}</div>
      {reveal && (
        <div className="mt-3 space-y-2 pl-10 text-sm">
          <p className={`flex items-start gap-2 ${correct ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}`}>
            {correct ? <CheckCircle2 size={18} className="shrink-0" /> : <XCircle size={18} className="shrink-0" />}
            <span>
              {correct ? (result.self ? 'Ditandai setara dengan kunci.' : 'Benar.') : result.reason === 'word_limit' ? 'Melebihi batas kata.' : 'Belum tepat.'}{' '}
              {(!correct || result.self || group.selfCheck) && (
                <>Kunci: <strong>{question.answer.map((a) => answerText(group, question, a)).join(' / ')}</strong></>
              )}
            </span>
          </p>
          <p className="text-slate-600 dark:text-slate-300"><RichText text={question.explanation} /></p>
          {question.evidence && (
            <p className="rounded-lg border-l-4 border-brand-300 bg-brand-50 px-3 py-1.5 text-xs italic text-slate-700 dark:border-brand-500 dark:bg-brand-500/10 dark:text-slate-200">
              Bukti: “{question.evidence}”
            </p>
          )}
          {question.trap && <p className="text-xs text-amber-700 dark:text-amber-300">Jebakan: {question.trap}</p>}
          {group.selfCheck && !correct && value && (
            <button type="button" className="btn-ghost -ml-2 px-2 py-1 text-xs" onClick={onSelfMark}>
              <ThumbsUp size={14} /> Jawaban saya setara dengan kunci
            </button>
          )}
        </div>
      )}
    </div>
  )
}
