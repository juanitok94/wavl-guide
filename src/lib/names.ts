// Short names for tight spots (map labels, stamps). A shop's own shortName wins; otherwise the
// generic tail ("Coffee House", "Coffee Bar", "Coffee") comes off, so "Izzy's Coffee House" reads "Izzy's".
const TAILS = [' Coffee Roasters', ' Coffee House', ' Coffee Bar', ' Coffee']

export function shortNameOf(shop: { name: string; shortName?: string }): string {
  if (shop.shortName) return shop.shortName
  for (const t of TAILS) {
    if (shop.name.endsWith(t) && shop.name.length > t.length) return shop.name.slice(0, -t.length)
  }
  return shop.name
}
