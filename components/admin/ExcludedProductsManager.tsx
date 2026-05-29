"use client";

import { useMemo, useState, useTransition } from "react";
import Image from "next/image";
import { Search, X } from "lucide-react";
import { setProductBoxExclusion } from "@/lib/actions/boxes";
import { useRouter } from "next/navigation";

interface Product {
  id: string;
  name: string;
  image_url: string | null;
  price: number;
  is_active: boolean;
  excluded_from_box: boolean;
  categories: { name: string } | null;
}

interface ExcludedProductsManagerProps {
  products: Product[];
}

export default function ExcludedProductsManager({ products }: ExcludedProductsManagerProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [pending, startTransition] = useTransition();
  const [pendingId, setPendingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.categories?.name?.toLowerCase().includes(q),
    );
  }, [products, query]);

  const excludedCount = products.filter((p) => p.excluded_from_box).length;

  const toggle = (productId: string, currentExcluded: boolean) => {
    setPendingId(productId);
    startTransition(async () => {
      await setProductBoxExclusion(productId, !currentExcluded);
      router.refresh();
      setPendingId(null);
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-[#ebcda8]/50 shadow-sm">
      <div className="p-6 border-b border-[#ebcda8]/40 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="font-serif text-lg text-[#0c1014]">Productos disponibles en boxes</h2>
          <p className="font-sans text-xs text-[#a79f99] mt-1">
            Sacá del listado los productos que <span className="italic">no</span> querés que aparezcan
            cuando un cliente arma su box.
          </p>
        </div>
        <span className="font-sans text-xs px-3 py-1.5 bg-[#fceee5] text-[#ee9c60] rounded-full">
          {excludedCount} excluido{excludedCount !== 1 ? "s" : ""} / {products.length}
        </span>
      </div>

      <div className="p-6 border-b border-[#ebcda8]/30">
        <div className="relative">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a79f99] pointer-events-none"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar producto por nombre o categoría..."
            className="w-full bg-[#faf8f5] border border-[#ebcda8] rounded-lg pl-10 pr-10 py-2.5 font-sans text-sm text-[#0c1014] focus:outline-none focus:border-[#ee9c60] focus:ring-2 focus:ring-[#ee9c60]/10 transition-all placeholder:text-[#c4bdb8]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#a79f99] hover:text-[#0c1014]"
              aria-label="Limpiar búsqueda"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      <div className="max-h-[520px] overflow-y-auto divide-y divide-[#ebcda8]/30">
        {filtered.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-sans text-sm text-[#a79f99]">
              {query ? "Ningún producto coincide con la búsqueda." : "Todavía no hay productos."}
            </p>
          </div>
        ) : (
          filtered.map((p) => {
            const isExcluded = p.excluded_from_box;
            const isPending = pending && pendingId === p.id;
            return (
              <div
                key={p.id}
                className={`flex items-center gap-4 p-4 transition-colors ${
                  isExcluded ? "bg-[#faf8f5]/50" : "hover:bg-[#faf8f5]"
                }`}
              >
                <div className="relative w-12 h-14 rounded-lg overflow-hidden bg-[#fceee5] flex-shrink-0">
                  {p.image_url && (
                    <Image src={p.image_url} alt={p.name} fill className="object-cover" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p
                    className={`font-sans text-sm truncate ${
                      isExcluded ? "text-[#a79f99] line-through" : "text-[#0c1014]"
                    }`}
                  >
                    {p.name}
                  </p>
                  <p className="font-sans text-xs text-[#a79f99]">
                    {p.categories?.name ?? "Sin categoría"} · ${Number(p.price).toLocaleString("es-UY")}
                    {!p.is_active && <span className="ml-2 text-red-400">(inactivo)</span>}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggle(p.id, isExcluded)}
                  disabled={isPending}
                  className={`font-sans text-xs px-3 py-1.5 rounded-lg border transition-colors disabled:opacity-50 ${
                    isExcluded
                      ? "border-green-200 text-green-600 hover:bg-green-50"
                      : "border-[#ebcda8] text-[#665e57] hover:bg-[#fceee5]/40"
                  }`}
                >
                  {isPending
                    ? "..."
                    : isExcluded
                    ? "Permitir en boxes"
                    : "Excluir de boxes"}
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
