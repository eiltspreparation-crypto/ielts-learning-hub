import { useEffect, useState } from 'react'
import { Sparkles, KeyRound, Eye, EyeOff, PlugZap, Loader2 } from 'lucide-react'
import { useAppState } from '../../hooks/useAppState'
import { saveSettings } from '../../utils/storage'
import { chromeAvailability, getGeminiKey, setGeminiKey, runGemini, DEFAULT_GEMINI_MODEL } from '../../utils/aiFeedback'
import { SHARED_DAILY_LIMIT } from '../../utils/aiQuota'
import { isAiLogicEnabled } from '../../config/firebase'

const PROVIDERS = [
  ...(isAiLogicEnabled() ? [{ id: 'firebase', label: 'Gemini (kuota bersama)', desc: `Tanpa API key, tetapi harus masuk ke akun. Kuota gratis dipakai bersama semua pengguna, maksimal ${SHARED_DAILY_LIMIT} kali per hari per akun. Hanya untuk 18 tahun ke atas.` }] : []),
  { id: 'auto', label: 'Otomatis', desc: 'Pakai Gemini bila API key sudah diisi, jika tidak pakai AI bawaan Chrome bila tersedia.' },
  { id: 'chrome', label: 'AI bawaan Chrome', desc: 'Gratis, offline setelah model terunduh, tulisan tidak keluar dari perangkat. Hanya Chrome desktop; umpan balik dalam bahasa Inggris.' },
  { id: 'gemini', label: 'Gemini (API key sendiri)', desc: 'Kualitas terbaik, bisa berbahasa Indonesia. Butuh internet; jawaban dikirim ke Google. Hanya untuk 18 tahun ke atas.' },
  { id: 'off', label: 'Matikan', desc: 'Sembunyikan tombol AI Feedback.' },
]
const CHROME_STATUS = {
  available: 'Siap dipakai',
  downloadable: 'Didukung; model diunduh saat pertama dipakai',
  downloading: 'Model sedang diunduh',
  unavailable: 'Perangkat ini tidak memenuhi syarat',
  unsupported: 'Tidak didukung browser ini',
}

