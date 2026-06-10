import type { Metadata } from 'next'
import { Toaster } from 'react-hot-toast'
import { SessionProvider } from '@/components/providers/SessionProvider'
import { Navbar } from '@/components/shared/Navbar'
import './globals.css'

export const metadata: Metadata = {
  title: 'DentalCare — Стоматологическая клиника',
  description: 'Онлайн-запись к стоматологу, выбор врача, история лечения',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body className="font-sans antialiased">
        <SessionProvider>
          <Navbar />
          <main className="min-h-[calc(100vh-4rem)]">{children}</main>
          <Toaster position="top-right" />
        </SessionProvider>
      </body>
    </html>
  )
}
