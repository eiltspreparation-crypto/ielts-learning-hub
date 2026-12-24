# IELTS Learning Hub

Platform belajar IELTS (Academic dan General Training) gratis, dari tingkat Beginner sampai Advanced.
Berisi materi, latihan soal dengan pembahasan, simulasi ujian berwaktu, estimasi Band Score, dan pemantauan perkembangan belajar.

## Teknologi

| Komponen | Teknologi |
| --- | --- |
| Framework | React + Vite |
| Desain | Tailwind CSS |
| Penyimpanan | LocalStorage (selalu) + Cloud Firestore bila login |
| Akun | Firebase Authentication: email/password dan Google (paket gratis Spark) |
| Offline | PWA (Service Worker) |
| Audio dan Speaking | Suara AI Kokoro (audio jadi), Web Speech API |
| Hosting | GitHub Pages (via GitHub Actions) |

Semuanya gratis: tanpa domain, server, atau API berbayar.

## Tahap pengembangan

1. Tampilan aplikasi (Dashboard)
2. Materi dasar Basic IELTS (32 unit) dan flashcard kosakata
3. Listening dan Reading
4. Writing
5. Speaking
6. Mock Test dan Scoring
7. Progress dan PWA

## Publikasi

Setiap push ke `main` otomatis di-build dan dipublikasikan ke GitHub Pages oleh
`.github/workflows/deploy.yml` di alamat:

