// Passport stamps, ported from the Switchyards passport and redrawn for Haywood Road.
// Pure SVG with no hooks, so it renders the same on the server and the client.
// Each stop gets a frame (round, oval, entry, ticket, hex, postage) and a border (double, dotted,
// scalloped) picked from its stop number, so neighbouring stops never look alike. Ink is the
// shop's own selloColor. Unstamped stops show a pale dashed outline with the stop number.
// Everything is drawn in a 200 x 200 box and scaled to `size`.
import type { CSSProperties, ReactNode } from 'react'
import { shortNameOf } from '@/lib/names'

type Pt = [number, number]
type Frame = 'round' | 'oval' | 'entry' | 'ticket' | 'hex' | 'postage'
type Border = 'double' | 'dotted' | 'scalloped'

export type StampShop = {
  id: string
  name: string
  shortName?: string
  selloColor: string
  passportStop?: number | null
  passportType?: string
}

const FRAMES: Frame[] = ['round', 'entry', 'hex', 'oval', 'postage', 'ticket']
const BORDERS: Border[] = ['double', 'dotted', 'scalloped']
const PALE = '#a9a294'

const MONO = 'var(--font-ibm-mono), ui-monospace, monospace'
const SERIF = 'var(--font-playfair), Georgia, serif'

function hashString(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function styleFor(shop: StampShop): { frame: Frame; border: Border } {
  // Core stops 1-10 walk through the frames in order; the border changes every stop, so even two
  // stops that share a frame (1 and 7, 2 and 8...) look different. Bonus stops are hashed.
  const n = shop.passportStop ? shop.passportStop - 1 : hashString(shop.id)
  return { frame: FRAMES[n % FRAMES.length], border: BORDERS[(n + Math.floor(n / FRAMES.length)) % BORDERS.length] }
}

/* ─── Geometry ─── */

function ring(cx: number, cy: number, rx: number, ry: number, n = 96): Pt[] {
  return Array.from({ length: n }, (_, i) => {
    const a = -Math.PI / 2 + (i / n) * Math.PI * 2
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]
  })
}
function rect(x: number, y: number, w: number, h: number): Pt[] {
  return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]
}
function hexagon(cx: number, cy: number, r: number): Pt[] {
  return Array.from({ length: 6 }, (_, i) => {
    const a = (i / 6) * Math.PI * 2
    return [cx + r * Math.cos(a), cy + r * 0.92 * Math.sin(a)]
  })
}
function ticket(): Pt[] {
  const notch = (cx: number, from: number, to: number): Pt[] =>
    Array.from({ length: 13 }, (_, i) => {
      const a = ((from + ((to - from) * i) / 12) * Math.PI) / 180
      return [cx + 12 * Math.cos(a), 100 + 12 * Math.sin(a)]
    })
  return [[6, 40], [194, 40], ...notch(194, -90, -270), [194, 160], [6, 160], ...notch(6, 90, -90)]
}
function pathOf(pts: Pt[]): string {
  return `M${pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join('L')}Z`
}
function scallopOf(pts: Pt[], step = 11): string {
  const closed = [...pts, pts[0]]
  const lens = closed.slice(1).map((p, i) => Math.hypot(p[0] - closed[i][0], p[1] - closed[i][1]))
  const total = lens.reduce((a, b) => a + b, 0)
  const n = Math.max(12, Math.round(total / step))
  const seg = total / n
  const at = (dist: number): Pt => {
    let d = dist
    for (let i = 0; i < lens.length; i++) {
      if (d <= lens[i] || i === lens.length - 1) {
        const t = lens[i] === 0 ? 0 : Math.min(1, d / lens[i])
        return [closed[i][0] + (closed[i + 1][0] - closed[i][0]) * t, closed[i][1] + (closed[i + 1][1] - closed[i][1]) * t]
      }
      d -= lens[i]
    }
    return closed[0]
  }
  const r = (seg / 2).toFixed(2)
  const p0 = at(0)
  let d = `M${p0[0].toFixed(1)},${p0[1].toFixed(1)}`
  for (let k = 1; k <= n; k++) {
    const p = at(k * seg)
    d += `A${r},${r} 0 0 1 ${p[0].toFixed(1)},${p[1].toFixed(1)}`
  }
  return `${d}Z`
}

interface Spec {
  outer: Pt[]
  inner?: Pt[]
  perforation?: Pt[]
  top: { y: number; w: number }
  name: { y: number; w: number }
  bottom: { y: number; w: number }
}

const SPECS: Record<Frame, Spec> = {
  round: { outer: ring(100, 100, 90, 90), inner: ring(100, 100, 82, 82), top: { y: 56, w: 110 }, name: { y: 102, w: 138 }, bottom: { y: 150, w: 100 } },
  oval: { outer: ring(100, 100, 94, 66), inner: ring(100, 100, 87, 59), top: { y: 66, w: 120 }, name: { y: 102, w: 150 }, bottom: { y: 142, w: 110 } },
  entry: { outer: rect(8, 28, 184, 144), inner: rect(15, 35, 170, 130), top: { y: 56, w: 150 }, name: { y: 104, w: 160 }, bottom: { y: 156, w: 140 } },
  ticket: { outer: ticket(), top: { y: 66, w: 150 }, name: { y: 102, w: 156 }, bottom: { y: 144, w: 140 } },
  hex: { outer: hexagon(100, 100, 94), inner: hexagon(100, 100, 85), top: { y: 62, w: 110 }, name: { y: 102, w: 146 }, bottom: { y: 146, w: 104 } },
  postage: { perforation: rect(8, 16, 184, 168), outer: rect(22, 30, 156, 140), top: { y: 58, w: 130 }, name: { y: 104, w: 136 }, bottom: { y: 154, w: 120 } },
}

