import { useState } from 'react'
import { GraduationCap, Link2 } from 'lucide-react'
import { useAppState } from '../../hooks/useAppState'
import { saveReviewRequest } from '../../utils/storage'
import { encodeShare, randomId, shortHash, shareUrl } from '../../utils/share'
import { wordCount } from '../../utils/writing'
import ShareLinkBox from './ShareLinkBox'

/**
 * Panel "Minta penilaian guru": mengemas essay + estimasi diri ke tautan
 * yang dibuka guru/dosen di aplikasi ini (halaman /review).
 */
export default function TeacherRequest({ topic, text, selfBands }) {
  const { profile } = useAppState()
  const [student, setStudent] = useState(profile.name ?? '')
  const [note, setNote] = useState('')
  const [url, setUrl] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const create = async () => {
    if (busy) return
    setBusy(true); setError('')
    try {
      const rid = randomId()
      const code = await encodeShare({
        kind: 'writing-request', rid, topicId: topic.id, text, hash: shortHash(text),
        student: student.trim(), note: note.trim(), selfBands, sentAt: new Date().toISOString(),
      })
      saveReviewRequest(rid, { topicId: topic.id, words: wordCount(text), hash: shortHash(text) })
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
          Estimasi otomatis cenderung meleset. Kirim tulisan ini ke guru lewat tautan. Guru membuka tautan, mengisi rubrik 4 kriteria,
          lalu mengirim balik tautan hasil. Saat Anda membuka tautan hasil, nilainya tersimpan di Progress sebagai penilaian guru.
        </p>
      </div>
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
        <ShareLinkBox url={url} subject={`Mohon penilaian IELTS Writing: ${topic.title}`}
          message={`Halo, mohon bantu menilai tulisan IELTS Writing saya (${topic.title}). Buka tautan ini, isi rubriknya, lalu kirim balik tautan hasilnya ke saya.`} />
      )}
    </div>
  )
}
