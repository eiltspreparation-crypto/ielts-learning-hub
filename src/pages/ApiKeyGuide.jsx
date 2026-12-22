import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Copy, ExternalLink, KeyRound, Lock, PlugZap, ShieldAlert } from 'lucide-react'

const AI_STUDIO = 'https://aistudio.google.com/apikey'

/** Bingkai jendela browser untuk ilustrasi (gambar sederhana, bukan tangkapan layar Google). */
function Frame({ address, label, children }) {
  return (
    <div role="img" aria-label={label} className="overflow-hidden rounded-xl border border-slate-300 bg-white text-slate-800 dark:border-slate-600">
      <div aria-hidden="true" className="flex items-center gap-1.5 border-b border-slate-200 bg-slate-100 px-3 py-2">
        {['bg-rose-400', 'bg-amber-400', 'bg-emerald-400'].map((c) => <span key={c} className={`h-2 w-2 rounded-full ${c}`} />)}
        <span className="ml-2 flex flex-1 items-center gap-1 truncate rounded-full bg-white px-3 py-0.5 text-[11px] text-slate-500"><Lock size={10} /> {address}</span>
      </div>
      <div aria-hidden="true" className="flex min-h-36 flex-col justify-center p-4 text-xs">{children}</div>
    </div>
  )
}

const mark = 'ring-4 ring-amber-300' // sorotan bagian yang harus ditekan
const fakeButton = 'inline-flex w-fit items-center gap-1 rounded-full bg-slate-900 px-3 py-1.5 font-medium text-white'

const KeyList = ({ highlight }) => (
  <div className="space-y-3">
    <div className="flex items-center justify-between">
      <span className="text-sm font-semibold">API Keys</span>
      <span className={`${fakeButton} ${highlight === 'create' ? mark : ''}`}><KeyRound size={12} /> Create API key</span>
    </div>
    <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 p-2">
      <span className="font-mono">••••••••••••7Qx2</span>
      <span className={`rounded-md p-1 ${highlight === 'copy' ? mark : ''}`}><Copy size={14} /></span>
    </div>
  </div>
)

const STEPS = [
  {
    title: 'Buka Google AI Studio',
    body: <>Buka <a className="text-brand-700 underline dark:text-brand-100" href={AI_STUDIO} target="_blank" rel="noreferrer">halaman API key Google AI Studio <ExternalLink size={12} className="inline" /></a>, lalu masuk dengan akun Google Anda. Bila diminta, baca dan setujui ketentuannya.</>,
    art: (
      <Frame address="aistudio.google.com/apikey" label="Ilustrasi: halaman masuk Google AI Studio">
        <div className="mx-auto space-y-2 text-center">
          <p className="text-sm font-semibold">Google AI Studio</p>
          <span className={`${fakeButton} ${mark}`}>Masuk dengan akun Google</span>
        </div>
      </Frame>
    ),
  },
  {
    title: 'Buat API key',
    body: <>Tekan <strong>Create API key</strong>, lalu ikuti petunjuk di layar. Untuk pengguna baru, Google biasanya sudah membuatkan satu key. Bila sudah ada di daftar, key itu bisa langsung dipakai.</>,
    art: <Frame address="aistudio.google.com/apikey" label="Ilustrasi: tombol Create API key di bagian atas halaman API Keys"><KeyList highlight="create" /></Frame>,
  },
  {
    title: 'Salin kodenya',
    body: <>Tekan ikon salin di samping key. Kodenya berupa deretan huruf dan angka yang panjang. Jangan kirim kode ini ke siapa pun.</>,
    art: <Frame address="aistudio.google.com/apikey" label="Ilustrasi: ikon salin di samping API key"><KeyList highlight="copy" /></Frame>,
  },
  {
    title: 'Tempel di Pengaturan',
    body: <>Buka <strong>Pengaturan</strong> di aplikasi ini dan cari <strong>AI Feedback</strong>. Centang pernyataan usia 18 tahun ke atas, tempel kodenya di kolom <strong>API key Gemini</strong>, lalu tekan <strong>Tes koneksi</strong>.</>,
    art: (
      <Frame address="IELTS Learning Hub · Pengaturan" label="Ilustrasi: kolom API key dan tombol Tes koneksi di Pengaturan">
        <div className="space-y-3">
          <p className="flex items-center gap-1.5 text-sm font-semibold"><KeyRound size={14} /> API key Gemini</p>
          <p className="rounded-lg border border-slate-300 px-3 py-2 font-mono">••••••••••••••••••••</p>
          <span className={`inline-flex w-fit items-center gap-1 rounded-lg bg-brand-600 px-3 py-1.5 font-medium text-white ${mark}`}><PlugZap size={12} /> Tes koneksi</span>
        </div>
      </Frame>
    ),
  },
  {
    title: 'Selesai',
    body: <>Bila muncul tulisan hijau, key sudah tersimpan. Pastikan penyedia AI di Pengaturan adalah <strong>Otomatis</strong> atau <strong>Gemini (API key sendiri)</strong>, karena pilihan kuota bersama tidak memakai key Anda.</>,
    art: (
      <Frame address="IELTS Learning Hub · Pengaturan" label="Ilustrasi: pesan berhasil terhubung ke Gemini">
        <p className="mx-auto flex items-center gap-2 text-sm font-medium text-emerald-700"><CheckCircle2 size={18} /> Berhasil terhubung ke Gemini. Key disimpan.</p>
      </Frame>
    ),
  },
]

