import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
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

/** Tulisan terakhir pengguna untuk topik ini dibandingkan dengan model answer. */
function WritingReview({ topic }) {
  const { writing = {} } = useAppState()
  const last = writing[topic.id]?.last
  return (
    <div className="space-y-4">
      <div className="card"><Prompt topic={topic} /></div>
      {last?.bands ? <Result bands={last.bands} topic={topic} text={last.text} /> : <p className="card text-sm text-slate-500">Tulisan Anda untuk soal ini tidak tersimpan di perangkat ini.</p>}
    </div>
  )
}

/** Pembahasan mock test yang sudah selesai: kunci, penjelasan, transkrip, model answer dan contoh jawaban. */
export default function MockReview({ mock, record }) {
  const [tab, setTab] = useState('listening')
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
          {(tab === 'writing1' || tab === 'writing2') && <WritingReview key={tab} topic={data[tab]} />}
          {tab === 'speaking' && (
            <div className="card space-y-3">
              <p className="font-semibold">Contoh jawaban</p>
              <p className="text-sm text-slate-600 dark:text-slate-300">Bandingkan dengan jawaban Anda: apakah langsung menjawab, memberi alasan, dan menambahkan contoh? Rekaman Anda tidak disimpan setelah tes selesai.</p>
              <SampleAnswers item={data.speaking} />
            </div>
          )}
        </>
      )}
    </div>
  )
}
