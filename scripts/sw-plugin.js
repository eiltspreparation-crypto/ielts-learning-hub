/**
 * Plugin Vite kecil (tanpa dependensi) yang membuat dist/sw.js setelah build.
 * - Precache: semua file hasil build kecuali audio (MP3 besar diambil dari jaringan saat online).
 * - Versi cache = hash daftar file, sehingga cache lama otomatis dibersihkan saat ada rilis baru.
 */
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

// Suara Kokoro langsung (assets/kokoro*, ort-*) hanya diambil bila pengguna mengunduhnya di Pengaturan.
// Soal dan gambar paket mock test (47+ paket) disimpan ke cache saat dibuka, bukan saat instal
const EXCLUDE = [/^audio\//, /^images\/packages\//, /^assets\/p\d{3}-/, /^assets\/(kokoro|ort-)/, /^sw\.js$/, /\.map$/]

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name)
    return statSync(full).isDirectory() ? walk(full) : [full]
  })
}

export function generateServiceWorker() {
  let outDir = 'dist'
  return {
    name: 'ielts-hub-sw',
    apply: 'build',
    configResolved(config) { outDir = config.build.outDir },
    closeBundle() {
      const files = walk(outDir)
        .map((f) => relative(outDir, f).split(sep).join('/'))
        .filter((f) => !EXCLUDE.some((re) => re.test(f)))
        .sort()
      const template = readFileSync(new URL('./sw-template.js', import.meta.url), 'utf8')
      const hash = createHash('sha256').update(template)
      for (const f of files) hash.update(f).update(readFileSync(join(outDir, f)))
      const version = hash.digest('hex').slice(0, 12)
      const sw = template.replace('__VERSION__', version).replace('__PRECACHE__', JSON.stringify(['./', ...files.filter((f) => f !== 'index.html'), 'index.html']))
      writeFileSync(join(outDir, 'sw.js'), sw)
      console.log(`[sw] sw.js dibuat: ${files.length} file di-precache, versi ${version}`)
    },
  }
}
