import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Send, RotateCcw, Target, Lock, CheckCircle2, XCircle, AlertTriangle, Lightbulb, ChevronDown, ChevronUp, Award, Save, PencilLine } from 'lucide-react'
import { WRITING_CRITERIA } from '../../data/schema'
import { writingChecklists, grammarRules } from '../../data/writingTopics'
import { analyzeWriting, resolveChecklist, estimateBands, sentencesOf, wordCount, OFF_TOPIC_CAP } from '../../utils/writing'
import { bandLabel } from '../../utils/scoring'
import { addAttempt, getWritingEntry, saveWritingDraft, saveWritingSubmission } from '../../utils/storage'
import LevelBadge from '../LevelBadge'
import Timer from '../Timer'
import { sessionKey, loadSession, saveSession, clearSession } from '../../utils/testSession'
import WritingVisual from './WritingVisual'
import TeacherRequest from '../review/TeacherRequest'
import AiFeedbackPanel from './AiFeedbackPanel'
import EvidenceItem from '../EvidenceItem'
import SourceBadge from '../SourceBadge'
import TopicMatchNotice from '../TopicMatchNotice'

const TASK_LABEL = { task1: 'Task 1', task2: 'Task 2' }
const MODULE_LABEL = { academic: 'Academic', general: 'General Training', both: 'Academic & General' }
const TONE_LABEL = { formal: 'Formal', semi_formal: 'Semi-formal', informal: 'Informal' }

function Collapsible({ title, icon: Icon, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700">
      <button type="button" className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm font-semibold" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <Icon size={16} className="text-brand-600" /> {title}
        {open ? <ChevronUp size={16} className="ml-auto" /> : <ChevronDown size={16} className="ml-auto" />}
      </button>
      {open && <div className="border-t border-slate-200 px-3 py-2 text-sm dark:border-slate-700">{children}</div>}
    </div>
  )
}

export function Prompt({ topic }) {
  return (
    <div className="space-y-3">
      <div className="rounded-xl border-l-4 border-brand-500 bg-brand-50/60 p-4 text-sm leading-relaxed dark:bg-slate-800/50">
        <p>{topic.prompt}</p>
        {topic.bulletPoints && (
          <>
            <p className="mt-2">In your letter:</p>
            <ul className="list-disc pl-6">{topic.bulletPoints.map((b) => <li key={b}>{b}</li>)}</ul>
          </>
        )}
        <p className="mt-2 font-medium">
          Write at least {topic.minWords} words.
          {topic.tone && <> You do NOT need to write any addresses. Begin your letter as follows: <em>Dear …,</em></>}
        </p>
      </div>
      {topic.visual && <WritingVisual visual={topic.visual} />}
      {topic.planningHints && (
        <Collapsible title="Panduan perencanaan" icon={Lightbulb} defaultOpen={topic.level === 'beginner'}>
          <ol className="list-decimal space-y-0.5 pl-5">{topic.planningHints.map((h) => <li key={h}>{h}</li>)}</ol>
        </Collapsible>
      )}
      {topic.usefulLanguage && (
        <Collapsible title="Bahasa yang berguna" icon={PencilLine}>
          <div className="flex flex-wrap gap-1.5">{topic.usefulLanguage.map((u) => <span key={u} className="badge bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">{u}</span>)}</div>
          {topic.tone && <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Nada: {TONE_LABEL[topic.tone]} · contoh salam <em>{topic.salutation}</em> · penutup <em>{topic.signOff}</em></p>}
        </Collapsible>
      )}
    </div>
  )
}

function snippet(text, index, len) {
  const start = Math.max(0, index - 30)
  const end = Math.min(text.length, index + len + 30)
  return { before: (start > 0 ? '…' : '') + text.slice(start, index), hit: text.slice(index, index + len), after: text.slice(index + len, end) + (end < text.length ? '…' : '') }
}

