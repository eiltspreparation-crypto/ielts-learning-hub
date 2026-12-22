import { useState } from 'react'
import { AlertTriangle, Download, GraduationCap, Link2 } from 'lucide-react'
import { useAppState } from '../../hooks/useAppState'
import { saveReviewRequest } from '../../utils/storage'
import { encodeShare, randomId, shortHash, shareUrl, turnsText } from '../../utils/share'
import { mergeRecordings } from '../../utils/recordings'
import { wordCount } from '../../utils/writing'
import ShareLinkBox from './ShareLinkBox'

const SKILL_TEXT = {
  writing: { label: 'Writing', what: 'tulisan', intro: 'Kirim tulisan ini ke guru lewat tautan.' },
  speaking: { label: 'Speaking', what: 'jawaban Speaking', intro: 'Kirim transkrip jawaban ini ke guru lewat tautan, bersama file rekamannya.' },
}

/** Unduh semua jawaban sebagai satu file WAV. Rekaman terlalu besar untuk dimasukkan ke tautan. */
function RecordingDownload({ blobs, fileName }) {
  const [status, setStatus] = useState('idle') // idle | busy | done | error
  const download = async () => {
    if (status === 'busy') return
    setStatus('busy')
    try {
      const a = document.createElement('a')
      a.href = URL.createObjectURL(await mergeRecordings(blobs))
      a.download = fileName
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 10000)
      setStatus('done')
    } catch {
      setStatus('error')
    }
  }
  return (
    <div className="space-y-1 rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-800/60">
      <p className="font-medium">Rekaman suara</p>
      {blobs.length ? (
        <>
          <p>Unduh sekarang, lalu lampirkan saat mengirim tautan. Rekaman hilang saat halaman ini ditutup, dan tanpa rekaman guru tidak bisa menilai Pronunciation.</p>
          <button type="button" className="btn-ghost border border-slate-300 dark:border-slate-700" onClick={download} disabled={status === 'busy'}>
            <Download size={16} /> {status === 'busy' ? 'Menyiapkan…' : status === 'done' ? 'Unduh lagi' : 'Unduh rekaman (1 file)'}
          </button>
          {status === 'error' && <p role="alert" className="text-rose-700 dark:text-rose-300">Rekaman gagal digabung di browser ini. Unduh lewat menu pada pemutar audio setiap jawaban.</p>}
        </>
      ) : (
        <p className="flex items-start gap-1.5"><AlertTriangle size={16} className="mt-0.5 shrink-0 text-amber-600" /> Rekaman tidak tersedia. Guru tetap bisa menilai transkripnya, tetapi tidak bisa menilai Pronunciation.</p>
      )}
    </div>
  )
}

/**
 * Panel "Minta penilaian guru": mengemas jawaban + estimasi diri ke tautan
 * yang dibuka guru/dosen di aplikasi ini (halaman /review).
 * refInfo: { attemptId?, recordId?, part? } agar nilai guru menggantikan nilai jawaban yang tepat.
 */
export default function TeacherRequest({ skill, topicId, title, text, turns, selfBands, refInfo, recordings = [] }) {
  const { profile } = useAppState()
  const [student, setStudent] = useState(profile.name ?? '')
  const [note, setNote] = useState('')
  const [url, setUrl] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const t = SKILL_TEXT[skill]

  const create = async () => {
    if (busy) return
    setBusy(true); setError('')
    try {
      const rid = randomId()
      const content = skill === 'writing' ? text : turnsText(turns)
      const hash = shortHash(content)
      const code = await encodeShare({
        kind: `${skill}-request`, rid, topicId, title, hash, ref: refInfo, ...(skill === 'writing' ? { text } : { turns }),
        student: student.trim(), note: note.trim(), selfBands, sentAt: new Date().toISOString(),
      })
      saveReviewRequest(rid, { skill, topicId, words: wordCount(content), hash, ref: refInfo })
      setUrl(shareUrl('/review', code))
    } catch (err) {
      setError(err.message || 'Gagal membuat tautan.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="card space-y-3">
      <div>
        <p className="flex items-center gap-2 font-semibold"><GraduationCap size={18} className="text-brand-600" /> Minta penilaian guru atau dosen</p>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Nilai guru lebih bisa diandalkan daripada penilaian mandiri. {t.intro} Guru mengisi rubrik 4 kriteria,
          lalu mengirim balik tautan hasil. Saat Anda membuka dan menyimpannya, nilai guru menggantikan nilai mandiri untuk jawaban ini.
        </p>
      </div>
      {skill === 'speaking' && <RecordingDownload blobs={recordings} fileName={`speaking-${topicId}.wav`} />}
      {!url ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm">Nama Anda
              <input value={student} onChange={(e) => setStudent(e.target.value)} maxLength={80} className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
            </label>
            <label className="text-sm">Pesan untuk guru (opsional)
              <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} placeholder="Mis. tolong fokus ke grammar" className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
            </label>
          </div>
          <button type="button" className="btn-primary" onClick={create} disabled={busy}><Link2 size={16} /> {busy ? 'Membuat…' : 'Buat tautan untuk guru'}</button>
          {error && <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">{error}</p>}
        </>
      ) : (
        <ShareLinkBox url={url} subject={`Mohon penilaian IELTS ${t.label}: ${title}`}
          message={`Halo, mohon bantu menilai ${t.what} IELTS saya (${title}). Buka tautan ini, isi rubriknya, lalu kirim balik tautan hasilnya ke saya.${skill === 'speaking' && recordings.length ? ' Rekaman suara saya kirim sebagai file terpisah.' : ''}`} />
      )}
    </div>
  )
}
