import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { GraduationCap, AlertTriangle, CheckCircle2, Send, Eye, EyeOff, Save, PencilLine, Info } from 'lucide-react'
import { WRITING_CRITERIA, SPEAKING_CRITERIA } from '../data/schema'
import { grammarRules } from '../data/writingTopics'
import { analyzeWriting, wordCount } from '../utils/writing'
import { roundBand, bandLabel } from '../utils/scoring'
import { decodeShare, encodeShare, validateRequest, validateReview, shareUrl, shortHash, turnsText } from '../utils/share'
import { formatTime } from '../utils/timer'
import { useAppState } from '../hooks/useAppState'
import { useWritingTopic } from '../hooks/useWritingTopic'
import { saveTeacherReview, hasTeacherReview } from '../utils/storage'
import { Prompt, AnalysisPanel } from '../components/writing/WritingEditor'
import ShareLinkBox from '../components/review/ShareLinkBox'
import SourceBadge from '../components/SourceBadge'

const TASK_LABEL = { task1: 'Task 1', task2: 'Task 2' }
const BAND_OPTIONS = [9, 8, 7, 6, 5, 4, 3, 2, 1, 0]
const fmtDate = (iso) => (iso ? new Date(iso).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : '-')
const SKILL_LABEL = { writing: 'Writing', speaking: 'Speaking' }
const CRITERIA = { writing: WRITING_CRITERIA, speaking: SPEAKING_CRITERIA }
const criteriaFor = (skill, task) => skill === 'speaking' ? Object.entries(SPEAKING_CRITERIA) : Object.entries(WRITING_CRITERIA).filter(([, c]) => c.appliesTo.includes(task ?? 'task2'))
const overallOf = (bands) => {
  const v = Object.values(bands)
  return roundBand(v.reduce((a, b) => a + b, 0) / v.length)
}

function HowItWorks() {
  return (
    <div className="card space-y-3">
      <p className="flex items-center gap-2 text-lg font-semibold"><GraduationCap size={20} className="text-brand-600" /> Penilaian oleh guru atau dosen</p>
      <ol className="list-decimal space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-200">
        <li>Siswa menyelesaikan latihan Writing atau Speaking (atau membuka Pembahasan mock test), lalu menekan <strong>Buat tautan untuk guru</strong>. Untuk Speaking, siswa juga mengirim file rekamannya.</li>
        <li>Guru membuka tautan itu, membaca jawaban, dan mengisi band serta komentar untuk 4 kriteria.</li>
        <li>Guru mengirim balik <strong>tautan hasil</strong>. Siswa membukanya di perangkatnya sendiri dan menyimpannya ke Progress. Nilai guru menggantikan penilaian mandiri untuk jawaban itu.</li>
      </ol>
      <p className="text-sm text-slate-500 dark:text-slate-400">Seluruh isi jawaban dan nilai ada di dalam tautan. Tidak ada akun, server, atau biaya.</p>
      <div className="flex flex-wrap gap-2">
        <Link to="/writing" className="btn-primary">Buka latihan Writing</Link>
        <Link to="/speaking" className="btn-ghost">Buka latihan Speaking</Link>
      </div>
    </div>
  )
}

