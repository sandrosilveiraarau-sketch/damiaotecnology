'use client';

import { useQuery } from '@tanstack/react-query';
import { ShoppingBag, DollarSign, Clock, TrendingUp, AlertTriangle, Medal, ArrowUpRight, Package } from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { api } from '@/lib/api';
import { formatCurrency, cn } from '@/lib/utils';

interface StatCardProps {
  icon: React.ElementType;
  label: string;
  value: string | number;
  subtitle?: string;
  gradient: string;
  glow: string;
  trend?: number;
  delay?: string;
}

function StatCard({ icon: Icon, label, value, subtitle, gradient, glow, trend, delay = '' }: StatCardProps) {
  return (
    <div
      className={cn('bg-card rounded-2xl p-5 border border-border relative overflow-hidden group transition-all duration-200 hover:-translate-y-0.5 animate-fade-in-up', delay)}
      style={{ boxShadow: `0 1px 3px rgba(0,0,0,0.06), ${glow}` }}
    >
      <div className="flex items-start justify-between mb-4">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: gradient }}
        >
          <Icon size={17} className="text-white" />
        </div>
        {trend !== undefined && (
          <div className={cn(
            'flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-lg',
            trend >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500',
          )}>
            <ArrowUpRight size={11} className={trend < 0 ? 'rotate-90' : ''} />
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <p className="text-[13px] font-medium text-muted-foreground leading-none mb-2">{label}</p>
      <p className="text-2xl font-bold text-foreground tracking-tight">{value}</p>
      {subtitle && <p className="text-[11px] text-muted-foreground mt-1.5 leading-snug">{subtitle}</p>}

      {/* Subtle bg glow */}
      <div
        className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full opacity-[0.06] pointer-events-none"
        style={{ background: gradient }}
      />
    </div>
  );
}

function CustomTooltip({ active, payload, label }: any) {
  if (active && payload?.length) {
    return (
      <div className="bg-card border border-border rounded-xl px-4 py-3 shadow-lg text-sm">
        <p className="text-muted-foreground text-xs mb-1">{label}</p>
        <p className="font-bold text-foreground">{formatCurrency(payload[0].value)}</p>
      </div>
    );
  }
  return null;
}

function SkeletonCard() {
  return (
    <div className="bg-card rounded-2xl p-5 border border-border animate-pulse">
      <div className="flex items-start justify-between mb-4">
        <div className="w-10 h-10 rounded-xl bg-muted" />
      </div>
      <div className="h-3 bg-muted rounded w-24 mb-2" />
      <div className="h-7 bg-muted rounded w-32" />
    </div>
  );
}

