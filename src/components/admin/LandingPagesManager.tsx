import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  QrCode,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { slugify } from '../../lib/format.ts';
import { deleteLandingPage, saveLandingPage } from '../../services/dataService.ts';
import type {
  Development,
  LandingPage,
  LandingTemplateId,
  SiteSettings,
} from '../../types/realestate.ts';
import { LandingPageView } from '../public/LandingPageView.tsx';
import { MediaUploader } from './MediaUploader.tsx';

const TEMPLATES: { id: LandingTemplateId; label: string; summary: string }[] = [
  { id: 'luxo', label: 'Luxo e Alto Padrão', summary: 'Obsidiana e ouro arquitetônico' },
  { id: 'moderno', label: 'Moderno e Minimalista', summary: 'Alabastro e contraste editorial' },
  { id: 'lancamento', label: 'Lançamento Imobiliário', summary: 'Foco em pré-reserva e novidade' },
  { id: 'familiar', label: 'Residencial Familiar', summary: 'Tom acolhedor para condomínios' },
  { id: 'investimento', label: 'Investimento Imobiliário', summary: 'Liquidez e valorização patrimonial' },
  { id: 'comercial', label: 'Comercial', summary: 'Precisão corporativa e localização' },
];

export function LandingPagesManager({
  developments,
  landingPages,
  settings,
  initialDevelopment,
  onClearInitialDevelopment,
  onReload,
  onOpenPublicLanding,
}: {
  developments: Development[];
  landingPages: LandingPage[];
  settings: SiteSettings;
  initialDevelopment: Development | null;
  onClearInitialDevelopment: () => void;
  onReload: () => Promise<void>;
  onOpenPublicLanding: (slug: string) => void;
}) {
  const [editing, setEditing] = useState<Partial<LandingPage> | null>(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [qrTarget, setQrTarget] = useState<LandingPage | null>(null);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [highlightsInput, setHighlightsInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialDevelopment) {
      setEditing({
        developmentId: initialDevelopment.id,
        slug: slugify(`${initialDevelopment.slug || initialDevelopment.name}`),
        template: 'luxo',
        headline: initialDevelopment.name,
        subheadline:
          initialDevelopment.description?.slice(0, 220) ||
          `Conheça ${initialDevelopment.name} em ${initialDevelopment.city}.`,
        ctaText: 'Solicitar Apresentação Privada',
        heroImageUrl: initialDevelopment.coverImageUrl || '',
        highlights: initialDevelopment.highlights || [],
        showPriceSection: initialDevelopment.showPrice,
        showGallerySection: true,
        showFloorPlansSection: true,
        published: false,
        seoTitle: `${initialDevelopment.name} | ${settings.brokerName}`,
        seoDescription: initialDevelopment.seoDescription || initialDevelopment.description?.slice(0, 155) || '',
      });
      setHighlightsInput((initialDevelopment.highlights || []).join('\n'));
      onClearInitialDevelopment();
    }
  }, [initialDevelopment, onClearInitialDevelopment, settings.brokerName]);

  const openEditor = (lp?: LandingPage) => {
    setError('');
    setPreviewMode(false);
    if (lp) {
      setEditing({ ...lp });
      setHighlightsInput((lp.highlights || []).join('\n'));
    } else if (developments[0]) {
      const dev = developments[0];
      setEditing({
        developmentId: dev.id,
        slug: slugify(dev.slug || dev.name),
        template: 'luxo',
        headline: dev.name,
        subheadline: dev.description?.slice(0, 220) || '',
        ctaText: 'Solicitar Apresentação Privada',
        heroImageUrl: dev.coverImageUrl || '',
        highlights: dev.highlights || [],
        showPriceSection: dev.showPrice,
        showGallerySection: true,
        showFloorPlansSection: true,
        published: false,
      });
      setHighlightsInput((dev.highlights || []).join('\n'));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setError('');
    setSaving(true);
    try {
      await saveLandingPage({
        ...editing,
        slug: editing.slug || slugify(editing.headline || 'lancamento'),
        highlights: highlightsInput
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      await onReload();
      setEditing(null);
      setPreviewMode(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar landing page.');
    } finally {
      setSaving(false);
    }
  };

  const handleCopy = async (slug: string) => {
    const url = `${window.location.origin}/lancamento/${slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedSlug(slug);
      setTimeout(() => setCopiedSlug(null), 2000);
    } catch {
      // ignore
    }
  };

  const shareUrlFor = (lp: LandingPage, network: 'whatsapp' | 'facebook' | 'linkedin' | 'x') => {
    const url = encodeURIComponent(`${window.location.origin}/lancamento/${lp.slug}`);
    const text = encodeURIComponent(lp.headline);
    const links = {
      whatsapp: `https://wa.me/?text=${text}%20${url}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
      x: `https://twitter.com/intent/tweet?text=${text}&url=${url}`,
    };
    window.open(links[network], '_blank', 'noopener,noreferrer');
  };

  if (editing) {
    const linkedDev = developments.find((d) => d.id === editing.developmentId);

    if (previewMode) {
      const previewLp: LandingPage = {
        id: editing.id || 'preview',
        developmentId: editing.developmentId || '',
        slug: editing.slug || 'preview',
        template: editing.template || 'luxo',
        headline: editing.headline || 'Empreendimento',
        subheadline: editing.subheadline || '',
        ctaText: editing.ctaText || 'Solicitar Apresentação',
        heroImageUrl: editing.heroImageUrl,
        highlights: highlightsInput
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        showPriceSection: Boolean(editing.showPriceSection),
        showGallerySection: Boolean(editing.showGallerySection),
        showFloorPlansSection: Boolean(editing.showFloorPlansSection),
        published: Boolean(editing.published),
        createdAt: '',
        updatedAt: '',
      };
      return (
        <div className="space-y-4">
          <div className="bg-[#0C0F14] text-white px-5 py-3 flex items-center justify-between">
            <span className="text-xs uppercase tracking-[0.16em]">
              Pré-visualização — Modelo {editing.template}
            </span>
            <button
              type="button"
              onClick={() => setPreviewMode(false)}
              className="px-4 py-1.5 bg-[#B48A4E] text-xs font-semibold"
            >
              Voltar à Edição
            </button>
          </div>
          <div className="border border-stone-300 overflow-hidden">
            <LandingPageView
              landing={previewLp}
              development={linkedDev}
              allDevelopments={developments}
              settings={settings}
              onNavigate={() => {}}
            />
          </div>
        </div>
      );
    }

    return (
      <div className="bg-white border border-stone-200 p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between gap-4 border-b border-stone-200 pb-4">
          <h2 className="font-display text-2xl font-semibold text-[#14171C]">
            {editing.id ? 'Editar Landing Page' : 'Gerar Landing Page Premium'}
          </h2>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setPreviewMode(true)}
              className="px-3.5 py-2 border border-stone-300 text-xs font-semibold hover:border-[#14171C]"
            >
              Pré-visualizar
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-xs font-semibold text-stone-500 hover:text-[#14171C]"
            >
              Cancelar
            </button>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">
                Empreendimento / Imóvel Vinculado *
              </label>
              <select
                required
                value={editing.developmentId || ''}
                onChange={(e) => {
                  const dev = developments.find((d) => d.id === e.target.value);
                  setEditing({
                    ...editing,
                    developmentId: e.target.value,
                    headline: editing.id ? editing.headline : dev?.name || editing.headline,
                    heroImageUrl: editing.id ? editing.heroImageUrl : dev?.coverImageUrl || '',
                  });
                }}
                className="w-full px-3 py-2.5 text-sm border border-stone-300 bg-white"
              >
                {developments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.city})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">
                Slug Público (/lancamento/slug) *
              </label>
              <input
                type="text"
                required
                value={editing.slug || ''}
                onChange={(e) => setEditing({ ...editing, slug: slugify(e.target.value) })}
                className="w-full px-3.5 py-2.5 text-sm font-mono border border-stone-300"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-700 mb-2">
              Modelo Visual da Landing Page
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {TEMPLATES.map((tpl) => {
                const selected = editing.template === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setEditing({ ...editing, template: tpl.id })}
                    className={`p-4 text-left border transition-colors ${
                      selected
                        ? 'border-[#B48A4E] bg-[#B48A4E]/10'
                        : 'border-stone-200 bg-[#FAFAF9] hover:border-stone-400'
                    }`}
                  >
                    <p className="text-sm font-semibold text-[#14171C]">{tpl.label}</p>
                    <p className="text-xs text-stone-500 mt-0.5">{tpl.summary}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-stone-700 mb-1">
                Headline Principal *
              </label>
              <input
                type="text"
                required
                value={editing.headline || ''}
                onChange={(e) => setEditing({ ...editing, headline: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-stone-300"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-stone-700 mb-1">Subheadline</label>
              <textarea
                rows={3}
                value={editing.subheadline || ''}
                onChange={(e) => setEditing({ ...editing, subheadline: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-stone-300"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">
                Texto do Botão CTA
              </label>
              <input
                type="text"
                value={editing.ctaText || ''}
                onChange={(e) => setEditing({ ...editing, ctaText: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-stone-300"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-stone-700">
                Imagem Hero da Landing Page
              </label>
              <input
                type="text"
                value={editing.heroImageUrl || ''}
                onChange={(e) => setEditing({ ...editing, heroImageUrl: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-stone-300"
              />
              <MediaUploader
                label="Enviar Banner da LP"
                onUploaded={(url) => setEditing({ ...editing, heroImageUrl: url })}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1">
              Destaques da Campanha (1 por linha)
            </label>
            <textarea
              rows={4}
              value={highlightsInput}
              onChange={(e) => setHighlightsInput(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-stone-300"
            />
          </div>

          <div className="flex flex-wrap gap-6 text-xs font-medium text-stone-800">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={Boolean(editing.showPriceSection)}
                onChange={(e) => setEditing({ ...editing, showPriceSection: e.target.checked })}
                className="accent-[#B48A4E]"
              />
              Exibir faixa de preço
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={Boolean(editing.showGallerySection)}
                onChange={(e) => setEditing({ ...editing, showGallerySection: e.target.checked })}
                className="accent-[#B48A4E]"
              />
              Exibir galeria de fotos
            </label>
            <label className="inline-flex items-center gap-2 font-semibold">
              <input
                type="checkbox"
                checked={Boolean(editing.published)}
                onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
                className="accent-[#B48A4E]"
              />
              Publicar Landing Page
            </label>
          </div>

          {error && (
            <div className="p-3 text-xs border border-red-300 bg-red-50 text-red-700">{error}</div>
          )}

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-[#14171C] text-white text-sm font-semibold hover:bg-stone-800 disabled:opacity-50"
            >
              {saving ? 'Salvando...' : 'Salvar Landing Page'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[#14171C]">
            Gerador de Landing Pages
          </h2>
          <p className="text-sm text-stone-600">
            Crie páginas dedicadas para campanhas, lançamentos e divulgação com QR Code e Open Graph.
          </p>
        </div>
        {developments.length > 0 && (
          <button
            type="button"
            onClick={() => openEditor()}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#B48A4E] text-white text-xs font-semibold uppercase tracking-[0.12em]"
          >
            <Sparkles className="w-4 h-4" />
            Nova Landing Page
          </button>
        )}
      </div>

      {landingPages.length === 0 ? (
        <div className="bg-white border border-stone-200 p-10 text-center space-y-3">
          <Sparkles className="w-7 h-7 text-[#B48A4E] mx-auto" />
          <h3 className="font-display text-2xl font-semibold">
            Nenhuma Landing Page gerada ainda
          </h3>
          <p className="text-sm text-stone-600 max-w-md mx-auto">
            {developments.length === 0
              ? 'Cadastre um imóvel na Vitrine primeiro e clique em "Gerar Landing Page".'
              : 'Clique em "Nova Landing Page" para criar uma página de alta conversão para qualquer imóvel.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {landingPages.map((lp) => {
            const dev = developments.find((d) => d.id === lp.developmentId);
            const publicUrl = `${window.location.origin}/lancamento/${lp.slug}`;
            return (
              <div
                key={lp.id}
                className="bg-white border border-stone-200 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs text-stone-500">
                    <span className={lp.published ? 'text-emerald-700 font-semibold' : 'text-amber-700 font-semibold'}>
                      {lp.published ? 'Publicada' : 'Rascunho'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Modelo: {lp.template}</span>
                    {dev && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>Imóvel: {dev.name}</span>
                      </>
                    )}
                  </div>
                  <h3 className="font-display text-xl font-semibold text-[#14171C]">
                    {lp.headline}
                  </h3>
                  <p className="text-xs font-mono text-stone-500">{publicUrl}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(lp.slug)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 border border-stone-300 text-xs font-medium"
                  >
                    {copiedSlug === lp.slug ? (
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    {copiedSlug === lp.slug ? 'Copiado' : 'Copiar link'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setQrTarget(lp)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 border border-stone-300 text-xs font-medium"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    QR Code
                  </button>
                  {lp.published && (
                    <button
                      type="button"
                      onClick={() => onOpenPublicLanding(lp.slug)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 border border-stone-300 text-xs font-medium"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Abrir
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => shareUrlFor(lp, 'whatsapp')}
                    className="px-2.5 py-2 border border-stone-300 text-xs"
                  >
                    WA
                  </button>
                  <button
                    type="button"
                    onClick={() => shareUrlFor(lp, 'linkedin')}
                    className="px-2.5 py-2 border border-stone-300 text-xs"
                  >
                    IN
                  </button>
                  <button
                    type="button"
                    onClick={() => shareUrlFor(lp, 'facebook')}
                    className="px-2.5 py-2 border border-stone-300 text-xs"
                  >
                    FB
                  </button>
                  <button
                    type="button"
                    onClick={() => shareUrlFor(lp, 'x')}
                    className="px-2.5 py-2 border border-stone-300 text-xs"
                  >
                    X
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditor(lp)}
                    className="p-2 border border-stone-300"
                    title="Editar"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await saveLandingPage({ ...lp, published: !lp.published });
                      await onReload();
                    }}
                    className="p-2 border border-stone-300"
                    title={lp.published ? 'Despublicar' : 'Publicar'}
                  >
                    {lp.published ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteLandingPage(lp.id);
                      await onReload();
                    }}
                    className="p-2 border border-red-200 text-red-600"
                    title="Excluir"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {qrTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setQrTarget(null)}
        >
          <div
            className="bg-white border border-stone-200 max-w-sm w-full p-7 text-center space-y-4 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setQrTarget(null)}
              className="absolute top-4 right-4 text-stone-500 hover:text-[#14171C]"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="font-display text-2xl font-semibold">QR Code da Landing Page</h3>
            <p className="text-xs text-stone-600">{qrTarget.headline}</p>
            <div className="p-4 bg-white border border-stone-200 inline-block">
              <QRCodeSVG
                value={`${window.location.origin}/lancamento/${qrTarget.slug}`}
                size={200}
                level="M"
              />
            </div>
            <p className="text-[11px] font-mono text-stone-500 break-all">
              {`${window.location.origin}/lancamento/${qrTarget.slug}`}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
