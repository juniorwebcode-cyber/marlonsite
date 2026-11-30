import { useMemo, useState } from 'react';
import {
  Download,
  Inbox,
  MessageCircle,
  Search,
  Trash2,
} from 'lucide-react';
import { buildWhatsAppLink } from '../../lib/format.ts';
import {
  addLeadActivity,
  deleteLead,
  updateLead,
} from '../../services/dataService.ts';
import type { Lead, LeadActivity, LeadStatus } from '../../types/realestate.ts';

const STATUS_OPTIONS: LeadStatus[] = [
  'Novo',
  'Em atendimento',
  'Interessado',
  'Visita agendada',
  'Proposta',
  'Convertido',
  'Perdido',
];

export function LeadsManager({
  leads,
  activities,
  onReload,
}: {
  leads: Lead[];
  activities: LeadActivity[];
  onReload: () => Promise<void>;
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [noteText, setNoteText] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  const filtered = useMemo(() => {
    return leads.filter((l) => {
      if (statusFilter && l.status !== statusFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        const hay = `${l.name} ${l.whatsapp} ${l.email || ''} ${l.developmentName || ''} ${l.sourcePage}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [leads, search, statusFilter]);

  const newCount = leads.filter((l) => l.status === 'Novo').length;
  const pendingCount = leads.filter((l) =>
    ['Novo', 'Em atendimento', 'Interessado', 'Visita agendada', 'Proposta'].includes(l.status),
  ).length;

  const exportCsv = () => {
    const header = [
      'Nome',
      'WhatsApp',
      'Email',
      'Imovel',
      'Faixa',
      'Status',
      'Origem',
      'Pagina',
      'Campanha',
      'Data',
    ];
    const rows = filtered.map((l) => [
      l.name,
      l.whatsapp,
      l.email || '',
      l.developmentName || 'Geral',
      l.investmentRange || '',
      l.status,
      l.trafficOrigin || '',
      l.sourcePage,
      l.campaign || '',
      l.createdAt,
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leads-marlon-rodrigues-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleStatusChange = async (lead: Lead, status: LeadStatus) => {
    const updated = await updateLead(lead.id, { status });
    if (selectedLead?.id === lead.id) setSelectedLead(updated);
    await onReload();
  };

  const handleAddNote = async () => {
    if (!selectedLead || !noteText.trim()) return;
    setSavingNote(true);
    try {
      await addLeadActivity(selectedLead.id, noteText.trim());
      setNoteText('');
      await onReload();
    } finally {
      setSavingNote(false);
    }
  };

  const leadNotes = selectedLead
    ? activities.filter((a) => a.leadId === selectedLead.id)
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[#14171C]">
            Caixa de Entrada de Contatos (Leads)
          </h2>
          <p className="text-sm text-stone-600 font-mono tabular-nums">
            {newCount} novos · {pendingCount} em atendimento ativo · {leads.length} total
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-2 px-4 py-2.5 border border-stone-300 bg-white text-xs font-semibold hover:border-[#14171C]"
        >
          <Download className="w-3.5 h-3.5" />
          Exportar CSV
        </button>
      </div>

      <div className="bg-white border border-stone-200 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2 relative">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nome, WhatsApp, e-mail ou imóvel..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-stone-300"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-sm border border-stone-300 bg-white"
        >
          <option value="">Todos os status</option>
          {STATUS_OPTIONS.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-stone-200 p-12 text-center space-y-3">
          <Inbox className="w-8 h-8 text-[#B48A4E] mx-auto" />
          <h3 className="font-display text-2xl font-semibold">Nenhum contato recebido ainda</h3>
          <p className="text-sm text-stone-600 max-w-md mx-auto">
            Assim que visitantes preencherem os formulários do site, das páginas de imóveis ou das
            Landing Pages, eles aparecerão aqui em tempo real.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white border border-stone-200 divide-y divide-stone-100">
            {filtered.map((lead) => {
              const active = selectedLead?.id === lead.id;
              return (
                <div
                  key={lead.id}
                  onClick={() => setSelectedLead(lead)}
                  className={`p-4 cursor-pointer transition-colors ${
                    active ? 'bg-stone-50' : 'hover:bg-stone-50/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-[#14171C]">{lead.name}</p>
                      <p className="text-xs font-mono tabular-nums text-stone-600">
                        {lead.whatsapp} {lead.email ? `· ${lead.email}` : ''}
                      </p>
                      <p className="text-xs text-stone-500">
                        {lead.developmentName || 'Consultoria Geral'} · Origem:{' '}
                        {lead.trafficOrigin || 'Direto'} ({lead.sourcePage})
                      </p>
                    </div>
                    <div className="text-right space-y-1 shrink-0">
                      <select
                        value={lead.status}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) =>
                          handleStatusChange(lead, e.target.value as LeadStatus)
                        }
                        className="px-2 py-1 text-xs border border-stone-300 bg-white font-medium"
                      >
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                      <p className="text-[11px] font-mono tabular-nums text-stone-400">
                        {new Date(lead.createdAt).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-5 bg-white border border-stone-200 p-6 space-y-5">
            {selectedLead ? (
              <>
                <div className="flex items-start justify-between gap-3 border-b border-stone-100 pb-4">
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-[#14171C]">
                      {selectedLead.name}
                    </h3>
                    <p className="text-xs font-mono tabular-nums text-stone-500 mt-0.5">
                      Recebido em {new Date(selectedLead.createdAt).toLocaleString('pt-BR')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteLead(selectedLead.id);
                      setSelectedLead(null);
                      await onReload();
                    }}
                    className="p-2 border border-red-200 text-red-600"
                    title="Excluir lead"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-2 text-xs text-stone-700">
                  <p>
                    <strong>WhatsApp:</strong>{' '}
                    <span className="font-mono tabular-nums">{selectedLead.whatsapp}</span>
                  </p>
                  {selectedLead.email && (
                    <p>
                      <strong>E-mail:</strong> {selectedLead.email}
                    </p>
                  )}
                  <p>
                    <strong>Interesse:</strong>{' '}
                    {selectedLead.developmentName || 'Atendimento consultivo'}
                  </p>
                  {selectedLead.investmentRange && (
                    <p>
                      <strong>Faixa:</strong> {selectedLead.investmentRange}
                    </p>
                  )}
                  <p>
                    <strong>Página / Origem:</strong> {selectedLead.sourcePage} ·{' '}
                    {selectedLead.trafficOrigin || 'Direto'}
                    {selectedLead.campaign ? ` · Campanha: ${selectedLead.campaign}` : ''}
                  </p>
                  {selectedLead.message && (
                    <div className="p-3 bg-[#FAFAF9] border border-stone-200 text-xs text-stone-800 whitespace-pre-line">
                      {selectedLead.message}
                    </div>
                  )}
                </div>

                {buildWhatsAppLink(
                  selectedLead.whatsapp,
                  `Olá ${selectedLead.name}, aqui é Marlon Rodrigues, corretor de imóveis. Recebi seu contato pelo site.`,
                ) && (
                  <a
                    href={
                      buildWhatsAppLink(
                        selectedLead.whatsapp,
                        `Olá ${selectedLead.name}, aqui é Marlon Rodrigues, corretor de imóveis. Recebi seu contato pelo site.`,
                      ) || '#'
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 px-4 bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-2 hover:bg-emerald-800"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Abrir Conversa no WhatsApp
                  </a>
                )}

                <div className="space-y-3 pt-3 border-t border-stone-100">
                  <p className="text-xs uppercase tracking-[0.14em] text-stone-500 font-semibold">
                    Anotações do Atendimento
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      placeholder="Registrar observação ou retorno..."
                      className="flex-1 px-3 py-2 text-xs border border-stone-300"
                    />
                    <button
                      type="button"
                      disabled={savingNote}
                      onClick={handleAddNote}
                      className="px-4 py-2 bg-[#14171C] text-white text-xs font-semibold"
                    >
                      Salvar
                    </button>
                  </div>

                  <div className="space-y-2 max-h-56 overflow-y-auto">
                    {leadNotes.map((n) => (
                      <div key={n.id} className="p-2.5 bg-stone-50 border border-stone-200 text-xs">
                        <p className="text-stone-800">{n.note}</p>
                        <p className="text-[11px] font-mono tabular-nums text-stone-400 mt-1">
                          {new Date(n.createdAt).toLocaleString('pt-BR')} · {n.authorEmail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <p className="text-sm text-stone-500">
                Selecione um contato na lista para visualizar detalhes, abrir o WhatsApp ou registrar
                anotações.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
