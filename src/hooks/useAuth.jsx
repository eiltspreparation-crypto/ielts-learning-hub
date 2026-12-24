/* eslint-disable react/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { isCloudConfigured, watchAuth, syncState, signOut as cloudSignOut, deleteAccount as cloudDeleteAccount, friendlyError } from '../utils/cloud'
import { mergeStates, keepSince } from '../utils/sync'
import { getState, replaceState, clearDevice, defaultState } from '../utils/storage'

/**
 * Akun & sinkronisasi progres.
 * - Tanpa login aplikasi tetap berjalan penuh; data hanya di LocalStorage.
 * - Saat login, progres perangkat ini digabung dengan progres akun, lalu setiap perubahan
 *   dikirim ke cloud (ditunda beberapa detik). Saat offline, perubahan ditandai "menunggu"
 *   dan dikirim otomatis begitu online lagi.
 */

const ACCOUNT_KEY = 'ielts-hub:account' // { uid, email, pending, lastSyncAt, signedOutAt }
const PUSH_DELAY_MS = 4000
const PULL_INTERVAL_MS = 60000

const readAccount = () => {
  try { return JSON.parse(localStorage.getItem(ACCOUNT_KEY)) } catch { return null }
}
const writeAccount = (acc) => {
  try {
    if (acc) localStorage.setItem(ACCOUNT_KEY, JSON.stringify(acc))
    else localStorage.removeItem(ACCOUNT_KEY)
  } catch { /* penyimpanan penuh: abaikan */ }
}
const patchAccount = (patch) => { const acc = readAccount(); if (acc) writeAccount({ ...acc, ...patch }) }

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const configured = isCloudConfigured()
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState(configured ? 'loading' : 'disabled')
  const [sync, setSync] = useState({ state: 'idle', lastSyncAt: readAccount()?.lastSyncAt ?? null, error: '' })

  const userRef = useRef(null)
  const timer = useRef(null)
  const running = useRef(false)
  const again = useRef(false)
  const lastPull = useRef(0)
  const syncRef = useRef(null)

  const runSync = useCallback(async () => {
    const u = userRef.current
    if (!u) return
    if (running.current) { again.current = true; return }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setSync((s) => ({ ...s, state: 'offline' }))
      return
    }
    running.current = true
    clearTimeout(timer.current)
    setSync((s) => ({ ...s, state: 'syncing', error: '' }))
    try {
      const empty = defaultState()
      const merged = await syncState(u.uid, (remote) => {
        const next = mergeStates(getState(), remote, empty)
        // Isi nama profil dari akun bila masih kosong
        if (!next.profile.name && u.name) next.profile = { ...next.profile, name: u.name }
        return next
      })
      // Gabungkan lagi dengan perubahan lokal yang mungkin terjadi selama sinkron berlangsung
      replaceState(mergeStates(getState(), merged, empty))
      const lastSyncAt = new Date().toISOString()
      patchAccount({ pending: false, lastSyncAt })
      lastPull.current = Date.now()
      setSync({ state: 'synced', lastSyncAt, error: '' })
    } catch (err) {
      console.warn('[sync]', err)
      const offline = err?.code === 'unavailable' || err?.code === 'auth/network-request-failed'
      setSync((s) => ({ ...s, state: offline ? 'offline' : 'error', error: friendlyError(err) }))
    } finally {
      running.current = false
      if (again.current) { again.current = false; syncRef.current?.() }
    }
  }, [])

  useEffect(() => { syncRef.current = runSync }, [runSync])

  const schedule = useCallback(() => {
    clearTimeout(timer.current)
    timer.current = setTimeout(runSync, PUSH_DELAY_MS)
  }, [runSync])

  // Pantau status login
  useEffect(() => {
    if (!configured) return undefined
    return watchAuth(
      (u) => {
        userRef.current = u
        setUser(u)
        setStatus(u ? 'signedIn' : 'signedOut')
        if (!u) { setSync((s) => ({ ...s, state: 'idle', error: '' })); return }
        const acc = readAccount()
        // Perangkat ini terakhir dipakai akun lain: progres milik akun itu jangan dicampur,
        // tetapi latihan yang dibuat setelah akun itu keluar tetap digabung ke akun yang masuk.
        if (acc && acc.uid !== u.uid) {
          const kept = keepSince(getState(), acc.signedOutAt ?? acc.lastSyncAt, defaultState())
          const { theme } = clearDevice().settings
          replaceState({ ...kept, settings: { ...kept.settings, theme } })
        }
        writeAccount({ uid: u.uid, email: u.email, pending: acc?.uid === u.uid ? acc.pending : true, lastSyncAt: acc?.uid === u.uid ? acc.lastSyncAt : null })
        runSync()
      },
      (err) => {
        setStatus('signedOut')
        setSync((s) => ({ ...s, state: 'error', error: friendlyError(err) }))
      },
    )
  }, [configured, runSync])

  // Kirim perubahan lokal, kirim ulang saat online, ambil data terbaru saat tab kembali aktif
  useEffect(() => {
    if (!configured) return undefined
    const onChange = (e) => {
      if (!userRef.current || e.detail?.source !== 'local') return
      patchAccount({ pending: true })
      setSync((s) => ({ ...s, state: navigator.onLine === false ? 'offline' : 'pending' }))
      schedule()
    }
    const onOnline = () => { if (userRef.current) runSync() }
    const onVisible = () => {
      if (!userRef.current) return
      if (document.visibilityState === 'hidden' && readAccount()?.pending) runSync()
      if (document.visibilityState === 'visible' && Date.now() - lastPull.current > PULL_INTERVAL_MS) runSync()
    }
    window.addEventListener('ielts-storage', onChange)
    window.addEventListener('online', onOnline)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.removeEventListener('ielts-storage', onChange)
      window.removeEventListener('online', onOnline)
      document.removeEventListener('visibilitychange', onVisible)
      clearTimeout(timer.current)
    }
  }, [configured, runSync, schedule])

  /** Keluar akun. clearLocal = hapus progres dari perangkat ini (disarankan di komputer bersama). */
  const signOut = useCallback(async ({ clearLocal = true } = {}) => {
    if (readAccount()?.pending && navigator.onLine !== false) await runSync()
    if (readAccount()?.pending && clearLocal) {
      throw new Error('Masih ada progres yang belum terkirim ke akun. Sambungkan internet dulu, atau keluar tanpa menghapus data perangkat.')
    }
    await cloudSignOut()
    userRef.current = null
    if (clearLocal) { clearDevice(); writeAccount(null) } else patchAccount({ signedOutAt: new Date().toISOString() })
  }, [runSync])

  /**
   * Hapus akun dan semua datanya di cloud, lalu bersihkan progres di perangkat ini.
   * Sinkronisasi dihentikan dulu agar data tidak terkirim lagi setelah dihapus.
   */
  const deleteAccount = useCallback(async ({ password } = {}) => {
    const u = userRef.current
    if (!u) throw new Error('Anda belum masuk.')
    userRef.current = null
    clearTimeout(timer.current)
    while (running.current) await new Promise((r) => setTimeout(r, 100))
    try {
      await cloudDeleteAccount({ password })
    } catch (err) {
      userRef.current = u
      throw err
    }
    clearDevice()
    writeAccount(null)
    setSync({ state: 'idle', lastSyncAt: null, error: '' })
  }, [])

  const value = useMemo(
    () => ({ configured, status, user, sync, syncNow: runSync, signOut, deleteAccount }),
    [configured, status, user, sync, runSync, signOut, deleteAccount],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext) ?? { configured: false, status: 'disabled', user: null, sync: { state: 'idle' }, syncNow: () => {}, signOut: async () => {}, deleteAccount: async () => {} }
}