const FAQ = [
  ['Apakah berbayar?', 'Tidak, selama Anda tidak mengaktifkan penagihan (billing) di akun Google. Bila kuota gratis habis, permintaan hanya ditolak sampai kuotanya kembali.'],
  ['Apakah pemakaiannya tanpa batas?', 'Tidak. Google tetap memberi batas per menit dan per hari, tetapi kuotanya hanya dipakai Anda. Kuota dihitung per proyek Google, jadi membuat key kedua di proyek yang sama tidak menambah kuota.'],
  ['Bagaimana cara menghapusnya?', 'Kosongkan kolom API key di Pengaturan, lalu tekan Simpan. Bila key terlanjur diketahui orang lain, hapus juga key itu di Google AI Studio dan buat yang baru.'],
]

export default function ApiKeyGuide() {
  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <div className="card space-y-2">
        <h1 className="flex items-center gap-2 text-xl font-bold"><KeyRound size={20} className="text-brand-600" /> Cara memasang API key Gemini sendiri</h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">API key adalah kode pribadi yang membuat aplikasi memakai kuota gratis Google milik Anda, bukan kuota bersama. Caranya gratis dan cukup sekali di setiap perangkat. Hanya untuk 18 tahun ke atas.</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">Gambar di bawah adalah ilustrasi. Tampilan Google bisa sedikit berbeda.</p>
      </div>

      <ol className="space-y-4">
        {STEPS.map((s, i) => (
          <li key={s.title} className="card grid items-center gap-4 md:grid-cols-2">
            <div className="flex gap-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-600 text-sm font-bold text-white">{i + 1}</span>
              <div>
                <h2 className="font-semibold">{s.title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{s.body}</p>
              </div>
            </div>
            {s.art}
          </li>
        ))}
      </ol>

      <div className="flex flex-wrap gap-2">
        <a href={AI_STUDIO} target="_blank" rel="noreferrer" className="btn-primary"><ExternalLink size={16} /> Buka Google AI Studio</a>
        <Link to="/settings" className="btn-ghost border border-slate-300 dark:border-slate-700">Buka Pengaturan <ArrowRight size={14} /></Link>
      </div>

      <div className="flex gap-3 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 dark:bg-amber-500/15 dark:text-amber-100">
        <ShieldAlert size={18} className="mt-0.5 shrink-0" />
        <p>Perlakukan API key seperti password. Jangan memasangnya di komputer umum atau yang dipakai bersama. Key hanya disimpan di browser ini dan hanya dikirim ke Google. Pada layanan gratis, isi jawaban bisa dibaca peninjau Google, jadi jangan sertakan data pribadi.</p>
      </div>

      <div className="card space-y-3">
        <h2 className="font-semibold">Pertanyaan umum</h2>
        <dl className="space-y-3 text-sm">
          {FAQ.map(([q, a]) => <div key={q}><dt className="font-medium">{q}</dt><dd className="mt-0.5 text-slate-600 dark:text-slate-300">{a}</dd></div>)}
        </dl>
      </div>
    </div>
  )
}
