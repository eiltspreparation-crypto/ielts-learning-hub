import { useEffect, useRef, useState } from 'react'
import { Download, Upload, Trash2, Save, FlaskConical } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAppState } from '../hooks/useAppState'
import { useAuth } from '../hooks/useAuth'
import AiSettings from '../components/settings/AiSettings'
import LiveVoiceSettings from '../components/settings/LiveVoiceSettings'
import { saveProfile, importData, resetAll, addAttempt, downloadBackup, requestPersistentStorage } from '../utils/storage'

const BANDS = [4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9]

export default function Settings() {
  const { profile, settings } = useAppState()
  const { status } = useAuth()
  const [persisted, setPersisted] = useState(null)
  useEffect(() => { requestPersistentStorage().then(setPersisted) }, [])
  const [form, setForm] = useState(profile)
  const [msg, setMsg] = useState('')
  const fileRef = useRef(null)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'number' || k === 'targetBand' ? Number(e.target.value) : e.target.value })

  const flash = (t) => { setMsg(t); setTimeout(() => setMsg(''), 3000) }

  const onSave = (e) => {
    e.preventDefault()
    saveProfile(form)
    flash('Profil tersimpan.')
  }

  const onExport = () => {
    downloadBackup()
    flash('Backup diunduh. Simpan file ini di Google Drive, email, atau flashdisk.')
  }

  const onImport = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const next = importData(await file.text())
      setForm(next.profile)
      flash('Backup berhasil dipulihkan.')
    } catch (err) {
      flash(err.message)
    }
    e.target.value = ''
  }

  const onReset = () => {
    if (!window.confirm(status === 'signedIn' ? 'Hapus semua progres dan profil di perangkat ini DAN di akun Anda?' : 'Hapus semua progres dan profil di perangkat ini?')) return
    const next = resetAll()
    setForm(next.profile)
    flash('Semua data telah direset.')
  }

  const onDemo = () => {
    const skills = ['listening', 'reading', 'writing', 'speaking']
    const start = [5, 5.5, 4.5, 4]
    for (let i = 0; i < 5; i++) {
      skills.forEach((skill, j) => {
        const d = new Date()
        d.setDate(d.getDate() - (4 - i) * 3)
        addAttempt({ skill, module: 'Data contoh', band: Math.min(9, start[j] + i * 0.5), date: d.toISOString() })
      })
    }
    flash('Data contoh ditambahkan. Lihat Dashboard.')
  }

  const field = 'mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900'

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {msg && <div role="status" className="rounded-xl bg-emerald-50 px-4 py-2 text-sm text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">{msg}</div>}

      <form onSubmit={onSave} className="card space-y-4">
        <h2 className="font-semibold">Profil belajar</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm">Nama
            <input className={field} value={form.name} onChange={set('name')} placeholder="Nama Anda" />
          </label>
          <label className="text-sm">Jenis ujian
            <select className={field} value={form.examType} onChange={set('examType')}>
              <option value="academic">Academic</option>
              <option value="general">General Training</option>
            </select>
          </label>
          <label className="text-sm">Target band
            <select className={field} value={form.targetBand} onChange={set('targetBand')}>
              {BANDS.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          </label>
          <label className="text-sm">Level saat ini
            <select className={field} value={form.currentLevel} onChange={set('currentLevel')}>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </label>
          <label className="text-sm">Tanggal ujian
            <input type="date" className={field} value={form.examDate} onChange={set('examDate')} />
          </label>
          <label className="text-sm">Target belajar harian (menit)
            <input type="number" min="5" max="480" className={field} value={form.dailyGoalMinutes} onChange={set('dailyGoalMinutes')} />
          </label>
        </div>
        <button className="btn-primary"><Save size={16} /> Simpan profil</button>
      </form>

      <AiSettings />
      <LiveVoiceSettings />

      <div className="card space-y-3">
        <h2 className="font-semibold">Data & backup</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Semua progres tersimpan di LocalStorage browser ini. Unduh backup secara berkala agar data tidak hilang saat cache dibersihkan atau pindah perangkat.
        </p>
        <ul className="list-disc space-y-0.5 pl-5 text-sm text-slate-600 dark:text-slate-300">
          <li>Backup terakhir: <strong>{settings.lastBackupAt ? new Date(settings.lastBackupAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : 'belum pernah'}</strong></li>
          <li>Penyimpanan permanen: {persisted === true ? 'aktif (browser tidak akan menghapus data secara otomatis)' : persisted === false ? 'belum diizinkan browser; tetap rutin unduh backup' : 'tidak didukung browser ini'}</li>
          <li>Cara termudah pindah perangkat: <Link to="/akun" className="text-brand-700 underline dark:text-brand-200">masuk ke akun</Link> (gratis) agar progres tersinkron otomatis.</li>
          <li>Tanpa akun: unduh backup di perangkat lama, kirim filenya (mis. lewat Google Drive atau WhatsApp), lalu tekan <em>Pulihkan backup</em> di perangkat baru.</li>
        </ul>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-primary" onClick={onExport}><Download size={16} /> Unduh backup</button>
          <button type="button" className="btn border border-slate-300 dark:border-slate-700" onClick={() => fileRef.current?.click()}><Upload size={16} /> Pulihkan backup</button>
          <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={onImport} />
          <button type="button" className="btn border border-slate-300 dark:border-slate-700" onClick={onDemo}><FlaskConical size={16} /> Isi data contoh</button>
          <button type="button" className="btn text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10" onClick={onReset}><Trash2 size={16} /> Reset semua data</button>
        </div>
      </div>
    </div>
  )
}
