import type { Metadata } from 'next'
import SiteNav from '@/components/SiteNav'
import { Analytics } from '@vercel/analytics/next'
import { Playfair_Display, Crimson_Pro, IBM_Plex_Mono } from 'next/font/google'
import './globals.css'

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
})

const crimson = Crimson_Pro({
  subsets: ['latin'],
  weight: ['300', '400', '600'],
  style: ['normal', 'italic'],
  variable: '--font-crimson',
  display: 'swap',
})

const ibmMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-ibm-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Haywood Road Ledger — The Best of West Asheville',
  description: 'The best of Haywood Road, West Asheville NC: food, bars, books, vintage, tattoos and a ten-stamp coffee passport. One road. Walk it.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Turns the hero parallax on before first paint, unless the visitor prefers reduced motion. */}
        <script
          dangerouslySetInnerHTML={{
            __html: "if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('hh-anim')",
          }}
        />
      </head>
      <body className={`${playfair.variable} ${crimson.variable} ${ibmMono.variable}`}>
        <SiteNav />
        {children}
        {/* Cookie-free visit counter (Vercel Web Analytics): no cookies, no personal data. */}
        <Analytics />
      </body>
    </html>
  )
}