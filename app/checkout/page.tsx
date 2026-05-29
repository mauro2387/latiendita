import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import CheckoutForm from "@/components/checkout/CheckoutForm";

export const metadata = { title: "Checkout — La Tiendita" };
export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const admin = createAdminClient();

  const runQuery = async <T,>(label: string, q: PromiseLike<T>): Promise<T | null> => {
    try {
      const result = await q;
      console.log(`[checkout] ${label} OK:`, JSON.stringify(result));
      return result;
    } catch (err) {
      console.error(`[checkout] ${label} THREW:`, err);
      return null;
    }
  };

  const cartResult = await runQuery(
    "cart_items",
    admin
      .from("cart_items")
      .select(
        `id, quantity, variant_id, selected_options,
         box_template_id, box_contents, box_unit_price,
         products (id, name, price, image_url),
         product_variants (id, name, price),
         box_templates (id, name, image_url)`
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: true })
  );
  const profileResult = await runQuery(
    "profiles",
    admin.from("profiles").select("full_name, phone").eq("id", user.id).single()
  );
  const shippingResult = await runQuery(
    "shipping_settings",
    admin.from("shipping_settings").select("type, cost, label").order("type")
  );

  type RawCartItem = {
    id: string;
    quantity: number;
    variant_id: string | null;
    selected_options: { extra_price: number }[] | null;
    box_template_id: string | null;
    box_contents: unknown[] | null;
    box_unit_price: number | null;
    products: unknown;
    product_variants: unknown;
    box_templates: unknown;
  };

  const rawCart = (cartResult?.data ?? []) as RawCartItem[];

  // Mantenemos items "válidos": producto o box. Filtramos basura de RLS.
  const cartItems = rawCart.filter((item) => {
    if (item.box_template_id) {
      return (
        item.box_templates &&
        typeof item.box_templates === "object" &&
        !Array.isArray(item.box_templates) &&
        !("blocked_by" in (item.box_templates as object))
      );
    }
    return (
      item.products &&
      typeof item.products === "object" &&
      !Array.isArray(item.products) &&
      !("blocked_by" in (item.products as object))
    );
  });

  if (cartItems.length === 0) redirect("/colecciones");

  const subtotal = cartItems.reduce((sum, item) => {
    if (item.box_template_id) {
      return sum + (Number(item.box_unit_price) || 0) * item.quantity;
    }
    const variant = item.product_variants as { price: number } | null;
    const base = variant?.price ?? (item.products as { price: number }).price;
    const opts = (item.selected_options ?? []) as { extra_price: number }[];
    const extra = opts.reduce((s, o) => s + (Number(o.extra_price) || 0), 0);
    return sum + (base + extra) * item.quantity;
  }, 0);

  return (
    <div className="min-h-screen bg-[#fdf8f4] pt-28 pb-20">
      <div className="max-w-[960px] mx-auto px-6 md:px-10">
        <h1 className="font-serif text-4xl text-[#0c1014] mb-2">Finalizar compra</h1>
        <p className="font-sans text-sm text-[#a79f99] mb-12">
          Revisá tu pedido y completá los datos de entrega
        </p>
        <CheckoutForm
          cartItems={cartItems as any}
          subtotal={subtotal}
          userEmail={user.email ?? ""}
          userName={profileResult?.data?.full_name ?? ""}
          userPhone={profileResult?.data?.phone ?? ""}
          shippingSettings={shippingResult?.data ?? []}
        />
      </div>
    </div>
  );
}
