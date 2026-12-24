'use client'

// Sticky top bar for every page, borrowed from the Switchyards passport: big Back and Home buttons on
// the left (the wordmark on the homepage) and a menu button on the right, all 48px tap targets. The menu panel lists every page, with the
// stamp count beside "My Passport". It closes on a link tap, the X, a tap outside, or Escape;
// focus moves into the panel on open and back to the button on close.

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import shopsData from '@/data/shops.json'
import { getStamps, STAMPS_CHANGED } from '@/lib/stamps'

const CORE_IDS = (shopsData as { id: string; passportType?: string }[])
  .filter(s => s.passportType === 'core')
  .map(s => s.id)

const LINKS = [
  { href: '/', label: 'Home' },
  { href: '/map', label: 'The Map' },
  { href: '/passport', label: 'My Passport' },
]

// Stamp count straight from this device's storage. A number, so the snapshot is stable.
function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange)
  window.addEventListener('focus', onChange)
  window.addEventListener(STAMPS_CHANGED, onChange)
  return () => {
    window.removeEventListener('storage', onChange)
    window.removeEventListener('focus', onChange)
    window.removeEventListener(STAMPS_CHANGED, onChange)
  }
}
function coreCount() {
  const stamps = getStamps()
  return CORE_IDS.filter(id => stamps[id]).length
}
function useCoreCount() {
  return useSyncExternalStore(subscribe, coreCount, () => 0)
}

// Counts route changes inside the app, so Back knows whether there is a page of ours to return to.
// The nav lives in the root layout, so it stays mounted while the visitor moves between pages.
let inAppNavs = 0

export default function SiteNav() {
  const pathname = usePathname()
  const isHome = pathname === '/'
  const firstPath = useRef(pathname)
  useEffect(() => {
    if (pathname !== firstPath.current) inAppNavs += 1
  }, [pathname])

  return (
    <div className="sticky top-0 z-50 border-b border-[#c9a060]/40 bg-[#0d1f3c] shadow-[0_2px_8px_rgba(13,31,60,0.25)]">
      <nav aria-label="Main" className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-3 py-1.5">
        {isHome ? (
          <Link href="/" className="flex min-h-12 items-center font-serif text-lg font-black text-[#f5f0e8]">
            Haywood Road <span className="ml-1.5 italic font-normal text-[#c9a060]">Ledger</span>
          </Link>
        ) : (
          <div className="flex items-center gap-2">
            <BackButton />
            <HomeButton />
          </div>
        )}
        <SiteMenu />
      </nav>
    </div>
  )
}

// Big, plainly labelled Back. Goes to the previous page in the app, or home if the visitor
// landed here from outside (a shared link, a QR code).
function BackButton() {
  const router = useRouter()
  return (
    <button
      type="button"
      onClick={() => (inAppNavs > 0 ? router.back() : router.push('/'))}
      className="flex min-h-12 items-center gap-2 rounded-full border-2 border-[#c9a060] px-4
                 font-mono text-sm uppercase tracking-widest text-[#f5f0e8] transition-colors
                 hover:bg-[#c9a060] hover:text-[#0d1f3c] active:bg-[#c9a060] active:text-[#0d1f3c]"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.2"
              strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      Back
    </button>
  )
}

// Home is always one tap away, never hidden in the menu.
function HomeButton() {
  return (
    <Link
      href="/"
      className="flex min-h-12 items-center gap-2 rounded-full bg-[#c9a060] px-4
                 font-mono text-sm uppercase tracking-widest text-[#0d1f3c] transition-colors
                 hover:bg-[#e8c98a] active:bg-[#e8c98a]"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <path d="M4 11l8-7 8 7M6 9.5V20h4.5v-5.5h3V20H18V9.5" fill="none" stroke="currentColor" strokeWidth="2.2"
              strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      Home
    </Link>
  )
}

function SiteMenu() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const button = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const returnFocus = useRef(true)
  const wasOpen = useRef(false)
  const count = useCoreCount()

  function close(focusButton = true) {
    returnFocus.current = focusButton
    setOpen(false)
  }

  useEffect(() => {
    if (!open) {
      if (wasOpen.current && returnFocus.current) button.current?.focus({ preventScroll: true })
      wasOpen.current = false
      return
    }
    wasOpen.current = true
    returnFocus.current = true
    const root = panel.current
    root?.querySelector<HTMLElement>('a, button')?.focus()

    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false)
        return
      }
      // Keep Tab inside the panel while it is open.
      if (e.key !== 'Tab' || !root) return
      const items = [...root.querySelectorAll<HTMLElement>('a, button')]
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  const current = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href))

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-label="Menu"
        aria-expanded={open}
        aria-controls="site-menu"
        onClick={() => setOpen(true)}
        className="flex min-h-12 min-w-12 flex-col items-center justify-center gap-0.5 py-1
                   font-mono text-[#f5f0e8] transition-colors hover:text-[#c9a060] active:text-[#c9a060]"
      >
        <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
          <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <span className="text-[11px] uppercase leading-none tracking-widest">Menu</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-[60]" onClick={() => close()}>
          <div className="absolute inset-0 bg-[#0d1f3c]/40" aria-hidden="true" />
          <div
            ref={panel}
            id="site-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            onClick={e => e.stopPropagation()}
            className="absolute right-2 top-2 w-64 max-w-[calc(100vw-1rem)] rounded-sm border border-[#c9a060]/40
                       bg-[#0d1f3c] p-2 text-left text-[#f5f0e8] shadow-[0_8px_24px_rgba(0,0,0,0.35)]"
          >
            <div className="flex justify-end">
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => close()}
                className="flex h-12 w-12 items-center justify-center text-[#f5f0e8] transition-colors hover:text-[#c9a060]"
              >
                <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            </div>
            <nav aria-label="Site">
              <ul>
                {LINKS.map(l => {
                  const here = current(l.href)
                  return (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        aria-current={here ? 'page' : undefined}
                        onClick={() => close(false)}
                        className={`flex min-h-12 items-center justify-between gap-3 rounded-sm px-3 font-mono text-sm
                                    uppercase tracking-widest transition-colors ${
                                      here ? 'bg-[#f5f0e8] text-[#0d1f3c]' : 'text-[#f5f0e8] hover:bg-[#f5f0e8]/10'
                                    }`}
                      >
                        {l.label}
                        {l.href === '/passport' && (
                          <span
                            className={`text-xs normal-case tracking-normal ${
                              here ? 'text-[#7d5f24]' : 'text-[#c9a060]'
                            }`}
                          >
                            {count} of {CORE_IDS.length}
                          </span>
                        )}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </nav>
          </div>
        </div>
      )}
    </>
  )
}
