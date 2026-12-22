/** avatarPose.js — gerak avatar penguji: keadaan per frame (stepPose) dan penerapannya ke elemen SVG (drawPose). */
const lerp = (a, b, k) => a + (b - a) * k
const ease = (a, b, dt, speed) => lerp(a, b, 1 - Math.exp(-dt * speed))

export const newPose = () => ({ open: 0, wide: 0, smile: 0.5, blink: 0, nextBlink: 1.5, nodAt: 0, energy: 0, brow: 0, dx: 0, dy: 0, rot: 0, breath: 0 })

/** @param mode 'talk' | 'listen' | 'idle'; still = pengguna memilih gerakan minimal */
export function stepPose(p, { t, dt, mode, mouth: [open, wide], still }) {
  const talking = mode === 'talk', listening = mode === 'listen'
  p.open = ease(p.open, open, dt, open > p.open ? 26 : 17)
  p.wide = ease(p.wide, wide, dt, 14)
  p.energy = ease(p.energy, open, dt, 4)
  p.smile = ease(p.smile, talking ? 0.3 : listening ? 1 : 0.6, dt, 4)
  p.brow = ease(p.brow, talking ? Math.max(0, p.energy - 0.3) * 1.5 : listening ? 0.35 : 0, dt, 5)
  if (t > p.nextBlink) {
    const q = (t - p.nextBlink) / 0.17
    p.blink = q >= 1 ? 0 : Math.sin(q * Math.PI)
    if (q >= 1) p.nextBlink = t + 1.8 + Math.random() * 3.4
  }
  if (still) { p.dx = p.dy = p.rot = p.breath = 0; return }
  const amount = talking ? 1.7 : 1
  p.dx = (Math.sin(t * 0.7) * 2.4 + Math.sin(t * 1.63) * 1.2) * amount
  p.dy = Math.sin(t * 1.1) * 1.3 * amount + (talking ? p.energy * 4 : 0)
  p.rot = Math.sin(t * 0.53) * 0.9 * amount + (listening ? 2.2 : 0)
  p.breath = Math.sin(t * 1.5) * 1.1
  if (listening) { // mengangguk sesekali
    const q = (t - p.nodAt) / 1.1
    if (q > 0 && q < 1) p.dy += (1 - Math.cos(q * Math.PI * 2)) * 5
    if (q >= 1) p.nodAt = t + 1.4 + Math.random() * 1.8
  }
}

/** Garis wajah; jaw = seberapa jauh dagu turun. */
function facePath(jaw, extra) {
  const x = (n, side) => 200 + n * side
  return `M200 92C250 92 274 130 273 180C273 ${222 + jaw * 0.2} ${x(64 + extra, 1)} ${248 + jaw * 0.5} ${x(42 + extra * 1.6, 1)} ${270 + jaw * 0.8}`
    + `C${x(28 + extra * 1.5, 1)} ${285 + jaw} ${x(15 + extra, 1)} ${293 + jaw} 200 ${293 + jaw}`
    + `C${x(15 + extra, -1)} ${293 + jaw} ${x(28 + extra * 1.5, -1)} ${285 + jaw} ${x(42 + extra * 1.6, -1)} ${270 + jaw * 0.8}`
    + `C${x(64 + extra, -1)} ${248 + jaw * 0.5} 127 ${222 + jaw * 0.2} 127 180C126 130 150 92 200 92Z`
}

/** Terapkan pose ke SVG. Elemen yang bergerak ditandai atribut data-part. */
export function drawPose(svg, p, person) {
  const set = (part, attr, value) => svg.querySelectorAll(`[data-part="${part}"]`).forEach((el) => el.setAttribute(attr, value))
  const drop = p.open * 19
  const w = 23 + Math.max(0, p.wide) * 4 + Math.min(0, p.wide) * 8
  const corner = -p.smile * 3.5
  const lip = person.short ? 6 : 8
  const top = 1.5 - p.open * 2 // tepi dalam bibir atas
  const bottom = top + drop * 1.35 // tepi dalam bibir bawah
  const side = bottom + corner * 0.2
  set('face', 'd', facePath(drop * 0.6, person.jawWidth))
  set('cavity', 'd', `M${-w} ${corner}Q0 ${top * 2 - corner} ${w} ${corner}Q${w * 0.62} ${side} 0 ${bottom}Q${-w * 0.62} ${side} ${-w} ${corner}Z`)
  set('lip-upper', 'd', `M${-w - 2} ${corner}Q${-w * 0.45} ${-lip * 0.75} -5 ${-lip}Q0 ${3 - lip} 5 ${-lip}Q${w * 0.45} ${-lip * 0.75} ${w + 2} ${corner}Q0 ${top * 2 - corner} ${-w - 2} ${corner}Z`)
  set('lip-lower', 'd', `M${-w - 1} ${corner}Q${-w * 0.62} ${side} 0 ${bottom}Q${w * 0.62} ${side} ${w + 1} ${corner}Q${w * 0.6} ${bottom + lip + 3} 0 ${bottom + lip}Q${-w * 0.6} ${bottom + lip + 3} ${-w - 1} ${corner}Z`)
  set('seam', 'd', p.open < 0.06 ? `M${-w - 2} ${corner}Q0 ${top * 2 - corner + 1} ${w + 2} ${corner}` : '')
  set('teeth', 'd', `M${-w * 0.8} -8H${w * 0.8}V${top + 4}Q0 ${top + 7} ${-w * 0.8} ${top + 4}Z`)
  set('tongue', 'cy', bottom + 2)
  const lid = lerp(-13, 6, p.blink) * 1.75
  set('lid', 'd', `M-18 1Q0 ${lid} 18 1Q0 ${lerp(15, 9, p.blink)} -18 1Z`)
  set('lash-left', 'd', `M-20 -1Q0 ${lid} 18 1`)
  set('lash-right', 'd', `M-18 1Q0 ${lid} 20 -1`)
  set('iris', 'transform', `translate(${p.dx * 0.25} ${p.dy * 0.1 - 1})`)
  set('brows', 'transform', `translate(0 ${-p.brow * 5})`)
  set('head', 'transform', `translate(${p.dx * 0.6} ${p.dy * 0.6}) rotate(${p.rot} 200 300)`)
  set('features', 'transform', `translate(${p.dx * 0.7} ${p.dy * 0.8})`)
  set('body', 'transform', `translate(0 ${p.breath})`)
}
