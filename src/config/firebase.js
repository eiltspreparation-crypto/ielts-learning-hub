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
