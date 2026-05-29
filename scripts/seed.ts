import { readFileSync } from 'fs'
import { resolve } from 'path'
import { createClient } from '@supabase/supabase-js'

// Cargar .env.local manualmente (tsx no lo carga como Next.js)
const envPath = resolve(process.cwd(), '.env.local')
const envContent = readFileSync(envPath, 'utf-8')
for (const line of envContent.split('\n')) {
  const trimmed = line.trim()
  if (!trimmed || trimmed.startsWith('#')) continue
  const eqIdx = trimmed.indexOf('=')
  if (eqIdx === -1) continue
  const key = trimmed.slice(0, eqIdx).trim()
  const value = trimmed.slice(eqIdx + 1).trim()
  if (key) process.env[key] = value
}

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

const categories = [
  { slug: 'velas-soja', name: 'Velas de soja', display_order: 1 },
  { slug: 'velas-miel', name: 'Velas de miel', display_order: 2 },
  { slug: 'sahumos', name: 'Sahúmos', display_order: 3 },
  { slug: 'cosmetica', name: 'Cosmética natural', display_order: 4 },
  { slug: 'personalizados', name: 'Personalizados', display_order: 5 },
]

const products = [
  {
    categorySlug: 'velas-soja',
    slug: 'vela-ritual-soja-lavanda',
    name: 'Vela Ritual — Soja & Lavanda',
    description: 'Cera 100% de soja. Mecha de algodón. Fragancia de lavanda francesa.',
    price: 890,
    stock: 50,
    badge: 'Más vendida',
    image_url: '/images/prod-vela-lavanda.jpg',
    is_featured: true,
  },
  {
    categorySlug: 'velas-soja',
    slug: 'vela-gran-formato-vainilla-ambar',
    name: 'Vela Gran Formato — Vainilla & Ámbar',
    description: 'Formato jumbo para espacios grandes. Aroma envolvente y cálido.',
    price: 1450,
    stock: 30,
    badge: null,
    image_url: '/images/prod-vela-vainilla.jpg',
    is_featured: true,
  },
  {
    categorySlug: 'velas-soja',
    slug: 'vela-pequena-rosa-madera',
    name: 'Vela Pequeña — Rosa & Madera',
    description: 'Tamaño ideal para regalo. Fragancia de rosa y sándalo.',
    price: 490,
    stock: 40,
    badge: null,
    image_url: '/images/prod-vela-rosa.jpg',
    is_featured: false,
  },
  {
    categorySlug: 'velas-miel',
    slug: 'vela-cera-abeja-limon-tomillo',
    name: 'Vela de Cera de Abeja — Limón & Tomillo',
    description: 'Cera de abeja pura con notas cítricas y herbales.',
    price: 720,
    stock: 25,
    badge: null,
    image_url: '/images/prod-vela-miel.jpg',
    is_featured: false,
  },
  {
    categorySlug: 'velas-miel',
    slug: 'vela-miel-menta-eucalipto',
    name: 'Vela de Miel — Menta & Eucalipto',
    description: 'Aroma fresco y purificante. Perfecto para home office.',
    price: 680,
    stock: 35,
    badge: 'Nuevo',
    image_url: '/images/prod-vela-menta.jpg',
    is_featured: false,
  },
  {
    categorySlug: 'sahumos',
    slug: 'sahumo-romero-lavanda',
    name: 'Sahúmo de Romero & Lavanda',
    description: 'Hierbas frescas atadas a mano. Para limpiar y calmar espacios.',
    price: 490,
    stock: 60,
    badge: 'Nuevo',
    image_url: '/images/prod-sahumo.jpg',
    is_featured: true,
  },
  {
    categorySlug: 'sahumos',
    slug: 'sahumo-salvia-flores',
    name: 'Sahúmo de Salvia & Flores',
    description: 'Salvia blanca y flores silvestres. Ritual de purificación.',
    price: 520,
    stock: 45,
    badge: null,
    image_url: '/images/prod-sahumo-salvia.jpg',
    is_featured: false,
  },
  {
    categorySlug: 'cosmetica',
    slug: 'jabon-artesanal-avena-miel',
    name: 'Jabón Artesanal — Avena & Miel',
    description: 'Exfoliante natural, hidratante y suave. Para todo tipo de piel.',
    price: 380,
    stock: 80,
    badge: null,
    image_url: '/images/prod-jabon.jpg',
    is_featured: true,
  },
  {
    categorySlug: 'cosmetica',
    slug: 'agua-de-rosas-artesanal',
    name: 'Agua de Rosas Artesanal',
    description: 'Tónico facial 100% natural. Rosa damascena destilada.',
    price: 650,
    stock: 30,
    badge: null,
    image_url: '/images/prod-agua-rosas.jpg',
    is_featured: true,
  },
  {
    categorySlug: 'cosmetica',
    slug: 'balsamo-labios-miel-vainilla',
    name: 'Bálsamo de Labios — Miel & Vainilla',
    description: 'Nutritivo y reparador. Sin colorantes ni conservantes.',
    price: 290,
    stock: 100,
    badge: null,
    image_url: '/images/prod-balsamo.jpg',
    is_featured: false,
  },
  {
    categorySlug: 'personalizados',
    slug: 'box-regalo-ritual-de-pausa',
    name: 'Box Regalo — Ritual de Pausa',
    description: 'Vela + sahúmo + jabón. Presentación premium con dedicatoria.',
    price: 2200,
    stock: 20,
    badge: 'Especial',
    image_url: '/images/prod-box-regalo.jpg',
    is_featured: true,
  },
  {
    categorySlug: 'personalizados',
    slug: 'box-minimo-para-empezar',
    name: 'Box Mínimo — Para Empezar',
    description: 'Vela pequeña + jabón artesanal. Perfecto para conocernos.',
    price: 1100,
    stock: 25,
    badge: null,
    image_url: '/images/prod-box-mini.jpg',
    is_featured: false,
  },
]

async function seed() {
  console.log('🌱 Iniciando seed...')

  // Insertar categorías
  const { data: cats, error: catError } = await supabase
    .from('categories')
    .upsert(categories, { onConflict: 'slug' })
    .select()

  if (catError) {
    console.error('Error en categorías:', catError)
    process.exit(1)
  }
  console.log(`✅ ${cats?.length} categorías insertadas`)

  // Mapear slug → id
  const catMap = Object.fromEntries((cats ?? []).map((c) => [c.slug, c.id]))

  // Preparar productos con category_id
  const prods = products.map(({ categorySlug, ...p }) => ({
    ...p,
    category_id: catMap[categorySlug] ?? null,
  }))

  const { data: inserted, error: prodError } = await supabase
    .from('products')
    .upsert(prods, { onConflict: 'slug' })
    .select()

  if (prodError) {
    console.error('Error en productos:', prodError)
    process.exit(1)
  }
  console.log(`✅ ${inserted?.length} productos insertados`)
  console.log('🎉 Seed completado!')
}

seed()
