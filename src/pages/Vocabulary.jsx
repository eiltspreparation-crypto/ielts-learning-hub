import { useMemo, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Search, Volume2, Check, RotateCcw, Layers, List, PencilLine, Target, X } from 'lucide-react'
import { vocabSets, vocabulary, vocabExercises } from '../data/vocabulary'
import { useAppState } from '../hooks/useAppState'
import { saveLessonResult, setWordKnown } from '../utils/storage'
import { say } from '../utils/speech'
import { spokenWord } from '../utils/tts'
import LevelBadge from '../components/LevelBadge'
import ExerciseRunner from '../components/exercise/ExerciseRunner'

const wordsOf = (setId) => vocabulary.filter((w) => w.set === setId)
const exerciseOf = (setId) => vocabExercises.find((e) => e.set === setId)
const CATEGORY_LABEL = {
  academic: 'Academic Vocabulary', topic: 'Kosakata Topik', attitude: 'Sikap Penulis',
  synonym: 'Synonyms & Paraphrasing', collocation: 'Collocations', phrasal_verb: 'Phrasal Verbs',
}

const ACCENTS = [{ voice: 'isabella', code: 'UK', name: 'British' }, { voice: 'michael', code: 'US', name: 'Amerika' }]

function SpeakButtons({ word }) {
  const text = spokenWord(word)
  return ACCENTS.map(({ voice, code, name }) => (
    <button key={voice} type="button" className="btn-ghost gap-1 p-1.5 text-xs" onClick={() => say(text, voice)} aria-label={`Dengarkan ${text}, aksen ${name}`} title={`Dengarkan pelafalan ${name}`}>
      <Volume2 size={16} /> {code}
    </button>
  ))
}

function WordCard({ w, known }) {
  return (
    <div className={`rounded-2xl border p-4 ${known ? 'border-emerald-200 dark:border-emerald-500/30' : 'border-slate-200 dark:border-slate-800'}`}>
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{w.word} <span className="text-xs font-normal italic text-slate-500 dark:text-slate-400">{w.pos}</span></p>
          <p className="text-sm text-slate-700 dark:text-slate-200">{w.meaningId}</p>
        </div>
        <SpeakButtons word={w.word} />
        <button type="button" onClick={() => setWordKnown(w.id, !known)} aria-pressed={known}
          className={`btn p-1.5 ${known ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' : 'border border-slate-200 text-slate-400 dark:border-slate-700'}`}
          title={known ? 'Sudah hafal' : 'Tandai sudah hafal'}>
          <Check size={16} />
        </button>
      </div>
      {w.example && <p className="mt-2 text-sm italic text-slate-600 dark:text-slate-300">“{w.example}”</p>}
      <div className="mt-2 flex flex-wrap gap-1">
        {w.replaces && <span className="badge bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">ganti: {w.replaces}</span>}
        {w.synonyms?.map((s) => <span key={s} className="badge bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-100">≈ {s}</span>)}
        {w.collocations?.map((c) => <span key={c} className="badge bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-200">{c}</span>)}
        {w.awl && <span className="badge bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">AWL</span>}
      </div>
    </div>
  )
}

function Flashcards({ words, vocab }) {
  const [onlyUnknown, setOnlyUnknown] = useState(false)
  const [i, setI] = useState(0)
  const [flipped, setFlipped] = useState(false)
  // daftar dibekukan saat mulai agar kartu tidak melompat ketika ditandai
  const [deck, setDeck] = useState(() => words)
  const restart = (unknownOnly) => {
    setOnlyUnknown(unknownOnly)
    setDeck(unknownOnly ? words.filter((w) => !vocab[w.id]?.known) : words)
    setI(0)
    setFlipped(false)
  }
  const card = deck[i]
  const answer = (known) => {
    setWordKnown(card.id, known)
    setFlipped(false)
    setI((n) => n + 1)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="text-slate-600 dark:text-slate-300">{Math.min(i + 1, deck.length)} / {deck.length} kartu</span>
        <label className="flex items-center gap-2">
          <input type="checkbox" className="accent-brand-600" checked={onlyUnknown} onChange={(e) => restart(e.target.checked)} />
          Hanya kata yang belum hafal
        </label>
      </div>
      {!card ? (
        <div className="card text-center">
          <p className="font-semibold">{deck.length ? 'Selesai! Semua kartu sudah diulas.' : 'Semua kata di set ini sudah hafal.'}</p>
          <button type="button" className="btn-primary mt-4" onClick={() => restart(onlyUnknown)}><RotateCcw size={16} /> Ulangi kartu</button>
        </div>
      ) : (
        <>
          <button type="button" onClick={() => setFlipped((f) => !f)} aria-label="Balik kartu"
            className="card grid min-h-56 w-full place-items-center text-center transition hover:border-brand-500">
            {!flipped ? (
              <span>
                <span className="block text-3xl font-bold">{card.word}</span>
                <span className="mt-2 block text-sm italic text-slate-500 dark:text-slate-400">{card.pos}</span>
                <span className="mt-6 block text-xs text-slate-400">Klik untuk melihat arti</span>
              </span>
            ) : (
              <span>
                <span className="block text-xl font-semibold text-brand-700 dark:text-brand-100">{card.meaningId}</span>
                {card.example && <span className="mt-3 block text-sm italic text-slate-600 dark:text-slate-300">“{card.example}”</span>}
                {card.synonyms && <span className="mt-2 block text-xs text-slate-500">≈ {card.synonyms.join(', ')}</span>}
              </span>
            )}
          </button>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <SpeakButtons word={card.word} />
            <button type="button" className="btn border border-slate-300 dark:border-slate-700" onClick={() => answer(false)}><X size={16} /> Belum hafal</button>
            <button type="button" className="btn-primary" onClick={() => answer(true)}><Check size={16} /> Sudah hafal</button>
          </div>
        </>
      )}
    </div>
  )
}

