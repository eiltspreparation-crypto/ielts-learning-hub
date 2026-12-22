/** mockPackages.js — memuat isi paket mock test saat dibutuhkan (satu file per paket). */
const loaders = import.meta.glob('../data/packages/p*.json', { import: 'default' })
const cache = new Map()

/** Isi paket: { id, listening, reading, writing1, writing2, speaking }. */
export function loadPackage(id) {
  if (!cache.has(id)) {
    const load = loaders[`../data/packages/p${id.replace(/^PKT-/, '')}.json`]
    const promise = load ? load() : Promise.reject(new Error(`Paket ${id} tidak ditemukan`))
    promise.catch(() => cache.delete(id)) // boleh dicoba lagi, mis. setelah koneksi kembali
    cache.set(id, promise)
  }
  return cache.get(id)
}
