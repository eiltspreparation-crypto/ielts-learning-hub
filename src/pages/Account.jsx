import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LogIn, LogOut, UserPlus, KeyRound, RefreshCw, Cloud, CloudOff, CheckCircle2, AlertTriangle, Loader2, ShieldCheck, Trash2 } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useAppState } from '../hooks/useAppState'
import { signIn, signUp, signInWithGoogle, resetPassword, friendlyError } from '../utils/cloud'
import { summarize, hasProgress } from '../utils/sync'
import { getProfile, saveProfile } from '../utils/storage'

const field = 'mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900'
const fmt = (iso) => (iso ? new Date(iso).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : 'belum pernah')

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  )
}

const SYNC_LABEL = {
  idle: { icon: Cloud, text: 'Siap disinkronkan', cls: 'text-slate-600 dark:text-slate-300' },
  syncing: { icon: Loader2, text: 'Menyinkronkan…', cls: 'text-brand-700 dark:text-brand-200', spin: true },
  pending: { icon: Cloud, text: 'Perubahan akan dikirim sebentar lagi', cls: 'text-slate-600 dark:text-slate-300' },
  synced: { icon: CheckCircle2, text: 'Progres tersinkron', cls: 'text-emerald-700 dark:text-emerald-300' },
  offline: { icon: CloudOff, text: 'Offline: perubahan disimpan di perangkat dan dikirim saat online', cls: 'text-amber-700 dark:text-amber-300' },
  error: { icon: AlertTriangle, text: 'Sinkronisasi gagal', cls: 'text-rose-700 dark:text-rose-300' },
}

export function SyncStatus({ sync, compact = false }) {
  const s = SYNC_LABEL[sync.state] ?? SYNC_LABEL.idle
  const Icon = s.icon
  return (
    <p className={`flex items-center gap-2 text-sm ${s.cls}`}>
      <Icon size={16} className={s.spin ? 'animate-spin' : ''} /> {s.text}
      {!compact && sync.lastSyncAt && sync.state !== 'syncing' && <span className="text-slate-500 dark:text-slate-400">· terakhir {fmt(sync.lastSyncAt)}</span>}
    </p>
  )
}

const PRIVACY_URL = `${import.meta.env.BASE_URL}privacy.html`
const CONFIRM_WORD = 'HAPUS'

