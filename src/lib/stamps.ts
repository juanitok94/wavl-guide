// /src/lib/stamps.ts
// localStorage wrapper for passport stamp state.
// Stamps are stored as { [shopId]: ISO timestamp }.

const STORAGE_KEY = 'haywood-hoppers-stamps'

export type StampRecord = Record<string, string> // shopId → ISO date

// Fired on window after a stamp is added or removed, so the menu's count updates at once.
export const STAMPS_CHANGED = 'hopper-stamps-changed'

function announce() {
  try {
    window.dispatchEvent(new Event(STAMPS_CHANGED))
  } catch {}
}

export function getStamps(): StampRecord {
  if (typeof window === 'undefined') return {}
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

export function addStamp(shopId: string): StampRecord {
  const stamps = getStamps()
  if (!stamps[shopId]) {
    stamps[shopId] = new Date().toISOString()
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stamps))
    announce()
  }
  return stamps
}

export function removeStamp(shopId: string): StampRecord {
  const stamps = getStamps()
  delete stamps[shopId]
  localStorage.setItem(STORAGE_KEY, JSON.stringify(stamps))
  announce()
  return stamps
}

export function clearAllStamps(): void {
  localStorage.removeItem(STORAGE_KEY)
  announce()
}

export function isStamped(shopId: string): boolean {
  return !!getStamps()[shopId]
}

export function stampCount(): number {
  return Object.keys(getStamps()).length
}
