import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Amiri, Cinzel, Tajawal } from 'next/font/google'
import './globals.css'

const _cinzel = Cinzel({ subsets: ['latin'], weight: ['400', '600', '700', '900'] })
const _amiri = Amiri({ subsets: ['arabic'], weight: ['400', '700'] })
const _tajawal = Tajawal({ subsets: ['arabic'], weight: ['300', '400', '500', '700'] })

export const metadata: Metadata = {
  title: 'اكشف كارتك | قراءة الطالع',
  description: 'اكتب اسمك وخلي الكون يختارلك كارت التاروت اللي يخصك دلوقتي',
  generator: 'v0.app',
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#020204',
  userScalable: false,
  maximumScale: 1,
  viewportFit: 'cover',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ar" dir="rtl" className="bg-black">
      <body className="antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
