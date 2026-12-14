import Link from 'next/link'
import shopsData from '@/data/shops.json'
import layersData from '@/data/layers.json'

const shops = shopsData as any[]
const layers = layersData as any[]

const coreStops = shops
  .filter(s => s.passportType === 'core')
  .sort((a, b) => a.passportStop - b.passportStop)

const hyggieFive = shops.filter(s => s.hygge === true)

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f5f0e8] text-[#0d1f3c]">

      {/* HEADER */}
      <div className="bg-[#0d1f3c] px-6 py-10 text-center border-b-4 border-[#c9a060]">
        <p className="text-[#c9a060] text-xs tracking-[0.3em] uppercase mb-2 font-mono">
           West Asheville, NC
        </p>
        <h1 className="font-serif text-5xl font-black text-[#f5f0e8] leading-none">
          Haywood Road
        </h1>
        <h2 className="font-serif text-4xl italic text-[#c9a060] leading-none mt-1">
          Ledger
        </h2>
        <p className="text-[#c9a060] text-sm italic mt-3 opacity-70">
          Along Haywood Road
        </p>
        <div className="flex items-center justify-center gap-3 mt-4 text-[#c9a060] opacity-50 text-sm">
          <span>☕</span><span>✦</span><span>☕</span>
        </div>
      </div>

      {/* INTRO */}
      <div className="max-w-2xl mx-auto px-6 py-10">
        <p className="font-serif text-lg leading-relaxed text-[#0d1f3c]">
          Haywood Road has carried people west for over a century,
          first as the old turnpike toward Haywood County. Today it
          holds ten coffee shops that each feel like their own place.
        </p>
        <p className="font-serif text-lg leading-relaxed text-[#0d1f3c] mt-4">
          This passport is a way to walk it. Start on the east
          end and keep going. After I-240 it gets quieter. That's
          where the road opens up.
        </p>

        {/* CTA */}
        <Link
          href="/passport"
          className="block w-full mt-8 py-4 bg-[#0d1f3c] text-[#f5f0e8] text-center
                     font-mono text-sm tracking-widest uppercase rounded-sm
                     shadow-[3px_3px_0_#c9a060] hover:translate-x-[-1px]
                     hover:translate-y-[-1px] hover:shadow-[4px_4px_0_#c9a060]
                     transition-all"
        >
          Start Your Passport
        </Link>

        <Link
          href="/map"
          className="block w-full mt-3 py-4 border border-[#0d1f3c] text-[#0d1f3c]
                     text-center font-mono text-sm tracking-widest uppercase rounded-sm
                     hover:bg-[#0d1f3c] hover:text-[#f5f0e8] transition-all"
        >
          Explore the Map
        </Link>
      </div>

      {/* THE ROUTE */}
      <div className="max-w-2xl mx-auto px-6 pb-6">
        <div className="flex items-center gap-3 mb-6">
          <h3 className="font-serif text-2xl font-bold text-[#0d1f3c]">The Route</h3>
          <div className="flex-1 border-t border-dashed border-[#1a3560] opacity-30" />
        </div>

        {/* East Haywood stops */}
        <p className="font-mono text-[11px] tracking-widest text-[#1a3560] opacity-80 uppercase mb-4 border-l-2 border-[#c9a060]/40 pl-3">
          East Haywood
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
          {coreStops.filter(s => s.zone === 'north').map(shop => (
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

        {/* West Haywood stops */}
        <p className="font-mono text-[11px] tracking-widest text-[#1a3560] opacity-80 uppercase mb-4 border-l-2 border-[#c9a060]/40 pl-3">
          West Haywood
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {coreStops.filter(s => s.zone === 'south').map(shop => (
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
            Five rooms where time slows. One began in Prague
            in 1993. Find all five.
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
          These aren't just coffee shops — they're the living room of the neighborhood.
        </p>
        <p className="font-mono text-[10px] text-[#c9a060] opacity-50 tracking-widest mt-4">
          #HaywoodHoppers · #WestAVLCoffee · #AVLLocal
        </p>
      </div>

    </main>
  )
}
