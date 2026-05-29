-- =============================================================
-- La Tiendita — Schema de base de datos
-- Ejecutar en: Supabase Dashboard > SQL Editor
-- =============================================================

-- Categorías
CREATE TABLE IF NOT EXISTS categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  display_order INTEGER DEFAULT 0
);

-- Productos
CREATE TABLE IF NOT EXISTS products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  stock INTEGER DEFAULT 0,
  badge TEXT,
  image_url TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  is_featured BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Perfiles (extiende auth.users de Supabase)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT,
  phone TEXT,
  role TEXT DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Trigger: crea perfil automáticamente al registrar usuario
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Trigger: actualiza updated_at en products
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS products_updated_at ON products;
CREATE TRIGGER products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at();

-- Carrito (server-side, persistido en DB)
CREATE TABLE IF NOT EXISTS cart_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

-- Pedidos
CREATE TABLE IF NOT EXISTS orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id),
  status TEXT DEFAULT 'pending'
    CHECK (status IN ('pending','paid','processing','shipped','delivered','cancelled')),
  total DECIMAL(10,2) NOT NULL,
  shipping_address JSONB,
  notes TEXT,
  mp_preference_id TEXT,
  mp_payment_id TEXT,
  mp_status TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

DROP TRIGGER IF EXISTS orders_updated_at ON orders;
CREATE TRIGGER orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at();

-- Ítems de pedido (snapshot del producto al momento de comprar)
CREATE TABLE IF NOT EXISTS order_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  product_image TEXT,
  quantity INTEGER NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  total DECIMAL(10,2) NOT NULL
);

-- =============================================================
-- Row Level Security
-- =============================================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

-- Perfiles: cada usuario ve y edita solo el suyo
DROP POLICY IF EXISTS "Perfil propio" ON profiles;
CREATE POLICY "Perfil propio" ON profiles FOR ALL USING (auth.uid() = id);

-- Carrito: cada usuario ve y edita solo el suyo
DROP POLICY IF EXISTS "Carrito propio" ON cart_items;
CREATE POLICY "Carrito propio" ON cart_items FOR ALL USING (auth.uid() = user_id);

-- Pedidos: cada usuario ve solo los suyos
DROP POLICY IF EXISTS "Pedidos propios" ON orders;
CREATE POLICY "Pedidos propios" ON orders FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Crear pedido propio" ON orders;
CREATE POLICY "Crear pedido propio" ON orders FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Items de pedido: accesibles si el pedido es del usuario
DROP POLICY IF EXISTS "Items de pedidos propios" ON order_items;
CREATE POLICY "Items de pedidos propios" ON order_items FOR ALL
  USING (order_id IN (SELECT id FROM orders WHERE user_id = auth.uid()));

-- Productos: lectura pública de activos; escritura solo admins
DROP POLICY IF EXISTS "Productos públicos" ON products;
CREATE POLICY "Productos públicos" ON products FOR SELECT USING (is_active = TRUE);
DROP POLICY IF EXISTS "Admin: productos" ON products;
CREATE POLICY "Admin: productos" ON products FOR ALL
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

-- Categorías: lectura pública; escritura solo admins
DROP POLICY IF EXISTS "Categorías públicas" ON categories;
CREATE POLICY "Categorías públicas" ON categories FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "Admin: categorías" ON categories;
CREATE POLICY "Admin: categorías" ON categories FOR ALL
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

-- =============================================================
-- Storage bucket para imágenes de productos
-- =============================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('products', 'products', true)
ON CONFLICT (id) DO NOTHING;

-- Política de storage: admins pueden subir imágenes
DROP POLICY IF EXISTS "Admin upload products" ON storage.objects;
CREATE POLICY "Admin upload products" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'products' AND
    (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin'
  );

DROP POLICY IF EXISTS "Admin update products" ON storage.objects;
CREATE POLICY "Admin update products" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'products' AND
    (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin'
  );

DROP POLICY IF EXISTS "Admin delete products" ON storage.objects;
CREATE POLICY "Admin delete products" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'products' AND
    (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin'
  );

DROP POLICY IF EXISTS "Public read products" ON storage.objects;
CREATE POLICY "Public read products" ON storage.objects
  FOR SELECT USING (bucket_id = 'products');
