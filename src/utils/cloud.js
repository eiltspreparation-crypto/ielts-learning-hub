/**
 * cloud.js — login (Firebase Authentication) dan penyimpanan progres per akun (Cloud Firestore).
 * SDK Firebase dimuat hanya saat dibutuhkan agar aplikasi tetap ringan dan bisa dipakai offline.
 *
 * Data akun disimpan di dokumen `users/{uid}`: { data: <JSON state>, schema, updatedAt }.
 * Hitungan AI Feedback harian ada di `aiUsage/{uid}` (lihat aiQuota.js).
 */
import { firebaseConfig, isCloudConfigured } from '../config/firebase'
import { MAX_SYNC_BYTES } from './sync'
import { usedToday } from './aiQuota'

let sdkPromise = null

/** Muat SDK Firebase sekali saja. */
function sdk() {
  if (!isCloudConfigured()) return Promise.reject(new Error('Login belum diaktifkan di aplikasi ini.'))
  if (!sdkPromise) {
    sdkPromise = Promise.all([import('firebase/app'), import('firebase/auth'), import('firebase/firestore/lite')])
      .then(([app, auth, fs]) => {
        const firebaseApp = app.initializeApp(firebaseConfig)
        const a = auth.getAuth(firebaseApp)
        a.languageCode = 'id'
        const db = fs.getFirestore(firebaseApp)
        // Pengembangan lokal: VITE_FIREBASE_EMULATOR=1 memakai Firebase Emulator Suite (tanpa akun sungguhan)
        if (import.meta.env?.VITE_FIREBASE_EMULATOR === '1') {
          auth.connectAuthEmulator(a, 'http://127.0.0.1:9099', { disableWarnings: true })
          fs.connectFirestoreEmulator(db, '127.0.0.1', 8080)
        }
        return { auth, fs, a, db, firebaseApp }
      })
      .catch((err) => {
        sdkPromise = null
        throw err
      })
  }
  return sdkPromise
}

/** Aplikasi Firebase yang sama dipakai oleh penilaian AI (aiLogic.js). */
export const getFirebaseApp = () => sdk().then((c) => c.firebaseApp)

const MESSAGES = {
  'auth/invalid-email': 'Format email tidak valid.',
  'auth/missing-email': 'Email wajib diisi.',
  'auth/missing-password': 'Password wajib diisi.',
  'auth/weak-password': 'Password minimal 6 karakter.',
  'auth/email-already-in-use': 'Email ini sudah terdaftar. Silakan masuk, atau pakai "Lupa password".',
  'auth/invalid-credential': 'Email atau password salah.',
  'auth/wrong-password': 'Email atau password salah.',
  'auth/user-not-found': 'Akun dengan email ini belum terdaftar.',
  'auth/user-disabled': 'Akun ini dinonaktifkan.',
  'auth/too-many-requests': 'Terlalu banyak percobaan. Tunggu beberapa menit lalu coba lagi.',
  'auth/network-request-failed': 'Tidak ada koneksi internet. Coba lagi saat online.',
  'auth/popup-blocked': 'Jendela login diblokir browser. Izinkan pop-up, atau masuk dengan email.',
  'auth/popup-closed-by-user': 'Jendela login ditutup sebelum selesai.',
  'auth/cancelled-popup-request': 'Jendela login ditutup sebelum selesai.',
  'auth/unauthorized-domain': 'Domain ini belum diizinkan di Firebase (Authentication > Settings > Authorized domains).',
  'auth/operation-not-allowed': 'Metode login ini belum diaktifkan di Firebase Console.',
  'auth/account-exists-with-different-credential': 'Email ini sudah terdaftar dengan metode login lain.',
  'auth/user-mismatch': 'Akun Google yang dipilih berbeda dengan akun yang sedang masuk.',
  'auth/requires-recent-login': 'Demi keamanan, keluar lalu masuk lagi sebelum melakukan ini.',
  'permission-denied': 'Akses data ditolak. Pastikan Firestore Security Rules sudah dipasang.',
  unavailable: 'Server tidak dapat dihubungi. Progres tetap tersimpan di perangkat dan akan dikirim nanti.',
}

