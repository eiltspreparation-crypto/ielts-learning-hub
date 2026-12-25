import { lazy, Suspense } from 'react'
import { Link } from 'react-router-dom'
import { Target, CalendarDays, Flame, CheckCircle2, ArrowRight, Sparkles, Award, ShieldAlert, Download } from 'lucide-react'
import { useAppState } from '../hooks/useAppState'
import { MODULES, MOCK_EXAM_TYPES, modulesFor, COLOR_CLASSES } from '../data/modules'
import { getStreak, needsBackupReminder, downloadBackup, snoozeBackupReminder, daysSinceBackup } from '../utils/storage'
import { partialBand, overallBand, bandLabel } from '../utils/scoring'
import { currentBands, sourceOf } from '../utils/assessment'
import { daysUntil } from '../utils/timer'
import { nextUnit, unitName } from '../utils/course'
import { courseUnits } from '../data/course/units'
import { vocabulary } from '../data/vocabulary'
import SourceBadge from '../components/SourceBadge'

// Library grafik cukup besar, jadi dimuat terpisah.
const BandChart = lazy(() => import('../components/BandChart'))

const todayLabel = () =>
  new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(Date.now())

const SKILL_KEYS = ['listening', 'reading', 'writing', 'speaking']

function StatTile({ icon: Icon, label, value, hint }) {
  return (
    <div className="card flex items-start gap-4">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-100">
        <Icon size={20} />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
        <p className="text-2xl font-bold tabular-nums">{value}</p>
        {hint && <p className="truncate text-xs text-slate-500 dark:text-slate-400">{hint}</p>}
      </div>
    </div>
  )
}

function buildRecommendations(bands, target, lessons, vocab) {
  const recs = []
  const unit = nextUnit(lessons)
  if (unit) {
    recs.push({ to: `/materi/${unit.id}`, text: `Basic IELTS ${unitName(unit)}: ${unit.title}. Selesaikan unit ini${unit.questions ? ' (minimal 70% benar)' : ''}.` })
  }
  const scored = SKILL_KEYS.filter((k) => bands[k] != null)
  if (scored.length > 0) {
    const weakest = [...scored].sort((a, b) => bands[a] - bands[b])[0]
    const mod = MODULES.find((m) => m.key === weakest)
    if (bands[weakest] < target) {
      recs.push({ to: mod.path, text: `${mod.label} masih ${bands[weakest]}, di bawah target ${target}. Fokuskan latihan di sini.` })
    }
  }
  const unknown = vocabulary.find((w) => !vocab[w.id]?.known)
  if (unknown) {
    recs.push({ to: `/vocabulary/${unknown.set}`, text: `Ulas flashcard kosakata hari ini, mulai dari “${unknown.word}”.` })
  }
  if (scored.length === 0) {
    recs.push({ to: '/listening', text: 'Setelah fondasi kuat, kerjakan latihan Listening dan Reading untuk mendapatkan band awal.' })
  }
  return recs.slice(0, 4)
}

