'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard, ShoppingBag, UtensilsCrossed, Package,
  DollarSign, Bike, Settings, LogOut, Flame, Zap,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth.store';
import { api } from '@/lib/api';

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/orders', icon: ShoppingBag, label: 'Pedidos' },
  { href: '/products', icon: UtensilsCrossed, label: 'Cardápio' },
  { href: '/stock', icon: Package, label: 'Estoque' },
  { href: '/financial', icon: DollarSign, label: 'Financeiro' },
  { href: '/deliverers', icon: Bike, label: 'Entregadores' },
  { href: '/settings', icon: Settings, label: 'Configurações' },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();

  const handleLogout = async () => {
    try { await api.post('/auth/logout'); } catch {}
    logout();
    router.push('/login');
  };

  return (
    <aside
      className="w-[240px] flex-shrink-0 flex flex-col min-h-screen"
      style={{ background: 'linear-gradient(180deg, #0d1117 0%, #111827 100%)' }}
    >
      {/* Brand */}
      <div className="px-5 pt-6 pb-5 border-b border-white/[0.06]">
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{
              background: 'linear-gradient(135deg, #ff6b35 0%, #f59e0b 100%)',
              boxShadow: '0 4px 14px rgba(255, 107, 53, 0.35)',
            }}
          >
            <Flame size={16} className="text-white" />
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-white text-sm leading-tight truncate">
              {user?.tenant?.name ?? 'Damião Tech'}
            </p>
            <div className="flex items-center gap-1 mt-0.5">
              <Zap size={9} className="text-orange-400" />
              <p className="text-[10px] text-white/35 leading-none">Sistema de Gestão</p>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto scrollbar-none">
        <p className="text-[9px] font-bold text-white/20 uppercase tracking-[0.15em] px-3 pb-2">
          Navegação
        </p>

        {navItems.map(({ href, icon: Icon, label }, idx) => {
          const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-150 select-none',
                active
                  ? 'text-white'
                  : 'text-white/40 hover:text-white/75 hover:bg-white/[0.04]',
              )}
              style={active ? {
                background: 'linear-gradient(90deg, rgba(255,107,53,0.18) 0%, rgba(255,107,53,0.06) 100%)',
              } : {}}
            >
              {active && (
                <span
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-full"
                  style={{ background: 'linear-gradient(180deg, #ff6b35, #f59e0b)' }}
                />
              )}
              <Icon
                size={15}
                className={cn(
                  'flex-shrink-0 transition-colors duration-150',
                  active ? 'text-orange-400' : 'text-white/30 group-hover:text-white/55',
                )}
              />
              <span className="flex-1 truncate">{label}</span>
              {active && (
                <span className="w-1.5 h-1.5 rounded-full bg-orange-400 flex-shrink-0" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* User section */}
      <div className="px-3 pb-4 pt-3 border-t border-white/[0.06]">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1">
          <div className="relative flex-shrink-0">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-orange-300"
              style={{ background: 'rgba(255, 107, 53, 0.15)', border: '1px solid rgba(255, 107, 53, 0.2)' }}
            >
              {user?.name?.charAt(0).toUpperCase() ?? '?'}
            </div>
            <span
              className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2"
              style={{ background: '#22c55e', borderColor: '#0d1117' }}
            />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[12px] font-semibold text-white/80 truncate leading-tight">{user?.name ?? 'Usuário'}</p>
            <p className="text-[10px] text-white/30 truncate mt-0.5">{user?.email ?? ''}</p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[12px] font-medium text-white/30 hover:text-red-400 hover:bg-red-500/10 transition-all duration-150 group"
        >
          <LogOut size={13} className="flex-shrink-0 group-hover:text-red-400 transition-colors" />
          <span>Sair da conta</span>
        </button>
      </div>
    </aside>
  );
}
