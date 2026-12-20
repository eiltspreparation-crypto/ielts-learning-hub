/** highlight.js — utilitas rentang highlight teks bacaan (mode ujian komputer). */

/** Gabungkan rentang [start, end] yang bertumpuk/bersebelahan. */
export function mergeRanges(ranges) {
  const sorted = [...ranges].filter(([s, e]) => e > s).sort((a, b) => a[0] - b[0])
  const out = []
  for (const r of sorted) {
    const last = out.at(-1)
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1])
    else out.push([...r])
  }
  return out
}

/** Pecah teks menjadi segmen biasa / ditandai sesuai rentang highlight. */
export function segmentText(text, ranges = []) {
  const segs = []
  let pos = 0
  for (const [s, e] of mergeRanges(ranges)) {
    if (s > pos) segs.push({ text: text.slice(pos, s), start: pos })
    segs.push({ text: text.slice(s, e), start: s, mark: true })
    pos = e
  }
  if (pos < text.length) segs.push({ text: text.slice(pos), start: pos })
  return segs
}
