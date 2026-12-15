// A standout feature for The Hop, Asheville's oldest ice creamery.
// Locations are from The Hop's own site (hopicecreamnc.com), checked Dec 15, 2026.
import Link from 'next/link'

const LOCATIONS = [
  { name: 'The Hop West', address: '721 Haywood Rd', note: 'Scoop shop on Haywood Road', onHaywood: true, href: '/stop/the-hop-west' },
  { name: 'The Creamery', address: '167 Haywood Rd', note: 'Where the ice cream is made', onHaywood: true },
  { name: 'North Asheville', address: '640 Merrimon Ave', note: 'The original café' },
  { name: 'Downtown', address: '56 Patton Ave', note: 'In the S&W Building' },
  { name: 'Black Mountain', address: '114 Cherry St', note: 'Black Mountain, NC' },
]

export default function HopFeature() {
  return (
    <section className="max-w-2xl mx-auto px-6 pb-10" aria-labelledby="hop-feature">
      <div className="bg-[#0d1f3c] border-2 border-[#c9a060] rounded-sm p-6 shadow-[4px_4px_0_#c9a060]">
        <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-[#c9a060]">
          Featured · Since 1978
        </p>
        <h3 id="hop-feature" className="font-serif text-4xl font-black text-[#f5f0e8] leading-none mt-2">
          The Hop <span aria-hidden>🍦</span>
        </h3>
        <p className="font-serif text-base text-[#e8c98a] leading-relaxed mt-3">
          Asheville&apos;s oldest ice creamery makes every scoop itself, dairy and vegan,
          with house-made waffle cones. Two of its stops are on Haywood Road,
          including the creamery where it all gets made.
        </p>

        <ul className="mt-5 space-y-2">
          {LOCATIONS.map(loc => {
            const inner = (
              <>
                <span
                  className={`w-2.5 h-2.5 rounded-full flex-shrink-0 mt-1.5
                              ${loc.onHaywood ? 'bg-[#c9a060]' : 'border border-[#c9a060]/60'}`}
                  aria-hidden
                />
                <span className="flex-1 min-w-0">
                  <span className="block font-serif font-bold text-[#f5f0e8]">{loc.name}</span>
                  <span className="block font-mono text-[11px] text-[#e8c98a] opacity-80">
                    {loc.address} · {loc.note}
                  </span>
                </span>
                {loc.onHaywood && (
                  <span className="font-mono text-[9px] tracking-widest uppercase text-[#c9a060] mt-1">
                    Haywood Rd
                  </span>
                )}
              </>
            )
            return (
              <li key={loc.name}>
                {loc.href ? (
                  <Link href={loc.href} className="flex items-start gap-3 py-1 hover:opacity-90">{inner}</Link>
                ) : (
                  <div className="flex items-start gap-3 py-1">{inner}</div>
                )}
              </li>
            )
          })}
        </ul>

        <Link
          href="/stop/the-hop-west"
          className="block w-full mt-6 py-3.5 bg-[#c9a060] text-[#0d1f3c] text-center font-mono text-sm
                     tracking-widest uppercase rounded-sm hover:bg-[#e8c98a] transition-all"
        >
          Visit The Hop West
        </Link>
        <p className="font-serif italic text-xs text-[#e8c98a] opacity-70 text-center mt-3">
          The Hop West carries a bonus stamp for your passport.
        </p>
      </div>
    </section>
  )
}
