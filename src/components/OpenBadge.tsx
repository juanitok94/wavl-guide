// A small "Open until 6PM" / "Opens 11AM" / "Closed today" line for a place.
// Renders nothing when the hours aren't plain times (by appointment, see events).
import type { OpenStatus } from '@/lib/hours'

const TONE: Record<OpenStatus['state'], string> = {
  'open': 'text-[#0d1f3c]',
  'closing-soon': 'text-[#7d5f24]',
  'opens-later': 'text-[#1a3560] opacity-80',
  'closed': 'text-[#b5451b]',
  'unknown': '',
}

export default function OpenBadge({ status, className = '' }: { status: OpenStatus | null; className?: string }) {
  if (!status || status.state === 'unknown') return null
  const open = status.state === 'open' || status.state === 'closing-soon'
  return (
    <span className={`inline-flex items-center gap-1.5 font-mono text-[10px] tracking-wider uppercase ${TONE[status.state]} ${className}`}>
      <span
        aria-hidden
        className={`inline-block h-1.5 w-1.5 rounded-full ${open ? 'bg-[#c9a060] hh-open-dot' : 'bg-current opacity-60'}`}
      />
      {status.label}
    </span>
  )
}
