'use client'

import Image from 'next/image'
import { Minus, Plus, X } from 'lucide-react'
import { useCart, type SelectedOption } from '@/contexts/CartContext'

interface CartItemProps {
  id: string
  quantity: number
  product: {
    id: string
    name: string
    price: number
    image_url: string | null
    slug: string
  }
  variant?: {
    id: string
    name: string
    price: number
  } | null
  selectedOptions?: SelectedOption[] | null
}

export default function CartItem({ id, quantity, product, variant, selectedOptions }: CartItemProps) {
  const { updateQty, removeItem } = useCart()
  const isTemp = id.startsWith('temp-')
  const basePrice = variant?.price ?? product.price
  const optionsExtra = (selectedOptions ?? []).reduce(
    (sum, o) => sum + (Number(o.extra_price) || 0),
    0,
  )
  const effectivePrice = basePrice + optionsExtra

  const handleRemove = () => {
    if (isTemp) return
    removeItem(id)
  }

  const handleQty = (delta: number) => {
    if (isTemp) return
    updateQty(id, quantity + delta)
  }

  return (
    <div className={`flex gap-4 py-4 border-b border-[#ebcda8]/30 transition-opacity ${isTemp ? 'opacity-60' : ''}`}>
      <div className="relative w-20 h-24 flex-shrink-0 rounded-sm overflow-hidden bg-[#fceee5]">
        {product.image_url ? (
          <Image src={product.image_url} alt={product.name} fill className="object-cover" />
        ) : (
          <div className="w-full h-full bg-[#ebcda8]/30" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <h4 className="font-serif text-sm text-[#0c1014] leading-snug mb-0.5 truncate">
          {product.name}
        </h4>
        {variant && (
          <p className="font-sans text-xs text-[#a79f99] mb-1">{variant.name}</p>
        )}
        {selectedOptions && selectedOptions.length > 0 && (
          <ul className="font-sans text-[0.7rem] text-[#a79f99] mb-1 space-y-0.5">
            {selectedOptions.map((opt) => (
              <li key={`${opt.option_id}-${opt.value_id}`}>
                <span className="text-[#665e57]">{opt.option_name}:</span> {opt.value_name}
                {opt.extra_price > 0 && (
                  <span className="text-[#ee9c60]"> (+${opt.extra_price.toLocaleString('es-UY')})</span>
                )}
              </li>
            ))}
          </ul>
        )}
        <p className="font-sans text-xs text-[#665e57] font-medium mb-3">
          ${effectivePrice.toLocaleString('es-UY')}
        </p>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 border border-[#ebcda8] rounded-sm">
            <button
              onClick={() => handleQty(-1)}
              disabled={isTemp}
              className="p-1.5 text-[#665e57] hover:text-[#0c1014] transition-colors disabled:opacity-30"
            >
              <Minus size={12} />
            </button>
            <span className="font-sans text-xs text-[#0c1014] w-5 text-center">{quantity}</span>
            <button
              onClick={() => handleQty(1)}
              disabled={isTemp}
              className="p-1.5 text-[#665e57] hover:text-[#0c1014] transition-colors disabled:opacity-30"
            >
              <Plus size={12} />
            </button>
          </div>

          <span className="font-sans text-xs text-[#a79f99] font-medium ml-auto">
            ${(effectivePrice * quantity).toLocaleString('es-UY')}
          </span>
        </div>
      </div>

      <button
        onClick={handleRemove}
        disabled={isTemp}
        className="p-1 text-[#a79f99] hover:text-[#0c1014] transition-colors self-start disabled:opacity-30"
      >
        <X size={14} />
      </button>
    </div>
  )
}
