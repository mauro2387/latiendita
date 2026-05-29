'use client'

import { ShoppingBag } from 'lucide-react'
import { useCart } from '@/hooks/useCart'

export default function CartButton({ onClick }: { onClick: () => void }) {
  const { count } = useCart()

  return (
    <button
      onClick={onClick}
      aria-label="Abrir carrito"
      className="relative p-2 text-[#0c1014] hover:text-[#ee9c60] transition-colors duration-300"
    >
      <ShoppingBag size={20} />
      {count > 0 && (
        <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#ee9c60] text-white text-[0.6rem] font-sans font-bold rounded-full flex items-center justify-center leading-none">
          {count > 9 ? '9+' : count}
        </span>
      )}
    </button>
  )
}
