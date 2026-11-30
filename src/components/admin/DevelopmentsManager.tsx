import React, { useState } from 'react';
import {
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Layers,
  Plus,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import { formatBRL, slugify } from '../../lib/format.ts';
import {
  deleteDevelopment,
  duplicateDevelopment,
  saveDevelopment,
} from '../../services/dataService.ts';
import type {
  CommercialStatus,
  Development,
  FloorPlan,
  PropertyType,
} from '../../types/realestate.ts';
import { ResilientImage } from '../ui/ResilientImage.tsx';
import { MediaUploader } from './MediaUploader.tsx';

function emptyDevelopment(order: number): Partial<Development> {
  return {
    name: '',
    slug: '',
    description: '',
    developerName: '',
    city: 'Indaiatuba',
    neighborhood: '',
    address: '',
    price: undefined,
    showPrice: true,
    propertyType: 'Casa em Condomínio',
    commercialStatus: 'Disponível',
    areaSqm: undefined,
    bedrooms: undefined,
    suites: undefined,
    bathrooms: undefined,
    parkingSpaces: undefined,
    deliveryForecast: '',
    coverImageUrl: '',
    galleryUrls: [],
    floorPlans: [],
    videoUrl: '',
    highlights: [],
    leisureItems: [],
    typologies: [],
    published: true,
    featured: false,
    displayOrder: order,
    seoTitle: '',
    seoDescription: '',
  };
}

export function DevelopmentsManager({
  developments,
  onReload,
  onGenerateLanding,
  onOpenPublic,
}: {
  developments: Development[];
  onReload: () => Promise<void>;
  onGenerateLanding: (dev: Development) => void;
  onOpenPublic: (slug: string) => void;
}) {
  const [editing, setEditing] = useState<Partial<Development> | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Development | null>(null);
  const [highlightsInput, setHighlightsInput] = useState('');
  const [leisureInput, setLeisureInput] = useState('');
  const [typologiesInput, setTypologiesInput] = useState('');

  const openEditor = (dev?: Development) => {
    setError('');
    if (dev) {
      setEditing({ ...dev });
      setHighlightsInput(dev.highlights.join('\n'));
      setLeisureInput(dev.leisureItems.join('\n'));
      setTypologiesInput(dev.typologies.join('\n'));
    } else {
      setEditing(emptyDevelopment(developments.length));
      setHighlightsInput('');
      setLeisureInput('');
      setTypologiesInput('');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setError('');
    setSaving(true);
    try {
      const payload: Partial<Development> = {
        ...editing,
        slug: editing.slug || slugify(editing.name || 'imovel'),
        highlights: highlightsInput
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        leisureItems: leisureInput
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        typologies: typologiesInput
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      await saveDevelopment(payload);
      await onReload();
      setEditing(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar imóvel.');
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (dev: Development) => {
    await saveDevelopment({ ...dev, published: !dev.published });
    await onReload();
  };

  const toggleFeatured = async (dev: Development) => {
    await saveDevelopment({ ...dev, featured: !dev.featured });
    await onReload();
  };

  const handleDuplicate = async (dev: Development) => {
    await duplicateDevelopment(dev.id);
    await onReload();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    await deleteDevelopment(deleteTarget.id);
    setDeleteTarget(null);
    await onReload();
  };

  const addFloorPlan = (url: string) => {
    if (!editing) return;
    const plan: FloorPlan = {
      id: `fp_${Date.now()}`,
      title: `Planta ${(editing.floorPlans?.length || 0) + 1}`,
      imageUrl: url,
    };
    setEditing({ ...editing, floorPlans: [...(editing.floorPlans || []), plan] });
  };

  if (editing) {
    return (
      <div className="bg-white border border-stone-200 p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between gap-4 border-b border-stone-200 pb-4">
          <h2 className="font-display text-2xl font-semibold text-[#14171C]">
            {editing.id ? `Editar: ${editing.name}` : 'Cadastrar Novo Imóvel / Empreendimento'}
          </h2>
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="text-xs font-semibold uppercase tracking-[0.14em] text-stone-500 hover:text-[#14171C]"
          >
            Cancelar
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-stone-700 mb-1">
                Nome do Imóvel / Empreendimento *
              </label>
              <input
                type="text"
                required
                value={editing.name || ''}
                onChange={(e) => {
                  const name = e.target.value;
                  setEditing({
                    ...editing,
                    name,
                    slug: editing.id ? editing.slug : slugify(name),
                  });
                }}
                className="w-full px-3.5 py-2.5 text-sm border border-stone-300"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">
                Slug da URL *
              </label>
              <input
                type="text"
                required
                value={editing.slug || ''}
                onChange={(e) => setEditing({ ...editing, slug: slugify(e.target.value) })}
                className="w-full px-3.5 py-2.5 text-sm font-mono border border-stone-300"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">Tipo de Imóvel</label>
              <select
                value={editing.propertyType}
                onChange={(e) =>
                  setEditing({ ...editing, propertyType: e.target.value as PropertyType })
                }
                className="w-full px-3 py-2.5 text-sm border border-stone-300 bg-white"
              >
                <option value="Casa em Condomínio">Casa em Condomínio</option>
                <option value="Apartamento">Apartamento</option>
                <option value="Cobertura">Cobertura</option>
                <option value="Terreno / Lote">Terreno / Lote</option>
                <option value="Comercial">Comercial</option>
                <option value="Lançamento">Lançamento</option>
                <option value="Alto Padrão">Alto Padrão</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">
                Situação Comercial
              </label>
              <select
                value={editing.commercialStatus}
                onChange={(e) =>
                  setEditing({ ...editing, commercialStatus: e.target.value as CommercialStatus })
                }
                className="w-full px-3 py-2.5 text-sm border border-stone-300 bg-white"
              >
                <option value="Disponível">Disponível</option>
                <option value="Lançamento">Lançamento</option>
                <option value="Em Construção">Em Construção</option>
                <option value="Pronto para Morar">Pronto para Morar</option>
                <option value="Oportunidade Exclusiva">Oportunidade Exclusiva</option>
                <option value="Vendido">Vendido</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">
                Incorporadora / Construtora
              </label>
              <input
                type="text"
                value={editing.developerName || ''}
                onChange={(e) => setEditing({ ...editing, developerName: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-stone-300"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">Cidade *</label>
              <input
                type="text"
                required
                value={editing.city || ''}
                onChange={(e) => setEditing({ ...editing, city: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-stone-300"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">Bairro</label>
              <input
                type="text"
                value={editing.neighborhood || ''}
                onChange={(e) => setEditing({ ...editing, neighborhood: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-stone-300"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">
                Endereço / Condomínio
              </label>
              <input
                type="text"
                value={editing.address || ''}
                onChange={(e) => setEditing({ ...editing, address: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-stone-300"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">Valor (R$)</label>
              <input
                type="number"
                min={0}
                value={editing.price ?? ''}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    price: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-stone-300"
              />
            </div>

            <div className="flex items-center gap-6 pt-5">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-700">
                <input
                  type="checkbox"
                  checked={Boolean(editing.showPrice)}
                  onChange={(e) => setEditing({ ...editing, showPrice: e.target.checked })}
                  className="accent-[#B48A4E]"
                />
                Exibir preço publicamente
              </label>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">
                Previsão de Entrega
              </label>
              <input
                type="text"
                value={editing.deliveryForecast || ''}
                onChange={(e) => setEditing({ ...editing, deliveryForecast: e.target.value })}
                placeholder="Ex.: Dezembro/2027 ou Pronto"
                className="w-full px-3.5 py-2.5 text-sm border border-stone-300"
              />
            </div>
          </div>

          {/* Numeric Specs */}
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 pt-2 border-t border-stone-100">
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">Área (m²)</label>
              <input
                type="number"
                min={0}
                value={editing.areaSqm ?? ''}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    areaSqm: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                className="w-full px-3 py-2 text-sm font-mono border border-stone-300"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">Quartos</label>
              <input
                type="number"
                min={0}
                value={editing.bedrooms ?? ''}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    bedrooms: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                className="w-full px-3 py-2 text-sm font-mono border border-stone-300"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">Suítes</label>
              <input
                type="number"
                min={0}
                value={editing.suites ?? ''}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    suites: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                className="w-full px-3 py-2 text-sm font-mono border border-stone-300"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">Banheiros</label>
              <input
                type="number"
                min={0}
                value={editing.bathrooms ?? ''}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    bathrooms: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                className="w-full px-3 py-2 text-sm font-mono border border-stone-300"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">Vagas</label>
              <input
                type="number"
                min={0}
                value={editing.parkingSpaces ?? ''}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    parkingSpaces: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                className="w-full px-3 py-2 text-sm font-mono border border-stone-300"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">Ordem</label>
              <input
                type="number"
                value={editing.displayOrder ?? 0}
                onChange={(e) =>
                  setEditing({ ...editing, displayOrder: Number(e.target.value) || 0 })
                }
                className="w-full px-3 py-2 text-sm font-mono border border-stone-300"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1">
              Descrição Completa
            </label>
            <textarea
              rows={4}
              value={editing.description || ''}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-stone-300"
            />
          </div>

          {/* Media Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-stone-200">
            <div className="space-y-3">
              <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-stone-600">
                Foto de Capa
              </label>
              <input
                type="text"
                value={editing.coverImageUrl || ''}
                onChange={(e) => setEditing({ ...editing, coverImageUrl: e.target.value })}
                placeholder="URL da imagem ou envie arquivo abaixo"
                className="w-full px-3 py-2 text-xs border border-stone-300"
              />
              <MediaUploader
                label="Enviar Foto de Capa"
                onUploaded={(url) => setEditing({ ...editing, coverImageUrl: url })}
              />
              {editing.coverImageUrl && (
                <div className="w-48 aspect-[4/3] border border-stone-200 overflow-hidden">
                  <ResilientImage
                    src={editing.coverImageUrl}
                    alt="Capa"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-stone-600">
                Galeria de Imagens ({editing.galleryUrls?.length || 0})
              </label>
              <MediaUploader
                label="Adicionar Foto à Galeria"
                onUploaded={(url) =>
                  setEditing({
                    ...editing,
                    galleryUrls: [...(editing.galleryUrls || []), url],
                  })
                }
              />
              <div className="flex flex-wrap gap-2">
                {(editing.galleryUrls || []).map((url, idx) => (
                  <div key={`${url}-${idx}`} className="relative w-20 h-16 border border-stone-200">
                    <ResilientImage src={url} alt="" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          galleryUrls: (editing.galleryUrls || []).filter((_, i) => i !== idx),
                        })
                      }
                      className="absolute -top-2 -right-2 w-5 h-5 bg-red-600 text-white text-[10px] font-bold"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* FloorPlans & Video */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-stone-200">
            <div className="space-y-3">
              <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-stone-600">
                Plantas ({editing.floorPlans?.length || 0})
              </label>
              <MediaUploader label="Adicionar Imagem de Planta" onUploaded={addFloorPlan} />
              <div className="space-y-2">
                {(editing.floorPlans || []).map((fp, idx) => (
                  <div key={fp.id} className="flex items-center gap-2 border border-stone-200 p-2">
                    <input
                      type="text"
                      value={fp.title}
                      onChange={(e) => {
                        const next = [...(editing.floorPlans || [])];
                        next[idx] = { ...fp, title: e.target.value };
                        setEditing({ ...editing, floorPlans: next });
                      }}
                      className="flex-1 px-2 py-1 text-xs border border-stone-300"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          floorPlans: (editing.floorPlans || []).filter((p) => p.id !== fp.id),
                        })
                      }
                      className="text-xs text-red-600 px-2"
                    >
                      Remover
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-stone-600">
                Vídeo do Imóvel (URL MP4 ou Upload)
              </label>
              <input
                type="text"
                value={editing.videoUrl || ''}
                onChange={(e) => setEditing({ ...editing, videoUrl: e.target.value })}
                placeholder="https://... ou /uploads/video.mp4"
                className="w-full px-3 py-2 text-xs border border-stone-300"
              />
              <MediaUploader
                label="Enviar Vídeo MP4"
                accept="video/mp4"
                onUploaded={(url) => setEditing({ ...editing, videoUrl: url })}
              />
            </div>
          </div>

          {/* Lists & SEO */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-stone-200">
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">
                Diferenciais (1 por linha)
              </label>
              <textarea
                rows={4}
                value={highlightsInput}
                onChange={(e) => setHighlightsInput(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-stone-300"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">
                Áreas de Lazer (1 por linha)
              </label>
              <textarea
                rows={4}
                value={leisureInput}
                onChange={(e) => setLeisureInput(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-stone-300"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">
                Tipologias (1 por linha)
              </label>
              <textarea
                rows={4}
                value={typologiesInput}
                onChange={(e) => setTypologiesInput(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-stone-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-stone-200">
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">SEO Title</label>
              <input
                type="text"
                value={editing.seoTitle || ''}
                onChange={(e) => setEditing({ ...editing, seoTitle: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-stone-300"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">
                SEO Description
              </label>
              <input
                type="text"
                value={editing.seoDescription || ''}
                onChange={(e) => setEditing({ ...editing, seoDescription: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-stone-300"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-stone-800">
              <input
                type="checkbox"
                checked={Boolean(editing.published)}
                onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
                className="accent-[#B48A4E]"
              />
              Publicar na vitrine pública
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-stone-800">
              <input
                type="checkbox"
                checked={Boolean(editing.featured)}
                onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                className="accent-[#B48A4E]"
              />
              Destacar na página inicial
            </label>
          </div>

          {error && (
            <div className="p-3 text-xs border border-red-300 bg-red-50 text-red-700">{error}</div>
          )}

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-[#14171C] text-white text-sm font-semibold hover:bg-stone-800 disabled:opacity-50"
            >
              {saving ? 'Salvando...' : 'Salvar Imóvel'}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-5 py-2.5 border border-stone-300 text-sm font-medium"
            >
              Cancelar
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
            Vitrine de Imóveis &amp; Empreendimentos
          </h2>
          <p className="text-sm text-stone-600">
            Cadastre, publique, destaque, duplique ou gere Landing Pages diretamente a partir dos imóveis.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openEditor()}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#14171C] text-white text-xs font-semibold uppercase tracking-[0.12em] hover:bg-stone-800 whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          Adicionar Imóvel
        </button>
      </div>

      {developments.length === 0 ? (
        <div className="bg-white border border-stone-200 p-12 text-center space-y-4">
          <Layers className="w-8 h-8 text-[#B48A4E] mx-auto" />
          <h3 className="font-display text-2xl font-semibold text-[#14171C]">
            Nenhum imóvel cadastrado na vitrine ainda
          </h3>
          <p className="text-sm text-stone-600 max-w-md mx-auto">
            Adicione seu primeiro imóvel ou empreendimento em Indaiatuba para publicá-lo no site e
            gerar Landing Pages exclusivas.
          </p>
          <button
            type="button"
            onClick={() => openEditor()}
            className="px-6 py-2.5 bg-[#B48A4E] text-white text-xs font-semibold uppercase tracking-[0.14em]"
          >
            Cadastrar Primeiro Imóvel
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {developments.map((dev) => (
            <div
              key={dev.id}
              className="bg-white border border-stone-200 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
            >
              <div className="flex items-start gap-4">
                <div className="w-24 h-20 bg-stone-900 border border-stone-200 shrink-0 overflow-hidden">
                  <ResilientImage
                    src={dev.coverImageUrl}
                    alt={dev.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                    <span className={dev.published ? 'text-emerald-700 font-semibold' : 'text-amber-700 font-semibold'}>
                      {dev.published ? 'Publicado' : 'Rascunho'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{dev.commercialStatus}</span>
                    <span aria-hidden="true">·</span>
                    <span>{dev.propertyType}</span>
                  </div>
                  <h3 className="font-display text-xl font-semibold text-[#14171C]">{dev.name}</h3>
                  <p className="text-xs text-stone-500 font-mono tabular-nums">
                    {dev.neighborhood ? `${dev.neighborhood}, ` : ''}
                    {dev.city} · {dev.showPrice ? formatBRL(dev.price) : 'Sob consulta'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onGenerateLanding(dev)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#B48A4E] text-white text-xs font-semibold hover:opacity-90"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Gerar Landing Page
                </button>
                <button
                  type="button"
                  onClick={() => openEditor(dev)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 border border-stone-300 text-xs font-medium hover:border-[#14171C]"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Editar
                </button>
                <button
                  type="button"
                  onClick={() => togglePublish(dev)}
                  title={dev.published ? 'Despublicar' : 'Publicar'}
                  className="p-2 border border-stone-300 text-stone-700 hover:border-[#14171C]"
                >
                  {dev.published ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => toggleFeatured(dev)}
                  title={dev.featured ? 'Remover destaque' : 'Destacar'}
                  className={`p-2 border ${
                    dev.featured
                      ? 'border-[#B48A4E] text-[#B48A4E]'
                      : 'border-stone-300 text-stone-500'
                  }`}
                >
                  <Star className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDuplicate(dev)}
                  title="Duplicar"
                  className="p-2 border border-stone-300 text-stone-700 hover:border-[#14171C]"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                {dev.published && (
                  <button
                    type="button"
                    onClick={() => onOpenPublic(dev.slug)}
                    title="Visualizar página pública"
                    className="p-2 border border-stone-300 text-stone-700 hover:border-[#14171C]"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setDeleteTarget(dev)}
                  title="Excluir"
                  className="p-2 border border-red-200 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
        >
          <div className="bg-white border border-stone-200 max-w-md w-full p-6 space-y-4">
            <h3 className="font-display text-2xl font-semibold text-[#14171C]">
              Confirmar exclusão
            </h3>
            <p className="text-sm text-stone-600 leading-relaxed">
              Deseja realmente remover <strong>{deleteTarget.name}</strong> da vitrine? O histórico
              de leads vinculados a este imóvel será preservado.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 border border-stone-300 text-xs font-semibold"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="px-4 py-2 bg-red-600 text-white text-xs font-semibold"
              >
                Excluir Imóvel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