export function AnalysisPanel({ analysis, text }) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2 text-center">
        {[['Kata', analysis.words], ['Paragraf', analysis.paragraphs], ['Kalimat', analysis.sentences]].map(([l, v]) => (
          <div key={l} className="rounded-xl bg-slate-50 p-2 dark:bg-slate-800/60"><p className="text-lg font-bold tabular-nums">{v}</p><p className="text-xs text-slate-500 dark:text-slate-400">{l}</p></div>
        ))}
      </div>
      <div>
        <p className="mb-1 text-sm font-semibold">Penghubung yang dipakai ({analysis.linkers.length})</p>
        {analysis.linkers.length ? (
          <div className="flex flex-wrap gap-1">{analysis.linkers.map((l) => <span key={l} className="badge bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-100">{l}</span>)}</div>
        ) : <p className="text-sm text-slate-500">Belum ada. Coba However, In addition, For example, Overall …</p>}
      </div>
      {analysis.tone && !analysis.tone.ok && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm dark:border-amber-500/30 dark:bg-amber-500/10">
          <p className="mb-1 flex items-center gap-1.5 font-semibold text-amber-800 dark:text-amber-200"><AlertTriangle size={16} /> Nada surat</p>
          <ul className="list-disc pl-5">{analysis.tone.issues.map((i) => <li key={i}>{i}</li>)}</ul>
        </div>
      )}
      <div>
        <p className="mb-1 text-sm font-semibold">Grammar checker ({analysis.grammar.length} temuan)</p>
        {analysis.grammar.length === 0 ? (
          <p className="text-sm text-emerald-700 dark:text-emerald-300">Tidak ada kesalahan umum yang terdeteksi. Pemeriksa ini berbasis aturan sederhana, jadi tetap baca ulang tulisan Anda.</p>
        ) : (
          <ul className="space-y-2">
            {analysis.grammar.map((h, i) => {
              const s = snippet(text, text.indexOf(h.match, h.index), h.match.length)
              return (
                <li key={`${h.rule.id}-${i}`} className="rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-700">
                  <p className="text-slate-600 dark:text-slate-300">{s.before}<mark className="rounded bg-rose-100 px-0.5 text-rose-800 dark:bg-rose-500/25 dark:text-rose-100">{s.hit}</mark>{s.after}</p>
                  <p className="mt-1 font-medium">{h.rule.message}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Saran: {h.rule.suggestion} · Contoh benar: <em>{h.rule.examples.good}</em>
                    {h.rule.moduleRef && <> · <Link to={`/materi/${h.rule.moduleRef}`} className="text-brand-700 underline dark:text-brand-200">Pelajari Unit {Number(h.rule.moduleRef.slice(1))}</Link></>}
                  </p>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}

/** Bagian contoh jawaban yang dipakai sebagai pembanding bukti. */
function modelPart(topic, where = 'body') {
  const ps = topic.modelAnswer?.paragraphs
  if (!ps?.length) return null
  const label = `Contoh jawaban band ${topic.modelAnswer.band}`
  if (where === 'all') return { label, text: ps.join('\n\n') }
  if (where === 'first') return { label: `${label} (pembuka)`, text: ps[0] }
  const body = ps.slice(1, -1).length ? ps.slice(1, -1) : ps
  return { label: `${label} (isi)`, text: body.reduce((a, b) => (b.length > a.length ? b : a)) }
}

const MAX_USES = 2 // satu kalimat paling banyak menjadi bukti untuk 2 poin

function Checklist({ resolved, analysis, topic, text, manual, onChange, onCompare }) {
  const sentences = useMemo(() => sentencesOf(text), [text])
  const uses = {}
  for (const v of Object.values(manual)) if (v) uses[v.id] = (uses[v.id] ?? 0) + 1
  const units = sentences.map((s, i) => ({ id: i, text: s, used: (uses[i] ?? 0) >= MAX_USES }))
  return (
    <div className="space-y-3">
      {Object.entries(resolved).map(([crit, items]) => (
        <fieldset key={crit} className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
          <legend className="px-1 text-sm font-semibold">{WRITING_CRITERIA[crit].label} ({crit})</legend>
          <ul className="space-y-1.5">
            {items.map((it) => {
              const key = `${crit}.${it.id}`
              return (
                <li key={key}>
                  {it.auto ? (
                    <div className="flex items-start gap-2 text-sm">
                      {it.checked ? <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-600" /> : <XCircle size={18} className="mt-0.5 shrink-0 text-rose-600" />}
                      <span>{it.text} <span className="text-xs text-slate-500 dark:text-slate-400"><Lock size={11} className="inline" /> otomatis: {analysis.auto[it.auto].detail}</span>
                        {it.cap && !it.checked && <span className="ml-1 text-xs font-medium text-rose-700 dark:text-rose-300">(band kriteria maks. {it.cap})</span>}</span>
                    </div>
                  ) : (
                    <EvidenceItem item={it} units={units} unitName="kalimat" modelFor={() => modelPart(topic, it.model)} value={manual[key]} onChange={(v) => onChange(key, v)} onCompare={onCompare} />
                  )}
                </li>
              )
            })}
          </ul>
        </fieldset>
      ))}
    </div>
  )
}

export function Result({ bands, topic, text, review }) {
  const [showModel, setShowModel] = useState(true)
  const shown = review ? { overall: review.overall, criteria: review.bands } : bands
  return (
    <div className="space-y-4">
      <div className="card space-y-3">
        <div className="flex flex-wrap items-center gap-4">
          <div className="grid h-20 w-20 place-items-center rounded-2xl bg-brand-600 text-white">
            <div className="text-center"><Award size={18} className="mx-auto" /><p className="text-2xl font-bold">{shown.overall.toFixed(1)}</p></div>
          </div>
          <div>
            <p className="text-lg font-semibold">Estimasi band {TASK_LABEL[topic.task]}: {shown.overall.toFixed(1)} · {bandLabel(shown.overall)}</p>
            <p className="my-1"><SourceBadge source={review ? 'teacher' : 'self'} /></p>
            <p className="text-sm text-slate-600 dark:text-slate-300">{review
              ? <>Dinilai oleh {review.reviewer || 'guru'}, menggantikan penilaian mandiri ({bands.overall.toFixed(1)}). Bukan skor resmi IELTS.</>
              : 'Estimasi dari cek otomatis + penilaian diri, bukan skor resmi IELTS. Batas atas estimasi ini 8.0.'}</p>
            {!review && bands.offTopic && <p className="mt-1 text-sm font-medium text-rose-700 dark:text-rose-300">Jawaban tampaknya melenceng dari topik, jadi {WRITING_CRITERIA[Object.keys(bands.criteria)[0]].label} dibatasi band {OFF_TOPIC_CAP}.</p>}
            {wordCount(text) < topic.minWords * 0.5 && <p className="mt-1 text-sm font-medium text-rose-700 dark:text-rose-300">Jawaban kurang dari setengah batas minimum ({topic.minWords} kata), jadi semua kriteria dibatasi band 4.</p>}
          </div>
        </div>
        <div className="grid gap-2 sm:grid-cols-4">
          {Object.entries(shown.criteria).map(([c, b]) => (
            <div key={c} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
              <p className="text-xs text-slate-500 dark:text-slate-400">{WRITING_CRITERIA[c].label}</p>
              <p className="text-xl font-bold tabular-nums">{b.toFixed(1)}</p>
              <div className="mt-1 h-1.5 rounded-full bg-slate-200 dark:bg-slate-700"><div className="h-1.5 rounded-full bg-brand-600" style={{ width: `${(b / 9) * 100}%` }} /></div>
            </div>
          ))}
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card">
          <p className="mb-2 font-semibold">Jawaban Anda ({wordCount(text)} kata)</p>
          <div className="whitespace-pre-wrap text-sm leading-relaxed">{text}</div>
        </div>
        <div className="card">
          <button type="button" className="mb-2 flex w-full items-center gap-2 text-left font-semibold" onClick={() => setShowModel((s) => !s)} aria-expanded={showModel}>
            Model answer {topic.modelAnswer && <span className="badge bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-100">contoh band {topic.modelAnswer.band}</span>}
            {showModel ? <ChevronUp size={16} className="ml-auto" /> : <ChevronDown size={16} className="ml-auto" />}
          </button>
          {showModel && (topic.modelAnswer ? (
            <>
              <div className="space-y-2 text-sm leading-relaxed">{topic.modelAnswer.paragraphs.map((p) => <p key={p} className="whitespace-pre-line">{p}</p>)}</div>
              <p className="mt-3 rounded-xl bg-brand-50/70 p-3 text-sm dark:bg-slate-800/60"><strong>Mengapa band {topic.modelAnswer.band}?</strong> {topic.modelAnswer.whyBand}</p>
            </>
          ) : <p className="text-sm text-slate-500">Topik ini belum punya model answer. Bandingkan jawaban Anda dengan checklist di atas dan materi Writing.</p>)}
        </div>
      </div>
    </div>
  )
}

/** Editor Writing: tulis → periksa (cek otomatis + checklist) → estimasi band + model answer. */
export default function WritingEditor({ topic, onComplete }) {
  const [text, setText] = useState(() => getWritingEntry(topic.id).draft ?? '')
  const [stage, setStage] = useState('write') // write | review | done
  const [manual, setManual] = useState({})
  const [timeUp, setTimeUp] = useState(false)
  const [savedAt, setSavedAt] = useState(null)
  const [bands, setBands] = useState(null)
  const [compared, setCompared] = useState(false) // contoh jawaban sudah dilihat: tulisan tidak boleh diedit lagi
  const [attemptId, setAttemptId] = useState(null)
  const submittingRef = useRef(false)
  const startRef = useRef(0)
  useEffect(() => { startRef.current = Date.now() }, [])
  // Mock test: jam selesai terkunci (tanpa jeda) dan disimpan, sehingga tetap berjalan setelah halaman dimuat ulang
  const mockKey = onComplete ? sessionKey(topic.id, { mock: true }) : null
  const [mockEndAt] = useState(() => {
    if (!mockKey) return null
    const saved = loadSession(mockKey, topic.id)
    if (saved?.endAt) return saved.endAt
    const endAt = Date.now() + topic.timeMin * 60 * 1000
    saveSession(mockKey, { testId: topic.id, endAt, startedAt: Date.now() })
    return endAt
  })

  // Autosave draf (debounce) selama menulis
  useEffect(() => {
    if (stage !== 'write') return
    const id = setTimeout(() => {
      if (text === (getWritingEntry(topic.id).draft ?? '')) return
      saveWritingDraft(topic.id, text)
      setSavedAt(new Date())
    }, 800)
    return () => clearTimeout(id)
  }, [text, stage, topic.id])

  const words = wordCount(text)
  const checklist = writingChecklists[topic.checklist]
  const analysis = useMemo(() => (stage === 'write' ? null : analyzeWriting(text, topic, grammarRules)), [stage, text, topic])
  const resolved = analysis ? resolveChecklist(checklist, analysis, manual) : null

  const submit = () => {
    if (submittingRef.current || stage !== 'review') return
    submittingRef.current = true
    if (mockKey) clearSession(mockKey)
    const topicStatus = analysis.topicMatch?.status
    const result = { ...estimateBands(resolved, { words: analysis.words, minWords: topic.minWords, topicStatus }), offTopic: topicStatus === 'off' }
    setBands(result)
    saveWritingSubmission(topic.id, { text, bands: result })
    const { id } = addAttempt({
      skill: 'writing', task: topic.task, module: `${TASK_LABEL[topic.task]} · ${topic.title}`, testId: topic.id, mode: onComplete ? 'mock' : topic.task,
      band: result.overall, criteria: result.criteria, words: analysis.words, durationSec: Math.round((Date.now() - startRef.current) / 1000),
    })
    if (onComplete) return onComplete({ band: result.overall, criteria: result.criteria, words: analysis.words, attemptId: id, submission: { text, bands: result } })
    setAttemptId(id)
    setStage('done')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const restart = () => {
    submittingRef.current = false
    setManual({}); setCompared(false); setBands(null); setTimeUp(false); setStage('write')
  }

  const pct = Math.min(100, (words / topic.minWords) * 100)
  return (
    <div className="space-y-4">
      {!onComplete && <Link to="/writing" className="btn-ghost -ml-2 px-2"><ArrowLeft size={16} /> Kembali ke Writing</Link>}
      <div className="card space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <LevelBadge level={topic.level} showBand />
          <span className="badge bg-brand-600 text-white">{TASK_LABEL[topic.task]} · {MODULE_LABEL[topic.module]}</span>
          {topic.tone && <span className="badge bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">{TONE_LABEL[topic.tone]}</span>}
        </div>
        <h1 className="text-xl font-bold">{topic.title}</h1>
        <div>
          <p className="mb-1 flex items-center gap-2 text-sm font-semibold"><Target size={16} className="text-brand-600" /> Tujuan pembelajaran</p>
          <ul className="list-disc space-y-0.5 pl-6 text-sm">{topic.objectives.map((o) => <li key={o}>{o}</li>)}</ul>
        </div>
      </div>

      {stage === 'done' && bands ? (
        <>
          <Result bands={bands} topic={topic} text={text} />
          <AiFeedbackPanel topic={topic} text={text} words={wordCount(text)} />
          <TeacherRequest skill="writing" topicId={topic.id} title={topic.title} text={text} selfBands={bands} refInfo={{ attemptId }} />
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-primary" onClick={restart}><RotateCcw size={16} /> Perbaiki dan nilai ulang</button>
            <Link to="/writing" className="btn-ghost">Pilih topik lain</Link>
          </div>
        </>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="card"><Prompt topic={topic} /></div>

          <div className="space-y-4">
            <div className="card space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                {mockEndAt != null ? (
                  <Timer endAt={mockEndAt} compact stopped={stage !== 'write'} onComplete={() => { setTimeUp(true); setStage('review') }} />
                ) : (
                  <Timer seconds={topic.timeMin * 60} autoStart compact stopped={stage !== 'write'} onComplete={() => { setTimeUp(true); setStage('review') }} />
                )}
                <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400" aria-live="polite">
                  <Save size={13} /> {savedAt ? `Draf tersimpan ${savedAt.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}` : 'Draf disimpan otomatis'}
                </span>
              </div>
              {timeUp && <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-200">Waktu habis. Jawaban dikunci; lanjutkan ke penilaian.</p>}
              <label htmlFor="essay" className="sr-only">Jawaban</label>
              <textarea id="essay" value={text} onChange={(e) => setText(e.target.value)} readOnly={stage !== 'write'} spellCheck={false}
                placeholder={topic.tone ? `${topic.salutation}\n\n…` : 'Tulis jawaban Anda di sini. Pisahkan paragraf dengan satu baris kosong.'}
                className="min-h-[420px] w-full resize-y rounded-xl border border-slate-300 bg-white p-3 text-sm leading-relaxed focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 read-only:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:read-only:bg-slate-800/60" />
              <div>
                <div className="flex justify-between text-xs">
                  <span className={words >= topic.minWords ? 'font-medium text-emerald-700 dark:text-emerald-300' : 'text-slate-600 dark:text-slate-300'}>{words} kata</span>
                  <span className="text-slate-500 dark:text-slate-400">minimal {topic.minWords}</span>
                </div>
                <div className="mt-1 h-1.5 rounded-full bg-slate-200 dark:bg-slate-700" role="progressbar" aria-valuemin={0} aria-valuemax={topic.minWords} aria-valuenow={Math.min(words, topic.minWords)} aria-label="Jumlah kata">
                  <div className={`h-1.5 rounded-full ${words >= topic.minWords ? 'bg-emerald-600' : 'bg-brand-600'}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
              {stage === 'write' && (
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" className="btn-primary" disabled={words < 20} onClick={() => setStage('review')}><CheckCircle2 size={16} /> Periksa jawaban</button>
                  {words < 20 && <span className="text-xs text-slate-500">Tulis minimal 20 kata untuk diperiksa.</span>}
                </div>
              )}
            </div>

            {stage === 'review' && analysis && (
              <>
                <div className="card space-y-3"><p className="font-semibold">1. Cek otomatis</p><TopicMatchNotice match={analysis.topicMatch} criterion={WRITING_CRITERIA[Object.keys(checklist)[0]].label} cap={OFF_TOPIC_CAP} /><AnalysisPanel analysis={analysis} text={text} /></div>
                <div className="card">
                  <p className="mb-1 font-semibold">2. Penilaian diri (4 kriteria)</p>
                  <p className="mb-3 text-sm text-slate-600 dark:text-slate-300">Untuk setiap poin, pilih kalimat Anda sebagai bukti, bandingkan dengan contoh jawaban, lalu putuskan. Item bergembok dinilai otomatis. Setelah contoh jawaban dibuka, tulisan tidak bisa diedit sampai penilaian selesai.</p>
                  <Checklist resolved={resolved} analysis={analysis} topic={topic} text={text} manual={manual} onChange={(k, v) => setManual((m) => ({ ...m, [k]: v }))} onCompare={() => setCompared(true)} />
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button type="button" className="btn-primary" onClick={submit}><Send size={16} /> Lihat estimasi band</button>
                    {!timeUp && !compared && <button type="button" className="btn-ghost" onClick={() => { setManual({}); setStage('write') }}><PencilLine size={16} /> Kembali mengedit</button>}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
