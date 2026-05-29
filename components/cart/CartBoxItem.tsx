'use client'

import Image from 'next/image'
import { Minus, Plus, X, Package } from 'lucide-react'
import { useState } from 'react'
import { useCart, type BoxContentItem } from '@/contexts/CartContext'

interface CartBoxItemProps {
  id: string
  quantity: number
  template: {
    id: string
    name: string
    image_url: string | null
  }
  contents: BoxContentItem[]
  unitPrice: number
}

export default function CartBoxItem({
  id,
  quantity,
  template,
  contents,
  unitPrice,
}: CartBoxItemProps) {
  const { updateQty, removeItem } = useCart()
  const [expanded, setExpanded] = useState(false)
  const isTemp = id.startsWith('temp-')
  const totalItems = contents.reduce((sum, c) => sum + c.quantity, 0)

  const handleRemove = () => {
    if (isTemp) return
    removeItem(id)
  }

  const handleQty = (delta: number) => {
    if (isTemp) return
    updateQty(id, quantity + delta)
  }

  return (
    <div
      className={`flex gap-4 py-4 border-b border-[#ebcda8]/30 transition-opacity ${
        isTemp ? 'opacity-60' : ''
      }`}
    >
      <div className="relative w-20 h-24 flex-shrink-0 rounded-sm overflow-hidden bg-[#fceee5]">
        {template.image_url ? (
          <Image src={template.image_url} alt={template.name} fill className="object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[#ee9c60]">
            <Package size={28} />
          </div>
        )}
        <div className="absolute top-1.5 left-1.5">
          <span className="inline-block px-1.5 py-0.5 bg-[#0c1014] text-[#fceee5] text-[0.55rem] font-sans uppercase tracking-[0.15em] rounded">
            Box
          </span>
        </div>
      </div>

      <div className="flex-1 min-w-0">
        <h4 className="font-serif text-sm text-[#0c1014] leading-snug mb-0.5 truncate">
          {template.name}
        </h4>
        <p className="font-sans text-[0.7rem] text-[#a79f99] mb-1">
          {totalItems} producto{totalItems !== 1 ? 's' : ''}
        </p>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="font-sans text-[0.65rem] uppercase tracking-[0.15em] text-[#ee9c60] hover:text-[#e08a4a] transition-colors mb-1"
        >
          {expanded ? 'Ocultar contenido' : 'Ver contenido'}
        </button>

        {expanded && (
          <ul className="font-sans text-[0.7rem] text-[#665e57] mb-2 space-y-0.5 pl-3 border-l-2 border-[#ebcda8]/50">
            {contents.map((c, idx) => (
              <li key={idx}>
                <span className="text-[#0c1014]">
                  {c.product_name}
                  {c.quantity > 1 && ` ×${c.quantity}`}
                </span>
                {c.variant_name && (
                  <span className="text-[#a79f99]"> — {c.variant_name}</span>
                )}
                {c.selected_options.length > 0 && (
                  <span className="text-[#a79f99]">
                    {' '}
                    (
                    {c.selected_options
                      .map((o) => `${o.option_name}: ${o.value_name}`)
                      .join(', ')}
                    )
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}

        <p className="font-sans text-xs text-[#665e57] font-medium mb-3">
          ${unitPrice.toLocaleString('es-UY')}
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
            ${(unitPrice * quantity).toLocaleString('es-UY')}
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
