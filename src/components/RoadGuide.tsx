'use client'

// The whole of Haywood Road in one list, in the spirit of the Naples guide's
// route filter: pick a kind of place, see the best of it.
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import Link from 'next/link'
import layersData from '@/data/layers.json'
import { rankedPlaces, formatFollowers, type RankedPlace } from '@/lib/ranking'
import { isOpen, openStatus, type OpenStatus } from '@/lib/hours'
import { useNow } from '@/lib/useNow'
import OpenBadge from '@/components/OpenBadge'
import { OPEN_NOW_EVENT } from '@/components/OpenNowLine'

const layers = layersData as any[]
// The guide is a hand-picked sampling, not every business on the road.
// Set bestOf to true or false on a place in src/data/shops.json to change who makes the cut.
// Road order, east end first, the way a visitor walks it. Open places move to the top once the
// phone's clock is read. Follower counts stay on the cards (and in shops.json for funder reports).
const roadOrder = (a: RankedPlace, b: RankedPlace) => b.shop.coordinates[0] - a.shop.coordinates[0]
const places = rankedPlaces().filter(p => p.shop.bestOf === true).sort(roadOrder)

// Only offer filters that have at least one place behind them.
const countFor = (id: string) =>
  id === 'all' ? places.length : places.filter(p => p.shop.layers?.includes(id)).length

type Pill = { id: string; label: string; icon: string; count: number }
const toPill = (l: any): Pill => ({ id: l.id, label: l.label, icon: l.icon, count: countFor(l.id) })

// Primary: what people come to Haywood Road for. Secondary: shops and studios.
const PRIMARY: Pill[] = [
  { id: 'all', label: 'Everything', icon: '✦', count: countFor('all') },
  ...layers.filter(l => l.tier !== 'secondary').map(toPill).filter(p => p.count > 0),
]
const SECONDARY: Pill[] = layers.filter(l => l.tier === 'secondary').map(toPill).filter(p => p.count > 0)

const layerById = Object.fromEntries(layers.map(l => [l.id, l]))

