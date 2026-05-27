'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { api } from '@/lib/api';
import { Flame, ArrowRight, ShoppingBag, BarChart3, Package, Zap } from 'lucide-react';

const schema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
});

type FormData = z.infer<typeof schema>;

const features = [
  { icon: ShoppingBag, text: 'Pedidos em tempo real via WebSocket' },
  { icon: BarChart3, text: 'Dashboard financeiro completo' },
  { icon: Package, text: 'Controle de estoque inteligente' },
  { icon: Zap, text: 'Multi-tenant — escale sem limites' },
];

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    try {
      setError('');
      const res = await api.post('/auth/login', data);
      setAuth(res.data.user, res.data.accessToken, res.data.refreshToken);
      router.push('/dashboard');
    } catch {
      setError('Email ou senha incorretos. Verifique suas credenciais.');
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel — branding */}
      <div
        className="hidden lg:flex lg:w-[480px] xl:w-[520px] flex-shrink-0 flex-col justify-between p-12 relative overflow-hidden"
        style={{ background: 'linear-gradient(160deg, #0d1117 0%, #111827 60%, #1a0a00 100%)' }}
      >
        {/* Background decoration */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'radial-gradient(circle at 80% 120%, rgba(255,107,53,0.12) 0%, transparent 60%)',
          }}
        />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full pointer-events-none"
          style={{
            background: 'radial-gradient(circle, rgba(255,107,53,0.04) 0%, transparent 70%)',
          }}
        />

        {/* Logo */}
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-16">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center"
              style={{
                background: 'linear-gradient(135deg, #ff6b35, #f59e0b)',
                boxShadow: '0 8px 24px rgba(255,107,53,0.4)',
              }}
            >
              <Flame size={20} className="text-white" />
            </div>
            <div>
              <p className="font-bold text-white text-base leading-tight">Damião Tecnology</p>
              <p className="text-white/35 text-xs">Gestão para Hamburguerias</p>
            </div>
          </div>

          <h2 className="text-3xl xl:text-4xl font-bold text-white leading-snug mb-4">
            Gerencie seu negócio{' '}
            <span
              className="bg-clip-text text-transparent"
              style={{ backgroundImage: 'linear-gradient(90deg, #ff6b35, #f59e0b)' }}
            >
              com precisão.
            </span>
          </h2>
          <p className="text-white/45 text-sm leading-relaxed max-w-xs">
            Plataforma SaaS completa para gestão de pedidos, estoque, financeiro e entregadores em um só lugar.
          </p>
        </div>

        {/* Features */}
        <div className="relative z-10 space-y-4">
          {features.map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-3">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: 'rgba(255,107,53,0.12)', border: '1px solid rgba(255,107,53,0.2)' }}
              >
                <Icon size={14} className="text-orange-400" />
              </div>
              <p className="text-white/55 text-[13px]">{text}</p>
            </div>
          ))}
        </div>

        {/* Bottom */}
        <div className="relative z-10">
          <p className="text-white/20 text-xs">© 2026 Damião Tecnology. Todos os direitos reservados.</p>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center p-6 bg-background">
        <div className="w-full max-w-[400px] animate-fade-in-up">
          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-10 lg:hidden">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #ff6b35, #f59e0b)' }}
            >
              <Flame size={18} className="text-white" />
            </div>
            <p className="font-bold text-foreground text-base">Damião Tecnology</p>
          </div>

          <div className="mb-8">
            <h1 className="text-2xl font-bold text-foreground">Bem-vindo de volta</h1>
            <p className="text-muted-foreground text-sm mt-1.5">
              Entre com suas credenciais para acessar o painel
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-foreground">
                Email
              </label>
              <input
                {...register('email')}
                type="email"
                placeholder="seu@email.com"
                className="w-full h-11 px-4 rounded-xl border border-input bg-card text-sm text-foreground placeholder:text-muted-foreground/60 transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
              {errors.email && (
                <p className="text-destructive text-xs mt-1">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-foreground">
                Senha
              </label>
              <div className="relative">
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  className="w-full h-11 px-4 pr-12 rounded-xl border border-input bg-card text-sm text-foreground placeholder:text-muted-foreground/60 transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/50 hover:text-muted-foreground text-xs transition-colors"
                >
                  {showPassword ? 'ocultar' : 'ver'}
                </button>
              </div>
              {errors.password && (
                <p className="text-destructive text-xs mt-1">{errors.password.message}</p>
              )}
            </div>

            {error && (
              <div className="flex items-start gap-2.5 bg-destructive/8 border border-destructive/20 text-destructive text-[13px] rounded-xl px-4 py-3">
                <span className="mt-px">⚠</span>
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-11 flex items-center justify-center gap-2 rounded-xl text-sm font-semibold text-white transition-all duration-150 disabled:opacity-60 disabled:cursor-not-allowed mt-2"
              style={{
                background: isSubmitting
                  ? 'linear-gradient(135deg, #ff8c5a, #f59e0b)'
                  : 'linear-gradient(135deg, #ff6b35, #f59e0b)',
                boxShadow: isSubmitting ? 'none' : '0 4px 14px rgba(255,107,53,0.35)',
              }}
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Entrando...
                </span>
              ) : (
                <>
                  Entrar no painel
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-border">
            <p className="text-xs text-muted-foreground text-center">Conta demo</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="bg-card border border-border rounded-xl p-3 text-center">
                <p className="text-[11px] font-semibold text-foreground">Admin</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">demo@demoburguer.com</p>
                <p className="text-[10px] text-muted-foreground">demo123</p>
              </div>
              <div className="bg-card border border-border rounded-xl p-3 text-center">
                <p className="text-[11px] font-semibold text-foreground">Super Admin</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">admin@damiao.tech</p>
                <p className="text-[10px] text-muted-foreground">admin123</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
