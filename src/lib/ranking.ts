// Ranks every place on Haywood Road by its Instagram following.
//
// Counts live in src/data/followers.json, one number per place id.
// Leave a place as null until its count is known. Places with a count
// come first, biggest following first. Places without one follow in
// road order, east to west, so the list still reads well while the
// counts are being filled in.
import shopsData from '@/data/shops.json'
import followersData from '@/data/followers.json'

/** Places at or above this many followers are marked as the road's most followed. */
export const FOLLOWER_CUTOFF = 30000

const shops = shopsData as any[]
const followers = followersData as Record<string, number | null>

export type RankedPlace = {
  shop: any
  followers: number | null
  /** 1-based rank among places that have a count, else null. */
  rank: number | null
  mostFollowed: boolean
}

export function followersOf(id: string): number | null {
  const n = followers[id]
  return typeof n === 'number' && Number.isFinite(n) && n >= 0 ? n : null
}

/** "41.2K", "1.3M", "870" */
export function formatFollowers(n: number): string {
  if (n >= 1_000_000) return `${trim(n / 1_000_000)}M`
  if (n >= 1_000) return `${trim(n / 1_000)}K`
  return String(n)
}

function trim(x: number): string {
  return x >= 100 ? Math.round(x).toString() : x.toFixed(1).replace(/\.0$/, '')
}

export function rankedPlaces(): RankedPlace[] {
  const open = shops.filter(s => s.status !== 'closed')
  // East end first: east is the larger (less negative) longitude.
  const roadOrder = (a: any, b: any) => b.coordinates[0] - a.coordinates[0]

  const counted = open
    .filter(s => followersOf(s.id) !== null)
    .sort((a, b) => (followersOf(b.id)! - followersOf(a.id)!) || roadOrder(a, b))
  const uncounted = open.filter(s => followersOf(s.id) === null).sort(roadOrder)

  return [
    ...counted.map((shop, i) => {
      const f = followersOf(shop.id)!
      return { shop, followers: f, rank: i + 1, mostFollowed: f >= FOLLOWER_CUTOFF }
    }),
    ...uncounted.map(shop => ({ shop, followers: null, rank: null, mostFollowed: false })),
  ]
}
