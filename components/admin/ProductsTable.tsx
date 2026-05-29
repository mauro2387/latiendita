'use client'

import { useState, useTransition } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  permanentDeleteProduct,
  bulkUpdateProducts,
  bulkDeleteProducts,
} from '@/lib/actions/products'

interface Product {
  id: string
  name: string
  price: number
  stock: number
  base_stock?: number
  has_variants?: boolean
  badge: string | null
  image_url: string | null
  is_active: boolean
  is_featured: boolean
  categories: { name: string } | null
}

export default function ProductsTable({ products }: { products: Product[] }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

  const allSelected = products.length > 0 && selectedIds.size === products.length
  const someSelected = selectedIds.size > 0 && !allSelected

  const toggleAll = () => {
    if (allSelected) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(new Set(products.map((p) => p.id)))
    }
  }

  const toggleOne = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const afterAction = () => {
    setSelectedIds(new Set())
    router.refresh()
  }

  const handleBulkActivate = () => {
    startTransition(async () => {
      await bulkUpdateProducts(Array.from(selectedIds), 'activate')
      afterAction()
    })
  }

  const handleBulkDeactivate = () => {
    startTransition(async () => {
      await bulkUpdateProducts(Array.from(selectedIds), 'deactivate')
      afterAction()
    })
  }

  const handleBulkDelete = () => {
    if (!confirm(`¿Eliminar permanentemente ${selectedIds.size} producto(s)? Esta acción no se puede deshacer.`)) return
    startTransition(async () => {
      await bulkDeleteProducts(Array.from(selectedIds))
      afterAction()
    })
  }

  const handleToggleOne = (id: string, isActive: boolean) => {
    startTransition(async () => {
      await bulkUpdateProducts([id], isActive ? 'deactivate' : 'activate')
      router.refresh()
    })
  }

  const handleDeleteOne = (id: string, name: string) => {
    if (!confirm(`¿Eliminar permanentemente "${name}"? Esta acción no se puede deshacer.`)) return
    startTransition(async () => {
      await permanentDeleteProduct(id)
      router.refresh()
    })
  }

  return (
    <div className="relative">
      {/* Barra de acciones flotante */}
      {selectedIds.size > 0 && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 bg-[#0c1014] text-white rounded-2xl px-5 py-3 shadow-xl">
          <span className="font-sans text-sm font-medium">
            {selectedIds.size} seleccionado{selectedIds.size !== 1 ? 's' : ''}
          </span>
          <div className="w-px h-4 bg-white/20" />
          <button
            onClick={handleBulkActivate}
            disabled={pending}
            className="font-sans text-sm text-green-400 hover:text-green-300 transition-colors disabled:opacity-50"
          >
            Activar
          </button>
          <button
            onClick={handleBulkDeactivate}
            disabled={pending}
            className="font-sans text-sm text-amber-400 hover:text-amber-300 transition-colors disabled:opacity-50"
          >
            Desactivar
          </button>
          <button
            onClick={handleBulkDelete}
            disabled={pending}
            className="font-sans text-sm text-red-400 hover:text-red-300 transition-colors disabled:opacity-50"
          >
            Eliminar
          </button>
          <div className="w-px h-4 bg-white/20" />
          <button
            onClick={() => setSelectedIds(new Set())}
            className="font-sans text-sm text-white/50 hover:text-white transition-colors"
          >
            ✕
          </button>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-[#ebcda8]/50 shadow-sm overflow-hidden">
        {products.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-sans text-sm text-[#a79f99]">No hay productos aún.</p>
            <Link href="/admin/productos/nuevo" className="mt-3 inline-block font-sans text-sm text-[#ee9c60] hover:underline">
              Crear el primero →
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#ebcda8]/40 bg-[#faf8f5]">
                  {/* Checkbox select-all */}
                  <th className="px-4 py-3 w-10">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      ref={(el) => { if (el) el.indeterminate = someSelected }}
                      onChange={toggleAll}
                      className="w-4 h-4 rounded border-[#ebcda8] accent-[#ee9c60] cursor-pointer"
                    />
                  </th>
                  {['Producto', 'Categoría', 'Precio', 'Stock', 'Estado', ''].map((h) => (
                    <th
                      key={h}
                      className="font-sans text-xs uppercase tracking-widest text-[#a79f99] px-4 py-3 text-left"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ebcda8]/30">
                {products.map((p) => {
                  const isSelected = selectedIds.has(p.id)
                  return (
                    <tr
                      key={p.id}
                      className={`transition-colors ${isSelected ? 'bg-[#fceee5]/30' : 'hover:bg-[#faf8f5]'}`}
                    >
                      {/* Checkbox */}
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleOne(p.id)}
                          className="w-4 h-4 rounded border-[#ebcda8] accent-[#ee9c60] cursor-pointer"
                        />
                      </td>

                      {/* Producto */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative w-10 h-12 rounded-lg overflow-hidden bg-[#fceee5] flex-shrink-0">
                            {p.image_url && (
                              <Image src={p.image_url} alt={p.name} fill className="object-cover" />
                            )}
                          </div>
                          <div>
                            <p className="font-sans text-sm text-[#0c1014]">{p.name}</p>
                            <div className="flex gap-1 mt-0.5">
                              {p.badge && (
                                <span className="font-sans text-[10px] bg-[#fceee5] text-[#ee9c60] px-1.5 py-0.5 rounded-full">
                                  {p.badge}
                                </span>
                              )}
                              {p.is_featured && (
                                <span className="font-sans text-[10px] bg-amber-50 text-amber-600 px-1.5 py-0.5 rounded-full">
                                  Destacado
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Categoría */}
                      <td className="px-4 py-3 font-sans text-xs text-[#a79f99]">
                        {p.categories?.name ?? '—'}
                      </td>

                      {/* Precio */}
                      <td className="px-4 py-3 font-sans text-sm font-semibold text-[#ee9c60]">
                        ${Number(p.price).toLocaleString('es-UY')}
                      </td>

                      {/* Stock */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span
                            className={`font-sans text-sm ${
                              p.stock === 0
                                ? 'text-red-400'
                                : p.stock <= 5
                                ? 'text-amber-500'
                                : 'text-[#665e57]'
                            }`}
                          >
                            {p.stock}
                          </span>
                          {p.has_variants && (
                            <span
                              className="font-sans text-[0.6rem] uppercase tracking-widest text-[#a79f99] bg-[#faf8f5] border border-[#ebcda8]/50 px-1.5 py-0.5 rounded"
                              title="Suma del stock de todas las variantes activas"
                            >
                              variantes
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Estado */}
                      <td className="px-4 py-3">
                        <span
                          className={`font-sans text-xs px-2 py-1 rounded-full ${
                            p.is_active
                              ? 'bg-green-50 text-green-600'
                              : 'bg-red-50 text-red-400'
                          }`}
                        >
                          {p.is_active ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>

                      {/* Acciones */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Link
                            href={`/admin/productos/${p.id}`}
                            className="font-sans text-xs text-[#a79f99] hover:text-[#ee9c60] transition-colors"
                          >
                            Editar
                          </Link>
                          <button
                            onClick={() => handleToggleOne(p.id, p.is_active)}
                            disabled={pending}
                            className={`font-sans text-xs transition-colors disabled:opacity-40 ${
                              p.is_active
                                ? 'text-[#c4bdb8] hover:text-amber-500'
                                : 'text-[#c4bdb8] hover:text-green-500'
                            }`}
                          >
                            {p.is_active ? 'Desactivar' : 'Activar'}
                          </button>
                          <button
                            onClick={() => handleDeleteOne(p.id, p.name)}
                            disabled={pending}
                            className="font-sans text-xs text-[#c4bdb8] hover:text-red-400 transition-colors disabled:opacity-40"
                          >
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