export default function RoadGuide() {
  const [active, setActive] = useState('all')
  const [openOnly, setOpenOnly] = useState(false)
  const now = useNow()

  // The hero's "open right now" line turns this filter on.
  useEffect(() => {
    const on = () => setOpenOnly(true)
    window.addEventListener(OPEN_NOW_EVENT, on)
    return () => window.removeEventListener(OPEN_NOW_EVENT, on)
  }, [])

  // Where each place stands right now (empty until the clock is read on the phone).
  const status = useMemo(() => {
    const out = new Map<string, OpenStatus>()
    if (now) for (const p of places) out.set(p.shop.id, openStatus(p.shop.hours, now))
    return out
  }, [now])
  const openCount = places.filter(p => { const st = status.get(p.shop.id); return st ? isOpen(st) : false }).length

  const openHere = (p: RankedPlace) => { const st = status.get(p.shop.id); return st ? isOpen(st) : false }
  const shown = useMemo(() => {
    const byKind = active === 'all' ? places : places.filter(p => p.shop.layers?.includes(active))
    if (!now) return byKind
    if (openOnly) return byKind.filter(openHere)
    return [...byKind.filter(openHere), ...byKind.filter(p => !openHere(p))]
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, openOnly, now, status])
  const top = now ? shown.filter(openHere) : []
  const rest = now ? shown.filter(p => !openHere(p)) : shown

  return (
    <div id="best" className="max-w-2xl mx-auto px-6 pb-6 scroll-mt-20">
      <div className="flex items-center gap-3 mb-2">
        <h3 className="font-serif text-2xl font-bold text-[#0d1f3c]">The Best of Haywood</h3>
        <div className="flex-1 border-t border-dashed border-[#1a3560] opacity-30" />
      </div>
      <p className="font-serif italic text-sm text-[#1a3560] opacity-70 mb-5">
        A hand-picked sampling of the road, east end to west. What&rsquo;s open now comes first.
      </p>

      {/* Open now: the question a visitor standing on the road asks first */}
      <button
        type="button"
        onClick={() => setOpenOnly(o => !o)}
        aria-pressed={openOnly}
        disabled={!now}
        className={`flex w-full items-center justify-between gap-3 min-h-12 px-4 mb-3 rounded-sm border
                    font-mono text-xs tracking-widest uppercase transition-all
                    ${openOnly
                      ? 'bg-[#0d1f3c] text-[#c9a060] border-[#0d1f3c] shadow-[2px_2px_0_#c9a060]'
                      : 'bg-white/60 border-[#1a3560]/25 text-[#0d1f3c] hover:bg-white/90'}`}
      >
        <span className="inline-flex items-center gap-2">
          <span aria-hidden className="inline-block h-2 w-2 rounded-full bg-[#c9a060] hh-open-dot" />
          Open now
        </span>
        <span className={openOnly ? 'opacity-80' : 'opacity-50'}>
          {now ? `${openCount} of ${places.length}` : ''}
        </span>
      </button>
      {openOnly && (
        <p className="font-mono text-[10px] tracking-wider text-[#1a3560] opacity-60 -mt-1 mb-3">
          From each place’s posted hours. Holidays can differ.
        </p>
      )}

      {/* Category buttons: one tap shows every place of that kind */}
      <div className="grid grid-cols-3 gap-2 mb-3" role="group" aria-label="Show places by kind">
        {PRIMARY.map(pill => {
          const on = active === pill.id
          return (
            <button
              key={pill.id}
              type="button"
              onClick={() => setActive(pill.id)}
              aria-pressed={on}
              className={`flex flex-col items-center justify-center gap-1 min-h-[76px] px-1 py-2
                          rounded-sm border text-center transition-all
                          ${on
                            ? 'bg-[#0d1f3c] text-[#c9a060] border-[#0d1f3c] shadow-[2px_2px_0_#c9a060]'
                            : 'bg-white/60 border-[#1a3560]/25 text-[#0d1f3c] hover:bg-white/90'}`}
            >
              <span className="text-2xl leading-none" aria-hidden>{pill.icon}</span>
              <span className="font-mono text-[11px] leading-tight tracking-wide uppercase">{pill.label}</span>
              <span className={`font-mono text-[10px] ${on ? 'opacity-80' : 'opacity-50'}`}>{pill.count}</span>
            </button>
          )
        })}
      </div>

      {SECONDARY.length > 0 && (
        <div className="mb-6">
          <p className="font-mono text-[10px] tracking-widest uppercase text-[#1a3560] opacity-60 mb-2">
            Shops and studios
          </p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Show shops and studios">
            {SECONDARY.map(pill => {
              const on = active === pill.id
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setActive(pill.id)}
                  aria-pressed={on}
                  className={`flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-full text-xs font-mono border
                              transition-all
                              ${on
                                ? 'bg-[#0d1f3c] text-[#c9a060] border-[#0d1f3c]'
                                : 'bg-white/50 border-[#1a3560]/25 text-[#1a3560] hover:bg-white/80'}`}
                >
                  <span aria-hidden>{pill.icon}</span>
                  <span>{pill.label}</span>
                  <span className="opacity-50">{pill.count}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {shown.length === 0 && (
        <p className="font-serif italic text-base text-[#1a3560] py-6 text-center">
          Nothing of that kind is open right now.{' '}
          <button type="button" onClick={() => setOpenOnly(false)} className="inline-flex min-h-11 items-center underline underline-offset-4">
            Show them all
          </button>
        </p>
      )}

      {top.length > 0 && (
        <>
          <SectionLabel>Open now</SectionLabel>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
            {top.map(p => <PlaceCard key={p.shop.id} place={p} active={active} status={status.get(p.shop.id) ?? null} />)}
          </div>
        </>
      )}

      {rest.length > 0 && (
        <>
          {top.length > 0 && <SectionLabel>Later, or another day</SectionLabel>}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {rest.map(p => <PlaceCard key={p.shop.id} place={p} active={active} status={status.get(p.shop.id) ?? null} />)}
          </div>
        </>
      )}
    </div>
  )
}

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="font-mono text-[11px] tracking-widest text-[#1a3560] opacity-80 uppercase mb-4
                  border-l-2 border-[#c9a060]/40 pl-3">
      {children}
    </p>
  )
}

function PlaceCard({ place, active, status }: { place: RankedPlace; active: string; status: OpenStatus | null }) {
  const { shop, followers } = place
  // Show the layer the visitor filtered by, else the place's main one.
  const layer = layerById[active] ?? layerById[shop.layers?.[0]]
  const onPassport = shop.passportType === 'core' || shop.passportType === 'bonus'

  return (
    <Link
      href={`/stop/${shop.id}`}
      className="flex items-start gap-3 p-4 bg-white/70 border border-[#1a3560]/20 rounded-sm
                 shadow-[0_2px_8px_rgba(13,31,60,0.08)] hover:bg-white/80 hover:-translate-y-0.5
                 hover:shadow-[0_4px_16px_rgba(13,31,60,0.14)] transition-all duration-200 group"
    >
      <span
        className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs
                   font-mono font-bold flex-shrink-0"
        style={{ backgroundColor: shop.selloColor || '#1a3560' }}
        aria-hidden
      >
        {layer?.icon ?? '✦'}
      </span>
      <div className="flex-1 min-w-0">
        <p className="font-serif font-bold text-[#0d1f3c] text-base truncate">{shop.name}</p>
        <p className="font-mono text-[11px] text-[#1a3560] opacity-80">
          {shop.address}{layer ? ` · ${layer.label}` : ''}
        </p>
        {shop.story?.headline && (
          <p className="font-serif italic text-xs text-[#1a3560] opacity-70 mt-1 leading-relaxed line-clamp-2">
            {shop.story.headline}
          </p>
        )}
        <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 empty:hidden">
          <OpenBadge status={status} />
          {followers !== null && (
            <span className="font-mono text-[10px] tracking-wider uppercase text-[#7d5f24]">
              {formatFollowers(followers)} followers
            </span>
          )}
          {onPassport && (
            <span className="font-mono text-[10px] tracking-wider uppercase text-[#b5451b]">
              {shop.passportType === 'core' ? `Passport stop ${shop.passportStop}` : 'Bonus stamp'}
            </span>
          )}
        </div>
      </div>
      <span className="text-[#1a3560] text-lg opacity-40 group-hover:opacity-70 transition-all" aria-hidden>›</span>
    </Link>
  )
}
