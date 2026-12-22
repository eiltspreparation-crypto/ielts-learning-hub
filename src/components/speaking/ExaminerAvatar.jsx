import { useEffect, useId, useRef, useState } from 'react'
import { UserRound } from 'lucide-react'
import { EXAMINER_AVATARS } from '../../data/examinerAvatars'
import { useAppState } from '../../hooks/useAppState'
import { drawPose, newPose, stepPose } from '../../utils/avatarPose'
import { CLOSED, decodeMouth, mouthAt, textMouth } from '../../utils/lipSync'
import { currentSpeech } from '../../utils/speech'
import { saveSettings } from '../../utils/storage'
import { validVoice } from '../../utils/tts'

const LABEL = { talk: 'Berbicara', listen: 'Mendengarkan', idle: 'Siap' }
const BOOKS = [[318, 100, 14, '#3d6fc4'], [334, 94, 18, '#f0f5fb'], [354, 104, 12, '#88a5bf'], [368, 98, 16, '#27508f'], [386, 108, 13, '#dce8f3']]

/** Tombol tampilkan/sembunyikan avatar; pilihannya tersimpan di pengaturan. */
export function AvatarToggle() {
  const { settings } = useAppState()
  return (
    <button type="button" className="btn-ghost px-2 py-1 text-xs" onClick={() => saveSettings({ examinerAvatar: !settings.examinerAvatar })}>
      <UserRound size={14} /> {settings.examinerAvatar ? 'Sembunyikan avatar' : 'Tampilkan avatar'}
    </button>
  )
}

function Room({ id, p }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}wall`} x2="0" y2="1"><stop stopColor={p.wall[0]} /><stop offset="1" stopColor={p.wall[1]} /></linearGradient>
        <linearGradient id={`${id}sky`} x2="0" y2="1"><stop stopColor="#f4faff" /><stop offset="1" stopColor="#c4e0f7" /></linearGradient>
      </defs>
      <rect x="-60" y="30" width="520" height="420" fill={`url(#${id}wall)`} />
      {p.short ? (
        <>
          <path d="M312 62h126v10h-126zM312 168h126v10h-126z" fill="#7c94ac" />
          {BOOKS.map(([x, y, w, fill]) => <rect key={x} x={x} y={y} width={w} height={168 - y} fill={fill} />)}
          <path d="M-30 90h96v124h-96z" fill="#f7fafc" stroke="#7c94ac" strokeWidth="5" />
          <path d="M-20 190l26-40 18 22 16-26 20 44z" fill="#8fb1cc" />
        </>
      ) : (
        <>
          <rect x="-44" y="52" width="128" height="196" fill="#fff" />
          <path d="M-36 60h54v180h-54zM24 60h54v180h-54z" fill={`url(#${id}sky)`} />
          <path d="M-36 210q26-30 54-8v38h-54zM24 204q30-26 54-2v38H24z" fill="#9fc8a8" />
          <circle cx="378" cy="116" r="32" fill="#fff" stroke="#8aa6d8" strokeWidth="5" />
          <path d="M378 96v20l14 9" fill="none" stroke="#31508f" strokeWidth="4" strokeLinecap="round" />
        </>
      )}
    </>
  )
}

function Body({ p }) {
  return (
    <g data-part="body">
      <path d="M20 452C22 380 82 356 148 334L200 352 252 334C318 356 378 380 380 452Z" fill={p.suit} />
      <path d="M252 334C318 356 378 380 380 452H268Z" fill={p.suitDark} />
      <path d="M160 328L200 440 240 328Z" fill={p.shirt} />
      <path d={p.short ? 'M168 262H232V328Q222 352 200 354Q178 352 168 328Z' : 'M168 262H232V328Q222 366 200 372Q178 366 168 328Z'} fill={p.skin} />
      <path d="M168 276Q200 322 232 272V318Q204 336 168 300Z" fill={p.shade} />
      {p.short ? (
        <>
          <path d="M164 322L200 356 178 378 152 332ZM236 322L200 356 222 378 248 332Z" fill="#fff" />
          <path d="M190 356h20l5 14-6 10 9 72h-36l9-72-6-10z" fill="#2563eb" />
          <path d="M185 370h30l-6 10h-18z" fill="#1b4bb8" />
        </>
      ) : <path d="M166 322Q172 362 200 384 228 362 234 322L246 332Q236 384 200 412 164 384 154 332Z" fill="#fff" />}
      <path d="M150 330L128 366 150 378 138 390 196 452H150L104 372Z" fill={p.suit} stroke={p.suitDark} strokeWidth="2" />
      <path d="M250 330L272 366 250 378 262 390 204 452H250L296 372Z" fill={p.suitDark} />
    </g>
  )
}

