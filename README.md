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

## Fitur tambahan (tetap gratis, tanpa server)

- **Penilaian guru lewat tautan** (`/review`): siswa mengirim tulisan Writing lewat tautan, guru mengisi rubrik 4 kriteria, lalu mengirim balik tautan hasil yang disimpan siswa ke Progress. Isi tulisan dan nilai ada di dalam tautan (terkompresi).
- **AI Feedback Writing**: AI bawaan Chrome desktop (Prompt API, di perangkat) atau API key Gemini milik pengguna sendiri. Key hanya disimpan di browser pengguna dan tidak ikut file backup. Hasil AI selalu berlabel estimasi.
- **Pengecek grammar** berbasis aturan: 58 aturan, masing-masing diuji dengan contoh salah/benar dan tidak memicu temuan palsu pada teks contoh aplikasi.
- **Mode ujian komputer**: highlight teks bacaan, tandai soal, bar navigasi nomor soal.
- **Keamanan data**: pengingat backup di Dashboard dan permintaan penyimpanan permanen ke browser.

## Menambahkan rekaman suara manusia untuk Listening

Bila file MP3 tidak ada, transkrip dibacakan suara browser dengan aksen berbeda per pembicara
(suara neural terbaik ada di Microsoft Edge dan Chrome desktop). Untuk memakai rekaman asli:

1. Rekam setiap part sesuai transkrip di `src/data/fulltests/listening-tN.js` (narator + pembicara, sebaiknya dengan aksen berbeda).
2. Simpan sebagai MP3 (mono, 64–96 kbps cukup) dengan nama persis seperti field `audio`, misalnya `public/audio/listening/test5-part1.mp3`.
3. Commit dan push. Aplikasi otomatis memakai MP3 bila file ada. Saat offline, MP3 tidak tersedia (sengaja tidak di-cache karena besar), jadi aplikasi kembali memakai suara browser.

Pastikan rekaman dan teks adalah karya sendiri atau berlisensi bebas, bukan salinan materi ujian resmi.
