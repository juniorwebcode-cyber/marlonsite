import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Building2,
  ExternalLink,
  FileEdit,
  Globe,
  Inbox,
  KeyRound,
  LayoutDashboard,
  LogOut,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { auth } from '../../lib/firebase.ts';
import type { StoreData } from '../../server/store.ts';
import {
  changeAdminPassword,
  fetchAdminDashboardData,
  loginAdminWithGoogle,
  logoutAdmin,
} from '../../services/dataService.ts';
import type { Development } from '../../types/realestate.ts';
import { DevelopmentsManager } from './DevelopmentsManager.tsx';
import { LandingPagesManager } from './LandingPagesManager.tsx';
import { LeadsManager } from './LeadsManager.tsx';
import { ReportsDashboard } from './ReportsDashboard.tsx';
import { SiteContentEditor } from './SiteContentEditor.tsx';
import { SocialAndGoogleManager } from './SocialAndGoogleManager.tsx';

type AdminTab =
  | 'overview'
  | 'developments'
  | 'landings'
  | 'leads'
  | 'content'
  | 'socials'
  | 'reports'
  | 'security';

export function AdminPanel({
  adminSession,
  onPasswordUpdated,
  onLogout,
  onRefreshPublic,
  onNavigatePublic,
}: {
  adminSession: { email: string; mustChangePassword: boolean };
  onPasswordUpdated: () => void;
  onLogout: () => void;
  onRefreshPublic: () => Promise<void>;
  onNavigatePublic: (path: string) => void;
}) {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [data, setData] = useState<StoreData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [lpSourceDev, setLpSourceDev] = useState<Development | null>(null);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwdStatus, setPwdStatus] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const store = await fetchAdminDashboardData();
      setData(store);
      await onRefreshPublic();
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Erro ao carregar painel.');
    } finally {
      setLoading(false);
    }
  }, [onRefreshPublic]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdStatus('');
    if (newPassword.length < 8) {
      setPwdStatus('A senha precisa ter pelo menos 8 caracteres.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwdStatus('As senhas não coincidem.');
      return;
    }
    try {
      await changeAdminPassword(newPassword);
      setNewPassword('');
      setConfirmPassword('');
      setPwdStatus('Senha atualizada com segurança.');
      onPasswordUpdated();
    } catch (err) {
      setPwdStatus(err instanceof Error ? err.message : 'Falha ao atualizar senha.');
    }
  };

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'overview', label: 'Visão Geral', icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      id: 'developments',
      label: 'Vitrine de Imóveis',
      icon: <Building2 className="w-4 h-4" />,
      badge: data?.developments.length,
    },
    {
      id: 'landings',
      label: 'Landing Pages',
      icon: <Sparkles className="w-4 h-4" />,
      badge: data?.landingPages.length,
    },
    {
      id: 'leads',
      label: 'Leads & Contatos',
      icon: <Inbox className="w-4 h-4" />,
      badge: data?.leads.filter((l) => l.status === 'Novo').length,
    },
    { id: 'content', label: 'Conteúdo & Identidade', icon: <FileEdit className="w-4 h-4" /> },
    { id: 'socials', label: 'Redes & Google', icon: <Globe className="w-4 h-4" /> },
    { id: 'reports', label: 'Relatórios', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'security', label: 'Segurança & Senha', icon: <KeyRound className="w-4 h-4" /> },
  ];

  const handleLogout = async () => {
    await logoutAdmin();
    onLogout();
  };

  return (
    <div className="min-h-screen bg-[#F4F3F0] text-[#14171C] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-[260px] bg-[#0C0F14] text-stone-200 flex flex-col justify-between shrink-0">
        <div>
          <div className="p-6 border-b border-white/10">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#D8B47D] font-semibold">
              Painel Administrativo
            </p>
            <p className="font-display text-2xl font-semibold text-white mt-1">
              {data?.settings.brokerName || 'Marlon Rodrigues'}
            </p>
            <p className="text-xs text-stone-400 mt-1 truncate">{adminSession.email}</p>
          </div>

          <nav className="p-3 space-y-1">
            {navItems.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#B48A4E] text-white'
                      : 'text-stone-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span className="font-mono tabular-nums text-[11px] opacity-85">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-white/10 space-y-2">
          <button
            type="button"
            onClick={() => onNavigatePublic('/')}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 border border-white/15 text-xs text-stone-200 hover:bg-white/5"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Ver Site Público
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs text-stone-400 hover:text-white"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sair
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0">
        <header className="bg-white border-b border-stone-200 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="text-xs text-stone-500">
            Administração /{' '}
            <span className="text-[#14171C] font-semibold">
              {navItems.find((i) => i.id === tab)?.label}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {!auth.currentUser && (
              <button
                type="button"
                onClick={async () => {
                  try {
                    await loginAdminWithGoogle();
                    await loadData();
                  } catch {
                    // user cancelled popup
                  }
                }}
                className="px-3 py-1.5 border border-stone-300 text-xs font-medium hover:border-[#14171C]"
              >
                Vincular Google (Cloud Firestore)
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setTab('developments');
              }}
              className="px-3.5 py-1.5 bg-[#14171C] text-white text-xs font-semibold"
            >
              Gerenciar Imóveis
            </button>
          </div>
        </header>

        <div className="p-5 sm:p-8 max-w-[1280px] mx-auto space-y-6">
          {/* Mandatory First-Access Password Change Alert */}
          {adminSession.mustChangePassword && tab !== 'security' && (
            <div className="bg-amber-50 border border-amber-300 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-amber-900">
                    Primeiro acesso com senha provisória detectado
                  </p>
                  <p className="text-xs text-amber-800">
                    Por segurança, altere a senha temporária antes de publicar o site em produção.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setTab('security')}
                className="px-4 py-2 bg-amber-800 text-white text-xs font-semibold shrink-0"
              >
                Alterar Senha Agora
              </button>
            </div>
          )}

          {loadError && (
            <div className="p-4 bg-red-50 border border-red-200 text-xs text-red-700">
              {loadError}
            </div>
          )}

          {loading && !data ? (
            <div className="bg-white border border-stone-200 p-12 text-center text-sm text-stone-500">
              Carregando painel administrativo...
            </div>
          ) : data ? (
            <>
              {tab === 'overview' && (
                <div className="space-y-8">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white border border-stone-200 p-5">
                      <p className="text-[11px] uppercase tracking-[0.14em] text-stone-500">
                        Imóveis Publicados
                      </p>
                      <p className="font-mono tabular-nums text-3xl font-semibold mt-1">
                        {data.developments.filter((d) => d.published).length}
                      </p>
                    </div>
                    <div className="bg-white border border-stone-200 p-5">
                      <p className="text-[11px] uppercase tracking-[0.14em] text-stone-500">
                        Landing Pages Ativas
                      </p>
                      <p className="font-mono tabular-nums text-3xl font-semibold mt-1">
                        {data.landingPages.filter((l) => l.published).length}
                      </p>
                    </div>
                    <div className="bg-white border border-stone-200 p-5">
                      <p className="text-[11px] uppercase tracking-[0.14em] text-stone-500">
                        Novos Leads
                      </p>
                      <p className="font-mono tabular-nums text-3xl font-semibold mt-1">
                        {data.leads.filter((l) => l.status === 'Novo').length}
                      </p>
                    </div>
                    <div className="bg-white border border-stone-200 p-5">
                      <p className="text-[11px] uppercase tracking-[0.14em] text-stone-500">
                        Visitas Registradas
                      </p>
                      <p className="font-mono tabular-nums text-3xl font-semibold mt-1">
                        {
                          data.analyticsEvents.filter((e) =>
                            ['page_view', 'property_view', 'landing_view'].includes(e.eventType),
                          ).length
                        }
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white border border-stone-200 p-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-2xl font-semibold">Contatos Recentes</h3>
                        <button
                          type="button"
                          onClick={() => setTab('leads')}
                          className="text-xs font-semibold text-[#9A723A] hover:underline"
                        >
                          Abrir caixa de leads
                        </button>
                      </div>
                      {data.leads.length === 0 ? (
                        <p className="text-xs text-stone-500">Nenhum contato captado ainda.</p>
                      ) : (
                        <div className="divide-y divide-stone-100 text-xs">
                          {data.leads.slice(0, 5).map((l) => (
                            <div key={l.id} className="py-2.5 flex items-center justify-between">
                              <div>
                                <p className="font-semibold text-[#14171C]">{l.name}</p>
                                <p className="text-stone-500">
                                  {l.developmentName || 'Geral'} · {l.whatsapp}
                                </p>
                              </div>
                              <span className="font-medium text-stone-700">{l.status}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="bg-white border border-stone-200 p-6 space-y-4">
                      <h3 className="font-display text-2xl font-semibold">Ações Rápidas</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <button
                          type="button"
                          onClick={() => setTab('developments')}
                          className="p-4 border border-stone-200 text-left hover:border-[#14171C]"
                        >
                          <p className="font-semibold">Cadastrar Imóvel</p>
                          <p className="text-stone-500 mt-1">
                            Adicionar imóvel ou empreendimento à vitrine
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() => setTab('landings')}
                          className="p-4 border border-stone-200 text-left hover:border-[#14171C]"
                        >
                          <p className="font-semibold">Gerar Landing Page</p>
                          <p className="text-stone-500 mt-1">
                            Criar página dedicada com QR Code e Open Graph
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() => setTab('content')}
                          className="p-4 border border-stone-200 text-left hover:border-[#14171C]"
                        >
                          <p className="font-semibold">Editar Textos &amp; Contatos</p>
                          <p className="text-stone-500 mt-1">
                            Atualizar CRECI, WhatsApp, foto e banner principal
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() => setTab('reports')}
                          className="p-4 border border-stone-200 text-left hover:border-[#14171C]"
                        >
                          <p className="font-semibold">Relatórios do Site</p>
                          <p className="text-stone-500 mt-1">
                            Visitas, conversões e exportação CSV/PDF
                          </p>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {tab === 'developments' && (
                <DevelopmentsManager
                  developments={data.developments}
                  onReload={loadData}
                  onGenerateLanding={(dev) => {
                    setLpSourceDev(dev);
                    setTab('landings');
                  }}
                  onOpenPublic={(slug) => onNavigatePublic(`/empreendimento/${slug}`)}
                />
              )}

              {tab === 'landings' && (
                <LandingPagesManager
                  developments={data.developments}
                  landingPages={data.landingPages}
                  settings={data.settings}
                  initialDevelopment={lpSourceDev}
                  onClearInitialDevelopment={() => setLpSourceDev(null)}
                  onReload={loadData}
                  onOpenPublicLanding={(slug) => onNavigatePublic(`/lancamento/${slug}`)}
                />
              )}

              {tab === 'leads' && (
                <LeadsManager
                  leads={data.leads}
                  activities={data.leadActivities}
                  onReload={loadData}
                />
              )}

              {tab === 'content' && (
                <SiteContentEditor
                  settings={data.settings}
                  content={data.content}
                  onReload={loadData}
                />
              )}

              {tab === 'socials' && (
                <SocialAndGoogleManager
                  socials={data.socials}
                  integrations={data.integrations}
                  onReload={loadData}
                />
              )}

              {tab === 'reports' && (
                <ReportsDashboard
                  events={data.analyticsEvents}
                  leads={data.leads}
                  developments={data.developments}
                  landingPages={data.landingPages}
                  integrations={data.integrations}
                />
              )}

              {tab === 'security' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <form
                    onSubmit={handlePasswordChange}
                    className="bg-white border border-stone-200 p-6 space-y-4"
                  >
                    <h2 className="font-display text-2xl font-semibold">
                      Alterar Senha Administrativa
                    </h2>
                    <p className="text-xs text-stone-600">
                      A nova senha é protegida com hash scrypt no servidor.
                    </p>
                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1">
                        Nova senha (mínimo 8 caracteres)
                      </label>
                      <input
                        type="password"
                        required
                        minLength={8}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-stone-300"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1">
                        Confirmar nova senha
                      </label>
                      <input
                        type="password"
                        required
                        minLength={8}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-stone-300"
                      />
                    </div>
                    {pwdStatus && <p className="text-xs font-medium text-[#9A723A]">{pwdStatus}</p>}
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-[#14171C] text-white text-xs font-semibold"
                    >
                      Atualizar Senha
                    </button>
                  </form>

                  <div className="bg-white border border-stone-200 p-6 space-y-4">
                    <h2 className="font-display text-2xl font-semibold">Registro de Auditoria</h2>
                    <div className="max-h-72 overflow-y-auto divide-y divide-stone-100 text-xs">
                      {data.auditLogs.length === 0 ? (
                        <p className="text-stone-500">Nenhuma atividade registrada.</p>
                      ) : (
                        data.auditLogs.slice(0, 20).map((log) => (
                          <div key={log.id} className="py-2 flex items-center justify-between gap-2">
                            <span className="font-mono text-stone-700">{log.action}</span>
                            <span className="font-mono tabular-nums text-stone-400">
                              {new Date(log.createdAt).toLocaleString('pt-BR')}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : null}
        </div>
      </main>
    </div>
  );
}
