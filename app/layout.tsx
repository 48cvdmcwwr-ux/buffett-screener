import type { Metadata } from 'next'
import localFont from 'next/font/local'
import './globals.css'
import Disclaimer from '@/components/Disclaimer'

const geistSans = localFont({
  src: './fonts/GeistVF.woff',
  variable: '--font-geist-sans',
  weight: '100 900',
})
const geistMono = localFont({
  src: './fonts/GeistMonoVF.woff',
  variable: '--font-geist-mono',
  weight: '100 900',
})

export const metadata: Metadata = {
  title: 'Buffett Screener',
  description: 'Score US stocks against Warren Buffett\'s 8 value-investing criteria.',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-white text-gray-900 min-h-screen flex flex-col`}>
        <nav className="border-b border-gray-200 bg-white sticky top-0 z-10">
          <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
            <a href="/" className="font-semibold text-gray-900 hover:text-blue-600 transition-colors">
              Buffett Screener
            </a>
            <div className="flex items-center gap-6 text-sm">
              <a href="/screen" className="text-gray-600 hover:text-gray-900 transition-colors">Screener</a>
              <a href="/watchlist" className="text-gray-600 hover:text-gray-900 transition-colors">Watchlist</a>
            </div>
          </div>
        </nav>
        <div className="flex-1">{children}</div>
        <Disclaimer />
      </body>
    </html>
  )
}
