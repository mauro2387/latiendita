'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import {
  addToCart as addToCartAction,
  addBoxToCart as addBoxToCartAction,
  removeFromCart as removeFromCartAction,
  updateCartQuantity as updateCartQuantityAction,
  type SelectedOption,
  type BoxContentItem,
} from '@/lib/actions/cart'

export type { SelectedOption, BoxContentItem } from '@/lib/actions/cart'

export interface CartProduct {
  id: string
  name: string
  price: number
  image_url: string | null
  slug: string
}

export interface CartVariant {
  id: string
  name: string
  price: number
  stock: number
}

export interface CartBoxTemplate {
  id: string
  slug: string
  name: string
  image_url: string | null
}

export interface CartItem {
  id: string
  quantity: number
  variant_id: string | null
  selected_options: SelectedOption[] | null
  box_template_id: string | null
  box_contents: BoxContentItem[] | null
  box_unit_price: number | null
  products: CartProduct | null
  product_variants: CartVariant | null
  box_templates: CartBoxTemplate | null
}

interface AddItemResult {
  ok: boolean
  error?: string
}

interface CartContextValue {
  items: CartItem[]
  count: number
  total: number
  isLoading: boolean
  isLoggedIn: boolean
  addItem: (
    product: CartProduct,
    quantity?: number,
    variant?: CartVariant | null,
    selectedOptions?: SelectedOption[] | null,
  ) => Promise<AddItemResult>
  addBoxItem: (
    boxTemplate: CartBoxTemplate,
    contents: BoxContentItem[],
    unitPrice: number,
    quantity?: number,
  ) => Promise<AddItemResult>
  updateQty: (itemId: string, quantity: number) => Promise<void>
  removeItem: (itemId: string) => Promise<void>
  refetch: () => Promise<void>
}

function sameOptions(a: SelectedOption[] | null, b: SelectedOption[] | null) {
  const aa = a ?? []
  const bb = b ?? []
  if (aa.length !== bb.length) return false
  for (let i = 0; i < aa.length; i++) {
    if (aa[i].value_id !== bb[i].value_id || aa[i].option_id !== bb[i].option_id) {
      return false
    }
  }
  return true
}

function canonicalize(options: SelectedOption[] | null | undefined): SelectedOption[] {
  if (!options || options.length === 0) return []
  return options
    .slice()
    .sort((a, b) => {
      const byOption = a.option_id.localeCompare(b.option_id)
      if (byOption !== 0) return byOption
      return a.value_id.localeCompare(b.value_id)
    })
    .map((o) => ({
      option_id: o.option_id,
      option_name: o.option_name,
      value_id: o.value_id,
      value_name: o.value_name,
      extra_price: Number(o.extra_price) || 0,
    }))
}

