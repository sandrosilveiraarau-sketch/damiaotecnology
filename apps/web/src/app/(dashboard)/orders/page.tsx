'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { RefreshCw, Clock, ChevronRight, User, Bike, UtensilsCrossed, ShoppingBag } from 'lucide-react';
import { api } from '@/lib/api';
import { formatCurrency, formatDate, ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth.store';
import { io } from 'socket.io-client';

const ORDER_FLOW: Record<string, string> = {
  PENDING: 'CONFIRMED',
  CONFIRMED: 'PREPARING',
  PREPARING: 'READY',
  READY: 'OUT_FOR_DELIVERY',
  OUT_FOR_DELIVERY: 'DELIVERED',
};

const ORDER_TYPE_ICONS: Record<string, React.ElementType> = {
  DELIVERY: Bike,
  TAKEOUT: ShoppingBag,
  DINE_IN: UtensilsCrossed,
};

const ORDER_TYPE_LABELS: Record<string, string> = {
  DELIVERY: 'Delivery',
  TAKEOUT: 'Retirada',
  DINE_IN: 'Mesa',
};

const KANBAN_COLUMNS = [
  {
    status: 'PENDING',
    label: 'Pendentes',
    color: '#f59e0b',
    bg: 'rgba(245,158,11,0.07)',
    border: 'rgba(245,158,11,0.2)',
  },
  {
    status: 'CONFIRMED',
    label: 'Confirmados',
    color: '#3b82f6',
    bg: 'rgba(59,130,246,0.07)',
    border: 'rgba(59,130,246,0.2)',
  },
  {
    status: 'PREPARING',
    label: 'Preparando',
    color: '#8b5cf6',
    bg: 'rgba(139,92,246,0.07)',
    border: 'rgba(139,92,246,0.2)',
  },
  {
    status: 'READY',
    label: 'Prontos',
    color: '#10b981',
    bg: 'rgba(16,185,129,0.07)',
    border: 'rgba(16,185,129,0.2)',
  },
  {
    status: 'OUT_FOR_DELIVERY',
    label: 'Em Entrega',
    color: '#6366f1',
    bg: 'rgba(99,102,241,0.07)',
    border: 'rgba(99,102,241,0.2)',
  },
];

const ALL_STATUSES = [...KANBAN_COLUMNS.map((c) => c.status), 'DELIVERED', 'CANCELLED'];

function OrderCard({ order, onAdvance, isPending }: {
  order: any;
  onAdvance: (id: string, status: string) => void;
  isPending: boolean;
}) {
  const nextStatus = ORDER_FLOW[order.status];
  const TypeIcon = ORDER_TYPE_ICONS[order.type] ?? ShoppingBag;

  return (
    <div className="bg-card rounded-xl border border-border p-4 shadow-sm hover:shadow-md transition-all duration-200 animate-fade-in-up group">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="font-bold text-base text-foreground">#{order.code}</span>
          <div className="flex items-center gap-1 text-[11px] text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
            <TypeIcon size={10} />
            <span>{ORDER_TYPE_LABELS[order.type] ?? order.type}</span>
          </div>
        </div>
        <span className="text-[10px] text-muted-foreground flex items-center gap-1">
          <Clock size={9} />
          {formatDate(order.createdAt)}
        </span>
      </div>

      {/* Customer */}
      {order.customerName && (
        <div className="flex items-center gap-1.5 text-[12px] text-muted-foreground mb-3">
          <User size={11} />
          <span className="font-medium text-foreground truncate">{order.customerName}</span>
        </div>
      )}

      {/* Items */}
      <div className="space-y-1 mb-3 pb-3 border-b border-border">
        {order.items?.slice(0, 3).map((item: any) => (
          <div key={item.id} className="flex items-center gap-2 text-[12px]">
            <span className="w-5 h-5 rounded bg-muted flex items-center justify-center text-[10px] font-bold text-foreground flex-shrink-0">
              {item.quantity}
            </span>
            <span className="text-foreground truncate">{item.product?.name}</span>
          </div>
        ))}
        {order.items?.length > 3 && (
          <p className="text-[11px] text-muted-foreground pl-7">
            +{order.items.length - 3} item{order.items.length - 3 > 1 ? 's' : ''}
          </p>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between">
        <span className="font-bold text-[15px] text-foreground">{formatCurrency(order.total)}</span>
      </div>

      {/* Advance button */}
      {nextStatus && (
        <button
          onClick={() => onAdvance(order.id, nextStatus)}
          disabled={isPending}
          className="mt-3 w-full flex items-center justify-center gap-1.5 py-2 text-[12px] font-semibold rounded-lg transition-all duration-150 disabled:opacity-50"
          style={{
            background: 'linear-gradient(135deg, #ff6b35, #f59e0b)',
            color: 'white',
            boxShadow: '0 2px 8px rgba(255,107,53,0.25)',
          }}
        >
          {ORDER_STATUS_LABELS[nextStatus]}
          <ChevronRight size={12} />
        </button>
      )}
    </div>
  );
}

function KanbanColumn({ column, orders, onAdvance, isPending }: {
  column: typeof KANBAN_COLUMNS[0];
  orders: any[];
  onAdvance: (id: string, status: string) => void;
  isPending: boolean;
}) {
  return (
    <div className="flex-1 min-w-[260px] flex flex-col">
      {/* Column header */}
      <div
        className="flex items-center justify-between px-3 py-2.5 rounded-xl mb-3 border"
        style={{ background: column.bg, borderColor: column.border }}
      >
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ background: column.color }} />
          <span className="text-[12px] font-semibold" style={{ color: column.color }}>
            {column.label}
          </span>
        </div>
        {orders.length > 0 && (
          <span
            className="text-[11px] font-bold w-5 h-5 rounded-full flex items-center justify-center text-white"
            style={{ background: column.color }}
          >
            {orders.length}
          </span>
        )}
      </div>

      {/* Cards */}
      <div className="flex-1 space-y-3 min-h-[120px]">
        {orders.length === 0 ? (
          <div
            className="h-24 rounded-xl border-2 border-dashed flex items-center justify-center"
            style={{ borderColor: column.border }}
          >
            <p className="text-[11px] text-muted-foreground/50">Sem pedidos</p>
          </div>
        ) : (
          orders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              onAdvance={onAdvance}
              isPending={isPending}
            />
          ))
        )}
      </div>
    </div>
  );
}