/** Ubah galat Firebase menjadi pesan berbahasa Indonesia. */
export function friendlyError(err) {
  const code = err?.code?.replace(/^firestore\//, '')
  return MESSAGES[code] ?? err?.message ?? 'Terjadi kesalahan. Coba lagi.'
}

const pickUser = (u) => (u
  ? { uid: u.uid, email: u.email, name: u.displayName || '', photo: u.photoURL || '', providers: (u.providerData ?? []).map((p) => p.providerId) }
  : null)

/** Pantau status login. Mengembalikan fungsi untuk berhenti memantau. */
export function watchAuth(callback, onError) {
  let unsub = () => {}
  let stopped = false
  sdk()
    .then(({ auth, a }) => {
      if (!stopped) unsub = auth.onAuthStateChanged(a, (u) => callback(pickUser(u)))
    })
    .catch((err) => onError?.(err))
  return () => {
    stopped = true
    unsub()
  }
}

export async function signUp({ name, email, password }) {
  const { auth, a } = await sdk()
  const cred = await auth.createUserWithEmailAndPassword(a, email.trim(), password)
  if (name?.trim()) await auth.updateProfile(cred.user, { displayName: name.trim() })
  return pickUser(cred.user)
}

export async function signIn({ email, password }) {
  const { auth, a } = await sdk()
  return pickUser((await auth.signInWithEmailAndPassword(a, email.trim(), password)).user)
}

export async function signInWithGoogle() {
  const { auth, a } = await sdk()
  const provider = new auth.GoogleAuthProvider()
  provider.setCustomParameters({ prompt: 'select_account' })
  return pickUser((await auth.signInWithPopup(a, provider)).user)
}

export async function resetPassword(email) {
  const { auth, a } = await sdk()
  await auth.sendPasswordResetEmail(a, email.trim())
}

export async function signOut() {
  const { auth, a } = await sdk()
  await auth.signOut(a)
}

const userDoc = ({ fs, db }, uid) => fs.doc(db, 'users', uid)

/** Ambil data progres akun; null bila akun belum punya data. */
export async function pullState(uid) {
  const ctx = await sdk()
  const snap = await ctx.fs.getDoc(userDoc(ctx, uid))
  if (!snap.exists()) return null
  try {
    return JSON.parse(snap.data().data)
  } catch {
    return null
  }
}

/**
 * Gabungkan dan simpan dalam satu transaksi: baca data akun terbaru, gabung dengan `merge`,
 * lalu tulis hasilnya. Aman bila dua perangkat menyimpan bersamaan. Mengembalikan state gabungan.
 */
export async function syncState(uid, merge) {
  const ctx = await sdk()
  const ref = userDoc(ctx, uid)
  return ctx.fs.runTransaction(ctx.db, async (tx) => {
    const snap = await tx.get(ref)
    let remote = null
    if (snap.exists()) {
      try { remote = JSON.parse(snap.data().data) } catch { remote = null }
    }
    const merged = merge(remote)
    const data = JSON.stringify(merged)
    if (data.length > MAX_SYNC_BYTES) {
      throw Object.assign(new Error('Data progres terlalu besar untuk disinkronkan. Unduh backup di Pengaturan.'), { code: 'too-large' })
    }
    if (!snap.exists() || snap.data().data !== data) {
      tx.set(ref, { data, schema: 1, updatedAt: ctx.fs.serverTimestamp() })
    }
    return merged
  })
}

/** kind: 'aiUsage' (AI Feedback) atau 'aiChatUsage' (percakapan dengan penguji AI). */
const usageDoc = ({ fs, db }, uid, kind = 'aiUsage') => fs.doc(db, kind, uid)
const readUsage = (snap) => (snap.exists() ? { count: snap.data().count, updatedAt: snap.data().updatedAt.toDate() } : null)

async function signedInContext() {
  const ctx = await sdk()
  await ctx.a.authStateReady()
  if (!ctx.a.currentUser) throw new Error('Masuk ke akun Anda dulu untuk memakai AI.')
  return { ...ctx, uid: ctx.a.currentUser.uid }
}

/** Pemakaian AI hari ini oleh akun yang sedang masuk: { used, unlimited }. */
export async function getAiQuota(kind) {
  const ctx = await signedInContext()
  try {
    const [usage, unlimited] = await Promise.all([
      ctx.fs.getDoc(usageDoc(ctx, ctx.uid, kind)),
      ctx.fs.getDoc(ctx.fs.doc(ctx.db, 'aiUnlimited', ctx.uid)),
    ])
    return { used: usedToday(readUsage(usage)), unlimited: unlimited.exists() }
  } catch (err) {
    console.warn('[ai-quota]', err)
    throw new Error('Jatah AI akun Anda tidak bisa diperiksa. Periksa koneksi internet, lalu coba lagi.')
  }
}

/** Catat satu penilaian atau percakapan AI. Ditolak firestore.rules bila melebihi batas harian. */
export async function addAiUsage(kind) {
  const ctx = await signedInContext()
  const ref = usageDoc(ctx, ctx.uid, kind)
  await ctx.fs.runTransaction(ctx.db, async (tx) => {
    const used = usedToday(readUsage(await tx.get(ref)))
    tx.set(ref, { count: used + 1, updatedAt: ctx.fs.serverTimestamp() })
  })
}

/** Hapus data progres akun di cloud (dipakai oleh tombol hapus data akun). */
export async function deleteCloudData(uid) {
  const ctx = await sdk()
  await ctx.fs.deleteDoc(userDoc(ctx, uid))
}

/**
 * Hapus akun secara permanen: data progres di Firestore lalu akun Firebase Authentication.
 * Firebase mewajibkan login ulang sebelum menghapus akun, jadi pengguna diverifikasi dulu:
 * password untuk akun email, jendela Google untuk akun Google. Verifikasi dilakukan sebelum
 * data dihapus agar akun tidak tertinggal tanpa data bila verifikasi gagal.
 */
export async function deleteAccount({ password } = {}) {
  const ctx = await sdk()
  const { auth, a } = ctx
  const u = a.currentUser
  if (!u) throw new Error('Anda belum masuk.')
  const providers = (u.providerData ?? []).map((p) => p.providerId)
  if (providers.includes('password')) {
    if (!password) throw Object.assign(new Error('Masukkan password untuk konfirmasi.'), { code: 'auth/missing-password' })
    await auth.reauthenticateWithCredential(u, auth.EmailAuthProvider.credential(u.email, password))
  } else if (providers.includes('google.com')) {
    const provider = new auth.GoogleAuthProvider()
    provider.setCustomParameters({ prompt: 'select_account', login_hint: u.email ?? '' })
    await auth.reauthenticateWithPopup(u, provider)
  }
  await ctx.fs.deleteDoc(userDoc(ctx, u.uid))
  // Hitungan AI hari ini sengaja tidak bisa dihapus (firestore.rules). Yang tertinggal hanya angka dan
  // jam pemakaian di bawah kode acak akun, jadi penolakan itu tidak menggagalkan penghapusan akun.
  await Promise.all(['aiUsage', 'aiChatUsage'].map((kind) => ctx.fs.deleteDoc(usageDoc(ctx, u.uid, kind)).catch((err) => {
    if (err?.code !== 'permission-denied') throw err
  })))
  await auth.deleteUser(u)
}

export { isCloudConfigured }
