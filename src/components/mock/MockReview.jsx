import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Award } from 'lucide-react'
import { SPEAKING_CRITERIA } from '../../data/schema'
import { applyReviews } from '../../utils/assessment'
import { keptRecordings } from '../../utils/recordings'
import { bandLabel } from '../../utils/scoring'
import { missingText } from '../../utils/speaking'
import SourceBadge from '../SourceBadge'
import AiFeedbackPanel from '../writing/AiFeedbackPanel'
import { wordCount } from '../../utils/writing'
import TeacherRequest from '../review/TeacherRequest'
import { useAppState } from '../../hooks/useAppState'
import { useMockPackage } from '../../hooks/useMockPackage'
import TestRunner from '../test/TestRunner'
import { Prompt, Result } from '../writing/WritingEditor'
import { SampleAnswers } from '../speaking/SpeakingRunner'
import PackageStatus from './PackageStatus'

const TABS = [
  { key: 'listening', label: 'Listening' },
  { key: 'reading', label: 'Reading' },
  { key: 'writing1', label: 'Writing Task 1' },
  { key: 'writing2', label: 'Writing Task 2' },
  { key: 'speaking', label: 'Speaking' },
]

/** Kaitan ke bagian mock test ini, agar nilai guru menggantikan nilai yang tepat. */
const refFor = (record, part) => ({ recordId: record.id, part, attemptId: record.submissions?.[part]?.attemptId })

/** Tulisan pengguna di mock test ini dibandingkan dengan model answer. Hasil lama memakai kiriman terakhir topiknya. */
function WritingReview({ topic, part, record, review }) {
  const { writing = {} } = useAppState()
  const last = record.submissions?.[part] ?? writing[topic.id]?.last
  return (
    <div className="space-y-4">
      <div className="card"><Prompt topic={topic} /></div>
      {last?.bands ? <><Result bands={last.bands} topic={topic} text={last.text} review={review} /><AiFeedbackPanel topic={topic} text={last.text} words={wordCount(last.text)} /><TeacherRequest skill="writing" topicId={topic.id} title={topic.title} text={last.text} selfBands={last.bands} refInfo={refFor(record, part)} /></> : <p className="card text-sm text-slate-500">Tulisan Anda untuk soal ini tidak tersimpan di perangkat ini.</p>}
    </div>
  )
}

function SpeakingReview({ item, mock, record, review }) {
  const sub = record.submissions?.speaking
  const criteria = review?.bands ?? sub?.bands.criteria
  const overall = review?.overall ?? record.bands.speaking
  const recordings = keptRecordings(item.id)
  return (
    <div className="space-y-4">
      {criteria && typeof overall === 'number' && (
        <div className="card space-y-3">
          <div className="flex flex-wrap items-center gap-4">
            <div className="grid h-20 w-20 place-items-center rounded-2xl bg-brand-600 text-white"><div className="text-center"><Award size={18} className="mx-auto" /><p className="text-2xl font-bold">{overall.toFixed(1)}</p></div></div>
            <div>
              <p className="text-lg font-semibold">Estimasi band Speaking: {overall.toFixed(1)} · {bandLabel(overall)}</p>
              <p className="my-1"><SourceBadge source={review ? 'teacher' : 'self'} /></p>
              <p className="text-sm text-slate-600 dark:text-slate-300">{review ? `Dinilai oleh ${review.reviewer || 'guru'}.` : 'Dari metrik otomatis dan penilaian diri.'} Bukan skor resmi IELTS.</p>
            </div>
          </div>
          <div className="grid gap-2 sm:grid-cols-4">
            {Object.entries(criteria).map(([c, b]) => (
              <div key={c} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60"><p className="text-xs text-slate-500 dark:text-slate-400">{SPEAKING_CRITERIA[c].label}</p><p className="text-xl font-bold tabular-nums">{b.toFixed(1)}</p></div>
            ))}
          </div>
        </div>
      )}
      {sub && typeof overall !== 'number' && (
        <div className="card"><p className="text-lg font-semibold">Belum bisa dinilai</p><p className="text-sm text-slate-600 dark:text-slate-300">Checklist Speaking belum punya cukup bukti{sub.bands.missing?.length ? ` (${missingText(sub.bands.missing)})` : ''}. Kirim jawaban ini ke guru agar Speaking dan overall band terisi.</p></div>
      )}
      {sub ? (
        <>
          <div className="card">
            <p className="mb-2 font-semibold">Transkrip jawaban Anda</p>
            <ol className="space-y-2 text-sm">{sub.turns.map((t, i) => <li key={i}><p className="font-medium">{i + 1}. Part {t.part}: {t.prompt}</p><p>{t.transcript || <span className="text-slate-500">Tidak ada transkrip ({t.durationSec} detik).</span>}</p></li>)}</ol>
          </div>
          <AiFeedbackPanel topic={{ id: item.id, title: mock.title }} turns={sub.turns} recordings={recordings} initial={sub.ai} />
          <TeacherRequest skill="speaking" topicId={item.id} title={mock.title} turns={sub.turns} selfBands={typeof sub.bands.overall === 'number' ? sub.bands : undefined} refInfo={refFor(record, 'speaking')} recordings={recordings.filter(Boolean)} />
        </>
      ) : <p className="card text-sm text-slate-500">Transkrip Speaking tidak tersimpan untuk mock test ini, jadi tidak bisa dikirim ke guru. Mock test berikutnya akan menyimpannya.</p>}
      <div className="card space-y-3">
        <p className="font-semibold">Contoh jawaban</p>
        <p className="text-sm text-slate-600 dark:text-slate-300">Bandingkan dengan jawaban Anda: apakah langsung menjawab, memberi alasan, dan menambahkan contoh?</p>
        <SampleAnswers item={item} />
      </div>
    </div>
  )
}

/** Pembahasan mock test yang sudah selesai: kunci, penjelasan, transkrip, model answer dan contoh jawaban. */
export default function MockReview({ mock, record }) {
  const { teacherReviews } = useAppState()
  const [params] = useSearchParams()
  const [tab, setTab] = useState(() => (TABS.some((t) => t.key === params.get('bagian')) ? params.get('bagian') : 'listening'))
  const { reviews } = applyReviews(record, teacherReviews)
  const { data, error, retry } = useMockPackage(mock.id)
  return (
    <div className="space-y-4">
      <Link to="/mock-test" className="btn-ghost -ml-2 px-2"><ArrowLeft size={16} /> Daftar mock test</Link>
      <h1 className="text-xl font-bold">Pembahasan {mock.title}</h1>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Bagian mock test">
        {TABS.map((t) => (
          <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} onClick={() => setTab(t.key)}
            className={`rounded-xl border px-3 py-1.5 text-sm font-medium ${tab === t.key ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800'}`}>{t.label}</button>
        ))}
      </div>
      {!data ? <PackageStatus error={error} onRetry={retry} /> : (
        <>
          {(tab === 'listening' || tab === 'reading') && <TestRunner key={tab} test={data[tab]} skill={tab} review={record.answers[tab]} />}
          {(tab === 'writing1' || tab === 'writing2') && <WritingReview key={tab} topic={data[tab]} part={tab} record={record} review={reviews[tab]} />}
          {tab === 'speaking' && <SpeakingReview item={data.speaking} mock={mock} record={record} review={reviews.speaking} />}
        </>
      )}
    </div>
  )
}
