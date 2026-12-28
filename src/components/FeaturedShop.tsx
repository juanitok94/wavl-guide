'use client'

// Today on Haywood: one place from the guide gets the spotlight.
// Each day starts on a new pick, and every refresh (or tap of "Next") moves to the next place,
// so every place on the road gets its turn. Starts with Neng Jr's on Dec 24, 2026.
// When the pick is closed right now, it moves on to the next place that's open, so the spotlight
// is always somewhere a visitor can walk into. If nothing is open, the day's pick stands.
import { useEffect, useState } from 'react'
import Link from 'next/link'
import shopsData from '@/data/shops.json'
import { isOpen, openStatus } from '@/lib/hours'
import OpenBadge from '@/components/OpenBadge'

const shops = shopsData as any[]

// The guide's places in road order, east end first (same order as Previous / Next on stop pages).
const pool = shops
  .filter(s => s.bestOf === true)
  .sort((a, b) => b.coordinates[0] - a.coordinates[0])

const START_DAY = '2026-12-24'
const START_ID = 'neng-jrs'
const STORAGE_KEY = 'hh-featured'

// Days since START_DAY, counted on Asheville's clock.
function dayNumber(): number {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date())
  const ms = Date.parse(`${today}T00:00:00Z`) - Date.parse(`${START_DAY}T00:00:00Z`)
  return Math.round(ms / 86_400_000)
}

const startIndex = Math.max(0, pool.findIndex(s => s.id === START_ID))
const wrap = (i: number) => ((i % pool.length) + pool.length) % pool.length

// From place i, the first one open at this moment (i itself if open), else i.
function firstOpenFrom(i: number, now: Date): number {
  for (let step = 0; step < pool.length; step++) {
    const j = wrap(i + step)
    if (isOpen(openStatus(pool[j].hours, now))) return j
  }
  return wrap(i)
}

// Visits so far today on this phone. Resets each day, so the first visit shows the day's pick.
function nextVisit(day: number): number {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
    const visit = saved && saved.day === day ? saved.visit + 1 : 0
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ day, visit }))
    return visit
  } catch {
    return 0
  }
}

export default function FeaturedShop() {
  const [index, setIndex] = useState<number | null>(null)

  useEffect(() => {
    const day = dayNumber()
    setIndex(firstOpenFrom(startIndex + day + nextVisit(day), new Date()))
  }, [])

  const showNext = () => {
    setIndex(i => (i === null ? i : firstOpenFrom(i + 1, new Date())))
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
      if (saved) localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...saved, visit: saved.visit + 1 }))
    } catch {}
  }

  const shop = index === null ? null : pool[index]

  return (
    <section aria-label="Today on Haywood" className="max-w-2xl mx-auto px-6 pt-8">
      <div
        className="relative overflow-hidden p-6 bg-white/70 border border-[#1a3560]/20 rounded-sm
                   shadow-[3px_3px_0_#c9a060] min-h-[260px]"
      >
        {shop && (
          <div className="hh-featured-in">
            <span
              className="absolute inset-y-0 left-0 w-1.5"
              style={{ backgroundColor: shop.selloColor || '#1a3560' }}
              aria-hidden
            />
            <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-[#7d5f24] mb-2">
              ✦ Today on Haywood
            </p>
            <h2 className="font-serif text-3xl font-black text-[#0d1f3c] leading-tight">{shop.name}</h2>
            <p className="font-mono text-[11px] text-[#1a3560] opacity-80 mt-1">{shop.address}</p>
            <OpenBadge status={openStatus(shop.hours, new Date())} className="mt-2" />
            {shop.story?.headline && (
              <p className="font-serif italic text-base text-[#1a3560] mt-3">{shop.story.headline}</p>
            )}
            {shop.story?.body && (
              <p className="font-serif text-base leading-relaxed text-[#0d1f3c] mt-2">{shop.story.body}</p>
            )}

            <div className="flex flex-wrap items-center gap-3 mt-5">
              <Link
                href={`/stop/${shop.id}`}
                className="inline-flex min-h-12 items-center rounded-sm bg-[#0d1f3c] px-5 font-mono text-xs
                           uppercase tracking-widest text-[#f5f0e8] shadow-[3px_3px_0_#c9a060]"
              >
                See the stop
              </Link>
              {shop.instagram && (
                <a
                  href={`https://www.instagram.com/${shop.instagram}/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center rounded-sm border border-[#0d1f3c] px-5
                             font-mono text-xs tracking-widest text-[#0d1f3c] hover:bg-[#0d1f3c]
                             hover:text-[#f5f0e8] transition-all"
                >
                  @{shop.instagram}
                </a>
              )}
              <button
                type="button"
                onClick={showNext}
                className="inline-flex min-h-12 items-center px-2 font-mono text-xs uppercase tracking-widest
                           text-[#1a3560] opacity-70 hover:opacity-100"
              >
                Next pick ›
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
