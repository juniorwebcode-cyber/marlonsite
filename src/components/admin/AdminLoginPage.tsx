import React, { useState } from 'react';
import { ArrowLeft, KeyRound, Loader2, Lock, Mail } from 'lucide-react';
import { loginAdminWithGoogle, loginAdminWithPassword } from '../../services/dataService.ts';
import type { SiteSettings } from '../../types/realestate.ts';

export function AdminLoginPage({
  settings,
  onLoginSuccess,
  onNavigateHome,
}: {
  settings: SiteSettings;
  onLoginSuccess: (session: { email: string; mustChangePassword: boolean }) => void;
  onNavigateHome: () => void;
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const session = await loginAdminWithPassword(email, password);
      onLoginSuccess(session);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao autenticar.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setGoogleLoading(true);
    try {
      const session = await loginAdminWithGoogle();
      onLoginSuccess(session);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha na autenticação com Google.');
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0C0F14] text-white flex flex-col justify-between p-6">
      <div className="max-w-[1280px] w-full mx-auto">
        <button
          type="button"
          onClick={onNavigateHome}
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-stone-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Voltar ao site público
        </button>
      </div>

      <div className="max-w-md w-full mx-auto bg-[#151922] border border-white/10 p-8 sm:p-10 space-y-6 my-12">
        <div className="space-y-3">
          {settings.logoUrl && (
            <img
              src={settings.logoUrl}
              alt={`Logo ${settings.brokerName}`}
              referrerPolicy="no-referrer"
              className="h-14 w-14 object-cover border border-[#C49B63]/40"
            />
          )}
          <div className="space-y-1.5">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#D8B47D] font-semibold">
              Área Administrativa Interna
            </p>
            <h1 className="font-display text-3xl font-semibold text-white">
              {settings.brokerName}
            </h1>
            <p className="text-xs text-stone-400 leading-relaxed">
              Acesso restrito para gerenciamento de imóveis, landing pages, leads e conteúdo do site.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-xs text-stone-300 mb-1.5">
              E-mail administrativo
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@x.com"
                className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-[#0C0F14] border border-white/15 text-white placeholder:text-stone-500 focus:outline-none focus:border-[#B48A4E]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs text-stone-300 mb-1.5">
              Senha
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-[#0C0F14] border border-white/15 text-white placeholder:text-stone-500 focus:outline-none focus:border-[#B48A4E]"
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3 text-xs border border-red-500/40 bg-red-950/30 text-red-200"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-5 bg-[#B48A4E] text-white text-sm font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
            Entrar no Painel Admin
          </button>
        </form>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-white/10" />
          <span className="shrink mx-3 text-[11px] uppercase tracking-[0.14em] text-stone-500">
            ou via Firebase Auth
          </span>
          <div className="flex-grow border-t border-white/10" />
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={googleLoading}
          className="w-full py-2.5 px-5 border border-white/15 bg-white/5 hover:bg-white/10 text-xs font-semibold text-stone-200 transition-colors flex items-center justify-center gap-2"
        >
          {googleLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
          Entrar com Google (Sincronização Firestore)
        </button>
      </div>

      <div className="text-center text-[11px] text-stone-500">
        Ambiente protegido · Acesso exclusivo administrativo
      </div>
    </div>
  );
}