function optionsExtra(options: SelectedOption[] | null) {
  return (options ?? []).reduce((sum, o) => sum + (Number(o.extra_price) || 0), 0)
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [items, setItems] = useState<CartItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const itemsRef = useRef<CartItem[]>([])

  useEffect(() => {
    itemsRef.current = items
  }, [items])

  const fetchCart = useCallback(async () => {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      setItems([])
      setIsLoggedIn(false)
      setIsLoading(false)
      return
    }

    setIsLoggedIn(true)

    const { data } = await supabase
      .from('cart_items')
      .select(
        `id, quantity, variant_id, selected_options,
         box_template_id, box_contents, box_unit_price,
         products (id, name, price, image_url, slug),
         product_variants (id, name, price, stock),
         box_templates (id, slug, name, image_url)`,
      )
      .eq('user_id', user.id)
      .order('created_at', { ascending: true })

    setItems((data as unknown as CartItem[]) ?? [])
    setIsLoading(false)
  }, [])

  useEffect(() => {
    fetchCart()
  }, [fetchCart])

  useEffect(() => {
    const supabase = createClient()
    const channel = supabase
      .channel(`cart-${Date.now()}-${Math.random().toString(36).slice(2)}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'cart_items' },
        fetchCart,
      )
      .subscribe()
    return () => {
      supabase.removeChannel(channel)
    }
  }, [fetchCart])

  useEffect(() => {
    const supabase = createClient()
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      fetchCart()
    })
    return () => subscription.unsubscribe()
  }, [fetchCart])

  const addItem = useCallback(
    async (
      product: CartProduct,
      quantity = 1,
      variant: CartVariant | null = null,
      selectedOptions: SelectedOption[] | null = null,
    ): Promise<AddItemResult> => {
      if (!isLoggedIn) {
        router.push('/login')
        return { ok: false, error: 'not-logged-in' }
      }

      const snapshot = itemsRef.current
      const options = canonicalize(selectedOptions)

      setItems((prev) => {
        const existing = prev.find(
          (it) =>
            !it.box_template_id &&
            it.products?.id === product.id &&
            (it.variant_id ?? null) === (variant?.id ?? null) &&
            sameOptions(it.selected_options, options),
        )
        if (existing) {
          return prev.map((it) =>
            it.id === existing.id
              ? { ...it, quantity: it.quantity + quantity }
              : it,
          )
        }
        const tempId = `temp-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2)}`
        return [
          ...prev,
          {
            id: tempId,
            quantity,
            variant_id: variant?.id ?? null,
            selected_options: options,
            box_template_id: null,
            box_contents: null,
            box_unit_price: null,
            products: product,
            product_variants: variant,
            box_templates: null,
          },
        ]
      })

      const result = await addToCartAction(
        product.id,
        quantity,
        variant?.id ?? null,
        options,
      )

      if (result && 'error' in result && result.error) {
        setItems(snapshot)
        if (/iniciar sesi/i.test(result.error)) {
          router.push('/login')
        }
        return { ok: false, error: result.error }
      }

      fetchCart()
      return { ok: true }
    },
    [fetchCart, isLoggedIn, router],
  )

  const addBoxItem = useCallback(
    async (
      boxTemplate: CartBoxTemplate,
      contents: BoxContentItem[],
      unitPrice: number,
      quantity = 1,
    ): Promise<AddItemResult> => {
      if (!isLoggedIn) {
        router.push('/login')
        return { ok: false, error: 'not-logged-in' }
      }
      if (!contents.length) {
        return { ok: false, error: 'empty-box' }
      }

      const snapshot = itemsRef.current

      const tempId = `temp-${Date.now()}-${Math.random().toString(36).slice(2)}`
      setItems((prev) => [
        ...prev,
        {
          id: tempId,
          quantity,
          variant_id: null,
          selected_options: [],
          box_template_id: boxTemplate.id,
          box_contents: contents,
          box_unit_price: unitPrice,
          products: null,
          product_variants: null,
          box_templates: boxTemplate,
        },
      ])

      const result = await addBoxToCartAction(boxTemplate.id, contents, unitPrice, quantity)

      if (result && 'error' in result && result.error) {
        setItems(snapshot)
        if (/iniciar sesi/i.test(result.error)) {
          router.push('/login')
        }
        return { ok: false, error: result.error }
      }

      fetchCart()
      return { ok: true }
    },
    [fetchCart, isLoggedIn, router],
  )

  const updateQty = useCallback(
    async (itemId: string, quantity: number) => {
      const snapshot = itemsRef.current

      if (quantity <= 0) {
        setItems((prev) => prev.filter((it) => it.id !== itemId))
      } else {
        setItems((prev) =>
          prev.map((it) => (it.id === itemId ? { ...it, quantity } : it)),
        )
      }

      const result = await updateCartQuantityAction(itemId, quantity)
      if (result && 'error' in result && result.error) {
        setItems(snapshot)
      }
    },
    [],
  )

  const removeItem = useCallback(async (itemId: string) => {
    const snapshot = itemsRef.current
    setItems((prev) => prev.filter((it) => it.id !== itemId))

    const result = await removeFromCartAction(itemId)
    if (result && 'error' in result && result.error) {
      setItems(snapshot)
    }
  }, [])

  const count = items.reduce((sum, item) => sum + item.quantity, 0)
  const total = items.reduce((sum, item) => {
    if (item.box_template_id) {
      return sum + (Number(item.box_unit_price) || 0) * item.quantity
    }
    const basePrice = item.product_variants?.price ?? item.products?.price ?? 0
    const extra = optionsExtra(item.selected_options)
    return sum + (basePrice + extra) * item.quantity
  }, 0)

  return (
    <CartContext.Provider
      value={{
        items,
        count,
        total,
        isLoading,
        isLoggedIn,
        addItem,
        addBoxItem,
        updateQty,
        removeItem,
        refetch: fetchCart,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) {
    throw new Error('useCart debe usarse dentro de <CartProvider>')
  }
  return ctx
}
