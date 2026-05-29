"use client";

import { useState, useTransition, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Plus, Minus, Trash2, Lock, ExternalLink } from "lucide-react";
import {
  addPresetItem,
  removePresetItem,
  updatePresetItemQuantity,
  deleteBoxExclusiveProduct,
} from "@/lib/actions/boxes";

interface Product {
  id: string;
  name: string;
  image_url: string | null;
  price: number;
  categories: { name: string } | null;
  is_active: boolean;
}

interface PresetItem {
  id: string;
  product_id: string;
  quantity: number;
  display_order: number;
  product: Product;
}

interface ExclusiveProduct {
  id: string;
  name: string;
  image_url: string | null;
  price: number;
  is_active: boolean;
}

interface BoxPresetProductsProps {
  boxId: string;
  itemCount: number;
  allProducts: Product[];
  presetItems: PresetItem[];
  exclusiveProducts: ExclusiveProduct[];
}

export default function BoxPresetProducts({
  boxId,
  itemCount,
  allProducts,
  presetItems,
  exclusiveProducts,
}: BoxPresetProductsProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [searchQuery, setSearchQuery] = useState("");

  const totalProductCount = presetItems.length;
  const atCapacity = totalProductCount >= itemCount;

  const addedProductIds = useMemo(
    () => new Set(presetItems.map((item) => item.product_id)),
    [presetItems],
  );

  const availableProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const notAdded = allProducts.filter((p) => !addedProductIds.has(p.id));
    if (!q) return notAdded;
    return notAdded.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.categories?.name?.toLowerCase().includes(q),
    );
  }, [allProducts, addedProductIds, searchQuery]);

  const handleAdd = (productId: string) => {
    startTransition(async () => {
      await addPresetItem(boxId, productId);
      router.refresh();
    });
  };

  const handleRemove = (productId: string) => {
    startTransition(async () => {
      await removePresetItem(boxId, productId);
      router.refresh();
    });
  };

  const handleQty = (productId: string, qty: number) => {
    if (qty < 1) return;
    startTransition(async () => {
      await updatePresetItemQuantity(boxId, productId, qty);
      router.refresh();
    });
  };

  const handleDeleteExclusive = (productId: string, name: string) => {
    if (
      !confirm(
        `¿Eliminar el producto exclusivo "${name}"? Esta acción no se puede deshacer.`,
      )
    )
      return;
    startTransition(async () => {
      await deleteBoxExclusiveProduct(productId, boxId);
      router.refresh();
    });
  };

  const sortedItems = [...presetItems].sort(
    (a, b) => a.display_order - b.display_order,
  );

  return (
    <div className="space-y-8 mt-10">
      {/* ── Preset items ─────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-[#ebcda8]/50 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-[#ebcda8]/40">
          <h2 className="font-serif text-xl text-[#0c1014]">
            Productos del box predeterminado
          </h2>
          <p className="font-sans text-xs text-[#a79f99] mt-1 leading-relaxed">
            Armá el contenido fijo de este box. Podés ajustar la cantidad de
            cada producto.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[#ebcda8]/30">
          {/* Left: current items */}
          <div>
            <div className="p-4 border-b border-[#ebcda8]/30 bg-[#faf8f5] flex items-center justify-between gap-2">
              <p className="font-sans text-xs uppercase tracking-widest text-[#a79f99]">
                Contenido actual
              </p>
              <span
                className={`font-sans text-xs px-2.5 py-1 rounded-full tabular-nums ${
                  atCapacity
                    ? "bg-[#ee9c60]/15 text-[#ee9c60] font-medium"
                    : "bg-[#faf8f5] text-[#a79f99] border border-[#ebcda8]"
                }`}
              >
                {totalProductCount}/{itemCount} producto{itemCount !== 1 ? "s" : ""}
              </span>
            </div>

            {sortedItems.length === 0 ? (
              <div className="p-10 text-center">
                <p className="font-sans text-sm text-[#a79f99]">
                  Todavía no hay productos en este box.
                </p>
                <p className="font-sans text-xs text-[#c4bdb8] mt-1">
                  Buscá y agregá productos desde el panel de la derecha.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#ebcda8]/20 max-h-[420px] overflow-y-auto">
                {sortedItems.map((item) => (
                  <div
                    key={item.product_id}
                    className="flex items-center gap-3 p-3"
                  >
                    <div className="relative w-10 h-12 rounded-lg overflow-hidden bg-[#fceee5] flex-shrink-0">
                      {item.product.image_url && (
                        <Image
                          src={item.product.image_url}
                          alt={item.product.name}
                          fill
                          className="object-cover"
                        />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="font-sans text-sm text-[#0c1014] truncate">
                        {item.product.name}
                      </p>
                      <p className="font-sans text-xs text-[#a79f99]">
                        ${Number(item.product.price).toLocaleString("es-UY")}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          handleQty(item.product_id, item.quantity - 1)
                        }
                        disabled={pending || item.quantity <= 1}
                        className="w-7 h-7 rounded-lg border border-[#ebcda8] flex items-center justify-center text-[#665e57] hover:border-[#ee9c60] disabled:opacity-30 transition-colors"
                      >
                        <Minus size={11} />
                      </button>
                      <span className="w-8 text-center font-sans text-sm text-[#0c1014] tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleQty(item.product_id, item.quantity + 1)
                        }
                        disabled={pending}
                        className="w-7 h-7 rounded-lg border border-[#ebcda8] flex items-center justify-center text-[#665e57] hover:border-[#ee9c60] disabled:opacity-30 transition-colors"
                      >
                        <Plus size={11} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemove(item.product_id)}
                        disabled={pending}
                        className="w-7 h-7 rounded-lg border border-red-200 flex items-center justify-center text-red-400 hover:bg-red-50 disabled:opacity-30 transition-colors ml-1"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right: product search to add */}
          <div>
            <div className="p-4 border-b border-[#ebcda8]/30 bg-[#faf8f5]">
              <div className="relative">
                <Search
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a79f99] pointer-events-none"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar producto para agregar..."
                  disabled={atCapacity}
                  className="w-full bg-white border border-[#ebcda8] rounded-lg pl-9 pr-3 py-2 font-sans text-sm text-[#0c1014] focus:outline-none focus:border-[#ee9c60] focus:ring-2 focus:ring-[#ee9c60]/10 transition-all placeholder:text-[#c4bdb8] disabled:bg-[#faf8f5] disabled:cursor-not-allowed"
                />
              </div>
            </div>

            {atCapacity ? (
              <div className="p-10 text-center">
                <p className="font-sans text-sm text-[#ee9c60] font-medium">
                  Box completo ({itemCount}/{itemCount})
                </p>
                <p className="font-sans text-xs text-[#a79f99] mt-1">
                  Eliminá un producto del box para poder agregar otro.
                </p>
              </div>
            ) : availableProducts.length === 0 ? (
              <div className="p-10 text-center">
                <p className="font-sans text-sm text-[#a79f99]">
                  {searchQuery
                    ? "No se encontraron productos."
                    : "Todos los productos ya están en el box."}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#ebcda8]/20 max-h-[420px] overflow-y-auto">
                {availableProducts.map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => handleAdd(product.id)}
                    disabled={pending || atCapacity}
                    className="w-full flex items-center gap-3 p-3 hover:bg-[#faf8f5] transition-colors disabled:opacity-60 text-left"
                  >
                    <div className="relative w-10 h-12 rounded-lg overflow-hidden bg-[#fceee5] flex-shrink-0">
                      {product.image_url && (
                        <Image
                          src={product.image_url}
                          alt={product.name}
                          fill
                          className="object-cover"
                        />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-sans text-sm text-[#0c1014] truncate">
                        {product.name}
                      </p>
                      <p className="font-sans text-xs text-[#a79f99] truncate">
                        {product.categories?.name ?? "Sin categoría"} · $
                        {Number(product.price).toLocaleString("es-UY")}
                        {!product.is_active && (
                          <span className="ml-1 text-red-400">(inactivo)</span>
                        )}
                      </p>
                    </div>
                    <div className="w-7 h-7 rounded-full bg-[#ee9c60]/10 flex items-center justify-center flex-shrink-0">
                      <Plus size={13} className="text-[#ee9c60]" />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Exclusive products ────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-[#ebcda8]/50 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-[#ebcda8]/40 flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="flex items-center gap-2">
              <Lock size={15} className="text-[#ee9c60]" />
              <h2 className="font-serif text-xl text-[#0c1014]">
                Productos exclusivos de este box
              </h2>
            </div>
            <p className="font-sans text-xs text-[#a79f99] mt-1 leading-relaxed max-w-md">
              Productos creados específicamente para este box. No aparecen en la
              tienda general ni en otros boxes.
            </p>
          </div>
          <Link
            href={`/admin/boxes/${boxId}/exclusivo/nuevo`}
            className="flex-shrink-0 bg-[#ee9c60] hover:bg-[#e08a4a] text-white font-sans text-sm px-5 py-2.5 rounded-xl transition-colors shadow-sm"
          >
            + Crear producto exclusivo
          </Link>
        </div>

        {exclusiveProducts.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-sans text-sm text-[#a79f99]">
              Todavía no hay productos exclusivos para este box.
            </p>
            <Link
              href={`/admin/boxes/${boxId}/exclusivo/nuevo`}
              className="mt-2 inline-block font-sans text-sm text-[#ee9c60] hover:underline"
            >
              Crear el primero →
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-[#ebcda8]/30">
            {exclusiveProducts.map((product) => (
              <div
                key={product.id}
                className="flex items-center gap-4 p-4 hover:bg-[#faf8f5] transition-colors"
              >
                <div className="relative w-12 h-14 rounded-lg overflow-hidden bg-[#fceee5] flex-shrink-0">
                  {product.image_url && (
                    <Image
                      src={product.image_url}
                      alt={product.name}
                      fill
                      className="object-cover"
                    />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-sans text-sm font-medium text-[#0c1014] truncate">
                      {product.name}
                    </p>
                    <span
                      className={`font-sans text-[0.65rem] px-2 py-0.5 rounded-full ${
                        product.is_active
                          ? "bg-green-50 text-green-600"
                          : "bg-[#faf8f5] text-[#a79f99]"
                      }`}
                    >
                      {product.is_active ? "Activo" : "Inactivo"}
                    </span>
                  </div>
                  <p className="font-sans text-xs text-[#a79f99] mt-0.5">
                    ${Number(product.price).toLocaleString("es-UY")}
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <Link
                    href={`/admin/productos/${product.id}`}
                    className="font-sans text-xs px-3 py-1.5 rounded-lg border border-[#ebcda8] text-[#665e57] hover:bg-[#fceee5] transition-colors flex items-center gap-1.5"
                  >
                    <ExternalLink size={11} />
                    Editar
                  </Link>
                  <button
                    type="button"
                    onClick={() =>
                      handleDeleteExclusive(product.id, product.name)
                    }
                    disabled={pending}
                    className="font-sans text-xs px-3 py-1.5 rounded-lg border border-red-200 text-red-400 hover:bg-red-50 transition-colors disabled:opacity-40"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
