'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Save, Palette } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';

export default function SettingsPage() {
  const qc = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const [form, setForm] = useState({
    primaryColor: '#FF6B35',
    secondaryColor: '#1A1A2E',
    accentColor: '#F7C59F',
    welcomeMessage: '',
    whatsapp: '',
    instagram: '',
  });

  const { data: branding } = useQuery({
    queryKey: ['branding'],
    queryFn: () => api.get('/tenants/branding').then((r) => r.data).catch(() => null),
    onSuccess: (data: any) => { if (data) setForm({ ...form, ...data }); },
  });

  const saveBranding = useMutation({
    mutationFn: (data: any) => api.patch('/tenants/branding', data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['branding'] }),
  });

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Configurações</h1>
        <p className="text-muted-foreground text-sm">Personalize a aparência e dados do estabelecimento</p>
      </div>

      <div className="bg-card rounded-2xl p-6 border border-border shadow-sm">
        <div className="flex items-center gap-2 mb-6">
          <Palette size={20} className="text-primary" />
          <h2 className="font-semibold">Identidade Visual</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-6">
          {[
            { label: 'Cor Principal', key: 'primaryColor' },
            { label: 'Cor Secundária', key: 'secondaryColor' },
            { label: 'Cor de Destaque', key: 'accentColor' },
          ].map(({ label, key }) => (
            <div key={key}>
              <label className="text-sm font-medium">{label}</label>
              <div className="mt-1 flex items-center gap-3">
                <input
                  type="color"
                  value={(form as any)[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className="w-12 h-12 rounded-xl border border-input cursor-pointer"
                />
                <input
                  value={(form as any)[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-input bg-background text-sm font-mono"
                />
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="text-sm font-medium">Mensagem de Boas-vindas</label>
            <input
              value={form.welcomeMessage}
              onChange={(e) => setForm({ ...form, welcomeMessage: e.target.value })}
              placeholder="Ex: Bem-vindo ao João Burguer!"
              className="mt-1 w-full px-4 py-2.5 rounded-xl border border-input bg-background text-sm"
            />
          </div>
          <div>
            <label className="text-sm font-medium">WhatsApp</label>
            <input
              value={form.whatsapp}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              placeholder="(11) 99999-9999"
              className="mt-1 w-full px-4 py-2.5 rounded-xl border border-input bg-background text-sm"
            />
          </div>
          <div>
            <label className="text-sm font-medium">Instagram</label>
            <input
              value={form.instagram}
              onChange={(e) => setForm({ ...form, instagram: e.target.value })}
              placeholder="@seuperfil"
              className="mt-1 w-full px-4 py-2.5 rounded-xl border border-input bg-background text-sm"
            />
          </div>
        </div>

        <div className="flex items-center gap-3 p-4 bg-muted rounded-xl mb-6">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: form.primaryColor }}>
            <span className="text-xl">🍔</span>
          </div>
          <div>
            <p className="text-sm font-medium">Preview das cores</p>
            <p className="text-xs text-muted-foreground">As cores serão aplicadas no app do cliente</p>
          </div>
          <div className="ml-auto flex gap-2">
            <div className="w-8 h-8 rounded-lg" style={{ backgroundColor: form.primaryColor }} />
            <div className="w-8 h-8 rounded-lg" style={{ backgroundColor: form.secondaryColor }} />
            <div className="w-8 h-8 rounded-lg" style={{ backgroundColor: form.accentColor }} />
          </div>
        </div>

        <button
          onClick={() => saveBranding.mutate(form)}
          disabled={saveBranding.isPending}
          className="flex items-center gap-2 px-6 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:bg-primary/90 transition disabled:opacity-50"
        >
          <Save size={16} />
          {saveBranding.isPending ? 'Salvando...' : 'Salvar Configurações'}
        </button>
      </div>
    </div>
  );
}
