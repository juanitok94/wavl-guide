'use client'

// The hero's one useful line: how many places are open right now, and a tap to see them.
// It counts the guide's places (bestOf) on Asheville's clock, then asks the guide below to
// switch to "Open now" and scrolls there.
import shopsData from '@/data/shops.json'
import { isOpen, openStatus } from '@/lib/hours'
import { useNow } from '@/lib/useNow'

const places = (shopsData as any[]).filter(s => s.bestOf === true && s.status !== 'closed')

export const OPEN_NOW_EVENT = 'hh-open-now'

export default function OpenNowLine() {
  const now = useNow()
  const count = now ? places.filter(s => isOpen(openStatus(s.hours, now))).length : null

  const show = () => {
    if (count) window.dispatchEvent(new Event(OPEN_NOW_EVENT))
    document.getElementById('best')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  // Same size before and after the count arrives, so nothing jumps.
  return (
    <button
      type="button"
      onClick={show}
      disabled={count === null}
      className={`mt-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-[#c9a060]/60
                  px-4 font-mono text-xs tracking-widest uppercase text-[#e8c98a]
                  hover:bg-[#c9a060]/15 transition-colors ${count === null ? 'invisible' : ''}`}
    >
      <span aria-hidden className="inline-block h-2 w-2 rounded-full bg-[#c9a060] hh-open-dot" />
      {count === null
        ? 'Open right now'
        : count === 0
          ? 'Quiet hour on Haywood · see the road'
          : `${count} open right now · see them`}
      <span aria-hidden>›</span>
    </button>
  )
}
