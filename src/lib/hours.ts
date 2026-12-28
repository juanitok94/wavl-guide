// "Open now" for every place in the guide, read from the hours in src/data/shops.json.
//
// Hours strings look like "8AM–2PM", "10:30AM–2AM" (runs past midnight), "8AM–1PM, 7–10PM"
// (two windows; a bare start borrows the end's AM/PM), "open 24 hours" or "Closed".
// Anything else ("by appointment", "See events", "daily") is treated as unknown: no badge is shown,
// because a wrong "Open" sends someone walking to a locked door.
//
// Time is read on Asheville's clock, so a visitor's phone set to another zone still gets it right.
// Pure functions, no React: other Walkbooks can copy this file as is (change TIME_ZONE).

export const TIME_ZONE = 'America/New_York'

/** Minutes before closing that count as "closing soon". */
export const CLOSING_SOON_MIN = 45

const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const
type Day = (typeof DAYS)[number]

export type Hours = Partial<Record<Day, string>> & { note?: string }

export type OpenState = 'open' | 'closing-soon' | 'opens-later' | 'closed' | 'unknown'

export type OpenStatus = {
  state: OpenState
  /** Short label for a badge, e.g. "Open until 6PM", "Opens 11AM", "Closed today". Empty when unknown. */
  label: string
}

/** Day of week (0 = Sunday) and minutes since midnight, on Asheville's clock. */
export function localNow(date: Date = new Date(), timeZone = TIME_ZONE): { day: number; minutes: number } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone, weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
  }).formatToParts(date)
  const get = (t: string) => parts.find(p => p.type === t)?.value ?? ''
  const day = DAYS.indexOf(get('weekday').toLowerCase().slice(0, 3) as Day)
  const hour = Number(get('hour')) % 24
  return { day: Math.max(0, day), minutes: hour * 60 + Number(get('minute')) }
}

type Window = { start: number; end: number; endText: string; startText: string }

const TIME = /^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?$/i

function toMinutes(text: string, fallbackMeridiem?: string): number | null {
  const m = text.trim().match(TIME)
  if (!m) return null
  let hour = Number(m[1])
  const minute = Number(m[2] ?? 0)
  const meridiem = (m[3] ?? fallbackMeridiem ?? '').toUpperCase()
  if (hour > 12 || minute > 59 || !meridiem) return null
  if (meridiem === 'AM' && hour === 12) hour = 0
  if (meridiem === 'PM' && hour !== 12) hour += 12
  return hour * 60 + minute
}

/**
 * Opening windows for one day's string, in minutes since that day's midnight.
 * An end at or before its start runs past midnight (end is pushed past 24:00).
 * Returns null when the string is not hours ("by appointment") and [] when closed.
 */
export function parseDay(text: string | undefined): Window[] | null {
  if (!text) return null
  const t = text.trim().toLowerCase()
  if (t === 'closed') return []
  if (t === 'open 24 hours') return [{ start: 0, end: 24 * 60, startText: '12AM', endText: '12AM' }]
  const windows: Window[] = []
  for (const piece of text.split(',')) {
    const [a, b, extra] = piece.split(/[–—-]/)
    if (a === undefined || b === undefined || extra !== undefined) return null
    const endMeridiem = b.trim().match(/(AM|PM)$/i)?.[1]
    const end = toMinutes(b)
    const start = toMinutes(a, endMeridiem)
    if (start === null || end === null) return null
    windows.push({
      start,
      end: end <= start ? end + 24 * 60 : end,
      startText: /(AM|PM)$/i.test(a.trim()) ? a.trim() : `${a.trim()}${endMeridiem ?? ''}`,
      endText: b.trim(),
    })
  }
  return windows
}

/** Where a place stands right now. */
export function openStatus(hours: Hours | undefined, date: Date = new Date()): OpenStatus {
  if (!hours) return { state: 'unknown', label: '' }
  const { day, minutes } = localNow(date)
  const today = parseDay(hours[DAYS[day]])
  const yesterday = parseDay(hours[DAYS[(day + 6) % 7]])

  // Still open from last night (e.g. 10:30AM–2AM, and it's 1 AM).
  for (const w of yesterday ?? []) {
    if (w.end > 24 * 60 && minutes < w.end - 24 * 60) return openLabel(w, w.end - 24 * 60 - minutes)
  }
  if (today === null) return { state: 'unknown', label: '' }
  for (const w of today) {
    if (minutes >= w.start && minutes < w.end) return openLabel(w, w.end - minutes)
  }
  const later = today.find(w => w.start > minutes)
  if (later) return { state: 'opens-later', label: `Opens ${later.startText}` }
  return { state: 'closed', label: today.length ? 'Closed for today' : 'Closed today' }
}

function openLabel(w: Window, minutesLeft: number): OpenStatus {
  if (w.start === 0 && w.end === 24 * 60) return { state: 'open', label: 'Open 24 hours' }
  return minutesLeft <= CLOSING_SOON_MIN
    ? { state: 'closing-soon', label: `Closing soon · ${w.endText}` }
    : { state: 'open', label: `Open until ${w.endText}` }
}

/** True when a visitor could walk in right now. */
export const isOpen = (s: OpenStatus) => s.state === 'open' || s.state === 'closing-soon'
