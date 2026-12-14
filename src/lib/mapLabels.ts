// Spreads the numbered stops on the map so no two pins or names overlap, the way the Bourbon guide
// nudges its pins: each stop keeps a tick at its true spot on the road, and its pin sits in a row
// above or below the road, slid sideways just enough to clear its neighbours, with a leader line
// back to the tick. Pure function, no browser APIs.

export type LabelIn = { id: string; x: number } // x = true position, 0-100 (% of the map width)
export type LabelOut = { id: string; x0: number; x: number; row: 'above' | 'below' }

// gap = the smallest distance between two pins in one row, in % of the map width.
export function spreadLabels(items: LabelIn[], gap: number): LabelOut[] {
  const sorted = [...items].sort((a, b) => a.x - b.x)
  // Alternate rows in road order, so neighbours on the road never share a row.
  const rows: Record<'above' | 'below', LabelOut[]> = { above: [], below: [] }
  sorted.forEach((it, i) => {
    const row = i % 2 === 0 ? 'above' : 'below'
    rows[row].push({ id: it.id, x0: it.x, x: it.x, row })
  })
  for (const row of Object.values(rows)) spreadRow(row, gap)
  return [...rows.above, ...rows.below]
}

function spreadRow(row: LabelOut[], gap: number) {
  const n = row.length
  if (n === 0) return
  const lo = gap / 2
  const hi = 100 - gap / 2
  // If the row can't fit at this gap, shrink the gap to what fits.
  const g = n > 1 ? Math.min(gap, (hi - lo) / (n - 1)) : gap
  for (const p of row) p.x = Math.min(hi, Math.max(lo, p.x))
  // Push overlapping neighbours apart, half each way, until nothing overlaps.
  for (let pass = 0; pass < 200; pass++) {
    let moved = false
    for (let i = 1; i < n; i++) {
      const deficit = g - (row[i].x - row[i - 1].x)
      if (deficit > 0.001) {
        row[i - 1].x -= deficit / 2
        row[i].x += deficit / 2
        moved = true
      }
    }
    for (const p of row) p.x = Math.min(hi, Math.max(lo, p.x))
    if (!moved) break
  }
  // The edges can leave a squeeze: one sweep each way settles it.
  for (let i = 1; i < n; i++) row[i].x = Math.max(row[i].x, row[i - 1].x + g)
  row[n - 1].x = Math.min(row[n - 1].x, hi)
  for (let i = n - 2; i >= 0; i--) row[i].x = Math.min(row[i].x, row[i + 1].x - g)
}