export default function OrdersPage() {
  const qc = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const [showCompleted, setShowCompleted] = useState(false);

  const { data: orders = [], isLoading, isFetching } = useQuery({
    queryKey: ['orders'],
    queryFn: () => api.get('/orders').then((r) => r.data),
    refetchInterval: 15000,
  });

  const advanceMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api.patch(`/orders/${id}/status`, { status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['orders'] }),
  });

  useEffect(() => {
    if (!user?.tenantId) return;
    const socket = io(`${process.env.NEXT_PUBLIC_API_URL?.replace('/api/v1', '') ?? 'http://localhost:3001'}/orders`);
    socket.emit('join-tenant', user.tenantId);
    socket.on('new-order', () => qc.invalidateQueries({ queryKey: ['orders'] }));
    socket.on('order-status-updated', () => qc.invalidateQueries({ queryKey: ['orders'] }));
    return () => { socket.disconnect(); };
  }, [user?.tenantId, qc]);

  const handleAdvance = (id: string, status: string) => {
    advanceMutation.mutate({ id, status });
  };

  const activeOrders = orders.filter((o: any) => KANBAN_COLUMNS.some((c) => c.status === o.status));
  const completedOrders = orders.filter((o: any) => ['DELIVERED', 'CANCELLED'].includes(o.status));

  const ordersByStatus = KANBAN_COLUMNS.reduce((acc, col) => {
    acc[col.status] = orders.filter((o: any) => o.status === col.status);
    return acc;
  }, {} as Record<string, any[]>);

  const totalActive = activeOrders.length;

  return (
    <div className="p-6 xl:p-8 flex flex-col gap-5 min-h-full">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div>
            <p className="text-[13px] text-muted-foreground">
              {totalActive > 0 ? (
                <span>
                  <span className="font-semibold text-foreground">{totalActive}</span> pedido{totalActive > 1 ? 's' : ''} ativo{totalActive > 1 ? 's' : ''}
                </span>
              ) : (
                'Nenhum pedido ativo no momento'
              )}
            </p>
          </div>
          {isFetching && !isLoading && (
            <span className="text-[11px] text-muted-foreground/60 flex items-center gap-1">
              <RefreshCw size={10} className="animate-spin" />
              atualizando
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => qc.invalidateQueries({ queryKey: ['orders'] })}
            className="flex items-center gap-2 px-3 py-2 rounded-xl border border-border bg-card text-[12px] font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <RefreshCw size={12} className={isFetching ? 'animate-spin' : ''} />
            Atualizar
          </button>
          <button
            onClick={() => setShowCompleted(!showCompleted)}
            className={cn(
              'px-3 py-2 rounded-xl border text-[12px] font-medium transition-colors',
              showCompleted
                ? 'bg-foreground text-background border-foreground'
                : 'border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted',
            )}
          >
            {showCompleted ? 'Ocultar concluídos' : `Ver concluídos (${completedOrders.length})`}
          </button>
        </div>
      </div>

      {/* Loading state */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
            <p className="text-[13px] text-muted-foreground">Carregando pedidos...</p>
          </div>
        </div>
      ) : (
        <>
          {/* Kanban board */}
          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-none">
            {KANBAN_COLUMNS.map((col) => (
              <KanbanColumn
                key={col.status}
                column={col}
                orders={ordersByStatus[col.status] ?? []}
                onAdvance={handleAdvance}
                isPending={advanceMutation.isPending}
              />
            ))}
          </div>

          {/* Completed orders */}
          {showCompleted && completedOrders.length > 0 && (
            <div className="mt-2">
              <div className="flex items-center gap-2 mb-3">
                <div className="h-px flex-1 bg-border" />
                <p className="text-[12px] font-medium text-muted-foreground px-2">
                  Pedidos concluídos e cancelados
                </p>
                <div className="h-px flex-1 bg-border" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {completedOrders.map((order: any) => (
                  <div key={order.id} className="bg-card rounded-xl border border-border p-4 opacity-70">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold text-[13px]">#{order.code}</span>
                      <span className={cn('text-[10px] font-semibold px-2 py-0.5 rounded-full', ORDER_STATUS_COLORS[order.status])}>
                        {ORDER_STATUS_LABELS[order.status]}
                      </span>
                    </div>
                    <div className="text-[12px] text-muted-foreground space-y-0.5">
                      {order.customerName && <p>Cliente: <span className="text-foreground">{order.customerName}</span></p>}
                      <p className="font-semibold text-foreground">{formatCurrency(order.total)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Empty state */}
          {orders.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
                style={{ background: 'linear-gradient(135deg, rgba(255,107,53,0.1), rgba(245,158,11,0.1))' }}
              >
                <ShoppingBag size={24} className="text-orange-400" />
              </div>
              <p className="font-semibold text-foreground">Nenhum pedido ainda</p>
              <p className="text-[13px] text-muted-foreground mt-1.5 max-w-xs">
                Novos pedidos aparecerão aqui automaticamente em tempo real
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
