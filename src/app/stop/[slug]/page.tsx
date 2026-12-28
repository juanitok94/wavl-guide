// /src/app/stop/[slug]/page.tsx
'use client'

import { useState, useEffect, use } from 'react'
import Link from 'next/link'
import BigNav from '@/components/BigNav'
import shopsData from '@/data/shops.json'
import layersData from '@/data/layers.json'
import triviaData from '@/data/trivia.json'
import { getStamps, addStamp, type StampRecord } from '@/lib/stamps'
import { usePhone } from '@/lib/usePhone'
import { getProgress } from '@/lib/passportApi'
import PhoneModal from '@/components/PhoneModal'
import Stamp from '@/components/Stamp'
import OpenBadge from '@/components/OpenBadge'
import { openStatus } from '@/lib/hours'
import { useNow } from '@/lib/useNow'

const shops = shopsData as any[]
const trivia = triviaData as any[]
const layers = layersData as any[]

// The guide's places in road order, east end first, for Previous / Next on guide pages.
const bestIds = new Set(shops.filter(s => s.bestOf).map(s => s.id as string))
const guideOrder = shops
  .filter(s => bestIds.has(s.id))
  .sort((a, b) => b.coordinates[0] - a.coordinates[0])

const coreStops = shops
  .filter(s => s.passportType === 'core')
  .sort((a, b) => a.passportStop - b.passportStop)

