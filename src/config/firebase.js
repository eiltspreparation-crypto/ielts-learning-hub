/**
 * Konfigurasi Firebase (paket gratis Spark) untuk login dan sinkronisasi progres.
 *
 * Nilai-nilai ini adalah konfigurasi publik aplikasi web Firebase, BUKAN secret:
 * keamanan data dijaga oleh Firestore Security Rules (firestore.rules), yang hanya
 * mengizinkan setiap pengguna membaca dan menulis datanya sendiri.
 *
 * Isi lewat file .env.production (lihat .env.example) atau GitHub Actions Variables.
 * Bila kosong, aplikasi tetap berjalan penuh tanpa login (data hanya di perangkat).
 */
const env = import.meta.env ?? {}

export const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || '',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: env.VITE_FIREBASE_PROJECT_ID || '',
  appId: env.VITE_FIREBASE_APP_ID || '',
}

export const isCloudConfigured = () =>
  Boolean(firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId && firebaseConfig.appId)
