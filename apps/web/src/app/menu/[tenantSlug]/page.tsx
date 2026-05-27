'use client';

import { useState, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import {
  ShoppingCart, Search, X, Plus, Minus, ChevronRight,
  MapPin, Phone, User, CreditCard, Banknote, Smartphone,
  CheckCircle, Loader2, Clock, Flame,
} from 'lucide-react';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';

/* ─── Types ────────────────────────────────────────────────────── */

interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  isFeatured: boolean;
  category?: { id: string; name: string };
}

interface CartItem {
  product: Product;
  quantity: number;
  notes?: string;
}

const PAYMENT_METHODS = [
  { value: 'CASH',        label: 'Dinheiro',     icon: Banknote },
  { value: 'PIX',         label: 'PIX',          icon: Smartphone },
  { value: 'CREDIT_CARD', label: 'Crédito',      icon: CreditCard },
  { value: 'DEBIT_CARD',  label: 'Débito',       icon: CreditCard },
];

const ORDER_TYPES = [
  { value: 'DELIVERY', label: 'Delivery' },
  { value: 'TAKEOUT',  label: 'Retirada' },
];

/* ─── Format helpers ────────────────────────────────────────────── */
const fmt = (n: number) =>
  n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

/* ─── Cart drawer ───────────────────────────────────────────────── */
function CartDrawer({
  items, onClose, onUpdate, primaryColor, tenantId,
}: {
  items: CartItem[];
  onClose: () => void;
  onUpdate: (id: string, qty: number) => void;
  primaryColor: string;
  tenantId: string;
}) {
  const [step, setStep] = useState<'cart' | 'checkout' | 'success'>('cart');
  const [loading, setLoading] = useState(false);
  const [orderCode, setOrderCode] = useState<number | null>(null);
  const [form, setForm] = useState({
    customerName: '',
    customerPhone: '',
    deliveryAddress: '',
    paymentMethod: 'PIX',
    type: 'DELIVERY',
    notes: '',
  });

  const subtotal = items.reduce((s, i) => s + i.product.price * i.quantity, 0);
  const deliveryFee = form.type === 'DELIVERY' ? 5 : 0;
  const total = subtotal + deliveryFee;

  const handleCheckout = async () => {
    setLoading(true);
    try {
      const res = await api.post('/orders/public', {
        tenantId,
        type: form.type,
        customerName: form.customerName || undefined,
        customerPhone: form.customerPhone || undefined,
        deliveryAddress: form.type === 'DELIVERY' ? form.deliveryAddress : undefined,
        paymentMethod: form.paymentMethod,
        notes: form.notes || undefined,
        items: items.map((i) => ({
          productId: i.product.id,
          quantity: i.quantity,
          notes: i.notes,
        })),
      });
      setOrderCode(res.data.code);
      setStep('success');
    } catch {
      alert('Erro ao realizar pedido. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div className="flex-1 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      {/* Drawer */}
      <div className="w-full max-w-md bg-white flex flex-col h-full shadow-2xl animate-slide-in-left">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="font-bold text-gray-900 text-lg">
            {step === 'cart' ? 'Seu Pedido' : step === 'checkout' ? 'Finalizar' : 'Pedido Realizado!'}
          </h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 transition">
            <X size={16} />
          </button>
        </div>

        {/* Success */}
        {step === 'success' && (
          <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
            <div className="w-20 h-20 rounded-full flex items-center justify-center mb-5" style={{ background: `${primaryColor}18` }}>
              <CheckCircle size={40} style={{ color: primaryColor }} />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Pedido #{orderCode} confirmado!</h3>
            <p className="text-gray-500 text-sm mb-6">
              Seu pedido foi recebido e já está sendo preparado. Acompanhe pelo WhatsApp ou aguarde na loja.
            </p>
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-8">
              <Clock size={14} />
              <span>Tempo estimado: 30–45 minutos</span>
            </div>
            <button
              onClick={onClose}
              className="w-full py-3.5 rounded-2xl font-semibold text-white"
              style={{ background: primaryColor }}
            >
              Fazer novo pedido
            </button>
          </div>
        )}

        {/* Cart items */}
        {step === 'cart' && (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <ShoppingCart size={40} className="text-gray-200 mb-3" />
                  <p className="font-medium text-gray-400">Carrinho vazio</p>
                  <p className="text-sm text-gray-300 mt-1">Adicione itens do cardápio</p>
                </div>
              ) : (
                items.map((item) => (
                  <div key={item.product.id} className="flex items-center gap-3 bg-gray-50 rounded-2xl p-3">
                    {item.product.imageUrl ? (
                      <img src={item.product.imageUrl} alt={item.product.name} className="w-14 h-14 rounded-xl object-cover flex-shrink-0" />
                    ) : (
                      <div className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl flex-shrink-0" style={{ background: `${primaryColor}15` }}>
                        🍔
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-gray-900 truncate">{item.product.name}</p>
                      <p className="text-sm font-bold mt-0.5" style={{ color: primaryColor }}>{fmt(item.product.price * item.quantity)}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => onUpdate(item.product.id, item.quantity - 1)}
                        className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="text-sm font-bold w-4 text-center">{item.quantity}</span>
                      <button
                        onClick={() => onUpdate(item.product.id, item.quantity + 1)}
                        className="w-7 h-7 rounded-full flex items-center justify-center text-white transition"
                        style={{ background: primaryColor }}
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="px-5 pb-6 border-t border-gray-100 pt-4 space-y-3">
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Subtotal</span>
                  <span>{fmt(subtotal)}</span>
                </div>
                <div className="flex justify-between font-bold text-gray-900">
                  <span>Total</span>
                  <span style={{ color: primaryColor }}>{fmt(subtotal)}</span>
                </div>
                <button
                  onClick={() => setStep('checkout')}
                  className="w-full py-3.5 rounded-2xl font-semibold text-white flex items-center justify-center gap-2"
                  style={{ background: primaryColor }}
                >
                  Continuar
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
          </>
        )}

        {/* Checkout form */}
        {step === 'checkout' && (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              {/* Order type */}
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Tipo do pedido</p>
                <div className="grid grid-cols-2 gap-2">
                  {ORDER_TYPES.map((t) => (
                    <button
                      key={t.value}
                      onClick={() => setForm((f) => ({ ...f, type: t.value }))}
                      className={cn('py-2.5 rounded-xl text-sm font-semibold border-2 transition', form.type === t.value ? 'text-white border-transparent' : 'text-gray-500 border-gray-200')}
                      style={form.type === t.value ? { background: primaryColor, borderColor: primaryColor } : {}}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Customer info */}
              <div className="space-y-3">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Seus dados</p>
                <div className="relative">
                  <User size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    value={form.customerName}
                    onChange={(e) => setForm((f) => ({ ...f, customerName: e.target.value }))}
                    placeholder="Seu nome"
                    className="w-full h-11 pl-10 pr-4 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-gray-400 bg-gray-50"
                  />
                </div>
                <div className="relative">
                  <Phone size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    value={form.customerPhone}
                    onChange={(e) => setForm((f) => ({ ...f, customerPhone: e.target.value }))}
                    placeholder="WhatsApp (opcional)"
                    className="w-full h-11 pl-10 pr-4 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-gray-400 bg-gray-50"
                  />
                </div>
                {form.type === 'DELIVERY' && (
                  <div className="relative">
                    <MapPin size={14} className="absolute left-3.5 top-3.5 text-gray-400" />
                    <textarea
                      value={form.deliveryAddress}
                      onChange={(e) => setForm((f) => ({ ...f, deliveryAddress: e.target.value }))}
                      placeholder="Endereço de entrega completo"
                      rows={2}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-gray-400 bg-gray-50 resize-none"
                    />
                  </div>
                )}
              </div>

              {/* Payment */}
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Pagamento</p>
                <div className="grid grid-cols-2 gap-2">
                  {PAYMENT_METHODS.map(({ value, label, icon: Icon }) => (
                    <button
                      key={value}
                      onClick={() => setForm((f) => ({ ...f, paymentMethod: value }))}
                      className={cn('flex items-center gap-2 py-2.5 px-3 rounded-xl text-sm font-medium border-2 transition', form.paymentMethod === value ? 'text-white border-transparent' : 'text-gray-500 border-gray-200')}
                      style={form.paymentMethod === value ? { background: primaryColor, borderColor: primaryColor } : {}}
                    >
                      <Icon size={13} />
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div>
                <textarea
                  value={form.notes}
                  onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                  placeholder="Observações do pedido (opcional)"
                  rows={2}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-gray-400 bg-gray-50 resize-none"
                />
              </div>
            </div>

            <div className="px-5 pb-6 pt-4 border-t border-gray-100 space-y-3">
              <div className="flex justify-between text-sm text-gray-500">
                <span>Subtotal</span><span>{fmt(subtotal)}</span>
              </div>
              {form.type === 'DELIVERY' && (
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Taxa de entrega</span><span>{fmt(deliveryFee)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-gray-900 text-base">
                <span>Total</span>
                <span style={{ color: primaryColor }}>{fmt(total)}</span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setStep('cart')}
                  className="h-12 px-4 rounded-2xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition"
                >
                  Voltar
                </button>
                <button
                  onClick={handleCheckout}
                  disabled={loading}
                  className="flex-1 h-12 rounded-2xl font-semibold text-white flex items-center justify-center gap-2 disabled:opacity-70 transition"
                  style={{ background: primaryColor }}
                >
                  {loading ? <Loader2 size={16} className="animate-spin" /> : null}
                  {loading ? 'Enviando...' : 'Confirmar Pedido'}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ─── Main page ─────────────────────────────────────────────────── */

export default function MenuPage() {
  const { tenantSlug } = useParams<{ tenantSlug: string }>();
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  const { data: tenant, isLoading: loadingTenant } = useQuery({
    queryKey: ['public-tenant', tenantSlug],
    queryFn: () => api.get(`/tenants/slug/${tenantSlug}`).then((r) => r.data),
    enabled: !!tenantSlug,
  });

  const { data: products = [], isLoading: loadingProducts } = useQuery({
    queryKey: ['public-products', tenant?.id],
    queryFn: () => api.get(`/products/public/${tenant.id}`).then((r) => r.data),
    enabled: !!tenant?.id,
  });

  const primaryColor = tenant?.branding?.primaryColor ?? '#FF6B35';

  const categories = useMemo(
    () => [...new Set((products as Product[]).map((p) => p.category?.name).filter(Boolean))] as string[],
    [products],
  );

  const filtered = useMemo(
    () => (products as Product[]).filter(
      (p) =>
        p.name.toLowerCase().includes(search.toLowerCase()) &&
        (!activeCategory || p.category?.name === activeCategory),
    ),
    [products, search, activeCategory],
  );

  const featured = useMemo(
    () => (products as Product[]).filter((p) => p.isFeatured).slice(0, 5),
    [products],
  );

  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);
  const cartTotal = cart.reduce((s, i) => s + i.product.price * i.quantity, 0);

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) return prev.map((i) => i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateCart = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((i) => i.product.id !== productId));
    } else {
      setCart((prev) => prev.map((i) => i.product.id === productId ? { ...i, quantity } : i));
    }
  };

  const getQty = (productId: string) => cart.find((i) => i.product.id === productId)?.quantity ?? 0;

  if (loadingTenant) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <Loader2 size={28} className="animate-spin text-orange-400" />
          <p className="text-sm text-gray-400">Carregando cardápio...</p>
        </div>
      </div>
    );
  }

  if (!tenant) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-4xl mb-3">😕</p>
          <p className="font-semibold text-gray-700">Restaurante não encontrado</p>
          <p className="text-sm text-gray-400 mt-1">Verifique o link e tente novamente</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-32">
      {/* Hero header */}
      <div className="relative overflow-hidden" style={{ background: `linear-gradient(160deg, ${primaryColor} 0%, ${primaryColor}cc 100%)` }}>
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'40\' height=\'40\' viewBox=\'0 0 40 40\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'%23fff\' fill-opacity=\'1\'%3E%3Ccircle cx=\'20\' cy=\'20\' r=\'2\'/%3E%3C/g%3E%3C/svg%3E")' }} />
        <div className="relative px-5 pt-12 pb-8 flex flex-col items-center text-center">
          {tenant.branding?.logoUrl ? (
            <img src={tenant.branding.logoUrl} alt={tenant.name} className="w-20 h-20 rounded-2xl object-cover mb-4 border-4 border-white/30 shadow-lg" />
          ) : (
            <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-4xl mb-4 shadow-lg">
              🍔
            </div>
          )}
          <h1 className="text-2xl font-bold text-white mb-1">{tenant.name}</h1>
          {tenant.branding?.welcomeMessage && (
            <p className="text-white/80 text-sm max-w-xs">{tenant.branding.welcomeMessage}</p>
          )}
          <div className="flex items-center gap-1.5 mt-3 text-white/70 text-xs">
            <div className="w-1.5 h-1.5 rounded-full bg-green-300 animate-pulse" />
            <span>Aberto agora</span>
          </div>
        </div>
      </div>

      {/* Search bar */}
      <div className="px-4 -mt-5 mb-4 relative z-10">
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 flex items-center gap-3 px-4 h-12">
          <Search size={16} className="text-gray-400 flex-shrink-0" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar no cardápio..."
            className="flex-1 text-sm bg-transparent focus:outline-none text-gray-700 placeholder:text-gray-400"
          />
          {search && (
            <button onClick={() => setSearch('')}>
              <X size={14} className="text-gray-400" />
            </button>
          )}
        </div>
      </div>

      {/* Categories */}
      {categories.length > 0 && (
        <div className="px-4 mb-5 overflow-x-auto flex gap-2 scrollbar-none">
          <button
            onClick={() => setActiveCategory(null)}
            className="flex-shrink-0 px-4 py-2 rounded-full text-sm font-semibold transition-all border-2"
            style={!activeCategory ? { background: primaryColor, color: 'white', borderColor: primaryColor } : { background: 'white', color: '#6b7280', borderColor: '#e5e7eb' }}
          >
            Todos
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(activeCategory === cat ? null : cat)}
              className="flex-shrink-0 px-4 py-2 rounded-full text-sm font-semibold transition-all border-2"
              style={activeCategory === cat ? { background: primaryColor, color: 'white', borderColor: primaryColor } : { background: 'white', color: '#6b7280', borderColor: '#e5e7eb' }}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Featured */}
      {!search && !activeCategory && featured.length > 0 && (
        <div className="mb-6">
          <div className="flex items-center gap-2 px-4 mb-3">
            <Flame size={14} style={{ color: primaryColor }} />
            <h2 className="font-bold text-gray-900 text-[15px]">Destaques</h2>
          </div>
          <div className="px-4 flex gap-3 overflow-x-auto scrollbar-none pb-1">
            {featured.map((product) => {
              const qty = getQty(product.id);
              return (
                <div key={product.id} className="flex-shrink-0 w-44 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="h-28 bg-gray-50 flex items-center justify-center overflow-hidden">
                    {product.imageUrl ? (
                      <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-4xl">🍔</span>
                    )}
                  </div>
                  <div className="p-3">
                    <p className="font-semibold text-[13px] text-gray-900 leading-snug mb-1 line-clamp-2">{product.name}</p>
                    <p className="font-bold text-[14px] mb-2" style={{ color: primaryColor }}>{fmt(product.price)}</p>
                    {qty > 0 ? (
                      <div className="flex items-center gap-2">
                        <button onClick={() => updateCart(product.id, qty - 1)} className="w-6 h-6 rounded-full border border-gray-200 flex items-center justify-center"><Minus size={10} /></button>
                        <span className="text-xs font-bold">{qty}</span>
                        <button onClick={() => addToCart(product)} className="w-6 h-6 rounded-full flex items-center justify-center text-white" style={{ background: primaryColor }}><Plus size={10} /></button>
                      </div>
                    ) : (
                      <button onClick={() => addToCart(product)} className="w-full py-1.5 rounded-xl text-xs font-semibold text-white" style={{ background: primaryColor }}>
                        Adicionar
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Product list */}
      <div className="px-4">
        {!search && !activeCategory && <h2 className="font-bold text-gray-900 text-[15px] mb-3">Cardápio completo</h2>}

        {loadingProducts ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl h-24 animate-pulse border border-gray-100" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Search size={32} className="text-gray-200 mb-3" />
            <p className="font-medium text-gray-400">Nenhum produto encontrado</p>
            <p className="text-sm text-gray-300 mt-1">Tente outra busca</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((product) => {
              const qty = getQty(product.id);
              return (
                <div key={product.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm flex overflow-hidden">
                  <div className="flex-1 p-4">
                    <p className="font-semibold text-[14px] text-gray-900 mb-1">{product.name}</p>
                    {product.description && (
                      <p className="text-xs text-gray-400 mb-2 line-clamp-2 leading-relaxed">{product.description}</p>
                    )}
                    <div className="flex items-center justify-between">
                      <p className="font-bold text-[15px]" style={{ color: primaryColor }}>{fmt(product.price)}</p>
                      {qty > 0 ? (
                        <div className="flex items-center gap-2">
                          <button onClick={() => updateCart(product.id, qty - 1)} className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-50 transition"><Minus size={11} /></button>
                          <span className="text-sm font-bold w-4 text-center">{qty}</span>
                          <button onClick={() => addToCart(product)} className="w-7 h-7 rounded-full flex items-center justify-center text-white transition" style={{ background: primaryColor }}><Plus size={11} /></button>
                        </div>
                      ) : (
                        <button
                          onClick={() => addToCart(product)}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-white transition active:scale-95"
                          style={{ background: primaryColor }}
                        >
                          <Plus size={11} />
                          Adicionar
                        </button>
                      )}
                    </div>
                  </div>
                  {product.imageUrl && (
                    <div className="w-24 flex-shrink-0">
                      <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Cart FAB */}
      {cartCount > 0 && (
        <div className="fixed bottom-6 left-4 right-4 z-40 animate-fade-in-up">
          <button
            onClick={() => setCartOpen(true)}
            className="w-full h-14 rounded-2xl shadow-xl flex items-center px-5 gap-3 font-semibold text-white transition active:scale-[0.98]"
            style={{ background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}cc)`, boxShadow: `0 8px 24px ${primaryColor}50` }}
          >
            <div className="w-7 h-7 rounded-xl bg-white/20 flex items-center justify-center text-xs font-bold">
              {cartCount}
            </div>
            <span className="flex-1 text-left">Ver carrinho</span>
            <span className="text-sm opacity-90">{fmt(cartTotal)}</span>
            <ChevronRight size={16} />
          </button>
        </div>
      )}

      {/* Cart drawer */}
      {cartOpen && (
        <CartDrawer
          items={cart}
          onClose={() => { setCartOpen(false); setCart([]); }}
          onUpdate={updateCart}
          primaryColor={primaryColor}
          tenantId={tenant.id}
        />
      )}
    </div>
  );
}