/* ─── Text ─── */

function MonoLine({ y, text, w, max, color }: { y: number; text: string; w: number; max: number; color: string }) {
  const size = Math.min(max, w / Math.max(1, text.length) / 0.62)
  return (
    <text x={100} y={y} textAnchor="middle" fill={color} fontWeight={700} fontSize={size.toFixed(2)}
          style={{ fontFamily: MONO, letterSpacing: '0.04em' }}>
      {text}
    </text>
  )
}

// The shop's name, in one line or split over two at the space nearest the middle.
function NameBlock({ y, w, name, color }: { y: number; w: number; name: string; color: string }) {
  const upper = name.toUpperCase()
  let lines = [upper]
  if (upper.length > 9 && upper.includes(' ')) {
    const mid = upper.length / 2
    let best = -1
    for (let i = 0; i < upper.length; i++) {
      if (upper[i] === ' ' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i
    }
    lines = [upper.slice(0, best), upper.slice(best + 1)]
  }
  const longest = Math.max(...lines.map(l => l.length))
  const size = Math.min(lines.length > 1 ? 26 : 32, w / Math.max(1, longest) / 0.66)
  const lineH = size * 1.02
  const first = y - ((lines.length - 1) * lineH) / 2
  return (
    <text textAnchor="middle" fill={color} fontWeight={900} fontSize={size.toFixed(2)}
          style={{ fontFamily: SERIF }} dominantBaseline="central">
      {lines.map((l, i) => (
        <tspan key={i} x={100} y={(first + i * lineH).toFixed(1)}>{l}</tspan>
      ))}
    </text>
  )
}

function outline(spec: Spec, border: Border, color: string, stamped: boolean): ReactNode[] {
  const dash = stamped ? 'none' : '5 4'
  const paths: ReactNode[] = []
  if (spec.perforation) {
    paths.push(
      <path key="perf" d={pathOf(spec.perforation)} fill="none" stroke={color} strokeWidth={stamped ? 5 : 2.5}
            strokeLinecap="round" strokeDasharray={stamped ? '0.1 9' : '5 4'} />,
    )
  }
  paths.push(
    <path key="outer" d={border === 'scalloped' ? scallopOf(spec.outer) : pathOf(spec.outer)} fill="none" stroke={color}
          strokeWidth={border === 'dotted' && stamped ? 3.6 : stamped ? 3 : 2}
          strokeLinecap="round" strokeLinejoin="round"
          strokeDasharray={border === 'dotted' && stamped ? '0.1 7' : dash} />,
  )
  if (spec.inner) {
    paths.push(
      <path key="inner" d={pathOf(spec.inner)} fill="none" stroke={color} strokeWidth={stamped ? 1.6 : 1.2}
            strokeDasharray={dash} />,
    )
  }
  return paths
}

/* ─── The stamp ─── */

export default function Stamp({
  shop,
  stamped,
  size = 96,
  animate = false,
  dateLabel,
  className = '',
}: {
  shop: StampShop
  stamped: boolean
  size?: number
  animate?: boolean
  dateLabel?: string | null
  className?: string
}) {
  const { frame, border } = styleFor(shop)
  const spec = SPECS[frame]
  const color = stamped ? shop.selloColor : PALE
  const h = hashString(shop.id)
  const tilt = stamped ? (h % 13) - 6 : 0 // -6 to +6 degrees, stable per shop
  const uid = `${shop.id}-${size}`
  const isCore = shop.passportType === 'core' && shop.passportStop
  const top = isCore ? `HAYWOOD RD · NO. ${shop.passportStop}` : 'HAYWOOD RD · BONUS'
  const bottom = stamped && dateLabel ? dateLabel.toUpperCase() : 'WEST ASHEVILLE'
  const label = `${shop.name} stamp, ${stamped ? 'collected' : 'not yet collected'}`

  return (
    <svg
      role="img"
      aria-label={label}
      width={size}
      height={size}
      viewBox="0 0 200 200"
      overflow="visible"
      className={`shrink-0 ${animate ? 'animate-stamp-in' : ''} ${className}`}
      style={{ transform: `rotate(${tilt}deg)` } as CSSProperties}
    >
      {stamped && (
        <defs>
          <filter id={`ink-${uid}`} x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves={2} seed={h % 97} result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale={2.4} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      )}
      <g opacity={stamped ? 0.92 : 1} filter={stamped ? `url(#ink-${uid})` : undefined}>
        {outline(spec, border, color, stamped)}
        {stamped ? (
          <>
            <MonoLine y={spec.top.y} text={top} w={spec.top.w} max={12} color={color} />
            <NameBlock y={spec.name.y} w={spec.name.w} name={shortNameOf(shop)} color={color} />
            <MonoLine y={spec.bottom.y} text={bottom} w={spec.bottom.w} max={10} color={color} />
          </>
        ) : (
          <text x={100} y={102} textAnchor="middle" dominantBaseline="central" fill={color} fontWeight={900}
                fontSize={isCore ? 64 : 40} style={{ fontFamily: SERIF }}>
            {isCore ? shop.passportStop : '?'}
          </text>
        )}
      </g>
    </svg>
  )
}
