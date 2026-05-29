'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

interface Order {
  id: string
  status: string
  total: number
  created_at: string
  customer_email: string | null
  delivery_type: string | null
}

interface DashboardData {
  totalProducts: number
  totalOrders: number
  pendingOrders: number
  totalRevenue: number
  monthRevenue: number
  recentOrders: Order[]
  ordersByStatus: Record<string, number>
}

const STATUS_LABELS: Record<string, string> = {
  pending: 'Pendiente',
  paid: 'Pagado',
  processing: 'En preparación',
  shipped: 'Enviado',
  delivered: 'Entregado',
  cancelled: 'Cancelado',
}

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-amber-50 text-amber-600',
  paid: 'bg-green-50 text-green-600',
  processing: 'bg-blue-50 text-blue-600',
  shipped: 'bg-purple-50 text-purple-600',
  delivered: 'bg-emerald-50 text-emerald-600',
  cancelled: 'bg-red-50 text-red-400',
}

const DELIVERY_LABELS: Record<string, string> = {
  local: 'Local',
  departamental: 'Dpto.',
  retiro: 'Retiro',
}

export default function AdminDashboard({ initialData }: { initialData: DashboardData }) {
  const [data, setData] = useState<DashboardData>(initialData)
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())
  const [isRefreshing, setIsRefreshing] = useState(false)

  const fetchData = useCallback(async () => {
    setIsRefreshing(true)
    const supabase = createClient()
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()

    try {
      const [
        { count: totalProducts },
        { count: totalOrders },
        { count: pendingOrders },
        { data: allOrders },
        { data: monthOrders },
        { data: recentOrders },
      ] = await Promise.all([
        supabase.from('products').select('*', { count: 'exact', head: true }).eq('is_active', true),
        supabase.from('orders').select('*', { count: 'exact', head: true }),
        supabase.from('orders').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('orders').select('total, status'),
        supabase.from('orders').select('total').eq('status', 'paid').gte('created_at', startOfMonth),
        supabase
          .from('orders')
          .select('id, status, total, created_at, customer_email, delivery_type')
          .order('created_at', { ascending: false })
          .limit(8),
      ])

      const totalRevenue = allOrders?.filter(o => o.status === 'paid').reduce((s, o) => s + Number(o.total), 0) ?? 0
      const monthRevenue = monthOrders?.reduce((s, o) => s + Number(o.total), 0) ?? 0

      const ordersByStatus: Record<string, number> = {}
      allOrders?.forEach(o => {
        ordersByStatus[o.status] = (ordersByStatus[o.status] ?? 0) + 1
      })

      setData({
        totalProducts: totalProducts ?? 0,
        totalOrders: totalOrders ?? 0,
        pendingOrders: pendingOrders ?? 0,
        totalRevenue,
        monthRevenue,
        recentOrders: (recentOrders ?? []) as Order[],
        ordersByStatus,
      })
      setLastUpdated(new Date())
    } finally {
      setIsRefreshing(false)
    }
  }, [])

  // Polling cada 5 minutos
  useEffect(() => {
    const interval = setInterval(fetchData, 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [fetchData])

  const { totalProducts, totalOrders, pendingOrders, totalRevenue, monthRevenue, recentOrders, ordersByStatus } = data

  const maxStatusCount = Math.max(...Object.values(ordersByStatus), 1)

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-3xl text-[#0c1014]">Dashboard</h1>
          <p className="font-sans text-xs text-[#a79f99] mt-1">
            Actualizado {lastUpdated.toLocaleTimeString('es-UY', { hour: '2-digit', minute: '2-digit' })}
            {isRefreshing && ' · Actualizando...'}
          </p>
        </div>
        <button
          onClick={fetchData}
          disabled={isRefreshing}
          className="font-sans text-xs text-[#a79f99] hover:text-[#665e57] border border-[#ebcda8] rounded-lg px-4 py-2 transition-colors disabled:opacity-50"
        >
          Actualizar ahora
        </button>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Productos activos"
          value={totalProducts}
          icon="◇"
          href="/admin/productos"
        />
        <StatCard
          label="Pedidos pendientes"
          value={pendingOrders}
          icon="◻"
          href="/admin/pedidos"
          highlight={pendingOrders > 0}
        />
        <StatCard
          label="Ingresos del mes"
          value={`$${monthRevenue.toLocaleString('es-UY')}`}
          icon="◈"
        />
        <StatCard
          label="Ingresos totales"
          value={`$${totalRevenue.toLocaleString('es-UY')}`}
          icon="◎"
          sub={`${totalOrders} pedidos en total`}
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Últimos pedidos */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#ebcda8]/50 shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-[#ebcda8]/40 flex items-center justify-between">
            <h2 className="font-serif text-lg text-[#0c1014]">Últimos pedidos</h2>
            <Link href="/admin/pedidos" className="font-sans text-xs text-[#a79f99] hover:text-[#665e57] transition-colors">
              Ver todos →
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <div className="p-12 text-center">
              <p className="font-sans text-sm text-[#a79f99]">No hay pedidos aún.</p>
            </div>
          ) : (
            <div className="divide-y divide-[#ebcda8]/30">
              {recentOrders.map((o) => (
                <Link
                  key={o.id}
                  href={`/admin/pedidos/${o.id}`}
                  className="flex items-center justify-between px-6 py-3.5 hover:bg-[#faf8f5] transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-sans text-sm text-[#0c1014]">
                      #{o.id.slice(0, 8).toUpperCase()}
                    </p>
                    <p className="font-sans text-xs text-[#a79f99] truncate">
                      {o.customer_email ?? '—'}
                      {o.delivery_type && ` · ${DELIVERY_LABELS[o.delivery_type] ?? o.delivery_type}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0 ml-4">
                    <span className={`font-sans text-xs px-2 py-0.5 rounded-full ${STATUS_COLORS[o.status] ?? 'bg-[#faf8f5] text-[#a79f99]'}`}>
                      {STATUS_LABELS[o.status] ?? o.status}
                    </span>
                    <span className="font-sans text-sm font-medium text-[#ee9c60]">
                      ${Number(o.total).toLocaleString('es-UY')}
                    </span>
                    <span className="font-sans text-xs text-[#a79f99]">
                      {new Date(o.created_at).toLocaleDateString('es-UY')}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Distribución por estado */}
        <div className="bg-white rounded-2xl border border-[#ebcda8]/50 shadow-sm p-6">
          <h2 className="font-serif text-lg text-[#0c1014] mb-5">Por estado</h2>
          {Object.keys(ordersByStatus).length === 0 ? (
            <p className="font-sans text-sm text-[#a79f99]">Sin datos.</p>
          ) : (
            <div className="space-y-3">
              {Object.entries(STATUS_LABELS).map(([status, label]) => {
                const count = ordersByStatus[status] ?? 0
                const pct = maxStatusCount > 0 ? Math.round((count / maxStatusCount) * 100) : 0
                return (
                  <div key={status}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-sans text-xs text-[#665e57]">{label}</span>
                      <span className="font-sans text-xs text-[#a79f99]">{count}</span>
                    </div>
                    <div className="h-1.5 bg-[#faf8f5] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#ee9c60] rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function StatCard({
  label,
  value,
  icon,
  href,
  highlight,
  sub,
}: {
  label: string
  value: string | number
  icon: string
  href?: string
  highlight?: boolean
  sub?: string
}) {
  const inner = (
    <div
      className={`bg-white rounded-2xl border shadow-sm p-5 transition-all ${
        highlight
          ? 'border-[#ee9c60]/40 ring-2 ring-[#ee9c60]/10'
          : 'border-[#ebcda8]/50 hover:border-[#ebcda8]'
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <p className="font-sans text-xs uppercase tracking-widest text-[#a79f99]">{label}</p>
        <span className="text-[#ee9c60] text-base">{icon}</span>
      </div>
      <p className={`font-serif text-2xl ${highlight ? 'text-[#ee9c60]' : 'text-[#0c1014]'}`}>
        {value}
      </p>
      {sub && <p className="font-sans text-xs text-[#a79f99] mt-1">{sub}</p>}
    </div>
  )

  if (href) {
    return <Link href={href}>{inner}</Link>
  }
  return inner
}
