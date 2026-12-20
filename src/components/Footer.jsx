const YEAR = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 px-6 py-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
      <div className="flex flex-col justify-between gap-1 sm:flex-row">
        <p>© {YEAR} IELTS Learning Hub. Platform belajar mandiri, gratis, dan open source.</p>
        <p>Estimasi band bersifat latihan, bukan skor resmi IELTS.</p>
      </div>
    </footer>
  )
}
