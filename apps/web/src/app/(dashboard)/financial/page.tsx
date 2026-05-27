'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, TrendingUp, TrendingDown, DollarSign } from 'lucide-react';
import { api } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';

export default function FinancialPage() {
  const qc = useQueryClient();
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ category: '', description: '', amount: '', dueDate: '' });

  const params = `month=${month}&year=${year}`;

  const { data: summary } = useQuery({
    queryKey: ['financial-summary', month, year],
    queryFn: () => api.get(`/financial/summary?${params}`).then((r) => r.data),
  });

  const { data: expenses = [] } = useQuery({
    queryKey: ['expenses', month, year],
    queryFn: () => api.get(`/financial/expenses?${params}`).then((r) => r.data),
  });

  const { data: pending = [] } = useQuery({
    queryKey: ['pending-bills'],
    queryFn: () => api.get('/financial/pending-bills').then((r) => r.data),
  });

  const createExpense = useMutation({
    mutationFn: (data: any) => api.post('/financial/expenses', data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['expenses'] });
      qc.invalidateQueries({ queryKey: ['financial-summary'] });
      setShowForm(false);
      setForm({ category: '', description: '', amount: '', dueDate: '' });
    },
  });

  const payExpense = useMutation({
    mutationFn: (id: string) =>
      api.patch(`/financial/expenses/${id}`, { status: 'PAID', paidAt: new Date() }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['expenses'] });
      qc.invalidateQueries({ queryKey: ['pending-bills'] });
      qc.invalidateQueries({ queryKey: ['financial-summary'] });
    },
  });

  const MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Financeiro</h1>
          <p className="text-muted-foreground text-sm">Controle de contas, receitas e despesas</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={month}
            onChange={(e) => setMonth(+e.target.value)}
            className="px-3 py-2 rounded-xl border border-input bg-card text-sm"
          >
            {MONTHS.map((m, i) => (
              <option key={i} value={i + 1}>{m}</option>
            ))}
          </select>
          <input
            type="number"
            value={year}
            onChange={(e) => setYear(+e.target.value)}
            className="w-24 px-3 py-2 rounded-xl border border-input bg-card text-sm"
          />
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:bg-primary/90 transition"
          >
            <Plus size={16} />
            Nova Despesa
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-card rounded-2xl p-6 border border-border shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm text-muted-foreground">Receita Total</p>
            <div className="p-2 bg-green-500 rounded-xl"><TrendingUp size={16} className="text-white" /></div>
          </div>
          <p className="text-2xl font-bold text-green-600">{formatCurrency(summary?.totalRevenue ?? 0)}</p>
        </div>
        <div className="bg-card rounded-2xl p-6 border border-border shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm text-muted-foreground">Despesas Totais</p>
            <div className="p-2 bg-red-500 rounded-xl"><TrendingDown size={16} className="text-white" /></div>
          </div>
          <p className="text-2xl font-bold text-red-600">{formatCurrency(summary?.totalExpenses ?? 0)}</p>
        </div>
        <div className="bg-card rounded-2xl p-6 border border-border shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm text-muted-foreground">Resultado Líquido</p>
            <div className="p-2 bg-blue-500 rounded-xl"><DollarSign size={16} className="text-white" /></div>
          </div>
          <p className={`text-2xl font-bold ${(summary?.netResult ?? 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {formatCurrency(summary?.netResult ?? 0)}
          </p>
        </div>
      </div>

      {showForm && (
        <div className="bg-card rounded-2xl p-6 border border-border shadow-sm">
          <h2 className="font-semibold mb-4">Nova Despesa</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Categoria</label>
              <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="mt-1 w-full px-4 py-2.5 rounded-xl border border-input bg-background text-sm" placeholder="Ex: Aluguel, Fornecedor..." />
            </div>
            <div>
              <label className="text-sm font-medium">Descrição</label>
              <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="mt-1 w-full px-4 py-2.5 rounded-xl border border-input bg-background text-sm" />
            </div>
            <div>
              <label className="text-sm font-medium">Valor (R$)</label>
              <input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })}
                className="mt-1 w-full px-4 py-2.5 rounded-xl border border-input bg-background text-sm" />
            </div>
            <div>
              <label className="text-sm font-medium">Vencimento</label>
              <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                className="mt-1 w-full px-4 py-2.5 rounded-xl border border-input bg-background text-sm" />
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button onClick={() => createExpense.mutate({ ...form, amount: parseFloat(form.amount) })}
              disabled={createExpense.isPending}
              className="px-6 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:bg-primary/90 transition disabled:opacity-50">
              Salvar
            </button>
            <button onClick={() => setShowForm(false)}
              className="px-6 py-2 border border-border rounded-xl text-sm hover:bg-muted transition">
              Cancelar
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card rounded-2xl p-6 border border-border shadow-sm">
          <h2 className="font-semibold mb-4">Despesas do Mês</h2>
          {expenses.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhuma despesa lançada</p>
          ) : (
            <div className="space-y-3">
              {expenses.map((e: any) => (
                <div key={e.id} className="flex items-center justify-between py-2.5 border-b border-border last:border-0">
                  <div>
                    <p className="text-sm font-medium">{e.description}</p>
                    <p className="text-xs text-muted-foreground">{e.category}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-red-600">{formatCurrency(e.amount)}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${e.status === 'PAID' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                      {e.status === 'PAID' ? 'Pago' : 'Pendente'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-card rounded-2xl p-6 border border-border shadow-sm">
          <h2 className="font-semibold mb-4">Contas a Pagar</h2>
          {pending.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhuma conta pendente</p>
          ) : (
            <div className="space-y-3">
              {pending.map((e: any) => (
                <div key={e.id} className="flex items-center justify-between py-2.5 border-b border-border last:border-0">
                  <div>
                    <p className="text-sm font-medium">{e.description}</p>
                    <p className="text-xs text-muted-foreground">Vence: {new Date(e.dueDate).toLocaleDateString('pt-BR')}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="font-semibold text-red-600">{formatCurrency(e.amount)}</p>
                    <button
                      onClick={() => payExpense.mutate(e.id)}
                      disabled={payExpense.isPending}
                      className="text-xs px-3 py-1 bg-green-500 text-white rounded-lg hover:bg-green-600 transition disabled:opacity-50"
                    >
                      Pagar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
