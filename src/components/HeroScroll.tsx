'use client'

// The one scroll-progress reader for the hero, ported from the Billy Reid road trip site: a passive listener
// batched with requestAnimationFrame. It hides the scroll arrow for good once the page moves, and only in
// browsers without CSS scroll-driven animations it drives the hero through custom properties:
//   --r  0 to 1 over the whole runway (the drift)
//   --p  0 to 1 across the headline split
//   --c  opacity of kicker and tagline
//   --h  opacity of the headline
// It does nothing when the effect is off (no html.hh-anim: reduced motion or no JS).
import { useEffect } from 'react'
import {
  HERO_COPY_FADE_START, HERO_CUE_HIDE_AT, HERO_FADE_END, HERO_HEADLINE_FADE_START,
  HERO_HOLD_END, HERO_RUNWAY_SVH, HERO_SPLIT_END,
} from './heroConfig'

const clamp01 = (n: number) => Math.min(1, Math.max(0, n))
const span = (t: number, from: number, to: number) => clamp01((t - from) / (to - from))

export default function HeroScroll() {
  useEffect(() => {
    if (!document.documentElement.classList.contains('hh-anim')) return
    const drive = !CSS.supports('animation-timeline', 'scroll()')
    const hero = document.querySelector<HTMLElement>('.hh-hero')
    if (!hero) return
    let screen = window.innerHeight
    let frame = 0
    let cueGone = false
    const update = () => {
      frame = 0
      const t = clamp01(window.scrollY / (screen * (HERO_RUNWAY_SVH / 100)))
      if (!cueGone && t > HERO_CUE_HIDE_AT) {
        cueGone = true
        hero.classList.add('hh-cue-gone')
      }
      if (!drive) {
        hero.style.setProperty('--r', t.toFixed(3))
        hero.style.setProperty('--p', span(t, HERO_HOLD_END, HERO_SPLIT_END).toFixed(3))
        hero.style.setProperty('--c', (1 - span(t, HERO_COPY_FADE_START, HERO_FADE_END)).toFixed(3))
        hero.style.setProperty('--h', (1 - span(t, HERO_HEADLINE_FADE_START, HERO_FADE_END)).toFixed(3))
      }
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }
    const resize = () => { screen = window.innerHeight; schedule() }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', resize, { passive: true })
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', resize)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])
  return null
}
