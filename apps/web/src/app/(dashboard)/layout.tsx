'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { Sidebar } from '@/components/layout/sidebar';
import { Bell } from 'lucide-react';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/orders': 'Pedidos',
  '/products': 'Cardápio',
  '/stock': 'Estoque',
  '/financial': 'Financeiro',
  '/deliverers': 'Entregadores',
  '/settings': 'Configurações',
};

function TopBar() {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite';

  const title = Object.entries(PAGE_TITLES).find(([key]) =>
    pathname === key || (key !== '/dashboard' && pathname.startsWith(key))
  )?.[1] ?? 'Painel';

  return (
    <header className="h-14 bg-card/80 backdrop-blur-sm border-b border-border flex items-center justify-between px-6 sticky top-0 z-20">
      <div className="flex items-center gap-2">
        <h1 className="text-[15px] font-semibold text-foreground">{title}</h1>
      </div>

      <div className="flex items-center gap-3">
        <span className="hidden sm:block text-[13px] text-muted-foreground">
          {greeting},{' '}
          <span className="font-medium text-foreground">
            {user?.name?.split(' ')[0]}
          </span>
        </span>

        <button className="w-8 h-8 rounded-lg border border-border bg-background flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
          <Bell size={14} />
        </button>

        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-orange-300 flex-shrink-0"
          style={{
            background: 'rgba(255, 107, 53, 0.12)',
            border: '1px solid rgba(255, 107, 53, 0.2)',
          }}
        >
          {user?.name?.charAt(0).toUpperCase() ?? '?'}
        </div>
      </div>
    </header>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated) router.replace('/login');
  }, [isAuthenticated, router]);

  if (!isAuthenticated) return null;

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <TopBar />
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
