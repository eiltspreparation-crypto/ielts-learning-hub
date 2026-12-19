# IELTS Learning Hub

Platform belajar IELTS (Academic dan General Training) gratis, dari tingkat Beginner sampai Advanced.
Berisi materi, latihan soal dengan pembahasan, simulasi ujian berwaktu, estimasi Band Score, dan pemantauan perkembangan belajar.

## Teknologi

| Komponen | Teknologi |
| --- | --- |
| Framework | React + Vite |
| Desain | Tailwind CSS |
| Penyimpanan | LocalStorage |
| Offline | PWA (Service Worker) |
| Audio dan Speaking | Web Speech API |
| Hosting | GitHub Pages (via GitHub Actions) |

Semuanya gratis: tanpa domain, server, atau API berbayar.

## Tahap pengembangan

1. Tampilan aplikasi (Dashboard)
2. Grammar dan Vocabulary
3. Listening dan Reading
4. Writing
5. Speaking
6. Mock Test dan Scoring
7. Progress dan PWA

## Publikasi

Setiap push ke `main` otomatis di-build dan dipublikasikan ke GitHub Pages oleh
`.github/workflows/deploy.yml` di alamat:

https://eiltspreparation-crypto.github.io/ielts-learning-hub/

Catatan untuk Vite: `base` di `vite.config.js` harus `'/ielts-learning-hub/'`.

## Menjalankan secara lokal

```bash
npm install
npm run dev      # http://localhost:5173/ielts-learning-hub/
npm run build    # hasil produksi di dist/
npm run preview  # cek hasil build
npm run lint
```

## Struktur folder

```
public/            audio/, images/, icons/, manifest.json
src/components/    Navbar, Sidebar, Footer, Timer, QuestionCard, ComingSoon, BandChart
src/pages/         Dashboard, Listening, Reading, Writing, Speaking, Grammar, Vocabulary, MockTest, Progress, Settings
src/data/          bank soal, materi, dan modules.js (daftar menu/modul)
src/hooks/         useAppState (state LocalStorage yang reaktif)
src/utils/         scoring.js, storage.js, timer.js
```