export default function Dashboard() {
  const state = useAppState()
  const { profile, attempts, lessons, vocab } = state
  const current = currentBands(attempts)
  const bands = Object.fromEntries(SKILL_KEYS.map((k) => [k, current[k].band]))
  const overall = overallBand(bands)
  const estimate = overall ?? partialBand(bands)
  const streak = getStreak()
  const unitsDone = courseUnits.filter((u) => lessons[u.id]?.completed).length
  const wordsKnown = vocabulary.filter((w) => vocab[w.id]?.known).length
  const days = daysUntil(profile.examDate)
  const recs = buildRecommendations(bands, profile.targetBand, lessons, vocab)
  const skillModules = MODULES.filter((m) => m.group === 'skills')
  const otherModules = modulesFor(profile.examType).filter((m) => m.group === 'foundation' || m.group === 'exam')

  const backupDue = needsBackupReminder(state)
  const sinceBackup = daysSinceBackup()

  return (
    <div className="space-y-6">
      {backupDue && (
        <div role="status" className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100 sm:flex-row sm:items-center">
          <ShieldAlert size={22} className="shrink-0" />
          <p className="flex-1 text-sm">
            <strong>Amankan progres Anda.</strong> Data hanya tersimpan di browser ini{sinceBackup === null ? ' dan belum pernah di-backup' : `, backup terakhir ${sinceBackup} hari lalu`}.
            Unduh file backup lalu simpan di Google Drive atau email agar tidak hilang saat cache dihapus atau ganti HP.
          </p>
          <div className="flex gap-2">
            <button type="button" className="btn-primary" onClick={downloadBackup}><Download size={16} /> Unduh backup</button>
            <button type="button" className="btn-ghost" onClick={() => snoozeBackupReminder(3)}>Nanti</button>
          </div>
        </div>
      )}
      {/* Sambutan */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-600 to-sky-500 p-6 text-white sm:p-8">
        <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/10" aria-hidden="true" />
        <div className="absolute -bottom-16 right-24 h-40 w-40 rounded-full bg-white/5" aria-hidden="true" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm text-white/80">
              {todayLabel()}
            </p>
            <h2 className="mt-1 text-2xl font-bold sm:text-3xl">Halo, {profile.name || 'Learner'}!</h2>
            <p className="mt-2 max-w-xl text-sm text-white/85">
              Persiapan IELTS {profile.examType === 'general' ? 'General Training' : 'Academic'} dengan target band{' '}
              <strong>{profile.targetBand}</strong>.{' '}
              {days != null && days >= 0 ? `Ujian Anda ${days} hari lagi.` : 'Atur tanggal ujian di Pengaturan untuk hitung mundur.'}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {MOCK_EXAM_TYPES.includes(profile.examType) ? (
                <Link to="/mock-test" className="btn bg-white text-brand-700 hover:bg-white/90">
                  Mulai Mock Test <ArrowRight size={16} />
                </Link>
              ) : (
                <Link to="/reading" className="btn bg-white text-brand-700 hover:bg-white/90">
                  Mulai latihan <ArrowRight size={16} />
                </Link>
              )}
              {!profile.name && (
                <Link to="/settings" className="btn border border-white/40 text-white hover:bg-white/10">Atur profil</Link>
              )}
            </div>
          </div>
          <div className="rounded-2xl bg-white/15 p-5 text-center backdrop-blur md:min-w-48">
            <p className="text-xs uppercase tracking-wide text-white/80">Estimasi Overall Band</p>
            <p className="text-[10px] text-white/70">bukan skor resmi IELTS</p>
            <p className="mt-1 text-5xl font-bold tabular-nums">{estimate ?? '–'}</p>
            <p className="mt-1 text-xs text-white/80">
              {overall != null ? bandLabel(overall) : estimate != null ? 'Sementara (belum 4 skill)' : 'Belum ada data'}
            </p>
          </div>
        </div>
      </section>

      {/* Ringkasan */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Ringkasan">
        <StatTile icon={Target} label="Target Band" value={profile.targetBand} hint={`Level: ${profile.currentLevel}`} />
        <StatTile icon={CheckCircle2} label="Unit selesai" value={`${unitsDone}/${courseUnits.length}`} hint={`${wordsKnown} dari ${vocabulary.length} kata sudah hafal`} />
        <StatTile icon={Flame} label="Streak belajar" value={`${streak} hari`} hint={`Target harian ${profile.dailyGoalMinutes} menit`} />
        <StatTile icon={CalendarDays} label="Hari menuju ujian" value={days != null && days >= 0 ? days : '–'} hint={profile.examDate || 'Belum diatur'} />
      </section>

      {/* Empat skill */}
      <section>
        <h3 className="mb-3 text-base font-semibold">Empat Skill IELTS</h3>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {skillModules.map(({ key, path, label, icon: Icon, color, description }) => {
            const band = bands[key]
            const pct = band != null ? Math.min(100, (band / profile.targetBand) * 100) : 0
            return (
              <Link key={key} to={path} className="card group flex flex-col transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="flex items-center justify-between">
                  <span className={`grid h-10 w-10 place-items-center rounded-xl ${COLOR_CLASSES[color]}`}>
                    <Icon size={20} />
                  </span>
                  <span className="text-right"><span className="block text-2xl font-bold tabular-nums">{band ?? '–'}</span><span className="block text-[10px] text-slate-500 dark:text-slate-400">estimasi band</span></span>
                </div>
                <p className="mt-3 font-semibold">{label}</p>
                <p className="mt-1 line-clamp-2 flex-1 text-xs text-slate-500 dark:text-slate-400">{description}</p>
                {current[key].source && (
                  <p className="mt-2 flex flex-wrap items-center gap-1 text-xs text-slate-500 dark:text-slate-400"><SourceBadge source={current[key].source} />{current[key].note}</p>
                )}
                <div className="mt-4">
                  <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>{band != null ? 'Menuju target' : 'Belum dinilai'}</span>
                    <span>{band != null ? `${Math.round(pct)}%` : ''}</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div className="h-full rounded-full bg-brand-600" style={{ width: `${pct}%` }} />
                  </div>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand-600 group-hover:gap-2 dark:text-brand-100">
                  Latihan <ArrowRight size={14} />
                </span>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Grafik + rekomendasi */}
      <section className="grid gap-4 xl:grid-cols-3">
        <div className="card xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div><h3 className="font-semibold">Perkembangan Band</h3><p className="text-xs text-slate-500 dark:text-slate-400">Estimasi dari latihan, bukan skor resmi IELTS.</p></div>
            <Link to="/progress" className="text-sm font-medium text-brand-600 dark:text-brand-100">Lihat detail</Link>
          </div>
          <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />}>
            <BandChart attempts={attempts} target={profile.targetBand} />
          </Suspense>
        </div>
        <div className="card">
          <h3 className="mb-4 flex items-center gap-2 font-semibold"><Sparkles size={18} className="text-brand-600" /> Rekomendasi untuk Anda</h3>
          <ul className="space-y-3">
            {recs.map((r) => (
              <li key={r.text}>
                <Link to={r.to} className="flex gap-3 rounded-xl p-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-800">
                  <ArrowRight size={16} className="mt-0.5 shrink-0 text-brand-600" />
                  <span>{r.text}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Modul lain + riwayat */}
      <section className="grid gap-4 xl:grid-cols-3">
        <div className="card xl:col-span-2">
          <h3 className="mb-4 font-semibold">Materi Dasar & Simulasi</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {otherModules.map(({ key, path, label, icon: Icon, color, description }) => (
              <Link key={key} to={path} className="flex items-start gap-3 rounded-xl border border-slate-200 p-3 transition hover:border-brand-500 dark:border-slate-800">
                <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${COLOR_CLASSES[color]}`}><Icon size={18} /></span>
                <span>
                  <span className="block text-sm font-semibold">{label}</span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">{description}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
        <div className="card">
          <h3 className="mb-4 flex items-center gap-2 font-semibold"><Award size={18} className="text-brand-600" /> Riwayat Terakhir</h3>
          {attempts.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">Belum ada latihan. Riwayat akan tampil di sini.</p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {[...attempts].reverse().slice(0, 5).map((a) => (
                <li key={a.id} className="flex items-center justify-between py-2 text-sm">
                  <span>
                    <span className="block font-medium capitalize">{a.skill}</span>
                    <span className="block text-xs text-slate-500 dark:text-slate-400">{a.module || 'Latihan'} · {new Date(a.date).toLocaleDateString('id-ID')}</span>
                    <SourceBadge source={sourceOf(a)} />
                  </span>
                  <span className="text-right font-semibold tabular-nums">{a.band != null ? a.band.toFixed(1) : a.total ? `${a.score}/${a.total}` : '–'}{a.band != null && <span className="block text-[10px] font-normal text-slate-500">estimasi</span>}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  )
}
