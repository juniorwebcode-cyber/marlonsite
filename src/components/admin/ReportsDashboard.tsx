import { useMemo, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  AnalyticsEvent,
  Development,
  IntegrationConfig,
  LandingPage,
  Lead,
} from '../../types/realestate.ts';

export function ReportsDashboard({
  events,
  leads,
  developments,
  landingPages,
  integrations,
}: {
  events: AnalyticsEvent[];
  leads: Lead[];
  developments: Development[];
  landingPages: LandingPage[];
  integrations: IntegrationConfig;
}) {
  const [daysRange, setDaysRange] = useState<'7' | '30' | '90' | 'all'>('30');

  const cutoff = useMemo(() => {
    if (daysRange === 'all') return 0;
    return Date.now() - Number(daysRange) * 24 * 60 * 60 * 1000;
  }, [daysRange]);

  const filteredEvents = useMemo(
    () => events.filter((e) => new Date(e.createdAt).getTime() >= cutoff),
    [events, cutoff],
  );
  const filteredLeads = useMemo(
    () => leads.filter((l) => new Date(l.createdAt).getTime() >= cutoff),
    [leads, cutoff],
  );

  const totalVisits = filteredEvents.filter((e) =>
    ['page_view', 'property_view', 'landing_view'].includes(e.eventType),
  ).length;
  const whatsappClicks = filteredEvents.filter((e) => e.eventType === 'whatsapp_click').length;
  const shareClicks = filteredEvents.filter((e) => e.eventType === 'share_click').length;
  const conversionRate =
    totalVisits > 0 ? ((filteredLeads.length / totalVisits) * 100).toFixed(1) : '0.0';

  const dailySeries = useMemo(() => {
    const map = new Map<string, { date: string; visitas: number; leads: number }>();
    for (const ev of filteredEvents) {
      const day = ev.createdAt.slice(0, 10);
      const cur = map.get(day) || { date: day, visitas: 0, leads: 0 };
      if (['page_view', 'property_view', 'landing_view'].includes(ev.eventType)) {
        cur.visitas += 1;
      }
      map.set(day, cur);
    }
    for (const l of filteredLeads) {
      const day = l.createdAt.slice(0, 10);
      const cur = map.get(day) || { date: day, visitas: 0, leads: 0 };
      cur.leads += 1;
      map.set(day, cur);
    }
    return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
  }, [filteredEvents, filteredLeads]);

  const topPages = useMemo(() => {
    const counts = new Map<string, number>();
    for (const ev of filteredEvents) {
      if (['page_view', 'property_view', 'landing_view'].includes(ev.eventType)) {
        counts.set(ev.path, (counts.get(ev.path) || 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .map(([path, views]) => ({ path, views }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 6);
  }, [filteredEvents]);

  const leadsByOrigin = useMemo(() => {
    const counts = new Map<string, number>();
    for (const l of filteredLeads) {
      const key = l.trafficOrigin || 'Direto';
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([origin, total]) => ({ origin, total }));
  }, [filteredLeads]);

  const exportReportCsv = () => {
    const rows = [
      ['Métrica', 'Valor'],
      ['Total de Visitas (Telemetria do Site)', String(totalVisits)],
      ['Total de Leads', String(filteredLeads.length)],
      ['Cliques no WhatsApp', String(whatsappClicks)],
      ['Compartilhamentos', String(shareClicks)],
      ['Taxa de Conversão (%)', conversionRate],
      ['Imóveis Publicados', String(developments.filter((d) => d.published).length)],
      ['Landing Pages Ativas', String(landingPages.filter((l) => l.published).length)],
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `relatorio-site-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[#14171C]">
            Relatórios &amp; Desempenho do Site
          </h2>
          <p className="text-sm text-stone-600">
            Métricas reais registradas pelo site · Google Analytics 4:{' '}
            {integrations.ga4MeasurementId || 'Pendente de configuração'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={daysRange}
            onChange={(e) => setDaysRange(e.target.value as '7' | '30' | '90' | 'all')}
            className="px-3 py-2 text-xs border border-stone-300 bg-white font-medium"
          >
            <option value="7">Últimos 7 dias</option>
            <option value="30">Últimos 30 dias</option>
            <option value="90">Últimos 90 dias</option>
            <option value="all">Todo o período</option>
          </select>

          <button
            type="button"
            onClick={exportReportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-stone-300 bg-white text-xs font-semibold"
          >
            <Download className="w-3.5 h-3.5" />
            CSV
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-stone-300 bg-white text-xs font-semibold"
          >
            <Printer className="w-3.5 h-3.5" />
            Imprimir / PDF
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Visitas Próprias', value: totalVisits },
          { label: 'Leads Recebidos', value: filteredLeads.length },
          { label: 'Cliques WhatsApp', value: whatsappClicks },
          { label: 'Compartilhamentos', value: shareClicks },
          { label: 'Conversão', value: `${conversionRate}%` },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white border border-stone-200 p-5">
            <p className="text-[11px] uppercase tracking-[0.14em] text-stone-500">{kpi.label}</p>
            <p className="font-mono tabular-nums text-2xl font-semibold text-[#14171C] mt-1">
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-stone-200 p-6 space-y-4">
          <h3 className="font-display text-2xl font-semibold">Visitas &amp; Leads por Dia</h3>
          {dailySeries.length === 0 ? (
            <p className="text-xs text-stone-500 py-12 text-center">
              Ainda não há eventos registrados no período selecionado.
            </p>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailySeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="visitas"
                    stroke="#14171C"
                    fill="#14171C"
                    fillOpacity={0.12}
                  />
                  <Area
                    type="monotone"
                    dataKey="leads"
                    stroke="#B48A4E"
                    fill="#B48A4E"
                    fillOpacity={0.3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bg-white border border-stone-200 p-6 space-y-4">
          <h3 className="font-display text-2xl font-semibold">Origem dos Leads</h3>
          {leadsByOrigin.length === 0 ? (
            <p className="text-xs text-stone-500 py-12 text-center">
              Nenhum lead contabilizado no período selecionado.
            </p>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={leadsByOrigin}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="origin" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="total" fill="#B48A4E" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Top Pages */}
      <div className="bg-white border border-stone-200 p-6 space-y-4">
        <h3 className="font-display text-2xl font-semibold">Páginas Mais Acessadas</h3>
        {topPages.length === 0 ? (
          <p className="text-xs text-stone-500">Sem registros de acesso neste período.</p>
        ) : (
          <div className="divide-y divide-stone-100 text-sm">
            {topPages.map((p) => (
              <div key={p.path} className="py-2.5 flex items-center justify-between">
                <span className="font-mono text-xs text-stone-700">{p.path}</span>
                <span className="font-mono tabular-nums text-xs font-semibold">{p.views}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