export default function DashboardPage() {
  const { data: summary, isLoading } = useQuery({
    queryKey: ['dashboard-summary'],
    queryFn: () => api.get('/dashboard/summary').then((r) => r.data),
    refetchInterval: 30000,
  });

  const { data: chart = [] } = useQuery({
    queryKey: ['revenue-chart'],
    queryFn: () => api.get('/dashboard/revenue-chart?days=14').then((r) => r.data),
  });

  return (
    <div className="p-6 xl:p-8 space-y-6 max-w-[1400px]">

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
        ) : (
          <>
            <StatCard
              icon={ShoppingBag}
              label="Pedidos Hoje"
              value={summary?.today?.orders ?? 0}
              subtitle="pedidos realizados hoje"
              gradient="linear-gradient(135deg, #ff6b35, #f59e0b)"
              glow="0 4px 20px rgba(255,107,53,0.1)"
              delay="delay-75"
            />
            <StatCard
              icon={DollarSign}
              label="Faturamento Hoje"
              value={formatCurrency(summary?.today?.revenue ?? 0)}
              subtitle="receita do dia"
              gradient="linear-gradient(135deg, #10b981, #059669)"
              glow="0 4px 20px rgba(16,185,129,0.1)"
              delay="delay-100"
            />
            <StatCard
              icon={Clock}
              label="Em Andamento"
              value={summary?.pendingOrders ?? 0}
              subtitle="pedidos aguardando preparo ou entrega"
              gradient="linear-gradient(135deg, #6366f1, #8b5cf6)"
              glow="0 4px 20px rgba(99,102,241,0.1)"
              delay="delay-150"
            />
            <StatCard
              icon={TrendingUp}
              label="Faturamento do Mês"
              value={formatCurrency(summary?.month?.revenue ?? 0)}
              subtitle="receita acumulada no mês"
              gradient="linear-gradient(135deg, #3b82f6, #2563eb)"
              glow="0 4px 20px rgba(59,130,246,0.1)"
              delay="delay-200"
            />
          </>
        )}
      </div>

      {/* Chart */}
      <div className="bg-card rounded-2xl border border-border p-6 animate-fade-in-up delay-300">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-[15px] font-semibold text-foreground">Faturamento</h2>
            <p className="text-[12px] text-muted-foreground mt-0.5">Últimos 14 dias</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-400 inline-block" />
            Receita diária
          </div>
        </div>
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={chart} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ff6b35" stopOpacity={0.2} />
                <stop offset="100%" stopColor="#ff6b35" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
              axisLine={false}
              tickLine={false}
              dy={8}
            />
            <YAxis
              tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `R$${v}`}
              width={52}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'hsl(var(--border))', strokeWidth: 1 }} />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#ff6b35"
              strokeWidth={2.5}
              fill="url(#colorRevenue)"
              dot={false}
              activeDot={{ r: 5, fill: '#ff6b35', stroke: '#fff', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Bottom section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Top products */}
        <div className="bg-card rounded-2xl border border-border p-6 animate-fade-in-up delay-400">
          <div className="flex items-center gap-2 mb-5">
            <Medal size={16} className="text-orange-400" />
            <h2 className="text-[15px] font-semibold text-foreground">Top Produtos do Mês</h2>
          </div>

          {(summary?.topProducts ?? []).length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center mb-3">
                <ShoppingBag size={16} className="text-muted-foreground" />
              </div>
              <p className="text-sm font-medium text-foreground">Sem vendas ainda</p>
              <p className="text-xs text-muted-foreground mt-1">Os produtos mais vendidos aparecerão aqui</p>
            </div>
          ) : (
            <div className="space-y-3">
              {summary.topProducts.map((p: any, i: number) => (
                <div key={p.productId} className="flex items-center gap-3 py-1">
                  <div
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0"
                    style={{
                      background: i === 0
                        ? 'linear-gradient(135deg,#f59e0b,#d97706)'
                        : i === 1
                        ? 'linear-gradient(135deg,#9ca3af,#6b7280)'
                        : 'linear-gradient(135deg,#b45309,#92400e)',
                      color: 'white',
                    }}
                  >
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium text-foreground truncate">{p.productName}</p>
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <span className="text-[12px] font-semibold text-foreground">{p._sum.quantity}</span>
                    <span className="text-[11px] text-muted-foreground">un.</span>
                  </div>
                  <div className="w-20 h-1.5 rounded-full bg-muted overflow-hidden flex-shrink-0">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.min(100, (p._sum.quantity / (summary.topProducts[0]?._sum?.quantity || 1)) * 100)}%`,
                        background: 'linear-gradient(90deg, #ff6b35, #f59e0b)',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Low stock alert */}
        <div className="bg-card rounded-2xl border border-border p-6 animate-fade-in-up delay-500">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-7 h-7 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center">
              <AlertTriangle size={13} className="text-amber-500" />
            </div>
            <h2 className="text-[15px] font-semibold text-foreground">Estoque Baixo</h2>
            {(summary?.lowStockItems ?? []).length > 0 && (
              <span className="ml-auto text-xs font-semibold bg-amber-50 text-amber-600 border border-amber-200 px-2 py-0.5 rounded-full">
                {summary.lowStockItems.length} ite{summary.lowStockItems.length > 1 ? 'ns' : 'm'}
              </span>
            )}
          </div>

          {(summary?.lowStockItems ?? []).length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center mb-3">
                <Package size={16} className="text-emerald-500" />
              </div>
              <p className="text-sm font-medium text-foreground">Estoque em dia</p>
              <p className="text-xs text-muted-foreground mt-1">Nenhum produto com estoque baixo</p>
            </div>
          ) : (
            <div className="space-y-2">
              {summary.lowStockItems.map((item: any) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between py-2.5 px-3 rounded-xl bg-amber-50/60 border border-amber-100"
                >
                  <span className="text-[13px] font-medium text-foreground truncate">{item.product?.name}</span>
                  <span className="text-xs font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-lg ml-3 flex-shrink-0">
                    {Number(item.currentQuantity)} {item.unit}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
