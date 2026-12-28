// Hero scroll tuning, ported from the Billy Reid road trip site. page.tsx hands these to the CSS as custom
// properties on .hh-hero, and HeroScroll.tsx (the fallback for browsers without scroll-driven animations) reads
// the same numbers. Progress runs 0 to 1 over the runway.

/** Scroll distance the hero stays pinned for, in svh. Was 110; 60 gets a visitor to the places in about half a swipe. */
export const HERO_RUNWAY_SVH = 60
/** The headline holds still until here. */
export const HERO_HOLD_END = 0.2
/** The headline halves finish easing apart here. */
export const HERO_SPLIT_END = 0.7
/** Kicker and tagline start fading here. */
export const HERO_COPY_FADE_START = 0.4
/** The headline stays fully opaque until here, then fades. */
export const HERO_HEADLINE_FADE_START = 0.6
/** The scroll arrow hides for good the first time progress passes this. */
export const HERO_CUE_HIDE_AT = 0.02
/** Everything has finished fading here. */
export const HERO_FADE_END = 0.9

export const heroCssVars = {
  '--hh-runway': `${HERO_RUNWAY_SVH}svh`,
  '--hh-hold': HERO_HOLD_END,
  '--hh-split-end': HERO_SPLIT_END,
  '--hh-copy-start': HERO_COPY_FADE_START,
  '--hh-head-start': HERO_HEADLINE_FADE_START,
  '--hh-fade-end': HERO_FADE_END,
} as Record<string, string | number>
