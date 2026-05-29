"use client";

import { useState, useTransition, useEffect } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import { useCart } from "@/contexts/CartContext";

interface PresetProduct {
  id: string;
  name: string;
  image_url: string | null;
  price: number;
  description: string | null;
  slug: string;
}

interface PresetItem {
  product_id: string;
  quantity: number;
  product: PresetProduct;
}

interface PresetBox {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  image_url: string | null;
  preset_price: number | null;
  purchase_mode?: "cart" | "whatsapp" | null;
}

interface PresetBoxViewProps {
  box: PresetBox;
  presetItems: PresetItem[];
  whatsappNumber: string;
}

function ProductModal({
  item,
  onClose,
}: {
  item: PresetItem;
  onClose: () => void;
}) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl w-full max-w-sm shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {item.product.image_url && (
          <div className="relative w-full aspect-[4/3] bg-[#fceee5]">
            <Image
              src={item.product.image_url}
              alt={item.product.name}
              fill
              className="object-cover"
            />
          </div>
        )}
        <div className="p-5">
          <div className="flex items-start justify-between gap-3 mb-3">
            <h3 className="font-serif text-lg text-[#0c1014] leading-snug">
              {item.product.name}
            </h3>
            <button
              onClick={onClose}
              className="flex-shrink-0 w-7 h-7 rounded-full bg-[#faf8f5] flex items-center justify-center text-[#a79f99] hover:bg-[#fceee5] transition-colors"
            >
              <X size={14} />
            </button>
          </div>
          {item.quantity > 1 && (
            <p className="font-sans text-xs text-[#ee9c60] mb-2">
              ×{item.quantity} unidades en el box
            </p>
          )}
          {item.product.description ? (
            <p className="font-sans text-sm text-[#665e57] leading-relaxed">
              {item.product.description}
            </p>
          ) : (
            <p className="font-sans text-sm text-[#a79f99] italic">
              Sin descripción disponible.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function PresetBoxView({
  box,
  presetItems,
  whatsappNumber,
}: PresetBoxViewProps) {
  const { addBoxItem } = useCart();
  const [pending, startTransition] = useTransition();
  const [addedToCart, setAddedToCart] = useState(false);
  const [activeItem, setActiveItem] = useState<PresetItem | null>(null);

  const whatsappOnly = box.purchase_mode === "whatsapp";

  const subtotal = presetItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );
  const total =
    box.preset_price != null && box.preset_price > 0
      ? box.preset_price
      : subtotal;

  const handleAddToCart = () => {
    const contents = presetItems.map((item) => ({
      product_id: item.product_id,
      product_name: item.product.name,
      product_image: item.product.image_url,
      variant_id: null,
      variant_name: null,
      selected_options: [],
      quantity: item.quantity,
      unit_price: item.product.price,
    }));

    startTransition(async () => {
      const result = await addBoxItem(
        { id: box.id, slug: box.slug, name: box.name, image_url: box.image_url },
        contents,
        total,
        1,
      );
      if (result.ok) {
        setAddedToCart(true);
        setTimeout(() => setAddedToCart(false), 2200);
      }
    });
  };

  const whatsappMessage = encodeURIComponent(
    [
      `Hola! Quiero pedir el ${box.name}.`,
      "",
      "Contenido del box:",
      ...presetItems.map((item) =>
        item.quantity > 1
          ? `• ${item.product.name} ×${item.quantity}`
          : `• ${item.product.name}`,
      ),
      "",
      `Total: $${total.toLocaleString("es-UY")}`,
    ].join("\n"),
  );

  return (
    <>
      {activeItem && (
        <ProductModal item={activeItem} onClose={() => setActiveItem(null)} />
      )}

      <div className="min-h-screen bg-[#faf8f5]">
        <div className="max-w-5xl mx-auto px-4 py-10 md:py-16">
          <a
            href="/colecciones"
            className="inline-flex items-center gap-1 font-sans text-xs text-[#a79f99] hover:text-[#665e57] transition-colors mb-8"
          >
            ← Volver a Colecciones
          </a>

          <div className="grid md:grid-cols-2 gap-10 lg:gap-16 items-start">
            {/* Image */}
            <div className="relative aspect-square rounded-3xl overflow-hidden bg-[#fceee5]">
              {box.image_url ? (
                <Image
                  src={box.image_url}
                  alt={box.name}
                  fill
                  className="object-cover"
                  priority
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <span className="text-[#ebcda8] text-6xl">◻</span>
                </div>
              )}
            </div>

            {/* Info + actions */}
            <div className="space-y-6">
              <div>
                <p className="font-sans text-xs uppercase tracking-widest text-[#ee9c60] mb-2">
                  Box predeterminado
                </p>
                <h1 className="font-serif text-3xl md:text-4xl text-[#0c1014] leading-snug">
                  {box.name}
                </h1>
                {box.description && (
                  <p className="mt-4 font-sans text-sm text-[#665e57] leading-relaxed">
                    {box.description}
                  </p>
                )}
              </div>

              {/* Contents list */}
              <div className="bg-white rounded-2xl border border-[#ebcda8]/50 overflow-hidden">
                <div className="px-5 py-3 border-b border-[#ebcda8]/40 bg-[#faf8f5]">
                  <p className="font-sans text-xs uppercase tracking-widest text-[#a79f99]">
                    Contenido del box ·{" "}
                    {presetItems.length} producto
                    {presetItems.length !== 1 ? "s" : ""}
                  </p>
                </div>
                <div className="divide-y divide-[#ebcda8]/30">
                  {presetItems.map((item) => (
                    <button
                      key={item.product_id}
                      type="button"
                      onClick={() => setActiveItem(item)}
                      className="w-full flex items-center gap-3 px-5 py-3 hover:bg-[#faf8f5] transition-colors text-left group"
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
                        <p className="font-sans text-sm text-[#0c1014] truncate group-hover:text-[#ee9c60] transition-colors">
                          {item.product.name}
                          {item.quantity > 1 && (
                            <span className="ml-1.5 text-[#a79f99] font-normal">
                              ×{item.quantity}
                            </span>
                          )}
                        </p>
                        {item.product.description && (
                          <p className="font-sans text-xs text-[#a79f99] truncate mt-0.5">
                            {item.product.description}
                          </p>
                        )}
                      </div>
                      <span className="font-sans text-[0.65rem] text-[#a79f99] flex-shrink-0 group-hover:text-[#ee9c60] transition-colors whitespace-nowrap">
                        Ver más →
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Price */}
              <div className="flex items-center justify-between py-3 border-t border-b border-[#ebcda8]/50">
                <span className="font-sans text-sm text-[#665e57]">
                  Precio del box
                </span>
                <span className="font-serif text-2xl text-[#0c1014]">
                  ${total.toLocaleString("es-UY")}
                </span>
              </div>

              {/* CTA */}
              {whatsappOnly ? (
                <a
                  href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1fb856] text-white font-sans text-sm font-medium py-4 rounded-xl transition-colors shadow-sm"
                >
                  Consultar por WhatsApp
                </a>
              ) : (
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    disabled={pending || presetItems.length === 0}
                    className="w-full bg-[#0c1014] hover:bg-[#1a2228] text-white font-sans text-sm font-medium py-4 rounded-xl transition-colors disabled:opacity-50 shadow-sm"
                  >
                    {addedToCart
                      ? "¡Agregado al carrito!"
                      : pending
                      ? "Agregando..."
                      : "Agregar al carrito"}
                  </button>
                  <a
                    href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-2 border border-[#ebcda8] text-[#665e57] hover:bg-[#fceee5]/40 font-sans text-sm py-3.5 rounded-xl transition-colors"
                  >
                    Consultar por WhatsApp
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