function Eye({ id, p, side }) {
  const clip = `${id}eye-${side}`
  return (
    <g transform={`translate(${side === 'left' ? 165 : 235} 190)`}>
      <clipPath id={clip}><path data-part="lid" /></clipPath>
      <path d="M-19-9Q0-23 19-9" fill="none" stroke={p.shade} strokeWidth="2.2" strokeLinecap="round" />
      <g clipPath={`url(#${clip})`}>
        <rect x="-20" y="-14" width="40" height="28" fill="#fdfaf7" />
        <g data-part="iris">
          <circle r="8.6" fill={p.iris} stroke="#1c1512" strokeOpacity=".5" strokeWidth="1.6" />
          <circle r="4" fill="#120d0c" />
          <circle cx="-3" cy="-3.4" r="2.2" fill="#fff" />
        </g>
        <rect x="-20" y="-14" width="40" height="7" fill="#5a3a35" opacity=".18" />
      </g>
      <path data-part={`lash-${side}`} fill="none" stroke={p.hairDark} strokeWidth={p.short ? 2.6 : 3.6} strokeLinecap="round" />
    </g>
  )
}

function Mouth({ id, p }) {
  return (
    <g transform="translate(200 255)">
      <clipPath id={`${id}mouth`}><path data-part="cavity" /></clipPath>
      <path data-part="cavity" fill="#4a1519" />
      <g clipPath={`url(#${id}mouth)`}>
        <ellipse data-part="tongue" rx="13" ry="8" fill="#c9626a" />
        <path data-part="teeth" fill="#fffdf8" />
      </g>
      <path data-part="lip-lower" fill={p.lipLower} />
      <path data-part="lip-upper" fill={p.lipUpper} />
      <path data-part="seam" fill="none" stroke="#6d2528" strokeWidth="1.8" strokeLinecap="round" />
    </g>
  )
}

function Hair({ p }) {
  const strands = { fill: 'none', stroke: p.hairLight, strokeWidth: 5, strokeLinecap: 'round' }
  return p.short ? (
    <>
      <path d="M126 184C112 116 138 68 204 66C268 66 288 118 274 184C271 168 270 154 262 142C240 128 214 140 178 124C158 122 146 134 139 148C133 158 129 170 126 184Z" fill={p.hair} />
      <path d="M150 108Q180 76 236 86M168 116Q204 92 256 112" {...strands} />
    </>
  ) : (
    <>
      <path d="M180 82C240 62 294 100 293 172C292 216 304 250 303 296C290 312 268 304 266 284C278 246 277 208 266 180C250 150 214 140 178 114Z" fill={p.hair} />
      <path d="M182 82C134 68 106 106 107 172C108 216 96 250 97 296C110 312 132 304 134 284C122 246 123 208 134 180C140 152 158 132 178 114Z" fill={p.hair} />
      <path d="M196 92C244 92 276 128 279 178M168 92C132 104 118 140 117 184M284 210Q286 246 291 282M112 214Q112 250 107 284" {...strands} />
      <circle cx="127" cy="226" r="4.5" fill="#fff" />
    </>
  )
}

