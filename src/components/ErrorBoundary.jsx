import { Component } from 'react'
import { AlertTriangle, Download, Home, RotateCcw } from 'lucide-react'
import { downloadBackup } from '../utils/storage'

/** Pesan browser (Chrome, Firefox, Safari, Vite) saat berkas halaman gagal dimuat, misalnya karena ada rilis baru. */
const CHUNK_ERROR = /dynamically imported module|importing a module script failed|unable to preload css/i
const RELOAD_KEY = 'ielts-hub:chunk-reload'
const RELOAD_GAP_MS = 30000

/** Izin memuat ulang otomatis: sekali saja dalam 30 detik agar tidak berputar terus. */
function mayAutoReload() {
  try {
    if (Date.now() - Number(sessionStorage.getItem(RELOAD_KEY) ?? 0) < RELOAD_GAP_MS) return false
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()))
    return true
  } catch {
    return false
  }
}

const goHome = () => { window.location.hash = '#/'; window.location.reload() }

/** Menampilkan pesan dan jalan keluar saat halaman gagal dimuat atau rusak, bukan layar putih. */
export default class ErrorBoundary extends Component {
  state = { error: null, reloading: false, resetKey: this.props.resetKey }

  static getDerivedStateFromError(error) {
    return { error }
  }

  /** Pindah halaman (resetKey berubah) menghapus galat halaman sebelumnya. */
  static getDerivedStateFromProps({ resetKey }, state) {
    return resetKey === state.resetKey ? null : { error: null, reloading: false, resetKey }
  }

  componentDidCatch(error) {
    console.error('[app]', error)
    if (CHUNK_ERROR.test(error?.message ?? '') && mayAutoReload()) {
      this.setState({ reloading: true })
      window.location.reload()
    }
  }

  render() {
    const { error, reloading } = this.state
    if (!error) return this.props.children
    if (reloading) return <p className="p-4 text-sm text-slate-500">Memuat versi terbaru…</p>
    const chunk = CHUNK_ERROR.test(error.message ?? '')
    return (
      <div role="alert" className="card mx-auto my-6 max-w-xl space-y-3">
        <h1 className="flex items-center gap-2 text-lg font-semibold"><AlertTriangle size={20} className="text-amber-600" /> {chunk ? 'Halaman belum bisa dimuat' : 'Terjadi kesalahan di halaman ini'}</h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {chunk ? 'Periksa koneksi internet Anda, lalu muat ulang.' : 'Coba muat ulang halaman.'} Progres Anda tetap tersimpan di perangkat ini.
        </p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-primary" onClick={() => window.location.reload()}><RotateCcw size={16} /> Muat ulang</button>
          <button type="button" className="btn-ghost" onClick={goHome}><Home size={16} /> Ke Dashboard</button>
          {!chunk && <button type="button" className="btn-ghost" onClick={downloadBackup}><Download size={16} /> Unduh backup</button>}
        </div>
      </div>
    )
  }
}
