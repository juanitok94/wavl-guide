import Link from 'next/link'

// Big, plainly labelled buttons to the three places a walker needs: Home, the Map and the Passport.
// Used at the bottom of every page so nobody has to hunt for a tiny "back" link.
// Pass the page you're on as `here` and its button is left out.
type Place = 'home' | 'map' | 'passport'

const PLACES: { id: Place; href: string; label: string; icon: string }[] = [
  { id: 'home', href: '/', label: 'Home', icon: 'M4 11l8-7 8 7M6 9.5V20h4.5v-5.5h3V20H18V9.5' },
  { id: 'map', href: '/map', label: 'The Map', icon: 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14' },
  { id: 'passport', href: '/passport', label: 'My Passport', icon: 'M6 3h11a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6zM6 3v18M12 9a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z' },
]

export default function BigNav({ here }: { here?: Place }) {
  const shown = PLACES.filter(p => p.id !== here)
  return (
    <nav aria-label="Go to" className="bg-[#0d1f3c] border-t-2 border-[#c9a060] px-4 py-6">
      <div className={`mx-auto grid max-w-2xl gap-3 ${shown.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
        {shown.map(p => (
          <Link
            key={p.id}
            href={p.href}
            className="flex min-h-16 flex-col items-center justify-center gap-1.5 rounded-sm border-2
                       border-[#c9a060] px-2 py-3 text-center font-mono text-xs uppercase tracking-widest
                       text-[#f5f0e8] transition-colors hover:bg-[#c9a060] hover:text-[#0d1f3c]
                       active:bg-[#c9a060] active:text-[#0d1f3c]"
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
              <path d={p.icon} fill="none" stroke="currentColor" strokeWidth="2"
                    strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {p.label}
          </Link>
        ))}
      </div>
    </nav>
  )
}
