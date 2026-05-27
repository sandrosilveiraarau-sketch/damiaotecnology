'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Bike } from 'lucide-react';
import { api } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';

export default function DeliverersPage() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [showSettlement, setShowSettlement] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', phone: '', pixKey: '', vehicleType: 'MOTORCYCLE', commission: '10' });
  const [settlement, setSettlement] = useState({ periodStart: '', periodEnd: '' });

  const { data: deliverers = [] } = useQuery({
    queryKey: ['deliverers'],
    queryFn: () => api.get('/deliverers').then((r) => r.data),
  });

  const { data: settlements = [] } = useQuery({
    queryKey: ['settlements', showSettlement],
    queryFn: () => showSettlement ? api.get(`/deliverers/${showSettlement}/settlements`).then((r) => r.data) : [],
    enabled: !!showSettlement,
  });

  const createDeliverer = useMutation({
    mutationFn: (data: any) => api.post('/deliverers', data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['deliverers'] });
      setShowForm(false);
    },
  });

  const createSettlement = useMutation({
    mutationFn: ({ id, ...data }: any) => api.post(`/deliverers/${id}/settlements`, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['settlements'] }),
  });

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Entregadores</h1>
          <p className="text-muted-foreground text-sm">Gerenciamento e acerto de entregadores</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:bg-primary/90 transition"
        >
          <Plus size={16} />
          Novo Entregador
        </button>
      </div>

      {showForm && (
        <div className="bg-card rounded-2xl p-6 border border-border shadow-sm">
          <h2 className="font-semibold mb-4">Novo Entregador</h2>
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: 'Nome', key: 'name' },
              { label: 'Telefone', key: 'phone' },
              { label: 'Chave PIX', key: 'pixKey' },
              { label: 'Comissão (%)', key: 'commission', type: 'number' },
            ].map(({ label, key, type }) => (
              <div key={key}>
                <label className="text-sm font-medium">{label}</label>
                <input
                  type={type ?? 'text'}
                  value={(form as any)[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className="mt-1 w-full px-4 py-2.5 rounded-xl border border-input bg-background text-sm"
                />
              </div>
            ))}
          </div>
          <div className="flex gap-3 mt-4">
            <button
              onClick={() => createDeliverer.mutate({ ...form, commission: parseFloat(form.commission) })}
              disabled={createDeliverer.isPending}
              className="px-6 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-medium disabled:opacity-50"
            >
              Salvar
            </button>
            <button onClick={() => setShowForm(false)} className="px-6 py-2 border border-border rounded-xl text-sm hover:bg-muted transition">
              Cancelar
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {deliverers.map((d: any) => (
          <div key={d.id} className="bg-card rounded-2xl p-5 border border-border shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Bike size={18} className="text-primary" />
              </div>
              <div>
                <p className="font-semibold">{d.name}</p>
                <p className="text-xs text-muted-foreground">{d.vehicleType} • {d.commission}% comissão</p>
              </div>
              <span className={`ml-auto text-xs px-2 py-0.5 rounded-full ${d.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {d.isActive ? 'Ativo' : 'Inativo'}
              </span>
            </div>
            {d.phone && <p className="text-sm text-muted-foreground">📱 {d.phone}</p>}
            {d.pixKey && <p className="text-sm text-muted-foreground">💳 PIX: {d.pixKey}</p>}
            <button
              onClick={() => setShowSettlement(showSettlement === d.id ? null : d.id)}
              className="mt-3 w-full py-2 text-sm border border-border rounded-xl hover:bg-muted transition"
            >
              {showSettlement === d.id ? 'Fechar Acertos' : 'Ver Acertos'}
            </button>

            {showSettlement === d.id && (
              <div className="mt-4 pt-4 border-t border-border space-y-3">
                <p className="text-sm font-semibold">Gerar Acerto</p>
                <div className="flex gap-2">
                  <input type="date" value={settlement.periodStart}
                    onChange={(e) => setSettlement({ ...settlement, periodStart: e.target.value })}
                    className="flex-1 px-3 py-2 rounded-xl border border-input bg-background text-xs" />
                  <input type="date" value={settlement.periodEnd}
                    onChange={(e) => setSettlement({ ...settlement, periodEnd: e.target.value })}
                    className="flex-1 px-3 py-2 rounded-xl border border-input bg-background text-xs" />
                </div>
                <button
                  onClick={() => createSettlement.mutate({ id: d.id, ...settlement })}
                  className="w-full py-2 text-xs bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition"
                >
                  Calcular Acerto
                </button>
                {settlements.map((s: any) => (
                  <div key={s.id} className="bg-muted rounded-xl p-3 text-xs">
                    <p className="font-medium">{new Date(s.periodStart).toLocaleDateString('pt-BR')} — {new Date(s.periodEnd).toLocaleDateString('pt-BR')}</p>
                    <p>{s.totalOrders} pedidos • Repasse: <strong>{formatCurrency(s.netAmount)}</strong></p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
        {deliverers.length === 0 && (
          <div className="col-span-3 text-center py-16 bg-card rounded-2xl border border-border">
            <p className="text-4xl mb-3">🏍️</p>
            <p className="font-semibold">Nenhum entregador cadastrado</p>
          </div>
        )}
      </div>
    </div>
  );
}