function DeleteAccount() {
  const { user, deleteAccount } = useAuth()
  const [open, setOpen] = useState(false)
  const [word, setWord] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const needsPassword = user.providers?.includes('password')
  const ready = word.trim().toUpperCase() === CONFIRM_WORD && (!needsPassword || password)

  const onDelete = async (e) => {
    e.preventDefault()
    if (busy || !ready) return
    if (navigator.onLine === false) return setError('Butuh koneksi internet untuk menghapus akun.')
    setBusy(true)
    setError('')
    try {
      await deleteAccount({ password })
    } catch (err) {
      setError(friendlyError(err))
      setBusy(false)
    }
  }

  return (
    <div className="card space-y-3 border-rose-200 dark:border-rose-500/30">
      <h2 className="font-semibold text-rose-700 dark:text-rose-300">Hapus akun</h2>
      <p className="text-sm text-slate-600 dark:text-slate-300">
        Menghapus akun secara permanen: akun login, seluruh progres yang tersimpan di cloud, dan progres di perangkat ini.
        Tindakan ini tidak bisa dibatalkan. Bila ingin menyimpan salinan, unduh dulu <Link to="/settings" className="text-brand-700 underline dark:text-brand-200">backup di Pengaturan</Link>.
      </p>
      {!open ? (
        <button type="button" className="btn border border-rose-300 text-rose-700 hover:bg-rose-50 dark:border-rose-500/40 dark:text-rose-300 dark:hover:bg-rose-500/10" onClick={() => setOpen(true)}>
          <Trash2 size={16} /> Hapus akun saya
        </button>
      ) : (
        <form onSubmit={onDelete} className="space-y-3" noValidate>
          <label className="block text-sm font-medium">Ketik <strong>{CONFIRM_WORD}</strong> untuk konfirmasi
            <input className={field} value={word} onChange={(e) => setWord(e.target.value)} autoComplete="off" />
          </label>
          {needsPassword ? (
            <label className="block text-sm font-medium">Password akun
              <input className={field} type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
            </label>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">Anda akan diminta memilih akun Google sekali lagi untuk verifikasi.</p>
          )}
          {error && <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">{error}</p>}
          <div className="flex flex-wrap gap-2">
            <button className="btn bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-50" disabled={busy || !ready}>
              <Trash2 size={16} /> {busy ? 'Menghapus…' : 'Hapus akun permanen'}
            </button>
            <button type="button" className="btn border border-slate-300 dark:border-slate-700" onClick={() => { setOpen(false); setWord(''); setPassword(''); setError('') }} disabled={busy}>
              Batal
            </button>
          </div>
        </form>
      )}
    </div>
  )
}

function SignedIn() {
  const { user, sync, syncNow, signOut } = useAuth()
  const state = useAppState()
  const sum = summarize(state)
  const [clearLocal, setClearLocal] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const onSignOut = async () => {
    setBusy(true)
    setError('')
    try {
      await signOut({ clearLocal })
    } catch (err) {
      setError(friendlyError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="card space-y-4">
        <div className="flex items-center gap-3">
          {user.photo ? (
            <img src={user.photo} alt="" className="h-12 w-12 rounded-full" referrerPolicy="no-referrer" />
          ) : (
            <div className="grid h-12 w-12 place-items-center rounded-full bg-brand-600 text-lg font-semibold text-white">
              {(user.name || user.email || '?')[0].toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate font-semibold">{user.name || state.profile.name || 'Pengguna'}</p>
            <p className="truncate text-sm text-slate-500 dark:text-slate-400">{user.email}</p>
          </div>
        </div>
        <SyncStatus sync={sync} />
        {sync.error && <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">{sync.error}</p>}
        <ul className="grid gap-2 text-sm sm:grid-cols-3">
          <li className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800/60"><strong>{sum.attempts}</strong> latihan</li>
          <li className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800/60"><strong>{sum.mocks}</strong> mock test</li>
          <li className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800/60"><strong>{sum.lessons}</strong> materi selesai</li>
        </ul>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Masuk dengan akun yang sama di HP, laptop, atau komputer lab untuk melanjutkan progres yang sama.
        </p>
        <button type="button" className="btn border border-slate-300 dark:border-slate-700" onClick={syncNow} disabled={sync.state === 'syncing'}>
          <RefreshCw size={16} /> Sinkronkan sekarang
        </button>
      </div>

      <div className="card space-y-3">
        <h2 className="font-semibold">Keluar</h2>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" className="mt-0.5" checked={clearLocal} onChange={(e) => setClearLocal(e.target.checked)} />
          <span>Hapus progres dari perangkat ini setelah keluar (disarankan di komputer bersama). Progres tetap aman di akun.</span>
        </label>
        {error && <p role="alert" className="text-sm text-rose-600 dark:text-rose-300">{error}</p>}
        <button type="button" className="btn text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10" onClick={onSignOut} disabled={busy}>
          <LogOut size={16} /> {busy ? 'Keluar…' : 'Keluar'}
        </button>
      </div>

      <DeleteAccount />
    </div>
  )
}

function SignedOut() {
  const state = useAppState()
  const [mode, setMode] = useState('login') // login | register | reset
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const local = hasProgress(state)

  const run = async (fn) => {
    if (busy) return
    setBusy(true)
    setError('')
    setInfo('')
    try {
      await fn()
    } catch (err) {
      setError(friendlyError(err))
    } finally {
      setBusy(false)
    }
  }

  const onSubmit = (e) => {
    e.preventDefault()
    if (mode === 'reset') {
      return run(async () => {
        await resetPassword(form.email)
        setInfo('Tautan untuk membuat password baru sudah dikirim. Cek kotak masuk atau folder spam.')
      })
    }
    if (mode === 'register' && form.password.length < 6) return setError('Password minimal 6 karakter.')
    if (mode === 'login') return run(() => signIn(form))
    return run(async () => {
      await signUp(form)
      if (!getProfile().name && form.name.trim()) saveProfile({ name: form.name.trim() })
    })
  }

  const tab = (m, label) => (
    <button
      type="button"
      onClick={() => { setMode(m); setError(''); setInfo('') }}
      className={`flex-1 rounded-lg px-3 py-1.5 text-sm font-medium ${mode === m ? 'bg-white shadow-sm dark:bg-slate-700' : 'text-slate-500 dark:text-slate-400'}`}
    >
      {label}
    </button>
  )

  return (
    <div className="card space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Masuk ke IELTS Learning Hub</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Gratis untuk semua orang. Login menyimpan progres Anda di akun, jadi bisa dilanjutkan di perangkat mana pun.
          Tanpa login pun semua fitur tetap bisa dipakai.
        </p>
      </div>

      {local && (
        <p className="rounded-xl bg-brand-50 px-3 py-2 text-sm text-brand-800 dark:bg-brand-500/15 dark:text-brand-100">
          Progres di perangkat ini yang belum tersimpan di akun lain akan digabungkan ke akun Anda setelah masuk.
        </p>
      )}

      {mode !== 'reset' && (
        <>
          <button type="button" className="btn w-full justify-center border border-slate-300 dark:border-slate-700" onClick={() => run(signInWithGoogle)} disabled={busy}>
            <GoogleIcon /> Lanjutkan dengan Google
          </button>
          <div className="flex items-center gap-3 text-xs text-slate-400"><span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" /> atau dengan email <span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" /></div>
          <div className="flex gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            {tab('login', 'Masuk')}
            {tab('register', 'Daftar')}
          </div>
        </>
      )}

      <form onSubmit={onSubmit} className="space-y-3" noValidate>
        {mode === 'register' && (
          <label className="block text-sm font-medium">Nama
            <input className={field} value={form.name} onChange={set('name')} autoComplete="name" maxLength={60} />
          </label>
        )}
        <label className="block text-sm font-medium">Email
          <input className={field} type="email" required value={form.email} onChange={set('email')} autoComplete="email" inputMode="email" />
        </label>
        {mode !== 'reset' && (
          <label className="block text-sm font-medium">Password
            <input className={field} type="password" required minLength={6} value={form.password} onChange={set('password')}
              autoComplete={mode === 'register' ? 'new-password' : 'current-password'} />
            {mode === 'register' && <span className="mt-1 block text-xs font-normal text-slate-500">Minimal 6 karakter.</span>}
          </label>
        )}
        {error && <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">{error}</p>}
        {info && <p role="status" className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">{info}</p>}
        <button className="btn-primary w-full justify-center" disabled={busy}>
          {mode === 'register' ? <UserPlus size={16} /> : mode === 'reset' ? <KeyRound size={16} /> : <LogIn size={16} />}
          {busy ? 'Memproses…' : mode === 'register' ? 'Buat akun' : mode === 'reset' ? 'Kirim tautan reset' : 'Masuk'}
        </button>
      </form>

      {mode === 'register' && (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Dengan membuat akun, Anda menyetujui <a href={PRIVACY_URL} className="text-brand-700 underline dark:text-brand-200">Kebijakan Privasi</a>.
        </p>
      )}

      <p className="text-center text-sm">
        {mode === 'reset' ? (
          <button type="button" className="text-brand-700 hover:underline dark:text-brand-200" onClick={() => setMode('login')}>Kembali ke halaman masuk</button>
        ) : (
          <button type="button" className="text-brand-700 hover:underline dark:text-brand-200" onClick={() => { setMode('reset'); setError(''); setInfo('') }}>Lupa password?</button>
        )}
      </p>
    </div>
  )
}

export default function Account() {
  const { configured, status } = useAuth()

  return (
    <div className="mx-auto max-w-xl space-y-6">
      {!configured ? (
        <div className="card space-y-2">
          <h2 className="font-semibold">Login belum diaktifkan</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Versi aplikasi ini belum terhubung ke layanan akun. Semua fitur tetap bisa dipakai dan progres tersimpan di perangkat ini.
            Gunakan <Link to="/settings" className="text-brand-700 underline dark:text-brand-200">backup di Pengaturan</Link> untuk pindah perangkat.
          </p>
        </div>
      ) : status === 'loading' ? (
        <div className="card flex items-center gap-2 text-sm text-slate-500"><Loader2 size={16} className="animate-spin" /> Memeriksa status login…</div>
      ) : status === 'signedIn' ? (
        <SignedIn />
      ) : (
        <SignedOut />
      )}

      <p className="flex items-start gap-2 text-xs text-slate-500 dark:text-slate-400">
        <ShieldCheck size={14} className="mt-0.5 shrink-0" />
        Data akun hanya bisa dibaca oleh pemilik akun. Password dikelola Firebase Authentication (Google) dan tidak pernah disimpan oleh aplikasi ini.
        API key AI Feedback tidak ikut disinkronkan.{' '}
        <a href={PRIVACY_URL} className="underline">Kebijakan Privasi</a>
      </p>
    </div>
  )
}
