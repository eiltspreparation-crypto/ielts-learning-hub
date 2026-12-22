/**
 * Konfigurasi Firebase (paket gratis Spark) untuk login dan sinkronisasi progres.
 *
 * Nilai-nilai ini adalah konfigurasi publik aplikasi web Firebase, BUKAN secret:
 * keamanan data dijaga oleh Firestore Security Rules (firestore.rules), yang hanya
 * mengizinkan setiap pengguna membaca dan menulis datanya sendiri.
 *
 * Nilai bawaan di bawah adalah proyek Firebase resmi aplikasi ini (ielts-preparation-id).
 * Bisa diganti lewat .env.production (lihat .env.example) atau GitHub Actions Variables.
 * Bila semuanya kosong, aplikasi tetap berjalan penuh tanpa login (data hanya di perangkat).
 */
const env = import.meta.env ?? {}

export const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || 'AIzaSyDCamQ4Ont85mOa7f4UFP-G1-uQQ3luUQo',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || 'ielts-preparation-id.firebaseapp.com',
  projectId: env.VITE_FIREBASE_PROJECT_ID || 'ielts-preparation-id',
  appId: env.VITE_FIREBASE_APP_ID || '1:597536850380:web:4d242d5c2b3cbc541bdd69',
}

export const isCloudConfigured = () =>
  Boolean(firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId && firebaseConfig.appId)

/**
 * Penilaian AI bersama lewat Firebase AI Logic. NONAKTIF secara bawaan.
 * Sebelum diaktifkan, baca README bagian "Penilaian AI tanpa API key": ketentuan Gemini API melarang
 * pemakaian di aplikasi yang ditujukan untuk, atau mungkin dipakai oleh, pengguna di bawah 18 tahun.
 */
export const aiLogicConfig = {
  enabled: env.VITE_AI_LOGIC_ENABLED === '1',
  siteKey: env.VITE_RECAPTCHA_ENTERPRISE_KEY || '', // site key publik, bukan secret
  model: env.VITE_AI_LOGIC_MODEL || 'gemini-3.5-flash-lite',
  /**
   * Dicoba berurutan saat kuota model utama habis. Syarat: ada di paket gratis, menerima audio, dan mendukung keluaran JSON.
   * Yang paling mirip model utama lebih dulu, agar nilainya konsisten. Diperiksa Desember 2026:
   * https://ai.google.dev/pricing dan https://firebase.google.com/docs/ai-logic/models
   */
  fallbackModels: ['gemini-3.1-flash-lite', 'gemini-helium', 'gemini-3.8-flash', 'gemini-4-hydrogen'],
}

/** Model utama lalu cadangan, tanpa duplikat. */
export const sharedModels = () => [...new Set([aiLogicConfig.model, ...aiLogicConfig.fallbackModels])]

export const isAiLogicEnabled = () => aiLogicConfig.enabled && Boolean(aiLogicConfig.siteKey) && isCloudConfigured()