https://ielts-preparation-id.github.io/ielts-learning-hub/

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
src/pages/         Dashboard, Listening, Reading, Writing, Speaking, Course (Basic IELTS), Vocabulary, MockTest, Progress, Settings
src/data/          bank soal, materi, dan modules.js (daftar menu/modul)
src/data/packages/ paket mock test, satu JSON per paket (dibuat oleh scripts/import-packages.mjs)
src/hooks/         useAppState (state LocalStorage yang reaktif)
src/utils/         scoring.js, storage.js, timer.js
```

## Fitur tambahan (tetap gratis, tanpa server)

- **Penilaian guru lewat tautan** (`/review`): siswa mengirim jawaban Writing atau Speaking (latihan maupun mock test) lewat tautan, guru mengisi rubrik 4 kriteria, lalu mengirim balik tautan hasil. Isi jawaban dan nilai ada di dalam tautan (terkompresi). Rekaman Speaking diunduh sebagai satu file WAV dan dikirim terpisah.
- **Sumber nilai** (`src/utils/assessment.js`): nilai guru menggantikan penilaian mandiri untuk jawaban yang sama dan didahulukan selama 30 hari. Setiap band Writing/Speaking berlabel asalnya. Band Writing menggabungkan Task 1 dan Task 2 (Task 2 berbobot dua kali).
- **Cek kesesuaian topik** (`src/utils/topicMatch.js`): mencocokkan kata kunci soal dan sinonimnya. Jawaban yang jelas melenceng membatasi Task Achievement/Response di 4 dan Fluency & Coherence di 5. Cek ini tidak memahami isi.
- **Checklist berbukti**: setiap poin penilaian diri butuh kalimat atau jawaban sebagai bukti, dibandingkan dengan contoh jawaban.
- **AI Feedback Writing dan Speaking** (Speaking dari transkrip, atau dari rekaman suara termasuk Pronunciation bila memakai Gemini dan pengguna menyetujuinya; pilihan Gemini hanya untuk 18+; di Android transkrip dibuat dari rekaman karena browser tidak bisa merekam dan mengenali suara bersamaan): AI bawaan Chrome desktop (Prompt API, di perangkat) atau API key Gemini milik pengguna sendiri. Key hanya disimpan di browser pengguna dan tidak ikut file backup. Hasil AI selalu berlabel estimasi.
- **Pengecek grammar** berbasis aturan: 58 aturan, masing-masing diuji dengan contoh salah/benar dan tidak memicu temuan palsu pada teks contoh aplikasi.
- **Mode ujian komputer**: highlight teks bacaan, tandai soal, bar navigasi nomor soal.
- **Keamanan data**: pengingat backup di Dashboard dan permintaan penyimpanan permanen ke browser.
- **Latihan bisa dilanjutkan**: tes Listening/Reading (`src/utils/testSession.js`) dan rekaman Speaking (`src/utils/speakingSession.js`, IndexedDB, maksimal 24 jam) disimpan di perangkat bila halaman tertutup.

## Login dan sinkronisasi progres (gratis, opsional)

Semua orang bisa daftar dan masuk di menu **Akun** dengan email/password atau akun Google. Progres disimpan di akun
dan bisa dilanjutkan di perangkat lain. Tanpa login, aplikasi tetap berjalan penuh dengan LocalStorage.

- Data per pengguna ada di Firestore `users/{uid}`; `firestore.rules` hanya mengizinkan pemilik akun membaca/menulis datanya.
- Progres perangkat dan akun digabung otomatis (riwayat tanpa duplikat, item terbaru menang, reset dihormati).
- Offline: perubahan ditandai menunggu dan dikirim saat online. Keluar di komputer bersama menghapus progres dari perangkat itu.
- Konfigurasi Firebase bersifat publik (bukan secret) dan diisi lewat GitHub Actions Variables
  `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`
  (atau `.env.production` lokal, lihat `.env.example`). Bila kosong, menu Akun menampilkan "Login belum diaktifkan".

- **Hapus akun**: menu Akun > Hapus akun (verifikasi password atau akun Google) menghapus dokumen `users/{uid}`, hitungan AI hari sebelumnya,
  akun Firebase, dan progres di perangkat. Panduan web untuk Google Play ada di `public/hapus-akun.html`.
- **Kebijakan privasi**: `public/privacy.html` (URL publik untuk Google Play:
  https://ielts-preparation-id.github.io/ielts-learning-hub/privacy.html).

### Menyiapkan Firebase (sekali saja, tanpa kartu kredit)

1. Buka https://console.firebase.google.com, **Create a project** (Google Analytics boleh dimatikan). Paket Spark gratis.
2. **Build > Authentication > Get started**. Di tab Sign-in method aktifkan **Email/Password** dan **Google**.
3. **Authentication > Settings > Authorized domains**: tambahkan `ielts-preparation-id.github.io`.
4. **Build > Firestore Database > Create database** (mode production, lokasi `asia-southeast2` Jakarta). Di tab **Rules**, tempel isi `firestore.rules` lalu **Publish**.
5. **Project settings > General > Your apps > Web (</>)**, daftarkan aplikasi web, lalu salin `apiKey`, `authDomain`, `projectId`, `appId`.
6. Di GitHub: **Settings > Secrets and variables > Actions > Variables**, buat empat variable di atas, lalu jalankan ulang workflow *Deploy to GitHub Pages*.

## Penilaian AI tanpa API key (Firebase AI Logic, nonaktif secara bawaan)

> **Jangan aktifkan bila aplikasi dipakai pengguna di bawah 18 tahun.** [Ketentuan Gemini API](https://ai.google.dev/gemini-api/terms)
> melarang pemakaian di aplikasi yang ditujukan untuk, atau mungkin dipakai oleh, pengguna di bawah 18 tahun.
> Aplikasi ini ditetapkan untuk 18 tahun ke atas (`public/privacy.html` bagian 8); target usia di Google Play harus sama.
> Centang usia di aplikasi hanya pengaman tambahan dan tidak menghapus larangan itu. Di layanan gratis, isi jawaban bisa dibaca peninjau Google.

Kuota gratis dipakai bersama semua pengguna; aplikasi mewajibkan login dan membatasi 3 kali per hari per akun
(`src/utils/aiQuota.js`, dijaga `firestore.rules`). Tanpa server, batas ini masih bisa dilewati orang yang paham teknis, misalnya dengan memanggil layanan AI langsung atau membuat banyak akun.
Setiap kali `firestore.rules` berubah, tempel isinya di Firebase Console > Firestore > **Rules** dan **Publish** sebelum menerbitkan aplikasi.
Agar sebuah akun tanpa batas: salin **User UID** di Authentication > Users, lalu di Firestore > Data buat koleksi `aiUnlimited` dengan Document ID = UID itu (isi field bebas, misalnya `aktif: true`). Jangan hubungkan proyek ke akun billing bila ingin tetap gratis.

1. Firebase Console > **AI Services > AI Logic > Get started**, pilih **Gemini Developer API**, selesaikan panduannya (App Check ikut diaktifkan).
2. Google Cloud Console > **Fraud Defense (reCAPTCHA)**: aktifkan API-nya, buat key jenis **Web** untuk domain `ielts-preparation-id.github.io`, tanpa opsi *checkbox challenge*. Salin site key.
3. Firebase Console > **Security > App Check > Apps**: daftarkan aplikasi web dengan site key itu. Di tab **APIs**, pastikan **Firebase AI Logic** berstatus *Enforced*.
4. GitHub > **Settings > Secrets and variables > Actions > Variables**: `VITE_AI_LOGIC_ENABLED` = `1` dan `VITE_RECAPTCHA_ENTERPRISE_KEY` = site key. `VITE_AI_LOGIC_MODEL` opsional (bawaan `gemini-3.5-flash-lite`).
   Kuota gratis dihitung per model, jadi saat model utama habis aplikasi pindah ke `fallbackModels` di `src/config/firebase.js` (logikanya di `src/utils/aiModels.js`).
5. Jalankan ulang workflow *Deploy to GitHub Pages*.

Untuk mematikan, hapus `VITE_AI_LOGIC_ENABLED` dan jalankan ulang workflow.

### Uji lokal dengan Firebase Emulator

```bash
npx firebase-tools emulators:start --only auth,firestore --project demo-ielts
VITE_FIREBASE_API_KEY=demo VITE_FIREBASE_AUTH_DOMAIN=demo-ielts.firebaseapp.com VITE_FIREBASE_PROJECT_ID=demo-ielts \
VITE_FIREBASE_APP_ID=1:1:web:1 VITE_FIREBASE_EMULATOR=1 npm run dev
```

## Materi Basic IELTS

Naskah sumber ada di `content/basic-ielts.md` dan naskah rekaman di `content/basic-ielts-tracks.json`. Setelah mengubahnya, jalankan:

```bash
node scripts/import-course.mjs   # membuat ulang src/data/course/ dan src/data/vocabulary.js
npm test
```

Rekaman: simpan MP3 di `public/audio/course/` dengan nama `track-<unit>-<nomor>.mp3`, misalnya Track 7.1 menjadi `track-7-1.mp3`.
Aplikasi langsung memakainya. Selama file belum ada, naskahnya dibacakan suara browser. Daftar 36 track ada di `content/basic-ielts-tracks.json`.

## Suara AI penguji dan kosakata

Pertanyaan Speaking, cue card, dan kosakata memakai suara [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (lisensi Apache 2.0):
Isabella (British) dan Michael (Amerika). Audionya sudah dibuat dan disimpan di `public/audio/tts/`, jadi tidak ada biaya atau kuota.
Audio yang pernah diputar tersimpan untuk offline; bila belum ada, aplikasi memakai suara browser.

Percakapan dengan penguji AI (Speaking) memakai Gemini, 1 percakapan sehari per akun (`src/utils/aiChat.js`, `aiChatUsage` di `firestore.rules`).
Tanggapannya dibacakan suara browser; di Pengaturan pengguna bisa mengunduh Kokoro (sekitar 92 MB, dari Hugging Face) agar suaranya sama dengan penguji.

Avatar penguji (`src/components/speaking/ExaminerAvatar.jsx`) hanya tampil di Speaking dan bisa disembunyikan. Tokohnya rekaan dan digambar dengan SVG.
Gerak mulutnya (`src/utils/lipSync.js`) mengikuti bunyi audio Kokoro; untuk suara browser, ditebak dari teks karena bunyinya tidak bisa dibaca.

Setelah mengubah atau menambah soal Speaking atau kosakata, jalankan `scripts/generate-tts.py` (petunjuk ada di file itu).
Hanya audio yang teksnya baru yang dibuat. `npm test` gagal bila ada audio yang belum dibuat.

## Menambahkan rekaman suara manusia untuk Listening

Bila file MP3 tidak ada, transkrip dibacakan suara browser dengan aksen berbeda per pembicara
(suara neural terbaik ada di Microsoft Edge dan Chrome desktop). Untuk memakai rekaman asli:

1. Rekam setiap part sesuai transkrip di `src/data/fulltests/listening-tN.js` (narator + pembicara, sebaiknya dengan aksen berbeda).
2. Simpan sebagai MP3 (mono, 64–96 kbps cukup) dengan nama persis seperti field `audio`, misalnya `public/audio/listening/test5-part1.mp3`.
3. Commit dan push. Aplikasi otomatis memakai MP3 bila file ada. Saat offline, MP3 tidak tersedia (sengaja tidak di-cache karena besar), jadi aplikasi kembali memakai suara browser.

Pastikan rekaman dan teks adalah karya sendiri atau berlisensi bebas, bukan salinan materi ujian resmi.

## Menambahkan paket mock test

Mock Test memakai 47 paket Academic (`PKT-001` sampai `PKT-047`). Setiap paket berisi 40 soal Listening, 40 soal Reading,
Writing Task 1 dan 2, serta Speaking Part 1 sampai 3, dan baru diunduh saat dibuka. Untuk menambah paket:

1. Kumpulkan JSON **semua** paket, termasuk yang lama, dalam satu folder dengan nama `001.json`, `002.json`, dan seterusnya. Daftar paket dibuat ulang dari isi folder itu.
2. Jalankan `node scripts/import-packages.mjs <folder>`.
3. Simpan gambar Task 1 sebagai `public/images/packages/pNNN-task1.png` dan denah Listening (bila ada) sebagai `pNNN-map.png`.
4. Jalankan `scripts/package-audio.sh <rekaman.mp3> <nomor paket> <part>` untuk keempat part (butuh ffmpeg).
5. Jalankan `npm test`. Tes gagal bila ada soal, kunci, gambar, atau audio yang kurang.

Menu Mock Test hanya tampil untuk tipe ujian di `MOCK_EXAM_TYPES` (`src/data/modules.js`). Saat paket General Training sudah ada,
tambahkan `'general'` di sana; importer juga perlu disesuaikan karena saat ini menandai semua paket sebagai Academic.
