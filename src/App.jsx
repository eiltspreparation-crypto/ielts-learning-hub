import { lazy, Suspense, useEffect, useState } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ErrorBoundary from './components/ErrorBoundary'
import Dashboard from './pages/Dashboard'
import { useAppState } from './hooks/useAppState'
import { saveSettings, getStreak, requestPersistentStorage } from './utils/storage'
import { purgeSpeakingSessions } from './utils/speakingSession'
import { usePwa } from './hooks/usePwa'
import { WifiOff } from 'lucide-react'

// Halaman selain Dashboard dimuat saat dibuka (code splitting).
const Listening = lazy(() => import('./pages/Listening'))
const Reading = lazy(() => import('./pages/Reading'))
const Writing = lazy(() => import('./pages/Writing'))
const Speaking = lazy(() => import('./pages/Speaking'))
const Course = lazy(() => import('./pages/Course'))
const Vocabulary = lazy(() => import('./pages/Vocabulary'))
const MockTest = lazy(() => import('./pages/MockTest'))
const Progress = lazy(() => import('./pages/Progress'))
const Settings = lazy(() => import('./pages/Settings'))
const Review = lazy(() => import('./pages/Review'))
const ApiKeyGuide = lazy(() => import('./pages/ApiKeyGuide'))
const Account = lazy(() => import('./pages/Account'))

export default function App() {
  const { profile, settings } = useAppState()
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()
  const theme = settings.theme
  const { online } = usePwa()

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  // Minta penyimpanan permanen agar progres tidak dihapus otomatis oleh browser
  useEffect(() => { requestPersistentStorage(); purgeSpeakingSessions() }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="min-h-full">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="flex min-h-screen flex-col lg:pl-64">
        <Navbar
          onMenu={() => setMenuOpen(true)}
          theme={theme}
          onToggleTheme={() => saveSettings({ theme: theme === 'dark' ? 'light' : 'dark' })}
          profile={profile}
          streak={getStreak()}
        />
        {!online && (
          <div role="status" className="flex items-center justify-center gap-2 bg-amber-50 px-4 py-2 text-center text-sm text-amber-900 dark:bg-amber-500/15 dark:text-amber-100">
            <WifiOff size={16} className="shrink-0" /> Anda sedang offline. Semua latihan tetap bisa dipakai; audio MP3 diganti suara browser dan transkrip Speaking tidak tersedia.
          </div>
        )}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
          <ErrorBoundary resetKey={pathname}>
          <Suspense fallback={<p className="text-sm text-slate-500">Memuat…</p>}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/listening" element={<Listening />} />
            <Route path="/listening/:testId" element={<Listening />} />
            <Route path="/reading" element={<Reading />} />
            <Route path="/reading/:testId" element={<Reading />} />
            <Route path="/writing" element={<Writing />} />
            <Route path="/writing/lesson/:lessonId" element={<Writing />} />
            <Route path="/writing/:topicId" element={<Writing />} />
            <Route path="/speaking" element={<Speaking />} />
            <Route path="/speaking/lesson/:lessonId" element={<Speaking />} />
            <Route path="/speaking/:kind/:itemId" element={<Speaking />} />
            <Route path="/materi" element={<Course />} />
            <Route path="/materi/:unitId" element={<Course />} />
            {/* Tautan lama ke modul Grammar */}
            <Route path="/grammar/*" element={<Navigate to="/materi" replace />} />
            <Route path="/vocabulary" element={<Vocabulary />} />
            <Route path="/vocabulary/:setId" element={<Vocabulary />} />
            <Route path="/mock-test" element={<MockTest />} />
            <Route path="/mock-test/:mockId" element={<MockTest />} />
            <Route path="/mock-test/:mockId/pembahasan/:recordId" element={<MockTest />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/settings/api-key" element={<ApiKeyGuide />} />
            <Route path="/review" element={<Review />} />
            <Route path="/akun" element={<Account />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          </Suspense>
          </ErrorBoundary>
        </main>
        <Footer />
      </div>
    </div>
  )
}
