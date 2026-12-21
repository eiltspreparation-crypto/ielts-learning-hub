/* Service worker IELTS Learning Hub (dibuat otomatis saat build, jangan diedit di dist/). */
const CACHE = 'ielts-hub-__VERSION__'
const PRECACHE = __PRECACHE__

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('ielts-hub-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  // Audio (MP3) tidak di-cache: file besar dan diminta dengan Range. Saat offline, aplikasi memakai suara browser.
  if (url.pathname.includes('/audio/')) return

  // Halaman: jaringan dulu (agar rilis baru cepat terpakai), cadangan dari cache saat offline
  // Hanya halaman aplikasi (index.html) yang menimpa cache index.html; halaman statis lain
  // (privacy.html, hapus-akun.html) disimpan dengan namanya sendiri.
  if (request.mode === 'navigate') {
    const isShell = /\/(index\.html)?$/.test(url.pathname)
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(isShell ? 'index.html' : request, copy)) }
          return res
        })
        .catch(() => caches.match(isShell ? 'index.html' : request, { ignoreSearch: true, ignoreVary: true })
          .then((hit) => hit || caches.match('index.html', { ignoreVary: true }))),
    )
    return
  }

  // Aset: cache dulu, lalu jaringan (dan simpan ke cache)
  event.respondWith(
    caches.match(request, { ignoreSearch: true, ignoreVary: true }).then((hit) => hit || fetch(request).then((res) => {
      if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(request, copy)) }
      return res
    })),
  )
})
