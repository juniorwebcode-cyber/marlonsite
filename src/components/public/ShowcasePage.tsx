import { useMemo, useState } from 'react';
import { ArrowRight, Building2, Search, SlidersHorizontal } from 'lucide-react';
import type { Development, SiteSettings } from '../../types/realestate.ts';
import {
  ArchitecturalGrid,
  MagneticWrapper,
  RevealBlock,
  ShimmerButton,
  SplitLineReveal,
  TiltedShowcaseFrame,
} from '../ui/MotionPrimitives.tsx';
import type { SearchFilters } from './HomePage.tsx';
import { PropertyCard } from './PropertyCard.tsx';

export function ShowcasePage({
  title,
  subtitle,
  developments,
  settings,
  initialFilters,
  launchesOnly = false,
  onSelectProperty,
  onNavigateContact,
}: {
  title: string;
  subtitle: string;
  developments: Development[];
  settings: SiteSettings;
  initialFilters?: Partial<SearchFilters>;
  launchesOnly?: boolean;
  onSelectProperty: (slug: string) => void;
  onNavigateContact: () => void;
}) {
  const [filters, setFilters] = useState<SearchFilters>({
    query: initialFilters?.query || '',
    city: initialFilters?.city || '',
    neighborhood: initialFilters?.neighborhood || '',
    propertyType: initialFilters?.propertyType || '',
    maxPrice: initialFilters?.maxPrice || '',
    minBedrooms: initialFilters?.minBedrooms || '',
    minSuites: initialFilters?.minSuites || '',
    status: launchesOnly ? 'Lançamento' : initialFilters?.status || '',
  });

  const cities = useMemo(
    () => Array.from(new Set(developments.map((d) => d.city).filter(Boolean))),
    [developments],
  );
  const neighborhoods = useMemo(
    () => Array.from(new Set(developments.map((d) => d.neighborhood).filter(Boolean))) as string[],
    [developments],
  );

  const filtered = useMemo(() => {
    return developments.filter((d) => {
      if (launchesOnly && d.commercialStatus !== 'Lançamento' && d.propertyType !== 'Lançamento') {
        return false;
      }
      if (filters.query) {
        const q = filters.query.toLowerCase();
        const hay = `${d.name} ${d.city} ${d.neighborhood || ''} ${d.description} ${d.developerName || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (filters.city && d.city !== filters.city) return false;
      if (filters.neighborhood && d.neighborhood !== filters.neighborhood) return false;
      if (filters.propertyType && d.propertyType !== filters.propertyType) return false;
      if (filters.status && d.commercialStatus !== filters.status) return false;
      if (filters.minBedrooms && (d.bedrooms || 0) < Number(filters.minBedrooms)) return false;
      if (filters.minSuites && (d.suites || 0) < Number(filters.minSuites)) return false;
      if (filters.maxPrice && d.price && d.price > Number(filters.maxPrice)) return false;
      return true;
    });
  }, [developments, filters, launchesOnly]);

  const resetFilters = () =>
    setFilters({
      query: '',
      city: '',
      neighborhood: '',
      propertyType: '',
      maxPrice: '',
      minBedrooms: '',
      minSuites: '',
      status: launchesOnly ? 'Lançamento' : '',
    });

  return (
    <div className="min-h-[75vh] bg-[#F5F2EB] text-[#171513]">
      <section className="relative overflow-hidden bg-[#11100E] text-white py-20 border-b border-white/10 editorial-grain">
        <ArchitecturalGrid className="text-white" />
        <div className="relative z-10 max-w-[1380px] mx-auto px-5 sm:px-10 space-y-4">
          <div className="flex items-center gap-3 text-[11px] font-mono uppercase tracking-[0.22em] text-[#C49B63]">
            <span>{launchesOnly ? 'Lançamentos · Acervo' : 'Portfólio · Vitrine'}</span>
            <span className="h-[1px] w-10 bg-[#C49B63]/60" />
            <span>{settings.city}</span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold leading-[1.04] tracking-tight [text-wrap:balance]">
            <SplitLineReveal text={title} />
          </h1>
          <p className="text-sm sm:text-base text-stone-300 max-w-2xl leading-relaxed">{subtitle}</p>
        </div>
      </section>

      <section className="bg-[#FBF9F5] border-b border-[#E5E0D5]">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-10 py-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-stone-500 font-semibold">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#9D7843]" />
              <span>Filtros da Vitrine</span>
            </div>
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-medium text-stone-600 hover:text-[#11100E] underline underline-offset-4"
            >
              Limpar filtros
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
            <div className="lg:col-span-2 relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={filters.query}
                onChange={(e) => setFilters({ ...filters, query: e.target.value })}
                placeholder="Palavra-chave, condomínio ou bairro..."
                className="w-full pl-9 pr-3 py-2.5 text-sm border border-[#E5E0D5] bg-[#F5F2EB] focus:outline-none focus:border-[#11100E]"
              />
            </div>

            <select
              value={filters.city}
              onChange={(e) => setFilters({ ...filters, city: e.target.value })}
              className="px-3 py-2.5 text-sm border border-[#E5E0D5] bg-[#F5F2EB] focus:outline-none focus:border-[#11100E]"
            >
              <option value="">Todas as cidades</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              value={filters.neighborhood}
              onChange={(e) => setFilters({ ...filters, neighborhood: e.target.value })}
              className="px-3 py-2.5 text-sm border border-[#E5E0D5] bg-[#F5F2EB] focus:outline-none focus:border-[#11100E]"
            >
              <option value="">Todos os bairros</option>
              {neighborhoods.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>

            <select
              value={filters.propertyType}
              onChange={(e) => setFilters({ ...filters, propertyType: e.target.value })}
              className="px-3 py-2.5 text-sm border border-[#E5E0D5] bg-[#F5F2EB] focus:outline-none focus:border-[#11100E]"
            >
              <option value="">Tipo</option>
              <option value="Casa em Condomínio">Casa em Condomínio</option>
              <option value="Apartamento">Apartamento</option>
              <option value="Cobertura">Cobertura</option>
              <option value="Terreno / Lote">Terreno / Lote</option>
              <option value="Comercial">Comercial</option>
              <option value="Alto Padrão">Alto Padrão</option>
            </select>

            <select
              value={filters.minBedrooms}
              onChange={(e) => setFilters({ ...filters, minBedrooms: e.target.value })}
              className="px-3 py-2.5 text-sm border border-[#E5E0D5] bg-[#F5F2EB] focus:outline-none focus:border-[#11100E]"
            >
              <option value="">Dormitórios</option>
              <option value="2">2+ quartos</option>
              <option value="3">3+ quartos</option>
              <option value="4">4+ quartos</option>
            </select>

            <select
              value={filters.maxPrice}
              onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
              className="px-3 py-2.5 text-sm border border-[#E5E0D5] bg-[#F5F2EB] focus:outline-none focus:border-[#11100E]"
            >
              <option value="">Faixa de valor</option>
              <option value="800000">Até R$ 800 mil</option>
              <option value="1500000">Até R$ 1,5 milhão</option>
              <option value="3000000">Até R$ 3 milhões</option>
              <option value="6000000">Até R$ 6 milhões</option>
            </select>
          </div>
        </div>
      </section>

      <section className="max-w-[1380px] mx-auto px-5 sm:px-10 py-16">
        {filtered.length > 0 ? (
          <div className="space-y-8">
            <div className="flex items-center justify-between border-b border-[#E5E0D5] pb-4">
              <p className="text-xs font-mono tabular-nums uppercase tracking-[0.16em] text-stone-500">
                {filtered.length} {filtered.length === 1 ? 'imóvel disponível' : 'imóveis disponíveis'}
              </p>
              <span className="text-xs text-stone-500">Seleção Indaiatuba e Região</span>
            </div>

            {filtered.length >= 3 ? (
              <div className="space-y-10">
                <RevealBlock>
                  <PropertyCard
                    development={filtered[0]}
                    onSelect={onSelectProperty}
                    featuredLayout
                  />
                </RevealBlock>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                  {filtered.slice(1).map((dev) => (
                    <PropertyCard key={dev.id} development={dev} onSelect={onSelectProperty} />
                  ))}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {filtered.map((dev) => (
                  <PropertyCard key={dev.id} development={dev} onSelect={onSelectProperty} />
                ))}
              </div>
            )}
          </div>
        ) : (
          <RevealBlock>
            <TiltedShowcaseFrame>
              <div className="bg-[#FBF9F5] border border-[#E5E0D5] p-10 sm:p-14 text-center max-w-2xl mx-auto space-y-5">
                <Building2 className="w-8 h-8 text-[#9D7843] mx-auto" strokeWidth={1.3} />
                <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#9D7843]">
                  Atendimento Sob Medida
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#171513] leading-tight">
                  Nenhum imóvel publicado corresponde a este filtro no momento.
                </h2>
                <p className="text-sm text-stone-600 leading-relaxed">
                  A vitrine pública exibe apenas imóveis confirmados no portfólio. Você pode redefinir
                  os filtros ou falar diretamente com {settings.brokerName} para receber oportunidades
                  em Indaiatuba compatíveis com o seu perfil.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <MagneticWrapper strength={0.18}>
                    <ShimmerButton
                      onClick={onNavigateContact}
                      className="px-7 py-3.5 text-xs uppercase tracking-[0.12em] font-semibold text-white"
                      style={{ backgroundColor: settings.accentColor || '#9D7843' }}
                    >
                      Solicitar Atendimento Direto
                      <ArrowRight className="w-4 h-4" />
                    </ShimmerButton>
                  </MagneticWrapper>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="px-6 py-3.5 text-xs uppercase tracking-[0.12em] font-semibold border border-[#E5E0D5] bg-white text-[#171513] hover:border-[#11100E] transition-colors"
                  >
                    Redefinir Filtros
                  </button>
                </div>
              </div>
            </TiltedShowcaseFrame>
          </RevealBlock>
        )}
      </section>
    </div>
  );
}
