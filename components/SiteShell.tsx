'use client'

import { usePathname } from 'next/navigation'
import Navbar from './Navbar'
import Footer from './Footer'
import BrandStamp from './BrandStamp'
import { CartProvider } from '@/contexts/CartContext'

export default function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  if (pathname?.startsWith('/admin')) {
    return <>{children}</>
  }

  return (
    <CartProvider>
      <Navbar />
      <main className="flex-1">{children}</main>
      <BrandStamp />
      <Footer />
    </CartProvider>
  )
}
