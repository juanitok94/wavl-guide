// The hero's picture until a Haywood Road photo is added: the road itself, drawn from the guide's own data.
// Every curated place is a dot at its real position along the road (east on the right, like the map),
// coloured by its kind of place.
import shopsData from '@/data/shops.json'
import layersData from '@/data/layers.json'
import bestOfData from '@/data/bestOf.json'

const shops = shopsData as any[]
const layers = layersData as any[]
const best = new Set((bestOfData as { ids: string[] }).ids)
const colorOf = Object.fromEntries(layers.map(l => [l.id, l.color as string]))

const W = 400
const H = 300
const roadY = (x: number) => 165 + 16 * Math.sin((x / W) * Math.PI * 2 - 0.6)

const places = shops.filter(s => best.has(s.id))
const lons = places.map(s => s.coordinates[0])
const minLon = Math.min(...lons)
const maxLon = Math.max(...lons)
const dots = places
  .sort((a, b) => a.coordinates[0] - b.coordinates[0])
  .map((s, i) => {
    const x = 24 + ((s.coordinates[0] - minLon) / (maxLon - minLon || 1)) * (W - 48)
    const side = i % 2 === 0 ? -1 : 1
    return { id: s.id, x, y: roadY(x) + side * (30 + (i % 3) * 9), color: colorOf[s.layers?.[0]] ?? '#c9a060' }
  })

const roadPath = Array.from({ length: 41 }, (_, i) => {
  const x = (i / 40) * W
  return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${roadY(x).toFixed(1)}`
}).join(' ')

export default function HeroRoad() {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="h-full w-full" role="presentation">
      <rect width={W} height={H} fill="#0d1f3c" />
      {/* soft ridgelines behind the road */}
      <path d={`M0 110 Q 70 70 140 98 T 280 86 T ${W} 92 V ${H} H 0 Z`} fill="#1a3560" opacity="0.55" />
      <path d={`M0 132 Q 90 104 180 126 T ${W} 118 V ${H} H 0 Z`} fill="#1a3560" opacity="0.8" />
      {/* the road */}
      <path d={roadPath} fill="none" stroke="#0d1f3c" strokeWidth="40" strokeLinecap="round" />
      <path d={roadPath} fill="none" stroke="#e8e2d4" strokeOpacity="0.12" strokeWidth="36" strokeLinecap="round" />
      <path d={roadPath} fill="none" stroke="#c9a060" strokeWidth="2" strokeDasharray="8 7" />
      {/* the places, with a leader to the road */}
      {dots.map(d => (
        <g key={d.id}>
          <line x1={d.x} y1={roadY(d.x)} x2={d.x} y2={d.y} stroke="#c9a060" strokeOpacity="0.35" strokeWidth="0.8" />
          <circle cx={d.x} cy={d.y} r="5" fill={d.color} stroke="#f5f0e8" strokeWidth="1.2" />
        </g>
      ))}
    </svg>
  )
}
