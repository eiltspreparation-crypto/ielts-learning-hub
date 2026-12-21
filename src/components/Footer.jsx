const YEAR = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 px-6 py-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
      <div className="flex flex-col justify-between gap-1 sm:flex-row">
        <p>© {YEAR} IELTS Learning Hub. Platform belajar mandiri, gratis, dan open source.</p>
        <p>
          Estimasi band bersifat latihan, bukan skor resmi IELTS. ·{' '}
          <a href={`${import.meta.env.BASE_URL}privacy.html`} className="underline hover:text-slate-700 dark:hover:text-slate-200">Kebijakan Privasi</a> ·{' '}
          <a href={`${import.meta.env.BASE_URL}hapus-akun.html`} className="underline hover:text-slate-700 dark:hover:text-slate-200">Hapus akun</a>
        </p>
      </div>
    </footer>
  )
}
