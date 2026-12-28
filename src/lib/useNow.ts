'use client'

import { useEffect, useState } from 'react'

/**
 * The current time, on the client only. Null during the server render and the first paint,
 * so "open now" never disagrees with the HTML the server sent. Refreshes every minute.
 */
export function useNow(): Date | null {
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    setNow(new Date())
    const id = window.setInterval(() => setNow(new Date()), 60_000)
    return () => window.clearInterval(id)
  }, [])
  return now
}