export default function AiSettings() {
  const { settings } = useAppState()
  const ai = settings.ai
  const [chrome, setChrome] = useState(null)
  const [key, setKey] = useState(getGeminiKey)
  const [show, setShow] = useState(false)
  const [model, setModel] = useState(ai.model || DEFAULT_GEMINI_MODEL)
  const [test, setTest] = useState({ status: 'idle', msg: '' })

  useEffect(() => { chromeAvailability().then(setChrome) }, [])
  const setAi = (patch) => saveSettings({ ai: { ...ai, ...patch } })

  const saveKey = () => {
    setGeminiKey(key)
    setAi({ model: model.trim() || DEFAULT_GEMINI_MODEL })
    setTest({ status: 'ok', msg: key ? 'API key disimpan di browser ini.' : 'API key dihapus.' })
  }

  const testKey = async () => {
    setTest({ status: 'running', msg: '' })
    try {
      await runGemini({ system: 'Reply with JSON.', user: 'Return {"ok": true}' }, { type: 'object', properties: { ok: { type: 'boolean' } }, required: ['ok'] }, { apiKey: key.trim(), model: model.trim() || DEFAULT_GEMINI_MODEL })
      setGeminiKey(key)
      setAi({ model: model.trim() || DEFAULT_GEMINI_MODEL })
      setTest({ status: 'ok', msg: 'Berhasil terhubung ke Gemini. Key disimpan.' })
    } catch (err) {
      setTest({ status: 'error', msg: err.message })
    }
  }

  return (
    <div className="card space-y-4">
      <div>
        <h2 className="flex items-center gap-2 font-semibold"><Sparkles size={18} className="text-brand-600" /> AI Feedback untuk Writing dan Speaking</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Penilaian AI tetap gratis: memakai AI di perangkat atau API key Gemini milik Anda sendiri. Hasilnya estimasi, bukan skor resmi IELTS.</p>
        <label className="mt-2 flex items-start gap-2 text-sm">
          <input type="checkbox" className="mt-0.5 h-4 w-4 accent-brand-600" checked={Boolean(ai.adult)} onChange={(e) => setAi({ adult: e.target.checked })} />
          Saya berusia 18 tahun ke atas dan setuju jawaban saya dikirim ke Google Gemini saat saya memintanya (syarat dari Google).
        </label>
        <label className="mt-2 flex items-start gap-2 text-sm">
          <input type="checkbox" className="mt-0.5 h-4 w-4 accent-brand-600" checked={Boolean(ai.audio)} onChange={(e) => setAi({ audio: e.target.checked })} />
          Saya juga setuju rekaman suara Speaking dikirim ke Google Gemini bila saya memilih penilaian dari rekaman.
        </label>
      </div>

      <fieldset className="grid gap-2 sm:grid-cols-2">
        <legend className="sr-only">Penyedia AI</legend>
        {PROVIDERS.map((p) => (
          <label key={p.id} className={`cursor-pointer rounded-xl border p-3 text-sm ${ai.provider === p.id ? 'border-brand-500 bg-brand-50/60 dark:bg-brand-500/10' : 'border-slate-200 dark:border-slate-700'}`}>
            <span className="flex items-center gap-2 font-medium">
              <input type="radio" name="ai-provider" checked={ai.provider === p.id} onChange={() => setAi({ provider: p.id })} /> {p.label}
            </span>
            <span className="mt-1 block text-xs text-slate-600 dark:text-slate-300">{p.desc}</span>
            {p.id === 'chrome' && <span className="mt-1 block text-xs font-medium">Status di browser ini: {chrome ? CHROME_STATUS[chrome] ?? chrome : 'memeriksa…'}</span>}
          </label>
        ))}
      </fieldset>

      <div className="space-y-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
        <p className="flex items-center gap-2 text-sm font-semibold"><KeyRound size={16} /> API key Gemini (opsional)</p>
        <ol className="list-decimal space-y-0.5 pl-5 text-xs text-slate-600 dark:text-slate-300">
          <li>Buka <a className="text-brand-700 underline dark:text-brand-200" href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">Google AI Studio</a> dan masuk dengan akun Google.</li>
          <li>Tekan <em>Create API key</em>. Kuota gratis cukup untuk latihan harian.</li>
          <li>Tempel key di bawah lalu tekan <em>Tes koneksi</em>.</li>
        </ol>
        <div className="flex gap-2">
          <label className="flex-1 text-sm">
            <span className="sr-only">API key</span>
            <input type={show ? 'text' : 'password'} value={key} onChange={(e) => setKey(e.target.value)} placeholder="AIza…" autoComplete="off" spellCheck={false}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono dark:border-slate-700 dark:bg-slate-900" />
          </label>
          <button type="button" className="btn-ghost px-2" onClick={() => setShow((s) => !s)} aria-label={show ? 'Sembunyikan key' : 'Tampilkan key'}>{show ? <EyeOff size={16} /> : <Eye size={16} />}</button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm">Model
            <input value={model} onChange={(e) => setModel(e.target.value)} placeholder={DEFAULT_GEMINI_MODEL} spellCheck={false}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-900" />
          </label>
          <label className="text-sm">Bahasa umpan balik
            <select value={ai.language} onChange={(e) => setAi({ language: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
              <option value="id">Bahasa Indonesia</option>
              <option value="en">English</option>
            </select>
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="btn-primary" onClick={testKey} disabled={!key.trim() || !ai.adult || test.status === 'running'}>
            {test.status === 'running' ? <Loader2 size={16} className="animate-spin" /> : <PlugZap size={16} />} Tes koneksi
          </button>
          <button type="button" className="btn-ghost border border-slate-300 dark:border-slate-700" onClick={saveKey}>Simpan</button>
          {test.msg && <span role="status" className={`text-sm ${test.status === 'error' ? 'text-rose-700 dark:text-rose-300' : 'text-emerald-700 dark:text-emerald-300'}`}>{test.msg}</span>}
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">Key hanya disimpan di browser ini, tidak ikut file backup, dan tidak pernah dikirim ke mana pun selain Google. Jangan pakai aplikasi ini dengan key di komputer umum.</p>
      </div>
    </div>
  )
}
