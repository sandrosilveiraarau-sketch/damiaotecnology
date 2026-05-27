'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { AlertTriangle, Plus } from 'lucide-react';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';

export default function StockPage() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ productId: '', type: 'IN', quantity: '', reason: '' });

  const { data: stock = [] } = useQuery({
    queryKey: ['stock'],
    queryFn: () => api.get('/stock').then((r) => r.data),
  });

  const { data: movements = [] } = useQuery({
    queryKey: ['stock-movements'],
    queryFn: () => api.get('/stock/movements').then((r) => r.data),
  });

  const addMovement = useMutation({
    mutationFn: (data: any) => api.post('/stock/movements', data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['stock'] });
      qc.invalidateQueries({ queryKey: ['stock-movements'] });
      setShowForm(false);
      setForm({ productId: '', type: 'IN', quantity: '', reason: '' });
    },
  });

  const lowStock = stock.filter((i: any) => Number(i.currentQuantity) <= Number(i.minQuantity));

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Controle de Estoque</h1>
          <p className="text-muted-foreground text-sm">{stock.length} itens no estoque</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:bg-primary/90 transition"
        >
          <Plus size={16} />
          Movimentação
        </button>
      </div>

      {lowStock.length > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4 flex items-start gap-3">
          <AlertTriangle size={20} className="text-orange-500 mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold text-orange-800">Atenção: {lowStock.length} item(s) com estoque baixo</p>
            <p className="text-sm text-orange-600 mt-0.5">
              {lowStock.map((i: any) => i.product?.name).join(', ')}
            </p>
          </div>
        </div>
      )}

      {showForm && (
        <div className="bg-card rounded-2xl p-6 border border-border shadow-sm">
          <h2 className="font-semibold mb-4">Nova Movimentação</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Produto</label>
              <select value={form.productId} onChange={(e) => setForm({ ...form, productId: e.target.value })}
                className="mt-1 w-full px-4 py-2.5 rounded-xl border border-input bg-background text-sm">
                <option value="">Selecionar produto</option>
                {stock.map((i: any) => <option key={i.productId} value={i.productId}>{i.product?.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Tipo</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="mt-1 w-full px-4 py-2.5 rounded-xl border border-input bg-background text-sm">
                <option value="IN">Entrada</option>
                <option value="OUT">Saída</option>
                <option value="ADJUSTMENT">Ajuste</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Quantidade</label>
              <input type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                className="mt-1 w-full px-4 py-2.5 rounded-xl border border-input bg-background text-sm" />
            </div>
            <div>
              <label className="text-sm font-medium">Motivo</label>
              <input value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })}
                className="mt-1 w-full px-4 py-2.5 rounded-xl border border-input bg-background text-sm" />
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button
              onClick={() => addMovement.mutate({ ...form, quantity: parseFloat(form.quantity) })}
              disabled={addMovement.isPending}
              className="px-6 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-medium disabled:opacity-50"
            >
              Registrar
            </button>
            <button onClick={() => setShowForm(false)}
              className="px-6 py-2 border border-border rounded-xl text-sm hover:bg-muted transition">
              Cancelar
            </button>
          </div>
        </div>
      )}

      <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="p-5 border-b border-border">
          <h2 className="font-semibold">Posição Atual do Estoque</h2>
        </div>
        <div className="divide-y divide-border">
          {stock.map((item: any) => {
            const isLow = Number(item.currentQuantity) <= Number(item.minQuantity);
            return (
              <div key={item.id} className="flex items-center justify-between px-5 py-3.5">
                <p className="text-sm font-medium">{item.product?.name}</p>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-muted-foreground">Mín: {Number(item.minQuantity)} {item.unit}</span>
                  <span className={cn('text-sm font-bold px-3 py-1 rounded-full', isLow ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700')}>
                    {Number(item.currentQuantity)} {item.unit}
                  </span>
                </div>
              </div>
            );
          })}
          {stock.length === 0 && (
            <div className="text-center py-8 text-muted-foreground text-sm">
              Nenhum item no estoque. Cadastre produtos primeiro.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