/** Pertanyaan dan transkrip Speaking siswa. */
function TurnsCard({ turns }) {
  return (
    <div className="card">
      <p className="mb-2 font-semibold">Jawaban siswa (transkrip otomatis)</p>
      <p className="mb-3 rounded-lg bg-amber-50 p-2 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-200">Rekaman suara tidak ada di tautan ini. Minta file rekamannya kepada siswa agar Fluency dan Pronunciation bisa dinilai. Transkrip dibuat mesin dan bisa salah dengar.</p>
      <ol className="space-y-3">
        {turns.map((t, i) => (
          <li key={i} className="text-sm">
            <p className="font-medium">{i + 1}. Part {t.part}: {t.prompt} <span className="font-normal text-slate-500">({formatTime(Math.round(t.durationSec))})</span></p>
            {t.bullets.length > 0 && <ul className="list-disc pl-5 text-xs text-slate-500 dark:text-slate-400">{t.bullets.map((b) => <li key={b}>{b}</li>)}</ul>}
            <p className="mt-1 whitespace-pre-wrap leading-relaxed">{t.transcript || <span className="text-slate-500">Tidak ada transkrip.</span>}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}

function TeacherView({ req, topic }) {
  const speaking = req.skill === 'speaking'
  const label = SKILL_LABEL[req.skill]
  const title = topic?.title || req.title || 'Topik tidak dikenal'
  const crits = criteriaFor(req.skill, topic?.task)
  const [bands, setBands] = useState({})
  const [comments, setComments] = useState({})
  const [reviewer, setReviewer] = useState('')
  const [showSelf, setShowSelf] = useState(false)
  const [url, setUrl] = useState('')
  const [busy, setBusy] = useState(false)
  const [analysis] = useState(() => (topic && !speaking ? analyzeWriting(req.text, topic, grammarRules) : null))
  const [noAudio, setNoAudio] = useState(false)
  const given = noAudio ? Object.fromEntries(Object.entries(bands).filter(([k]) => k !== 'P')) : bands
  const complete = crits.every(([k]) => typeof given[k] === 'number' || (k === 'P' && noAudio))
  const content = speaking ? turnsText(req.turns) : req.text
  const intact = !req.hash || req.hash === shortHash(content)

  const create = async () => {
    if (!complete || busy) return
    setBusy(true)
    try {
      const code = await encodeShare({
        kind: `${req.skill}-review`, rid: req.rid, topicId: req.topicId, title, hash: req.hash, ref: req.ref,
        bands: given, overall: overallOf(given), comments, reviewer: reviewer.trim(), reviewedAt: new Date().toISOString(),
      })
      setUrl(shareUrl('/review', code))
      window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="card space-y-1">
        <p className="flex items-center gap-2 text-sm font-semibold text-brand-700 dark:text-brand-200"><GraduationCap size={16} /> Mode penilaian guru</p>
        <h1 className="text-xl font-bold">{title} <span className="text-base font-normal text-slate-500">· {TASK_LABEL[topic?.task] ?? label}</span></h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">Dari <strong>{req.student || 'siswa'}</strong> · dikirim {fmtDate(req.sentAt)} · {wordCount(speaking ? req.turns.map((t) => t.transcript).join(' ') : req.text)} kata</p>
        {req.note && <p className="rounded-lg bg-brand-50 px-3 py-2 text-sm dark:bg-slate-800/60">Pesan siswa: “{req.note}”</p>}
        {!intact && <p className="text-sm text-rose-700 dark:text-rose-300">Peringatan: isi jawaban tidak cocok dengan tanda pengenalnya. Tautan mungkin telah diubah.</p>}
        <p className="text-xs text-slate-500 dark:text-slate-400">Halaman ini tidak menyimpan apa pun di perangkat Anda. Hasil penilaian hanya dikirim lewat tautan balik.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          {speaking ? <TurnsCard turns={req.turns} /> : topic ? <div className="card"><p className="mb-2 font-semibold">Soal</p><Prompt topic={topic} /></div>
            : <div className="card text-sm text-amber-800 dark:text-amber-200">Soal dengan kode {req.topicId} tidak ada di versi aplikasi ini. Tulisan tetap bisa dinilai.</div>}
          {!speaking && (
            <div className="card">
              <p className="mb-2 font-semibold">Tulisan siswa</p>
              <div className="whitespace-pre-wrap text-sm leading-relaxed">{req.text}</div>
            </div>
          )}
          {analysis && (
            <details className="card">
              <summary className="cursor-pointer font-semibold">Bantuan cek otomatis (opsional)</summary>
              <div className="mt-3"><AnalysisPanel analysis={analysis} text={req.text} /></div>
            </details>
          )}
        </div>

        <div className="space-y-4">
          <div className="card space-y-4">
            <div>
              <p className="font-semibold">Rubrik 4 kriteria</p>
              <p className="text-sm text-slate-600 dark:text-slate-300">Beri band 0–9 per kriteria sesuai band descriptor IELTS {label}, lalu tulis komentar singkat yang bisa ditindaklanjuti.</p>
            </div>
            {crits.map(([k, c]) => (
              <fieldset key={k} className="space-y-2 rounded-xl border border-slate-200 p-3 dark:border-slate-700" disabled={Boolean(url)}>
                <legend className="px-1 text-sm font-semibold">{c.label}</legend>
                {speaking && k === 'P' && (
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" className="h-4 w-4 accent-brand-600" checked={noAudio} onChange={(e) => setNoAudio(e.target.checked)} /> Tidak dinilai karena saya tidak menerima rekaman
                  </label>
                )}
                <div className="grid grid-cols-10 gap-1" role="radiogroup" aria-label={`Band ${c.label}`}>
                  {BAND_OPTIONS.map((b) => (
                    <button key={b} type="button" role="radio" disabled={k === 'P' && noAudio} aria-checked={given[k] === b} onClick={() => setBands((x) => ({ ...x, [k]: b }))}
                      className={`h-9 rounded-lg border text-sm font-semibold tabular-nums disabled:opacity-40 ${given[k] === b ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 hover:border-brand-400 dark:border-slate-600'}`}>{b}</button>
                  ))}
                </div>
                <textarea value={comments[k] ?? ''} onChange={(e) => setComments((x) => ({ ...x, [k]: e.target.value }))} rows={2} maxLength={1500}
                  placeholder="Komentar untuk kriteria ini" aria-label={`Komentar ${c.label}`}
                  className="w-full rounded-lg border border-slate-300 bg-white p-2 text-sm dark:border-slate-700 dark:bg-slate-900" />
              </fieldset>
            ))}
            <fieldset disabled={Boolean(url)} className="space-y-3">
              <label className="block text-sm font-medium">Komentar umum
                <textarea value={comments.general ?? ''} onChange={(e) => setComments((x) => ({ ...x, general: e.target.value }))} rows={3} maxLength={3000}
                  placeholder="Kekuatan utama dan 2–3 hal prioritas untuk diperbaiki"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-sm font-normal dark:border-slate-700 dark:bg-slate-900" />
              </label>
              <label className="block text-sm font-medium">Nama penilai
                <input value={reviewer} onChange={(e) => setReviewer(e.target.value)} maxLength={80} placeholder="Mis. Bu Rina"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal dark:border-slate-700 dark:bg-slate-900" />
              </label>
            </fieldset>
            {complete && <p className="text-sm">Overall {label}: <strong className="tabular-nums">{overallOf(given).toFixed(1)}</strong> · {bandLabel(overallOf(given))}</p>}
            {req.selfBands?.criteria && (
              <div className="text-sm">
                <button type="button" className="btn-ghost -ml-2 px-2" onClick={() => setShowSelf((s) => !s)}>{showSelf ? <EyeOff size={16} /> : <Eye size={16} />} Estimasi diri siswa</button>
                {showSelf && (
                  <p className="text-slate-600 dark:text-slate-300">
                    {Object.entries(req.selfBands.criteria).map(([k, b]) => `${k} ${Number(b).toFixed(1)}`).join(' · ')} · overall {Number(req.selfBands.overall).toFixed(1)}
                  </p>
                )}
              </div>
            )}
            {!url ? (
              <button type="button" className="btn-primary" onClick={create} disabled={!complete || busy}><Send size={16} /> Buat tautan hasil untuk siswa</button>
            ) : (
              <button type="button" className="btn-ghost -ml-2 px-2" onClick={() => setUrl('')}><PencilLine size={16} /> Ubah penilaian</button>
            )}
            {!complete && <p className="text-xs text-slate-500">Pilih band untuk setiap kriteria terlebih dahulu.</p>}
          </div>
          {url && (
            <div className="card space-y-2">
              <p className="flex items-center gap-2 font-semibold"><CheckCircle2 size={18} className="text-emerald-600" /> Kirim tautan ini ke {req.student || 'siswa'}</p>
              <ShareLinkBox url={url} subject={`Hasil penilaian IELTS ${label}: ${title}`}
                message={`Berikut hasil penilaian IELTS ${label} Anda (${title}). Buka tautan ini lalu tekan "Simpan ke Progress".`} />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function StudentResult({ review, topic }) {
  const { reviewRequests } = useAppState()
  const label = SKILL_LABEL[review.skill]
  const title = topic?.title || review.title || review.topicId
  const request = reviewRequests?.[review.rid]
  const overall = overallOf(review.bands)
  const [saved, setSaved] = useState(() => hasTeacherReview(review.rid, review.reviewedAt))
  const crits = Object.keys(review.bands)

  const save = () => {
    if (saved) return
    const { rid, skill, topicId, bands, comments, reviewer, reviewedAt } = review
    const ref = review.ref ?? request?.ref
    saveTeacherReview(
      { rid, ref, skill, topicId, bands, overall, comments, reviewer, reviewedAt },
      {
        skill, task: topic?.task, module: `Penilaian guru · ${TASK_LABEL[topic?.task] ?? label} · ${title}`, testId: topicId,
        mode: 'teacher', band: overall, criteria: bands, reviewer, replaces: ref?.attemptId,
      },
    )
    setSaved(true)
  }

  return (
    <div className="space-y-4">
      <div className="card space-y-3">
        <p className="flex items-center gap-2 text-sm font-semibold text-brand-700 dark:text-brand-200"><GraduationCap size={16} /> Hasil penilaian guru</p>
        <div className="flex flex-wrap items-center gap-4">
          <div className="grid h-20 w-20 place-items-center rounded-2xl bg-brand-600 text-2xl font-bold text-white">{overall.toFixed(1)}</div>
          <div>
            <h1 className="text-xl font-bold">{title}</h1>
            <p className="my-1"><SourceBadge source="teacher" /></p>
            <p className="text-sm text-slate-600 dark:text-slate-300">Dinilai oleh <strong>{review.reviewer || 'guru'}</strong> · {fmtDate(review.reviewedAt)} · {bandLabel(overall)}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Penilaian guru di luar ujian resmi. Ini tetap estimasi, bukan skor resmi IELTS.</p>
          </div>
        </div>
        {review.skill === 'speaking' && review.bands.P == null && <p className="text-sm text-slate-600 dark:text-slate-300">Pronunciation tidak dinilai karena guru tidak menerima rekaman. Band dihitung dari tiga kriteria lain.</p>}
        <div className="grid gap-2 sm:grid-cols-4">
          {crits.map((k) => (
            <div key={k} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
              <p className="text-xs text-slate-500 dark:text-slate-400">{CRITERIA[review.skill][k]?.label ?? k}</p>
              <p className="text-xl font-bold tabular-nums">{review.bands[k].toFixed(1)}</p>
            </div>
          ))}
        </div>
        {!request && <p className="flex items-start gap-2 text-sm text-amber-800 dark:text-amber-200"><Info size={16} className="mt-0.5 shrink-0" /> Permintaan untuk jawaban ini tidak ditemukan di perangkat ini. Mungkin dikirim dari perangkat atau browser lain. Nilai tetap bisa disimpan.</p>}
        {request && review.hash && request.hash && request.hash !== review.hash && <p className="text-sm text-rose-700 dark:text-rose-300">Tanda pengenal jawaban tidak cocok dengan permintaan Anda. Pastikan ini tautan yang benar.</p>}
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="btn-primary" onClick={save} disabled={saved}>{saved ? <CheckCircle2 size={16} /> : <Save size={16} />} {saved ? 'Tersimpan di Progress' : 'Simpan ke Progress'}</button>
          {saved && <Link to="/progress" className="btn-ghost">Lihat Progress</Link>}
          {review.ref?.recordId ? <Link to="/mock-test" className="btn-ghost">Lihat hasil mock test</Link>
            : topic && <Link to={`/writing/${topic.id}`} className="btn-ghost">Buka topik ini lagi</Link>}
        </div>
      </div>
      <div className="card space-y-3">
        <p className="font-semibold">Komentar guru</p>
        {crits.map((k) => review.comments?.[k] && (
          <div key={k}><p className="text-sm font-medium">{CRITERIA[review.skill][k]?.label ?? k}</p><p className="whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-200">{review.comments[k]}</p></div>
        ))}
        {review.comments?.general && <div><p className="text-sm font-medium">Komentar umum</p><p className="whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-200">{review.comments.general}</p></div>}
        {!crits.some((k) => review.comments?.[k]) && !review.comments?.general && <p className="text-sm text-slate-500">Guru tidak menulis komentar.</p>}
      </div>
    </div>
  )
}

/** Muat soal Writing (termasuk dari paket mock test) sebelum menampilkan halaman. */
function WithTopic({ data, View }) {
  const { topic, loading } = useWritingTopic(data.skill === 'writing' ? data.topicId : null)
  if (loading) return <p className="text-sm text-slate-500">Memuat soal…</p>
  return View === TeacherView ? <TeacherView req={data} topic={topic} /> : <StudentResult review={data} topic={topic} />
}

export default function Review() {
  const [params] = useSearchParams()
  const code = params.get('d')
  const [result, setResult] = useState({ code: null })

  useEffect(() => {
    if (!code) return
    let live = true
    decodeShare(code)
      .then((p) => {
        if (p.kind?.endsWith('-request')) return { status: 'request', data: validateRequest(p) }
        if (p.kind?.endsWith('-review')) return { status: 'review', data: validateReview(p) }
        throw new Error('Jenis tautan tidak dikenal.')
      })
      .catch((err) => ({ status: 'error', message: err.message }))
      .then((r) => live && setResult({ code, ...r }))
    return () => { live = false }
  }, [code])

  const state = !code ? { status: 'empty' } : result.code === code ? result : { status: 'loading' }
  if (state.status === 'empty') return <HowItWorks />
  if (state.status === 'loading') return <p className="text-sm text-slate-500">Membuka tautan…</p>
  if (state.status === 'error') {
    return (
      <div className="card space-y-2">
        <p className="flex items-center gap-2 font-semibold text-rose-700 dark:text-rose-300"><AlertTriangle size={18} /> Tautan tidak bisa dibuka</p>
        <p className="text-sm">{state.message}</p>
        <Link to="/review" className="btn-ghost -ml-2 w-fit px-2">Cara kerja penilaian guru</Link>
      </div>
    )
  }
  if (state.status === 'request') return <WithTopic key={state.data.rid} data={state.data} View={TeacherView} />
  return <WithTopic key={state.data.rid + state.data.reviewedAt} data={state.data} View={StudentResult} />
}