function SetDetail({ set }) {
  const { vocab, lessons } = useAppState()
  const [tab, setTab] = useState('daftar')
  const words = wordsOf(set.id)
  const exercise = exerciseOf(set.id)
  const known = words.filter((w) => vocab[w.id]?.known).length
  const p = exercise && lessons[exercise.id]
  const tabs = [
    { key: 'daftar', label: 'Daftar kata', icon: List },
    { key: 'flashcard', label: 'Flashcard', icon: Layers },
    ...(exercise ? [{ key: 'latihan', label: 'Latihan', icon: PencilLine }] : []),
  ]

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link to="/vocabulary" className="btn-ghost -ml-3"><ArrowLeft size={16} /> Semua set</Link>
      <header className="card">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-brand-600 dark:text-brand-100">Set {set.week}</span>
          <LevelBadge level={set.level} showBand />
          <span className="badge bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">{CATEGORY_LABEL[set.category]}</span>
        </div>
        <h2 className="mt-2 text-xl font-bold">{set.title}</h2>
        <p className="mt-3 flex items-start gap-2 rounded-xl bg-brand-50 p-3 text-sm dark:bg-brand-500/10">
          <Target size={16} className="mt-0.5 shrink-0 text-brand-600" />
          <span><strong>Tujuan pembelajaran:</strong> {set.objective}</span>
        </p>
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
          {known} dari {words.length} kata sudah hafal{p?.attempts ? ` · Skor latihan terbaik ${p.bestScore}/${p.total}` : ''}.
        </p>
      </header>

      <div className="flex gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800" role="tablist">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button key={key} role="tab" aria-selected={tab === key} onClick={() => setTab(key)}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${tab === key ? 'bg-white text-brand-700 shadow-sm dark:bg-slate-900 dark:text-brand-100' : 'text-slate-600 dark:text-slate-300'}`}>
            <Icon size={16} /> {label}
          </button>
        ))}
      </div>

      {tab === 'daftar' && (
        <div className="grid gap-3 md:grid-cols-2">
          {words.map((w) => <WordCard key={w.id} w={w} known={Boolean(vocab[w.id]?.known)} />)}
        </div>
      )}
      {tab === 'flashcard' && <Flashcards words={words} vocab={vocab} />}
      {tab === 'latihan' && exercise && (
        <ExerciseRunner key={exercise.id} groups={exercise.groups} passMark={5 / 6}
          onResult={(r, opts) => saveLessonResult(exercise.id, r, opts)} />
      )}
    </div>
  )
}

function SetList() {
  const { vocab, lessons } = useAppState()
  const [query, setQuery] = useState('')
  const knownTotal = vocabulary.filter((w) => vocab[w.id]?.known).length
  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (q.length < 2) return null
    return vocabulary.filter((w) => [w.word, w.meaningId, ...(w.synonyms ?? [])].some((t) => t.toLowerCase().includes(q)))
  }, [query])

  return (
    <div className="space-y-6">
      <section className="card">
        <h2 className="text-lg font-bold">Vocabulary untuk IELTS</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          {vocabulary.length} kata dan frasa dalam {vocabSets.length} set mingguan: academic vocabulary, kosakata topik, sinonim & paraphrasing, collocations, dan phrasal verbs.
          Pelajari satu set per minggu, ulas dengan flashcard setiap hari, lalu kerjakan latihannya.
        </p>
        <div className="mt-4 flex items-center gap-3">
          <div className="h-1.5 max-w-md flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div className="h-full rounded-full bg-brand-600" style={{ width: `${(knownTotal / vocabulary.length) * 100}%` }} />
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">{knownTotal} / {vocabulary.length} hafal</span>
        </div>
        <label className="relative mt-4 block max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari kata, arti, atau sinonim…"
            className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm dark:border-slate-700 dark:bg-slate-900" />
        </label>
      </section>

      {results ? (
        <section>
          <p className="mb-3 text-sm text-slate-600 dark:text-slate-300">{results.length} hasil untuk “{query}”</p>
          <div className="grid gap-3 md:grid-cols-2">
            {results.map((w) => <WordCard key={w.id} w={w} known={Boolean(vocab[w.id]?.known)} />)}
          </div>
        </section>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {vocabSets.map((s) => {
            const words = wordsOf(s.id)
            const known = words.filter((w) => vocab[w.id]?.known).length
            const ex = exerciseOf(s.id)
            const p = ex && lessons[ex.id]
            return (
              <Link key={s.id} to={`/vocabulary/${s.id}`} className="card group flex flex-col transition hover:border-brand-500">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Set {s.week}</span>
                  <LevelBadge level={s.level} />
                </div>
                <p className="mt-1 font-semibold">{s.title}</p>
                <p className="mt-1 flex-1 text-xs text-slate-500 dark:text-slate-400">{s.objective}</p>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div className="h-full rounded-full bg-brand-600" style={{ width: `${(known / words.length) * 100}%` }} />
                </div>
                <p className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>{known}/{words.length} hafal{p?.attempts ? ` · latihan ${p.bestScore}/${p.total}` : ''}</span>
                  <ArrowRight size={14} className="transition group-hover:translate-x-0.5 group-hover:text-brand-600" />
                </p>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default function Vocabulary() {
  const { setId } = useParams()
  if (!setId) return <SetList />
  const set = vocabSets.find((s) => s.id === setId)
  if (!set) return <Navigate to="/vocabulary" replace />
  return <SetDetail key={set.id} set={set} />
}
