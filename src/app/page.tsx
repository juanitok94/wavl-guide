import Link from 'next/link'
import RoadGuide from '@/components/RoadGuide'
import shopsData from '@/data/shops.json'
import Image from 'next/image'
import HeroScroll from '@/components/HeroScroll'
import FeaturedShop from '@/components/FeaturedShop'
import OpenNowLine from '@/components/OpenNowLine'
import { heroCssVars } from '@/components/heroConfig'

const shops = shopsData as any[]

const coreStops = shops
  .filter(s => s.passportType === 'core')
  .sort((a, b) => a.passportStop - b.passportStop)

const hyggieFive = shops.filter(s => s.hygge === true)

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f5f0e8] text-[#0d1f3c]">

      {/* HERO: the scroll parallax from the Billy Reid guide. The headline splits apart, the copy fades
          and the road drifts while the frame is pinned. Static with reduced motion or no JS. */}
      <header className="hh-hero bg-[#0d1f3c] border-b-4 border-[#c9a060]" style={heroCssVars as React.CSSProperties}>
        <div className="hh-hero-frame">
          <div className="px-6 pb-6 pt-6 text-center">
            <p className="hh-hero-kicker text-[#c9a060] text-xs tracking-[0.3em] uppercase mb-3 font-mono">
              West Asheville, NC
            </p>
            <h1 aria-label="Haywood Road" className="hh-hero-h1 font-serif font-black text-[#f5f0e8]">
              <span aria-hidden="true" className="hh-hero-a">Haywood</span>
              <span aria-hidden="true" className="hh-hero-b italic text-[#c9a060]">Road</span>
            </h1>
            <div className="hh-hero-copy">
              <p className="text-[#e8c98a] text-base italic mt-4">
                The best of West Asheville, one road
              </p>
              <div className="flex items-center justify-center gap-3 mt-3 text-[#c9a060] opacity-50 text-sm" aria-hidden="true">
                <span>✦</span><span>✦</span><span>✦</span>
              </div>
              {/* The first useful thing a visitor sees: what's open right now */}
              <OpenNowLine />
            </div>
          </div>
          {/* The link-preview photo of Haywood Road, set under the title like the Naples hero */}
          <div className="hh-hero-media px-4 pb-5">
            <div className="hh-hero-photo mx-auto w-full max-w-xl rounded-sm">
              <div className="hh-hero-drift">
                <Image
                  src="/images/hero-haywood.png"
                  alt="Haywood Road from above, West Asheville"
                  fill
                  priority
                  sizes="(min-width: 640px) 576px, 100vw"
                  className="object-cover opacity-85"
                />
              </div>
            </div>
            <span className="hh-scroll-cue" aria-hidden="true">
              <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
                <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </div>
        </div>
      </header>
      <HeroScroll />

      {/* TODAY ON HAYWOOD: one place in the spotlight, new each day and each refresh */}
      <FeaturedShop />

      {/* INTRO */}
      <div className="max-w-2xl mx-auto px-6 py-10">
        <p className="font-serif text-lg leading-relaxed text-[#0d1f3c]">
          Haywood Road has carried people west for over a century,
          first as the old turnpike toward Haywood County. Today it
          holds some of the best food in the city, listening rooms and
          late-night dessert, breweries and bottle shops, record stores,
          vintage racks and ten coffee shops that each feel like their
          own place.
        </p>
        <p className="font-serif text-lg leading-relaxed text-[#0d1f3c] mt-4">
          Browse the best of the road below. Then take the passport
          and walk it: start on the east end and keep going west,
          one stamp at a time.
        </p>

        {/* CTA */}
        <Link
          href="/map"
          className="block w-full mt-8 py-4 bg-[#0d1f3c] text-[#f5f0e8] text-center
                     font-mono text-sm tracking-widest uppercase rounded-sm
                     shadow-[3px_3px_0_#c9a060] hover:translate-x-[-1px]
                     hover:translate-y-[-1px] hover:shadow-[4px_4px_0_#c9a060]
                     transition-all"
        >
          Explore the Map
        </Link>

        <Link
          href="/passport"
          className="block w-full mt-3 py-4 border border-[#0d1f3c] text-[#0d1f3c]
                     text-center font-mono text-sm tracking-widest uppercase rounded-sm
                     hover:bg-[#0d1f3c] hover:text-[#f5f0e8] transition-all"
        >
          Start Your Passport
        </Link>
      </div>

      {/* THE BEST OF HAYWOOD: every place, filter by kind, ranked by followers */}
      <RoadGuide />

      <p className="font-mono text-[10px] tracking-widest text-[#1a3560] opacity-50 uppercase text-center pb-6">
        Haywood Road · {shops.filter(s => s.bestOf).length} places · East end to west end
      </p>

      {/* THE PASSPORT WALK */}
      <div className="max-w-2xl mx-auto px-6 pb-6 pt-4">
        <div className="flex items-center gap-3 mb-2">
          <h3 className="font-serif text-2xl font-bold text-[#0d1f3c]">The Passport Walk</h3>
          <div className="flex-1 border-t border-dashed border-[#1a3560] opacity-30" />
        </div>
        <p className="font-serif italic text-sm text-[#1a3560] opacity-70 mb-5">
          Ten coffee stops, each worth a stamp.
        </p>

        {/* One list for the whole road, stop 1 to 10 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {coreStops.map(shop => (
            <Link
              key={shop.id}
              href={`/stop/${shop.id}`}
              className="flex items-center gap-3 p-4 bg-white/70 border border-[#1a3560]/20
                         rounded-sm hover:bg-white/80 hover:-translate-y-0.5
                         shadow-[0_2px_8px_rgba(13,31,60,0.08)]
                         hover:shadow-[0_4px_16px_rgba(13,31,60,0.14)]
                         transition-all duration-200 group"
            >
              <span
                className="w-9 h-9 rounded-full flex items-center justify-center
                           text-white text-xs font-mono font-bold flex-shrink-0"
                style={{ backgroundColor: shop.selloColor }}
              >
                {shop.passportStop}
              </span>
              <div className="flex-1 min-w-0">
                <p className="font-serif font-bold text-[#0d1f3c] text-base truncate">
                  {shop.name}
                </p>
                <p className="font-mono text-[11px] text-[#1a3560] opacity-80">
                  {shop.address}
                </p>
              </div>
              <span className="text-[#1a3560] text-lg opacity-40 group-hover:opacity-70 transition-all">
                ›
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* HYGGE FIVE */}
      <div className="max-w-2xl mx-auto px-6 pb-10">
        <div className="mt-6 p-6 bg-white/60 backdrop-blur-sm border border-[#1a3560]/30 rounded-sm
                        shadow-[0_2px_12px_rgba(13,31,60,0.10)]">
          <p className="font-mono text-[10px] tracking-widest text-[#0d4a6b] uppercase mb-1">
            🕯 Hidden Collection
          </p>
          <p className="font-serif text-lg font-bold text-[#0d1f3c]">
            The Hygge Five
          </p>
          <p className="font-serif italic text-sm text-[#1a3560] mt-1 leading-relaxed">
            Six rooms where time slows. One began in Prague
            in 1993. Find them all.
          </p>
          <div className="flex flex-wrap gap-2 mt-3">
            {hyggieFive.map(shop => (
              <span
                key={shop.id}
                className="text-xs font-mono px-2 py-1 rounded-sm text-white opacity-80"
                style={{ backgroundColor: shop.selloColor }}
              >
                {shop.shortName ?? shop.name.split(' ')[0]}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <div className="bg-[#0d1f3c] px-6 py-8 text-center border-t-2 border-[#c9a060]">
        <p className="font-serif italic text-[#c9a060] text-sm opacity-70 leading-relaxed">
          Made with love by a seven-year West Asheville resident.
          <br />
          These aren't just shops. They're the living room of the neighborhood.
        </p>
        <p className="font-mono text-[10px] text-[#c9a060] opacity-50 tracking-widest mt-4">
          #HaywoodHoppers · #WestAVL · #AVLLocal
        </p>
      </div>

    </main>
  )
}