export default function StopPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params)

  const shop = shops.find(s => s.id === slug)
  const shopTrivia = trivia.find(t => t.shopId === slug)

  const { phone, savePhone, loaded: phoneLoaded } = usePhone()

  const [stamps, setStamps] = useState<StampRecord>({})
  const [stamped, setStamped] = useState(false)
  const [justStamped, setJustStamped] = useState(false)
  const now = useNow()
  const [showTrivia, setShowTrivia] = useState(false)
  const [showAnswer, setShowAnswer] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [showFullStory, setShowFullStory] = useState(false)

  useEffect(() => {
    if (!phoneLoaded) return
    const localStamps = getStamps()

    if (phone) {
      getProgress(phone).then(slugs => {
        const merged: StampRecord = { ...localStamps }
        for (const s of slugs) {
          if (!merged[s]) merged[s] = new Date().toISOString()
        }
        setStamps(merged)
        setStamped(slugs.includes(slug) || !!localStamps[slug])
        setMounted(true)
      })
    } else {
      setStamps(localStamps)
      setStamped(!!localStamps[slug])
      setMounted(true)
    }
  }, [slug, phone, phoneLoaded])

  if (!shop) {
    return (
      <main className="min-h-screen bg-[#f5f0e8] flex items-center justify-center">
        <div className="text-center px-6">
          <p className="font-serif text-2xl text-[#0d1f3c] mb-4">Stop not found</p>
          <Link
            href="/passport"
            className="inline-flex min-h-12 items-center rounded-sm bg-[#0d1f3c] px-6 font-mono text-sm
                       uppercase tracking-widest text-[#f5f0e8] shadow-[3px_3px_0_#c9a060]"
          >
            Back to Passport
          </Link>
          <Link
            href="/"
            className="mt-3 flex min-h-12 items-center justify-center rounded-sm border border-[#0d1f3c]
                       px-6 font-mono text-sm uppercase tracking-widest text-[#0d1f3c]"
          >
            Home
          </Link>
        </div>
      </main>
    )
  }

  const isCore = shop.passportType === 'core'
  // Only passport places carry a stamp. Everything else on the road is a guide entry.
  const canStamp = !!shop.stamp && (shop.passportType === 'core' || shop.passportType === 'bonus')
  const mainLayer = layers.find(l => l.id === shop.layers?.[0])

  // Prev / Next navigation for core stops
  const coreIndex = coreStops.findIndex(s => s.id === slug)
  const prevStop = coreIndex > 0 ? coreStops[coreIndex - 1] : null
  const nextStop = coreIndex < coreStops.length - 1 ? coreStops[coreIndex + 1] : null
  const guideIndex = guideOrder.findIndex(s => s.id === slug)
  const prevPlace = guideIndex > 0 ? guideOrder[guideIndex - 1] : null
  const nextPlace = guideIndex >= 0 && guideIndex < guideOrder.length - 1 ? guideOrder[guideIndex + 1] : null

  function handleStamp() {
    if (stamped) return

    const updated = addStamp(slug)
    setStamps(updated)
    setStamped(true)
    setJustStamped(true)
  }

  // Hours formatting
  const dayOrder = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']
  const dayLabels: Record<string, string> = {
    mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu',
    fri: 'Fri', sat: 'Sat', sun: 'Sun',
  }

  const storyBody: string = shop.story.body ?? ''
  const storyPreview = storyBody.slice(0, 120)
  const storyNeedsExpand = storyBody.length > 120

  return (
    <main className="min-h-screen bg-[#f5f0e8] text-[#0d1f3c]">

      {/* Phone capture modal — shown once if no cookie */}
      {/* {phoneLoaded && !phone && (
        <PhoneModal onSave={savePhone} />
      )} */}

      {/* HEADER — colored by sello */}
      <header className="border-b-4 border-[#c9a060]">
      <div
        className="px-6 pb-14 pt-8 text-center"
        style={{ backgroundColor: shop.selloColor }}
      >
        {isCore && (
          <p className="font-mono text-[11px] tracking-widest text-white/70 uppercase">
            Stop {shop.passportStop} of 10 · Haywood Road
          </p>
        )}

        {!isCore && mainLayer && (
          <p className="font-mono text-[11px] tracking-widest text-white/70 uppercase">
            {mainLayer.icon} {mainLayer.label} · Haywood Road
          </p>
        )}

        {isCore && (
          <p className="font-serif text-6xl font-black text-white/20 leading-none mt-2">
            {shop.passportStop}
          </p>
        )}

        <h1 className="font-serif text-4xl font-black text-white mt-2 leading-tight">
          {shop.name}
        </h1>

        <p className="font-mono text-xs text-white/60 mt-2">
          {shop.address}
        </p>

        {shop.story?.insiderTip && (
          <p className="font-serif italic text-sm text-white/60 mt-2">
            {shop.story.insiderTip}
          </p>
        )}
      </div>
      </header>

      <div className="max-w-lg mx-auto px-6 py-8">

        {/* STAMP BUTTON (passport places only) */}
        {canStamp && (!stamped ? (
          <button
            onClick={handleStamp}
            className="w-full py-4 bg-[#0d1f3c] text-[#f5f0e8] text-center
                       font-mono text-sm tracking-widest uppercase rounded-sm
                       shadow-[3px_3px_0_#c9a060] hover:translate-x-[-1px]
                       hover:translate-y-[-1px] hover:shadow-[4px_4px_0_#c9a060]
                       active:translate-x-[1px] active:translate-y-[1px]
                       active:shadow-[1px_1px_0_#c9a060]
                       transition-all"
          >
            Collect This Stamp
          </button>
        ) : (
          <div
            className={`
              text-center p-5 rounded-sm border-2 transition-all duration-700
              ${justStamped ? 'animate-stamp-in' : ''}
            `}
            style={{
              backgroundColor: `${shop.selloColor}15`,
              borderColor: shop.selloColor,
            }}
          >
            {/* Passport stamp, inked in the shop's colour */}
            <div className="mx-auto mb-3 flex justify-center">
              <Stamp
                shop={shop}
                stamped
                size={140}
                dateLabel={stamps[slug]
                  ? new Date(stamps[slug]).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                  : null}
              />
            </div>

            <p className="font-serif text-lg font-bold text-[#0d1f3c]">
              {shop.stamp.welcomeLine}
            </p>
            <p className="font-serif italic text-sm text-[#1a3560] mt-1 leading-relaxed">
              {shop.stamp.subLine}
            </p>

            {stamps[slug] && (
              <p className="font-mono text-[10px] text-[#1a3560] opacity-50 mt-3">
                Stamped {new Date(stamps[slug]).toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            )}
          </div>
        ))}


        {/* STORY */}
        <div className={canStamp ? 'mt-8' : ''}>
          <h2 className="font-serif text-xl font-bold text-[#0d1f3c] leading-snug">
            {shop.story.headline}
          </h2>

          <div className="relative mt-3">
            <p className="font-serif text-base text-[#0d1f3c] leading-relaxed transition-all duration-500">
              {showFullStory || !storyNeedsExpand ? storyBody : `${storyPreview}…`}
            </p>

            {!showFullStory && storyNeedsExpand && (
              <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-[#f5f0e8] to-transparent" />
            )}
          </div>

          {storyNeedsExpand && (
            <button
              onClick={() => setShowFullStory(v => !v)}
              className="mt-2 font-mono text-xs text-[#1a3560] underline underline-offset-4
                         hover:text-[#0d1f3c] transition-colors"
            >
              {showFullStory ? 'Show less' : 'Read more'}
            </button>
          )}
        </div>

        {/* INSIDER TIP */}
        {shop.story.insiderTip && (
          <div className="mt-6 p-4 bg-[#e8e2d4] border border-[#1a3560]/20 rounded-sm">
            <p className="font-mono text-[10px] tracking-widest text-[#1a3560] opacity-60 uppercase mb-1">
              Insider Tip
            </p>
            <p className="font-serif italic text-sm text-[#0d1f3c] leading-relaxed">
              {shop.story.insiderTip}
            </p>
          </div>
        )}

        {/* HOURS */}
        <div className="mt-6">
          <div className="flex items-center gap-3 mb-3">
            <p className="font-mono text-[10px] tracking-widest text-[#1a3560] opacity-60 uppercase">
              Hours
            </p>
            <div className="flex-1 border-t border-dashed border-[#1a3560] opacity-20" />
            <OpenBadge status={now ? openStatus(shop.hours, now) : null} />
          </div>

          <div className="flex flex-col gap-1">
            {dayOrder.map(day => {
              const val = shop.hours[day]
              const closed = val?.toLowerCase() === 'closed'
              const today = new Date().toLocaleDateString(
                'en-US', { weekday: 'short' }
              ).toLowerCase().slice(0, 3)
              const isToday = today === day
              return (
                <div key={day} className={`flex justify-between items-center py-1.5 px-3 rounded-sm
                  ${isToday ? 'bg-white/70 font-bold' : 'bg-white/30'}
                `}>
                  <span className={`font-mono text-xs uppercase
                    ${isToday ? 'text-[#0d1f3c]' : 'text-[#1a3560] opacity-60'}
                  `}>
                    {isToday ? '→ ' : ''}{dayLabels[day]}
                  </span>
                  <span className={`font-mono text-xs
                    ${closed ? 'text-[#b5451b] opacity-60' :
                      isToday ? 'text-[#0d1f3c]' : 'text-[#0d1f3c] opacity-80'}
                  `}>
                    {closed ? 'Closed' : val}
                  </span>
                </div>
              )
            })}
          </div>

          {shop.hours.note && (
            <p className="font-serif italic text-xs text-[#1a3560] opacity-60 mt-2">
              {shop.hours.note}
            </p>
          )}
          {shop.hoursUnconfirmed && (
            <p className="font-mono text-[10px] tracking-wider text-[#7d5f24] mt-2">
              We haven&rsquo;t rechecked these hours lately. Worth a quick call before you go.
            </p>
          )}
        </div>

        {/* PARKING */}
        {shop.story.parkingNote && (
          <p className="font-mono text-[10px] text-[#1a3560] opacity-50 mt-3">
            🅿 {shop.story.parkingNote}
          </p>
        )}

        {/* TRIVIA */}
        {shopTrivia && (
          <div className="mt-8">
            <button
              onClick={() => { setShowTrivia(!showTrivia); setShowAnswer(false) }}
              className="w-full text-left p-4 bg-white/50 border border-[#1a3560]/20
                         rounded-sm hover:bg-white/70 transition-all"
            >
              <p className="font-mono text-[10px] tracking-widest text-[#1a3560] opacity-60 uppercase mb-1">
                ☕ Local Trivia
              </p>
              <p className="font-serif text-sm font-bold text-[#0d1f3c]">
                {showTrivia ? 'Hide question' : 'Tap to reveal a question about this stop'}
              </p>
            </button>

            {showTrivia && (
              <div className="mt-3 p-4 bg-white/70 border border-[#1a3560]/20 rounded-sm">
                <p className="font-serif text-sm text-[#0d1f3c] leading-relaxed">
                  {shopTrivia.question}
                </p>
                {!showAnswer ? (
                  <button
                    onClick={() => setShowAnswer(true)}
                    className="mt-3 font-mono text-xs text-[#1a3560] underline
                               underline-offset-4 hover:text-[#0d1f3c] transition-colors"
                  >
                    Show answer
                  </button>
                ) : (
                  <div className="mt-3 pt-3 border-t border-dashed border-[#1a3560]/20">
                    <p className="font-serif italic text-sm text-[#1a3560] leading-relaxed">
                      {shopTrivia.answer}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* LINKS */}
        <div className="mt-8 flex flex-wrap gap-3">
          {shop.website && (
            <a
              href={`https://${shop.website}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-xs text-[#1a3560] underline underline-offset-4
                         hover:text-[#0d1f3c] transition-colors"
            >
              Website ↗
            </a>
          )}
          {shop.instagram && (
            <a
              href={`https://instagram.com/${shop.instagram}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-xs text-[#1a3560] underline underline-offset-4
                         hover:text-[#0d1f3c] transition-colors"
            >
              Instagram ↗
            </a>
          )}
          {shop.placeId && (
            <a
              href={`https://www.google.com/maps/place/?q=place_id:${shop.placeId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-xs text-[#1a3560] underline underline-offset-4
                         hover:text-[#0d1f3c] transition-colors"
            >
              Directions ↗
            </a>
          )}
        </div>

        {/* SHARE BUTTON */}
        <button
          onClick={() => {
            if (navigator.share) {
              navigator.share({
                title: shop.name,
                text: canStamp && stamped
                  ? `I just stamped ${shop.name} on the Haywood Road Ledger.`
                  : `${shop.name} on Haywood Road, from the Haywood Road Ledger.`,
                url: window.location.href,
              })
            } else {
              navigator.clipboard.writeText(window.location.href)
              alert('Link copied!')
            }
          }}
          className="mt-4 w-full py-3 border border-[#1a3560]/30
                     rounded-sm font-mono text-xs tracking-widest
                     uppercase text-[#1a3560] hover:bg-white/50
                     transition-all"
        >
          Share This Stop
        </button>

        {/* KEEP WALKING: neighbours on the road for guide places */}
        {!isCore && guideIndex >= 0 && (
          <div className="mt-10">
            <p className="font-mono text-[10px] tracking-widest uppercase text-[#1a3560] opacity-60 mb-2">
              Keep walking Haywood Road
            </p>
            <div className="flex gap-3">
              {prevPlace ? (
                <Link
                  href={`/stop/${prevPlace.id}`}
                  className="flex-1 min-h-[64px] p-3 bg-white/60 border border-[#1a3560]/25 rounded-sm
                             hover:bg-white/90 transition-all"
                >
                  <p className="font-mono text-[10px] text-[#1a3560] opacity-60 uppercase">← East</p>
                  <p className="font-serif text-sm font-bold text-[#0d1f3c] mt-0.5 truncate">{prevPlace.name}</p>
                </Link>
              ) : <div className="flex-1" />}
              {nextPlace ? (
                <Link
                  href={`/stop/${nextPlace.id}`}
                  className="flex-1 min-h-[64px] p-3 bg-white/60 border border-[#1a3560]/25 rounded-sm
                             hover:bg-white/90 transition-all text-right"
                >
                  <p className="font-mono text-[10px] text-[#1a3560] opacity-60 uppercase">West →</p>
                  <p className="font-serif text-sm font-bold text-[#0d1f3c] mt-0.5 truncate">{nextPlace.name}</p>
                </Link>
              ) : <div className="flex-1" />}
            </div>
          </div>
        )}

        <Link
          href="/#best"
          className="block w-full mt-6 py-4 bg-[#0d1f3c] text-[#f5f0e8] text-center font-mono text-sm
                     tracking-widest uppercase rounded-sm shadow-[3px_3px_0_#c9a060]
                     hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[4px_4px_0_#c9a060] transition-all"
        >
          The Best of Haywood
        </Link>

        {/* PREV / NEXT NAV */}
        {isCore && (
          <div className="mt-10">
            <div className="flex gap-3">
              {prevStop ? (
                <Link
                  href={`/stop/${prevStop.id}`}
                  className="flex-1 p-3 bg-white/50 border border-[#1a3560]/20 rounded-sm
                             hover:bg-white/80 transition-all text-center"
                >
                  <p className="font-mono text-[9px] text-[#1a3560] opacity-50 uppercase">
                    ← Stop {prevStop.passportStop}
                  </p>
                  <p className="font-serif text-xs font-bold text-[#0d1f3c] mt-0.5 truncate">
                    {prevStop.name}
                  </p>
                </Link>
              ) : (
                <div className="flex-1" />
              )}

              {nextStop ? (
                <Link
                  href={`/stop/${nextStop.id}`}
                  className="flex-1 p-3 bg-white/50 border border-[#1a3560]/20 rounded-sm
                             hover:bg-white/80 transition-all text-center"
                >
                  <p className="font-mono text-[9px] text-[#1a3560] opacity-50 uppercase">
                    Stop {nextStop.passportStop} →
                  </p>
                  <p className="font-serif text-xs font-bold text-[#0d1f3c] mt-0.5 truncate">
                    {nextStop.name}
                  </p>
                </Link>
              ) : (
                <Link
                  href="/passport"
                  className="flex-1 p-3 bg-[#0d1f3c] rounded-sm
                             hover:bg-[#1a3560] transition-all text-center"
                >
                  <p className="font-mono text-[9px] text-[#c9a060] opacity-70 uppercase">
                    End of the road
                  </p>
                  <p className="font-serif text-xs font-bold text-[#f5f0e8] mt-0.5">
                    View Passport →
                  </p>
                </Link>
              )}
            </div>
          </div>
        )}

      </div>

      {/* FOOTER: big buttons home, to the map and to the passport */}
      <BigNav />

      {/* Inline animation keyframes */}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes stampIn {
          0% { transform: scale(0.5) rotate(-10deg); opacity: 0; }
          60% { transform: scale(1.08) rotate(2deg); opacity: 1; }
          100% { transform: scale(1) rotate(0deg); opacity: 1; }
        }
        .animate-stamp-in {
          animation: stampIn 0.5s ease-out;
        }
      `}} />

    </main>
  )
}