function Head({ id, p }) {
  const brow = p.short ? 160 : 157
  return (
    <g data-part="head">
      <ellipse cx="126" cy="202" rx="11" ry="19" fill={p.skin} />
      <ellipse cx="274" cy="202" rx="11" ry="19" fill={p.shade} />
      <path d="M122 194q8 6 3 18" fill="none" stroke={p.shade} strokeWidth="2.5" />
      <clipPath id={`${id}face`}><path data-part="face" /></clipPath>
      <path data-part="face" fill={p.skin} />
      <g clipPath={`url(#${id}face)`}>
        <path d="M252 90Q262 200 240 246 222 282 176 300H290V90Z" fill={p.shade} opacity=".42" />
        <ellipse cx="172" cy="140" rx="40" ry="24" fill={p.light} opacity=".6" />
        <ellipse cx="152" cy="226" rx="19" ry="12" fill={p.blush} opacity=".3" />
        <ellipse cx="246" cy="226" rx="17" ry="12" fill={p.blush} opacity=".34" />
        <path d={p.short ? 'M124 118H276V150Q240 128 200 134 150 132 124 168Z' : 'M124 100H276V196Q250 150 176 122 146 150 134 200H124Z'} fill={p.shade} opacity=".55" />
      </g>
      <g data-part="features">
        <Eye id={id} p={p} side="left" />
        <Eye id={id} p={p} side="right" />
        <path data-part="brows" d={`M145 169Q162 ${brow} 183 167M217 167Q238 ${brow} 255 169`} fill="none" stroke={p.brow} strokeWidth={p.short ? 7 : 5} strokeLinecap="round" />
        <path d="M203 188Q209 212 215 223 214 233 200 233 210 224 203 188Z" fill={p.shade} opacity=".75" />
        <path d="M187 227q-3-7 3-9M190 231q4 3 10 3t10-3M213 227q3-7-3-9" fill="none" stroke={p.shade} strokeWidth="2.4" strokeLinecap="round" />
        <path d="M197 200v18" stroke={p.light} strokeWidth="5" strokeLinecap="round" opacity=".7" />
        {p.glasses && (
          <g fill="#fff" fillOpacity=".1" stroke="#1d2433" strokeWidth="3.6">
            <rect x="139" y="173" width="51" height="37" rx="14" />
            <rect x="210" y="173" width="51" height="37" rx="14" />
            <path d="M190 187q10-6 20 0M139 186l-13-4M261 186l13-4" fill="none" />
          </g>
        )}
        <Mouth id={id} p={p} />
      </g>
      <Hair p={p} />
    </g>
  )
}

function Avatar({ person: p, listening, className }) {
  const id = useId()
  const svgRef = useRef(null)
  const listeningRef = useRef(listening)
  const [mode, setMode] = useState('idle')
  useEffect(() => { listeningRef.current = listening }, [listening])

  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)')
    const pose = newPose()
    let frame, last = 0, heardAt = -1, shown = 'idle'
    let clip = null // { blob, track } audio yang sedang diputar
    const mouthNow = (dt) => {
      const speech = currentSpeech()
      if (!speech) return null
      if (speech.text) return speech.pos == null ? null : textMouth(speech, dt)
      if (clip?.blob !== speech.blob) {
        const next = clip = { blob: speech.blob, track: [] }
        decodeMouth(speech.blob).then((track) => { next.track = track }, (err) => console.warn('[avatar]', err))
      }
      return speech.audio.paused ? null : mouthAt(clip.track, speech.audio.currentTime)
    }
    const loop = (ms) => {
      const t = ms / 1000
      const dt = Math.min(0.05, t - last)
      last = t
      const mouth = mouthNow(dt)
      if (mouth) heardAt = t
      // Jeda singkat antar kalimat tetap dianggap berbicara
      const now = mouth || (heardAt >= 0 && t - heardAt < 0.4 && !listeningRef.current) ? 'talk' : listeningRef.current ? 'listen' : 'idle'
      if (now !== shown) {
        shown = now
        setMode(now)
        if (now === 'listen') pose.nodAt = t + 0.6
      }
      stepPose(pose, { t, dt, mode: now, mouth: mouth ?? CLOSED, still: still.matches })
      drawPose(svgRef.current, pose, p)
      frame = requestAnimationFrame(loop)
    }
    drawPose(svgRef.current, pose, p)
    frame = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frame)
  }, [p])

  return (
    <figure className={`relative shrink-0 self-start overflow-hidden rounded-2xl ${className}`}>
      <svg ref={svgRef} viewBox="-60 44 520 400" className="block w-full" role="img" aria-label={`Avatar penguji ${p.name}`}>
        <Room id={id} p={p} />
        {!p.short && <g data-part="head"><path d="M200 72C118 72 98 130 101 190C103 240 82 288 94 334C120 356 150 344 158 320H242C250 344 280 356 306 334C318 288 297 240 299 190C302 130 282 72 200 72Z" fill={p.hairDark} /></g>}
        <Body p={p} />
        <Head id={id} p={p} />
      </svg>
      <figcaption className="absolute bottom-1.5 left-1.5 rounded-full bg-slate-900/90 px-2 py-0.5 text-xs font-medium text-white">{LABEL[mode]}</figcaption>
    </figure>
  )
}

/** Avatar penguji sesuai suara yang dipilih. listening = pengguna sedang menjawab. */
export default function ExaminerAvatar({ listening = false, className = '' }) {
  const { settings } = useAppState()
  if (!settings.examinerAvatar) return null
  return <Avatar person={EXAMINER_AVATARS[validVoice(settings.examinerVoice)]} listening={listening} className={className} />
}
