/** mic.js — membuka mikrofon, memilih perangkat, dan mengukur level suara. */

/** Puncak amplitudo (0–1) di bawah ini selama merekam dianggap hening. Bicara pelan biasanya di atas 0,03. */
export const SILENT_PEAK = 0.01
export const isSilent = (peak) => peak !== null && peak < SILENT_PEAK

const MIC_ERROR = {
  NotAllowedError: 'Izin mikrofon ditolak. Izinkan mikrofon untuk situs ini di pengaturan browser, lalu coba lagi.',
  NotFoundError: 'Mikrofon tidak ditemukan. Sebagian headset tidak punya mikrofon, jadi coba lepas headset lalu rekam ulang.',
  NotReadableError: 'Mikrofon sedang dipakai aplikasi lain. Tutup panggilan atau aplikasi perekam, lalu coba lagi.',
}
export const micErrorText = (name) => MIC_ERROR[name] ?? 'Mikrofon tidak bisa dipakai. Periksa izin mikrofon di browser, atau lanjut berlatih tanpa rekaman.'

/** Mikrofon pilihan pengguna, berlaku sampai halaman ditutup. */
let preferredId = null
export const setPreferredMic = (id) => { preferredId = id || null }

/** Buka mikrofon pilihan. Bila perangkat itu sudah dicabut, pakai mikrofon bawaan. */
export async function openMic(media = navigator.mediaDevices) {
  if (preferredId) {
    try {
      return await media.getUserMedia({ audio: { deviceId: { exact: preferredId } } })
    } catch (err) {
      if (err.name !== 'OverconstrainedError' && err.name !== 'NotFoundError') throw err
      preferredId = null
    }
  }
  return media.getUserMedia({ audio: true })
}

/** Daftar mikrofon. Namanya baru tersedia setelah izin diberikan. */
export async function listMics() {
  try {
    return (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'audioinput' && d.deviceId && d.label)
  } catch { return [] }
}

/**
 * Ukur level suara sebuah stream. onLevel(level) dipanggil berkala dengan nilai 0–1.
 * peak() mengembalikan puncak sejauh ini, atau null bila level tidak bisa diukur.
 */
export function watchLevel(stream, onLevel) {
  let ctx = null
  try { ctx = new AudioContext() } catch { return { peak: () => null, stop: () => {} } }
  const analyser = ctx.createAnalyser()
  analyser.fftSize = 2048
  ctx.createMediaStreamSource(stream).connect(analyser)
  ctx.resume().catch(() => {})
  const buf = new Float32Array(analyser.fftSize)
  let peak = null
  const id = setInterval(() => {
    if (ctx.state !== 'running') return
    analyser.getFloatTimeDomainData(buf)
    const now = buf.reduce((m, v) => Math.max(m, Math.abs(v)), 0)
    peak = Math.max(peak ?? 0, now)
    onLevel?.(now)
  }, 40)
  return { peak: () => peak, stop: () => { clearInterval(id); ctx.close().catch(() => {}) } }
}
