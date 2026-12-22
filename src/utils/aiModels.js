/**
 * aiModels.js — urutan model AI kuota bersama dan perpindahan otomatis ke model cadangan.
 * Kuota gratis Gemini dihitung per proyek untuk setiap model, jadi model lain masih bisa dipakai saat kuota satu model habis.
 */
const MINUTE = 60_000
const blocked = new Map() // model → { until, kind }, hanya di memori agar pulih saat halaman dimuat ulang

export const clearBlockedModels = () => blocked.clear()

/** 'day' | 'minute' | 'other' bila err adalah galat kuota (429), selain itu null. */
export function quotaKind(err) {
  const msg = String(err?.message ?? '')
  if (statusOf(err) !== 429 && !/quota|RESOURCE_EXHAUSTED/i.test(msg)) return null
  if (/PerDay/i.test(msg)) return 'day'
  return /PerMinute/i.test(msg) ? 'minute' : 'other'
}

const statusOf = (err) => err?.customErrorData?.status ?? Number(String(err?.message ?? '').match(/\[(\d{3})\b/)?.[1])

/** Jam (WIB) saat kuota harian Google kembali, yaitu tengah malam waktu Pasifik: 14 atau 15 tergantung musim. */
export function dailyResetHourWib(now = new Date()) {
  const pacific = Number(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', hour: 'numeric', hourCycle: 'h23' }).format(now))
  return ((now.getUTCHours() - pacific + 24) % 24) + 7
}

function quotaError(kinds) {
  const when = kinds.every((k) => k === 'day')
    ? `Kuota gratis harian AI sedang habis dan kembali sekitar pukul ${dailyResetHourWib()}.00 WIB.`
    : kinds.includes('minute')
      ? 'Kuota gratis AI sedang penuh karena banyak dipakai. Coba lagi sekitar satu menit lagi.'
      : 'Kuota gratis AI sedang habis. Coba lagi nanti.'
  return Object.assign(new Error(`${when} Kuota ini dipakai bersama semua pengguna. Agar tidak bergantung padanya, pakai API key Gemini gratis milik Anda sendiri.`), { code: 'quota' })
}

/**
 * Jalankan call(model) pada model pertama yang masih bisa dipakai.
 * Pindah model hanya bila kuotanya habis, layanannya sibuk (5xx), atau modelnya tidak tersedia; galat lain langsung diteruskan.
 */
export async function withModelFallback(models, call, { signal, now = Date.now } = {}) {
  const kinds = []
  let lastError
  for (const [i, model] of models.entries()) {
    const block = blocked.get(model)
    if (block?.until > now()) { if (block.kind) kinds.push(block.kind); continue }
    try {
      return { result: await call(model), model }
    } catch (err) {
      if (err.name === 'AbortError' || signal?.aborted) throw err
      const status = statusOf(err)
      const kind = quotaKind(err)
      if (kind) {
        kinds.push(kind)
        const retrySec = Number(String(err.message).match(/"retryDelay":"(\d+)/)?.[1]) || 60
        blocked.set(model, { kind, until: now() + (kind === 'day' ? 60 * MINUTE : Math.min(retrySec * 1000, 5 * MINUTE)) })
      } else if (status === 404) {
        blocked.set(model, { until: now() + 60 * MINUTE })
      } else if (!(status >= 500 || (status === 400 && i > 0))) { // 400 pada model utama berarti permintaannya yang salah
        throw err
      }
      lastError = err
      console.warn(`[ai] ${model} tidak bisa dipakai (${kind ? `kuota: ${kind}` : status}), mencoba model berikutnya`)
    }
  }
  if (kinds.length) throw quotaError(kinds)
  if (statusOf(lastError) >= 500) throw new Error('Layanan AI Google sedang sibuk. Coba lagi beberapa menit lagi.')
  throw lastError ?? new Error('Model AI sedang tidak tersedia. Coba lagi nanti.')
}
