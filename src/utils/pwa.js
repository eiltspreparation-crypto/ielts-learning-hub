/**
 * pwa.js — registrasi service worker dan tombol instal aplikasi (PWA).
 * Event beforeinstallprompt ditangkap sedini mungkin (saat modul dimuat) lalu disimpan.
 */
let deferred = null
const listeners = new Set()
const notify = () => listeners.forEach((fn) => fn(Boolean(deferred)))

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; notify() })
  window.addEventListener('appinstalled', () => { deferred = null; notify() })
}

export const canInstall = () => Boolean(deferred)
export const onInstallChange = (fn) => { listeners.add(fn); return () => listeners.delete(fn) }
export const isStandalone = () => typeof window !== 'undefined' && (window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true)

/** Tampilkan dialog instal bawaan browser. Mengembalikan true bila pengguna menerima. */
export async function promptInstall() {
  if (!deferred) return false
  const e = deferred
  deferred = null
  notify()
  await e.prompt()
  const { outcome } = await e.userChoice
  return outcome === 'accepted'
}

/** Daftarkan service worker (hanya build produksi, agar dev server tidak ter-cache). */
export function registerServiceWorker() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch((err) => console.warn('[pwa] Gagal mendaftarkan service worker', err))
  })
}
