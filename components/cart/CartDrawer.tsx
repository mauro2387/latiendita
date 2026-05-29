'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { X, ShoppingBag } from 'lucide-react'
import CartItem from './CartItem'
import CartBoxItem from './CartBoxItem'
import { useCart } from '@/hooks/useCart'

interface CartDrawerProps {
  open: boolean
  onClose: () => void
}

export default function CartDrawer({ open, onClose }: CartDrawerProps) {
  const { items, total, isLoading } = useCart()
  const overlayRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    if (open) document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  return (
    <>
      {/* Overlay */}
      <div
        ref={overlayRef}
        onClick={onClose}
        className={`fixed inset-0 bg-black/30 backdrop-blur-sm z-40 transition-opacity duration-300 ${
          open ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Drawer */}
      <aside
        role="dialog"
        aria-label="Carrito de compras"
        className={`fixed top-0 right-0 h-full w-full max-w-sm bg-[#fffdfb] z-50 shadow-2xl flex flex-col transition-transform duration-400 ease-in-out ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#ebcda8]/40">
          <div className="flex items-center gap-2">
            <ShoppingBag size={18} className="text-[#0c1014]" />
            <span className="font-serif text-lg text-[#0c1014]">Mi carrito</span>
          </div>
          <button onClick={onClose} className="p-1 text-[#a79f99] hover:text-[#0c1014] transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6">
          {isLoading ? (
            <div className="flex items-center justify-center h-40">
              <div className="w-6 h-6 border-2 border-[#ebcda8] border-t-[#ee9c60] rounded-full animate-spin" />
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-center">
              <ShoppingBag size={32} className="text-[#ebcda8] mb-3" />
              <p className="font-serif text-lg text-[#665e57]">Tu carrito está vacío</p>
              <p className="font-sans text-xs text-[#a79f99] mt-1">
                Explorá nuestras colecciones y encontrá algo especial
              </p>
            </div>
          ) : (
            <div>
              {items.map((item) => {
                if (item.box_template_id && item.box_templates) {
                  return (
                    <CartBoxItem
                      key={item.id}
                      id={item.id}
                      quantity={item.quantity}
                      template={item.box_templates}
                      contents={item.box_contents ?? []}
                      unitPrice={Number(item.box_unit_price) || 0}
                    />
                  )
                }
                if (!item.products) return null
                return (
                  <CartItem
                    key={item.id}
                    id={item.id}
                    quantity={item.quantity}
                    product={item.products}
                    variant={item.product_variants}
                    selectedOptions={item.selected_options}
                  />
                )
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="px-6 py-5 border-t border-[#ebcda8]/40 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-sans text-sm text-[#665e57]">Total</span>
              <span className="font-serif text-xl text-[#0c1014]">
                ${total.toLocaleString('es-UY')}
              </span>
            </div>
            <Link
              href="/checkout"
              onClick={onClose}
              className="btn-primary w-full justify-center"
            >
              <span>Finalizar compra</span>
            </Link>
            <button
              onClick={onClose}
              className="w-full text-center font-sans text-xs text-[#a79f99] hover:text-[#665e57] transition-colors"
            >
              Seguir comprando
            </button>
          </div>
        )}
      </aside>
    </>
  )
}
