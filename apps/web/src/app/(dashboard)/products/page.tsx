'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Edit2, Trash2 } from 'lucide-react';
import Image from 'next/image';
import { api } from '@/lib/api';
import { formatCurrency, cn } from '@/lib/utils';

export default function ProductsPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', price: '', categoryId: '', isActive: true });

  const { data: products = [] } = useQuery({
    queryKey: ['products'],
    queryFn: () => api.get('/products').then((r) => r.data),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.get('/products/categories').then((r) => r.data),
  });

  const createProduct = useMutation({
    mutationFn: (data: any) => api.post('/products', data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['products'] });
      setShowForm(false);
      setForm({ name: '', description: '', price: '', categoryId: '', isActive: true });
    },
  });

  const toggleActive = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      api.patch(`/products/${id}`, { isActive }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['products'] }),
  });

  const filtered = products.filter((p: any) =>
    p.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Cardápio</h1>
          <p className="text-muted-foreground text-sm">{products.length} produtos cadastrados</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:bg-primary/90 transition"
        >
          <Plus size={16} />
          Novo Produto
        </button>
      </div>

      <div className="relative">
        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar produto..."
          className="w-full pl-10 pr-4 py-3 rounded-xl border border-input bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      {showForm && (
        <div className="bg-card rounded-2xl p-6 border border-border shadow-sm">
          <h2 className="font-semibold mb-4">Novo Produto</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Nome</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-1 w-full px-4 py-2.5 rounded-xl border border-input bg-background text-sm" />
            </div>
            <div>
              <label className="text-sm font-medium">Preço (R$)</label>
              <input type="number" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="mt-1 w-full px-4 py-2.5 rounded-xl border border-input bg-background text-sm" />
            </div>
            <div>
              <label className="text-sm font-medium">Categoria</label>
              <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                className="mt-1 w-full px-4 py-2.5 rounded-xl border border-input bg-background text-sm">
                <option value="">Sem categoria</option>
                {categories.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Descrição</label>
              <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="mt-1 w-full px-4 py-2.5 rounded-xl border border-input bg-background text-sm" />
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button
              onClick={() => createProduct.mutate({ ...form, price: parseFloat(form.price) })}
              disabled={createProduct.isPending}
              className="px-6 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:bg-primary/90 transition disabled:opacity-50"
            >
              Salvar
            </button>
            <button onClick={() => setShowForm(false)}
              className="px-6 py-2 border border-border rounded-xl text-sm hover:bg-muted transition">
              Cancelar
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((product: any) => (
          <div key={product.id} className={cn('bg-card rounded-2xl border border-border shadow-sm overflow-hidden', !product.isActive && 'opacity-60')}>
            <div className="h-36 bg-muted flex items-center justify-center">
              {product.imageUrl ? (
                <Image src={product.imageUrl} alt={product.name} width={120} height={120} className="object-cover w-full h-full" />
              ) : (
                <span className="text-4xl">🍔</span>
              )}
            </div>
            <div className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold">{product.name}</p>
                  {product.category && <p className="text-xs text-muted-foreground">{product.category.name}</p>}
                </div>
                <p className="font-bold text-primary">{formatCurrency(product.price)}</p>
              </div>
              {product.description && (
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{product.description}</p>
              )}
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
                <button
                  onClick={() => toggleActive.mutate({ id: product.id, isActive: !product.isActive })}
                  className={cn(
                    'text-xs px-3 py-1 rounded-full font-medium transition',
                    product.isActive ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-red-100 text-red-700 hover:bg-red-200',
                  )}
                >
                  {product.isActive ? 'Ativo' : 'Inativo'}
                </button>
                {product.stockItem && (
                  <span className="text-xs text-muted-foreground">
                    Estoque: {Number(product.stockItem.currentQuantity)} {product.stockItem.unit}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
