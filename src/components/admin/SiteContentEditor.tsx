import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Check, Plus, Trash2 } from 'lucide-react';
import { saveSiteContent, saveSiteSettings } from '../../services/dataService.ts';
import type { SiteContent, SiteSettings, TestimonialItem } from '../../types/realestate.ts';
import { MediaUploader } from './MediaUploader.tsx';

export function SiteContentEditor({
  settings,
  content,
  onReload,
}: {
  settings: SiteSettings;
  content: SiteContent;
  onReload: () => Promise<void>;
}) {
  const [formSettings, setFormSettings] = useState<SiteSettings>({ ...settings });
  const [formContent, setFormContent] = useState<SiteContent>({ ...content });
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState('');

  const handleSaveAll = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await saveSiteSettings(formSettings);
      await saveSiteContent(formContent);
      await onReload();
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar alterações.');
    } finally {
      setSaving(false);
    }
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    const sorted = [...formContent.sectionsOrder].sort((a, b) => a.order - b.order);
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= sorted.length) return;
    const temp = sorted[idx];
    sorted[idx] = sorted[targetIdx];
    sorted[targetIdx] = temp;
    const reordered = sorted.map((s, i) => ({ ...s, order: i + 1 }));
    setFormContent({ ...formContent, sectionsOrder: reordered });
  };

  const addTestimonial = () => {
    const item: TestimonialItem = {
      id: `test_${Date.now()}`,
      authorName: '',
      authorRole: '',
      quote: '',
      authorized: true,
    };
    setFormContent({
      ...formContent,
      testimonials: [...formContent.testimonials, item],
    });
  };

  const sortedSections = [...formContent.sectionsOrder].sort((a, b) => a.order - b.order);

  return (
    <form onSubmit={handleSaveAll} className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[#14171C]">
            Identidade, Conteúdo &amp; Layout da Home
          </h2>
          <p className="text-sm text-stone-600">
            Edite nome, CRECI, contatos, cores, textos, imagens e ordem das seções sem código.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#14171C] text-white text-xs font-semibold uppercase tracking-[0.14em] hover:bg-stone-800"
        >
          {savedNotice ? <Check className="w-4 h-4 text-emerald-400" /> : null}
          {saving ? 'Salvando...' : savedNotice ? 'Alterações Salvas' : 'Salvar Tudo'}
        </button>
      </div>

      {error && (
        <div className="p-3 text-xs border border-red-300 bg-red-50 text-red-700">{error}</div>
      )}

      {/* Broker Identity & Contact */}
      <section className="bg-white border border-stone-200 p-6 space-y-5">
        <h3 className="font-display text-2xl font-semibold border-b border-stone-100 pb-3">
          Identidade do Corretor &amp; Contatos
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1">
              Nome Profissional *
            </label>
            <input
              type="text"
              required
              value={formSettings.brokerName}
              onChange={(e) => setFormSettings({ ...formSettings, brokerName: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-stone-300"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1">
              Título de Exibição *
            </label>
            <input
              type="text"
              required
              value={formSettings.displayName}
              onChange={(e) => setFormSettings({ ...formSettings, displayName: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-stone-300"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1">
              CRECI (editável)
            </label>
            <input
              type="text"
              value={formSettings.creci}
              onChange={(e) => setFormSettings({ ...formSettings, creci: e.target.value })}
              placeholder="Ex.: 000000-F"
              className="w-full px-3 py-2 text-sm font-mono border border-stone-300"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1">
              Cidade / Região de Atuação *
            </label>
            <input
              type="text"
              required
              value={formSettings.city}
              onChange={(e) => setFormSettings({ ...formSettings, city: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-stone-300"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1">
              WhatsApp (com DDD)
            </label>
            <input
              type="text"
              value={formSettings.whatsapp}
              onChange={(e) => setFormSettings({ ...formSettings, whatsapp: e.target.value })}
              placeholder="(19) 99999-9999"
              className="w-full px-3 py-2 text-sm font-mono border border-stone-300"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1">Telefone</label>
            <input
              type="text"
              value={formSettings.phone}
              onChange={(e) => setFormSettings({ ...formSettings, phone: e.target.value })}
              className="w-full px-3 py-2 text-sm font-mono border border-stone-300"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1">
              E-mail de Atendimento
            </label>
            <input
              type="email"
              value={formSettings.email}
              onChange={(e) => setFormSettings({ ...formSettings, email: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-stone-300"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-stone-700 mb-1">
              Endereço Comercial / Referência
            </label>
            <input
              type="text"
              value={formSettings.address}
              onChange={(e) => setFormSettings({ ...formSettings, address: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-stone-300"
            />
          </div>
          <div className="md:col-span-3">
            <label className="block text-xs font-medium text-stone-700 mb-1">Bio Oficial</label>
            <textarea
              rows={2}
              value={formSettings.bio}
              onChange={(e) => setFormSettings({ ...formSettings, bio: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-stone-300"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-stone-100">
          <div className="space-y-2">
            <label className="block text-xs font-medium text-stone-700">Foto do Corretor</label>
            <input
              type="text"
              value={formSettings.profilePhotoUrl}
              onChange={(e) =>
                setFormSettings({ ...formSettings, profilePhotoUrl: e.target.value })
              }
              className="w-full px-3 py-1.5 text-xs border border-stone-300"
            />
            <MediaUploader
              label="Enviar Foto do Corretor"
              onUploaded={(url) => setFormSettings({ ...formSettings, profilePhotoUrl: url })}
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-stone-700">Logotipo</label>
            <input
              type="text"
              value={formSettings.logoUrl}
              onChange={(e) => setFormSettings({ ...formSettings, logoUrl: e.target.value })}
              className="w-full px-3 py-1.5 text-xs border border-stone-300"
            />
            <MediaUploader
              label="Enviar Logotipo"
              onUploaded={(url) => setFormSettings({ ...formSettings, logoUrl: url })}
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-stone-700">Favicon</label>
            <input
              type="text"
              value={formSettings.faviconUrl}
              onChange={(e) => setFormSettings({ ...formSettings, faviconUrl: e.target.value })}
              className="w-full px-3 py-1.5 text-xs border border-stone-300"
            />
            <MediaUploader
              label="Enviar Favicon"
              onUploaded={(url) => setFormSettings({ ...formSettings, faviconUrl: url })}
            />
          </div>
        </div>
      </section>

      {/* Colors & Hero */}
      <section className="bg-white border border-stone-200 p-6 space-y-5">
        <h3 className="font-display text-2xl font-semibold border-b border-stone-100 pb-3">
          Banner Principal &amp; Identidade Visual
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1">Cor Primária</label>
            <input
              type="color"
              value={formSettings.primaryColor}
              onChange={(e) => setFormSettings({ ...formSettings, primaryColor: e.target.value })}
              className="w-full h-10 border border-stone-300 cursor-pointer"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1">
              Cor de Destaque (Botões)
            </label>
            <input
              type="color"
              value={formSettings.accentColor}
              onChange={(e) => setFormSettings({ ...formSettings, accentColor: e.target.value })}
              className="w-full h-10 border border-stone-300 cursor-pointer"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1">
              Cor de Fundo Clara
            </label>
            <input
              type="color"
              value={formSettings.canvasColor}
              onChange={(e) => setFormSettings({ ...formSettings, canvasColor: e.target.value })}
              className="w-full h-10 border border-stone-300 cursor-pointer"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-stone-700 mb-1">
              Headline do Hero *
            </label>
            <input
              type="text"
              required
              value={formContent.heroHeadline}
              onChange={(e) => setFormContent({ ...formContent, heroHeadline: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-stone-300"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-stone-700 mb-1">
              Subheadline do Hero *
            </label>
            <textarea
              rows={2}
              required
              value={formContent.heroSubheadline}
              onChange={(e) => setFormContent({ ...formContent, heroSubheadline: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-stone-300"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1">
              Botão Primário Hero
            </label>
            <input
              type="text"
              value={formContent.heroPrimaryCta}
              onChange={(e) => setFormContent({ ...formContent, heroPrimaryCta: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-stone-300"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1">
              Botão Secundário Hero
            </label>
            <input
              type="text"
              value={formContent.heroSecondaryCta}
              onChange={(e) => setFormContent({ ...formContent, heroSecondaryCta: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-stone-300"
            />
          </div>
          <div className="md:col-span-2 space-y-2">
            <label className="block text-xs font-medium text-stone-700">
              Imagem de Fundo do Hero
            </label>
            <input
              type="text"
              value={formContent.heroImageUrl}
              onChange={(e) => setFormContent({ ...formContent, heroImageUrl: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-stone-300"
            />
            <MediaUploader
              label="Enviar Nova Imagem do Hero"
              onUploaded={(url) => setFormContent({ ...formContent, heroImageUrl: url })}
            />
          </div>
        </div>
      </section>

      {/* Sections Order & Visibility */}
      <section className="bg-white border border-stone-200 p-6 space-y-4">
        <h3 className="font-display text-2xl font-semibold border-b border-stone-100 pb-3">
          Ordem e Visibilidade das Seções da Home
        </h3>
        <div className="divide-y divide-stone-100">
          {sortedSections.map((sec, idx) => (
            <div key={sec.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-3 text-sm font-medium text-[#14171C]">
                <input
                  type="checkbox"
                  checked={sec.enabled}
                  onChange={(e) => {
                    const next = formContent.sectionsOrder.map((s) =>
                      s.id === sec.id ? { ...s, enabled: e.target.checked } : s,
                    );
                    setFormContent({ ...formContent, sectionsOrder: next });
                  }}
                  className="accent-[#B48A4E]"
                />
                <span>{sec.label}</span>
              </label>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => moveSection(idx, -1)}
                  className="p-1.5 border border-stone-200 hover:border-[#14171C]"
                  title="Mover acima"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveSection(idx, 1)}
                  className="p-1.5 border border-stone-200 hover:border-[#14171C]"
                  title="Mover abaixo"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Authorized Testimonials */}
      <section className="bg-white border border-stone-200 p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div>
            <h3 className="font-display text-2xl font-semibold">Depoimentos Autorizados</h3>
            <p className="text-xs text-stone-500">
              Publique apenas relatos reais expressamente autorizados pelos clientes.
            </p>
          </div>
          <button
            type="button"
            onClick={addTestimonial}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-stone-300 text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" />
            Adicionar
          </button>
        </div>

        {formContent.testimonials.length === 0 ? (
          <p className="text-xs text-stone-500">
            Nenhum depoimento cadastrado. A seção permanece oculta no site público até haver
            depoimentos autorizados.
          </p>
        ) : (
          <div className="space-y-4">
            {formContent.testimonials.map((t, i) => (
              <div key={t.id} className="border border-stone-200 p-4 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Nome completo do cliente"
                    value={t.authorName}
                    onChange={(e) => {
                      const next = [...formContent.testimonials];
                      next[i] = { ...t, authorName: e.target.value };
                      setFormContent({ ...formContent, testimonials: next });
                    }}
                    className="px-3 py-2 text-xs border border-stone-300"
                  />
                  <input
                    type="text"
                    placeholder="Perfil / Condomínio (ex.: Comprador no Jardim Paulista)"
                    value={t.authorRole}
                    onChange={(e) => {
                      const next = [...formContent.testimonials];
                      next[i] = { ...t, authorRole: e.target.value };
                      setFormContent({ ...formContent, testimonials: next });
                    }}
                    className="px-3 py-2 text-xs border border-stone-300"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Depoimento autorizado..."
                  value={t.quote}
                  onChange={(e) => {
                    const next = [...formContent.testimonials];
                    next[i] = { ...t, quote: e.target.value };
                    setFormContent({ ...formContent, testimonials: next });
                  }}
                  className="w-full px-3 py-2 text-xs border border-stone-300"
                />
                <div className="flex items-center justify-between">
                  <label className="inline-flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={t.authorized}
                      onChange={(e) => {
                        const next = [...formContent.testimonials];
                        next[i] = { ...t, authorized: e.target.checked };
                        setFormContent({ ...formContent, testimonials: next });
                      }}
                    />
                    Autorizado para exibição pública
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setFormContent({
                        ...formContent,
                        testimonials: formContent.testimonials.filter((item) => item.id !== t.id),
                      })
                    }
                    className="text-red-600 text-xs inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remover
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* SEO & LGPD */}
      <section className="bg-white border border-stone-200 p-6 space-y-4">
        <h3 className="font-display text-2xl font-semibold border-b border-stone-100 pb-3">
          SEO Global &amp; LGPD
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1">
              Título SEO Padrão
            </label>
            <input
              type="text"
              value={formSettings.seoTitle}
              onChange={(e) => setFormSettings({ ...formSettings, seoTitle: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-stone-300"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1">
              Controlador LGPD
            </label>
            <input
              type="text"
              value={formSettings.lgpdCompany}
              onChange={(e) => setFormSettings({ ...formSettings, lgpdCompany: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-stone-300"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-stone-700 mb-1">
              Meta Description Global
            </label>
            <textarea
              rows={2}
              value={formSettings.seoDescription}
              onChange={(e) =>
                setFormSettings({ ...formSettings, seoDescription: e.target.value })
              }
              className="w-full px-3 py-2 text-sm border border-stone-300"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-stone-700 mb-1">
              Texto de Privacidade (LGPD)
            </label>
            <textarea
              rows={3}
              value={formSettings.lgpdText}
              onChange={(e) => setFormSettings({ ...formSettings, lgpdText: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-stone-300"
            />
          </div>
        </div>
      </section>
    </form>
  );
}
