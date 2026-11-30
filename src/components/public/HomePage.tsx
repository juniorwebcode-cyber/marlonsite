import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Compass,
  Instagram,
  MapPin,
  MessageCircle,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { INSTITUTIONAL_IMAGES } from '../../lib/defaults.ts';
import { buildWhatsAppLink, safeUrl } from '../../lib/format.ts';
import { trackPublicEvent } from '../../services/dataService.ts';
import type {
  Development,
  SiteContent,
  SiteSettings,
  SocialNetwork,
} from '../../types/realestate.ts';
import {
  ArchitecturalGrid,
  ArchitecturalMarquee,
  ImageCurtainReveal,
  MagneticWrapper,
  RevealBlock,
  ScrollTextHighlight,
  ShimmerButton,
  SplitLineReveal,
  SpotlightCard,
  TiltedShowcaseFrame,
} from '../ui/MotionPrimitives.tsx';
import { ResilientImage } from '../ui/ResilientImage.tsx';
import { LeadForm } from './LeadForm.tsx';
import { PropertyCard } from './PropertyCard.tsx';

export interface SearchFilters {
  query: string;
  city: string;
  neighborhood: string;
  propertyType: string;
  maxPrice: string;
  minBedrooms: string;
  minSuites: string;
  status: string;
}

export function HomePage({
  settings,
  content,
  developments,
  socials,
  onNavigate,
  onSearchSubmit,
}: {
  settings: SiteSettings;
  content: SiteContent;
  developments: Development[];
  socials: SocialNetwork[];
  onNavigate: (path: string) => void;
  onSearchSubmit: (filters: SearchFilters) => void;
}) {
  const heroRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroImgY = useTransform(scrollYProgress, [0, 1], ['0%', prefersReduced ? '0%' : '20%']);
  const heroImgScale = useTransform(scrollYProgress, [0, 1], [1.02, prefersReduced ? 1.02 : 1.1]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.35]);

  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [activeRegionIdx, setActiveRegionIdx] = useState(0);
  const [searchForm, setSearchForm] = useState<SearchFilters>({
    query: '',
    city: '',
    neighborhood: '',
    propertyType: '',
    maxPrice: '',
    minBedrooms: '',
    minSuites: '',
    status: '',
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (lightboxIdx === null) return;
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') {
        setLightboxIdx((i) =>
          i === null ? null : (i + 1) % content.institutionalGallery.length,
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((i) =>
          i === null
            ? null
            : (i - 1 + content.institutionalGallery.length) % content.institutionalGallery.length,
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, content.institutionalGallery.length]);

  const whatsappLink =
    buildWhatsAppLink(
      settings.whatsapp,
      `Olá ${settings.brokerName}, vim pelo seu site e gostaria de buscar um imóvel em Indaiatuba.`,
    ) || safeUrl(socials.find((s) => s.platform === 'whatsapp' && s.active)?.url);

  const instagramLink =
    safeUrl(socials.find((s) => s.platform === 'instagram' && s.active)?.url) ||
    'https://instagram.com/marlongomesrodrigues.corretor';

  const cities = useMemo(
    () => Array.from(new Set(developments.map((d) => d.city).filter(Boolean))),
    [developments],
  );
  const neighborhoods = useMemo(
    () => Array.from(new Set(developments.map((d) => d.neighborhood).filter(Boolean))) as string[],
    [developments],
  );

  const featuredList = useMemo(() => {
    const flagged = developments.filter((d) => d.featured);
    return flagged.length > 0 ? flagged.slice(0, 6) : developments.slice(0, 4);
  }, [developments]);

  const launchesList = useMemo(
    () =>
      developments
        .filter((d) => d.commercialStatus === 'Lançamento' || d.propertyType === 'Lançamento')
        .slice(0, 3),
    [developments],
  );

  const opportunitiesList = useMemo(
    () =>
      developments
        .filter((d) => d.commercialStatus === 'Oportunidade Exclusiva')
        .slice(0, 3),
    [developments],
  );

  const orderedSections = useMemo(
    () => [...content.sectionsOrder].filter((s) => s.enabled).sort((a, b) => a.order - b.order),
    [content.sectionsOrder],
  );

  const handleWhatsAppClick = () => {
    if (whatsappLink) {
      trackPublicEvent({ eventType: 'whatsapp_click', path: '/' });
      window.open(whatsappLink, '_blank', 'noopener,noreferrer');
    } else {
      const contactEl = document.getElementById('contato-home');
      if (contactEl) {
        contactEl.scrollIntoView({ behavior: 'smooth' });
      } else {
        onNavigate('/contato');
      }
    }
  };

  const advisoryCategories = [
    {
      index: '01',
      title: 'Residências em Condomínios Horizontais',
      description:
        'Casas térreas e sobrados contemporâneos em bairros arborizados de Indaiatuba, com foco em insolação, privacidade e implantação.',
      image: INSTITUTIONAL_IMAGES.hero,
    },
    {
      index: '02',
      title: 'Lançamentos & Projetos em Obra',
      description:
        'Acompanhamento direto com incorporadoras de referência para escolha criteriosa de planta, andar e condições de fluxo.',
      image: INSTITUTIONAL_IMAGES.interior,
    },
    {
      index: '03',
      title: 'Terrenos & Lotes Selecionados',
      description:
        'Topografia favorável, localização estratégica dentro do condomínio e análise de potencial construtivo.',
      image: INSTITUTIONAL_IMAGES.pavilion,
    },
  ];

  const renderSection = (sectionId: string) => {
    const cfg = content.sectionsOrder.find((s) => s.id === sectionId);

    switch (sectionId) {
      case 'hero':
        return (
          <div key="hero">
            <section
              ref={heroRef}
              className="relative min-h-[94vh] bg-[#11100E] text-white overflow-hidden flex flex-col justify-end"
            >
              <motion.div
                style={{ y: heroImgY, scale: heroImgScale, opacity: heroOpacity }}
                className="absolute inset-0 will-change-transform"
              >
                <ResilientImage
                  src={content.heroImageUrl || INSTITUTIONAL_IMAGES.hero}
                  alt={settings.brokerName}
                  className="w-full h-full object-cover"
                />
              </motion.div>

              {/* Multi-stop museum contrast scrim */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#11100E] via-[#11100E]/55 to-[#11100E]/35" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#11100E]/85 via-[#11100E]/30 to-transparent" />
              <ArchitecturalGrid className="text-white" />

              <div className="relative z-10 max-w-[1380px] mx-auto w-full px-5 sm:px-10 pt-32 pb-14 sm:pb-20">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
                  <div className="lg:col-span-8 space-y-7">
                    <div className="flex items-center gap-3 text-xs uppercase tracking-[0.26em] text-[#D8B47D] font-medium">
                      <span className="inline-block w-8 h-[1px] bg-[#D8B47D]" />
                      <span>{content.heroEyebrow}</span>
                    </div>

                    <h1 className="font-display text-[clamp(2.65rem,5.2vw,4.75rem)] font-medium leading-[1.03] tracking-tight text-white [text-wrap:balance]">
                      <SplitLineReveal text={content.heroHeadline} />
                    </h1>

                    <p className="text-base sm:text-lg text-stone-200/90 leading-relaxed max-w-2xl">
                      {content.heroSubheadline}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 pt-2">
                      <MagneticWrapper strength={0.2}>
                        <ShimmerButton
                          onClick={() => onNavigate('/empreendimentos')}
                          className="px-8 py-4 text-xs uppercase tracking-[0.16em] font-semibold text-white"
                          style={{ backgroundColor: settings.accentColor || '#B48A4E' }}
                        >
                          {content.heroPrimaryCta || 'Explorar Imóveis'}
                          <ArrowRight className="w-4 h-4" />
                        </ShimmerButton>
                      </MagneticWrapper>

                      <button
                        type="button"
                        onClick={handleWhatsAppClick}
                        className="px-7 py-4 text-xs uppercase tracking-[0.16em] font-semibold text-white border border-white/25 bg-white/[0.04] backdrop-blur-sm hover:bg-white/15 transition-colors inline-flex items-center gap-2.5 whitespace-nowrap"
                      >
                        <MessageCircle className="w-4 h-4 text-[#D8B47D]" />
                        {content.heroSecondaryCta || 'Falar com o Corretor'}
                      </button>
                    </div>
                  </div>

                  {/* Editorial Broker Card Sightline on Hero Right */}
                  <div className="lg:col-span-4 lg:flex lg:justify-end">
                    <div className="border border-white/15 bg-[#11100E]/65 backdrop-blur-md p-6 max-w-sm w-full space-y-4">
                      <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-[#D8B47D]">
                        <span>Consultoria Privada</span>
                        {settings.creci && (
                          <span className="font-mono tabular-nums text-stone-300">
                            CRECI {settings.creci}
                          </span>
                        )}
                      </div>
                      <p className="font-display text-2xl text-white font-medium leading-snug">
                        {settings.displayName}
                      </p>
                      <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-stone-300">
                        <a
                          href={instagramLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 hover:text-[#D8B47D] transition-colors"
                        >
                          <Instagram className="w-3.5 h-3.5" />
                          {settings.instagramHandle}
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            document
                              .getElementById('editorial-manifesto')
                              ?.scrollIntoView({ behavior: 'smooth' })
                          }
                          aria-label="Rolar para explorar"
                          className="inline-flex items-center gap-1 text-stone-400 hover:text-white"
                        >
                          <span>Explorar</span>
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Magic UI Marquee architectural ribbon */}
            <ArchitecturalMarquee
              items={[
                'Indaiatuba · SP',
                'Consultoria Residencial Personalizada',
                'Condomínios Horizontais',
                'Lançamentos Selecionados',
                'Helvetia & Parque Ecológico',
                settings.brokerName,
              ]}
            />
          </div>
        );

      case 'search':
        return (
          <section key="search" className="bg-[#FBF9F5] border-b border-[#E5E0D5]">
            <div className="max-w-[1380px] mx-auto px-5 sm:px-10 py-8">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onSearchSubmit(searchForm);
                }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5 items-end"
              >
                <div className="lg:col-span-2">
                  <label className="block text-[11px] uppercase tracking-[0.16em] text-stone-500 mb-1.5">
                    Busca Direta
                  </label>
                  <div className="relative">
                    <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchForm.query}
                      onChange={(e) => setSearchForm({ ...searchForm, query: e.target.value })}
                      placeholder="Condomínio, bairro ou estilo..."
                      className="w-full pl-10 pr-3.5 py-3 text-sm border border-[#D8D1C5] bg-white focus:outline-none focus:border-[#171513]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.16em] text-stone-500 mb-1.5">
                    Localização
                  </label>
                  <select
                    value={searchForm.neighborhood || searchForm.city}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (neighborhoods.includes(val)) {
                        setSearchForm({ ...searchForm, neighborhood: val, city: '' });
                      } else {
                        setSearchForm({ ...searchForm, city: val, neighborhood: '' });
                      }
                    }}
                    className="w-full px-3 py-3 text-sm border border-[#D8D1C5] bg-white focus:outline-none focus:border-[#171513]"
                  >
                    <option value="">Indaiatuba e região</option>
                    {cities.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                    {neighborhoods.map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.16em] text-stone-500 mb-1.5">
                    Tipologia
                  </label>
                  <select
                    value={searchForm.propertyType}
                    onChange={(e) => setSearchForm({ ...searchForm, propertyType: e.target.value })}
                    className="w-full px-3 py-3 text-sm border border-[#D8D1C5] bg-white focus:outline-none focus:border-[#171513]"
                  >
                    <option value="">Todas as tipologias</option>
                    <option value="Casa em Condomínio">Casa em Condomínio</option>
                    <option value="Apartamento">Apartamento</option>
                    <option value="Cobertura">Cobertura</option>
                    <option value="Terreno / Lote">Terreno / Lote</option>
                    <option value="Comercial">Comercial</option>
                    <option value="Alto Padrão">Alto Padrão</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.16em] text-stone-500 mb-1.5">
                    Fase
                  </label>
                  <select
                    value={searchForm.status}
                    onChange={(e) => setSearchForm({ ...searchForm, status: e.target.value })}
                    className="w-full px-3 py-3 text-sm border border-[#D8D1C5] bg-white focus:outline-none focus:border-[#171513]"
                  >
                    <option value="">Todas as fases</option>
                    <option value="Disponível">Disponíveis</option>
                    <option value="Lançamento">Lançamentos</option>
                    <option value="Pronto para Morar">Pronto para Morar</option>
                    <option value="Oportunidade Exclusiva">Oportunidades</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="py-3 px-6 bg-[#171513] text-white text-xs uppercase tracking-[0.16em] font-semibold hover:bg-stone-800 transition-colors whitespace-nowrap"
                >
                  Pesquisar
                </button>
              </form>
            </div>
          </section>
        );

      case 'featured':
        return (
          <div key="featured">
            {/* Editorial Scroll-Reveal Manifesto (Magic UI + Aman Silent Luxury) */}
            <section
              id="editorial-manifesto"
              className="py-20 sm:py-28 bg-[#F5F2EB] editorial-grain border-b border-[#E5E0D5]"
            >
              <div className="max-w-[1140px] mx-auto px-5 sm:px-10 space-y-6">
                <p className="text-xs uppercase tracking-[0.22em] text-[#9D7843] font-semibold">
                  01 · Filosofia de Atendimento
                </p>
                <ScrollTextHighlight
                  text="Um imóvel excepcional não se resume a metragem. É a leitura da luz natural, o silêncio do entorno, a qualidade da implantação e a clareza jurídica de cada escolha em Indaiatuba."
                  className="font-display text-3xl sm:text-5xl font-medium text-[#171513] leading-[1.16]"
                />
              </div>
            </section>

            <section className="py-24 bg-[#F5F2EB]">
              <div className="max-w-[1380px] mx-auto px-5 sm:px-10">
                <RevealBlock className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
                  <div className="max-w-2xl space-y-2.5">
                    <p className="text-xs uppercase tracking-[0.22em] text-[#9D7843] font-semibold">
                      02 · Portfólio Publicado
                    </p>
                    <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[#171513] [text-wrap:balance]">
                      {cfg?.title || 'Seleção em Destaque'}
                    </h2>
                    <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
                      {cfg?.subtitle ||
                        'Imóveis e empreendimentos selecionados para quem busca padrão construtivo, localização e liquidez.'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigate('/empreendimentos')}
                    className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] font-semibold text-[#171513] hover:text-[#9D7843] transition-colors whitespace-nowrap shrink-0 pb-1 border-b border-[#171513]/30"
                  >
                    Ver vitrine completa
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </RevealBlock>

                {featuredList.length > 0 ? (
                  <div className="space-y-10">
                    {/* Lead Story 1.4x Hero Spread */}
                    <PropertyCard
                      development={featuredList[0]}
                      onSelect={(slug) => onNavigate(`/empreendimento/${slug}`)}
                      featuredLayout
                    />

                    {featuredList.length > 1 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                        {featuredList.slice(1).map((dev) => (
                          <PropertyCard
                            key={dev.id}
                            development={dev}
                            onSelect={(slug) => onNavigate(`/empreendimento/${slug}`)}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  /* Curatorial Monograph Advisory Showcase when 0 listings exist (zero fake properties) */
                  <div className="space-y-10">
                    <div className="bg-[#FBF9F5] border border-[#E5E0D5] grid grid-cols-1 lg:grid-cols-12 items-stretch">
                      <div className="lg:col-span-6">
                        <ImageCurtainReveal className="h-full min-h-[340px]">
                          <ResilientImage
                            src={INSTITUTIONAL_IMAGES.pavilion}
                            alt="Assessoria Imobiliária Privada em Indaiatuba"
                            className="w-full h-full object-cover"
                          />
                        </ImageCurtainReveal>
                      </div>
                      <div className="lg:col-span-6 p-8 sm:p-14 flex flex-col justify-center space-y-6">
                        <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#9D7843] font-semibold">
                          <Compass className="w-4 h-4" />
                          <span>Atendimento Sob Demanda</span>
                        </div>
                        <h3 className="font-display text-3xl sm:text-4xl font-semibold text-[#171513] leading-[1.12] [text-wrap:balance]">
                          Atendimento ativo e reservado em Indaiatuba e região.
                        </h3>
                        <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
                          Enquanto os novos empreendimentos e residências autorizadas são
                          preparados para a vitrine pública, você pode compartilhar exatamente o
                          perfil de imóvel que procura e receber uma seleção direta e criteriosa.
                        </p>
                        <div className="pt-2 flex flex-wrap gap-3">
                          <MagneticWrapper strength={0.18}>
                            <ShimmerButton
                              onClick={handleWhatsAppClick}
                              className="px-7 py-3.5 text-xs uppercase tracking-[0.15em] font-semibold text-white"
                              style={{ backgroundColor: settings.accentColor || '#B48A4E' }}
                            >
                              Solicitar Opções Privadas
                            </ShimmerButton>
                          </MagneticWrapper>
                          <button
                            type="button"
                            onClick={() => onNavigate('/contato')}
                            className="px-7 py-3.5 text-xs uppercase tracking-[0.15em] font-semibold border border-[#D8D1C5] text-[#171513] hover:border-[#171513] transition-colors"
                          >
                            Enviar Perfil de Busca
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {advisoryCategories.map((cat) => (
                        <TiltedShowcaseFrame
                          key={cat.index}
                          className="bg-[#FBF9F5] border border-[#E5E0D5] flex flex-col justify-between"
                        >
                          <div className="aspect-[4/3] overflow-hidden bg-[#171513]">
                            <ResilientImage
                              src={cat.image}
                              alt={cat.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="p-7 space-y-3 flex-1 flex flex-col justify-between">
                            <div className="space-y-2">
                              <span className="font-mono text-xs text-[#9D7843]">
                                {cat.index} · Área de Atuação
                              </span>
                              <h4 className="font-display text-2xl font-semibold text-[#171513]">
                                {cat.title}
                              </h4>
                              <p className="text-sm text-stone-600 leading-relaxed">
                                {cat.description}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onNavigate('/contato')}
                              className="pt-3 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] font-semibold text-[#171513] hover:text-[#9D7843]"
                            >
                              Consultar disponibilidade
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </TiltedShowcaseFrame>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>
          </div>
        );

      case 'launches':
        if (launchesList.length === 0) return null;
        return (
          <section key="launches" className="py-24 bg-[#FBF9F5] border-t border-[#E5E0D5]">
            <div className="max-w-[1380px] mx-auto px-5 sm:px-10">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
                <div className="max-w-2xl space-y-2">
                  <p className="text-xs uppercase tracking-[0.22em] text-[#9D7843] font-semibold">
                    Novos Projetos
                  </p>
                  <h2 className="font-display text-4xl font-semibold text-[#171513]">
                    {cfg?.title || 'Lançamentos em Indaiatuba'}
                  </h2>
                  <p className="text-sm sm:text-base text-stone-600">{cfg?.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('/lancamentos')}
                  className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] font-semibold text-[#171513] hover:text-[#9D7843] whitespace-nowrap"
                >
                  Ver todos os lançamentos
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {launchesList.map((dev) => (
                  <PropertyCard
                    key={dev.id}
                    development={dev}
                    onSelect={(slug) => onNavigate(`/empreendimento/${slug}`)}
                  />
                ))}
              </div>
            </div>
          </section>
        );

      case 'opportunities':
        if (opportunitiesList.length === 0) return null;
        return (
          <section key="opportunities" className="py-24 bg-[#EFECE4] border-t border-[#E5E0D5]">
            <div className="max-w-[1380px] mx-auto px-5 sm:px-10">
              <div className="max-w-2xl space-y-2 mb-14">
                <p className="text-xs uppercase tracking-[0.22em] text-[#9D7843] font-semibold">
                  Oportunidades Exclusivas
                </p>
                <h2 className="font-display text-4xl font-semibold text-[#171513]">
                  {cfg?.title || 'Oportunidades Selecionadas'}
                </h2>
                <p className="text-sm sm:text-base text-stone-600">{cfg?.subtitle}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {opportunitiesList.map((dev) => (
                  <PropertyCard
                    key={dev.id}
                    development={dev}
                    onSelect={(slug) => onNavigate(`/empreendimento/${slug}`)}
                  />
                ))}
              </div>
            </div>
          </section>
        );

      case 'about':
        return (
          <section key="about" className="py-24 bg-[#FBF9F5] border-t border-[#E5E0D5]">
            <div className="max-w-[1380px] mx-auto px-5 sm:px-10 grid grid-cols-1 lg:grid-cols-12 gap-14 items-stretch">
              <div className="lg:col-span-5">
                <ImageCurtainReveal className="h-full min-h-[420px] border border-[#E5E0D5] bg-[#171513]">
                  <ResilientImage
                    src={
                      settings.profilePhotoUrl || content.aboutImageUrl || INSTITUTIONAL_IMAGES.about
                    }
                    alt={settings.brokerName}
                    className="w-full h-full object-cover"
                  />
                </ImageCurtainReveal>
              </div>

              <div className="lg:col-span-7 flex flex-col justify-center space-y-7">
                <p className="text-xs uppercase tracking-[0.22em] text-[#9D7843] font-semibold">
                  03 · Assessoria Imobiliária
                </p>
                <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[#171513] leading-[1.1] [text-wrap:balance]">
                  {content.aboutTitle}
                </h2>
                <p className="text-base text-stone-600 leading-relaxed whitespace-pre-line first-letter:text-5xl first-letter:font-display first-letter:font-semibold first-letter:float-left first-letter:mr-3 first-letter:leading-[0.9] first-letter:text-[#9D7843]">
                  {content.aboutBody}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-[#E5E0D5]">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-stone-500">
                      Identidade Profissional
                    </p>
                    <p className="text-base font-semibold text-[#171513] mt-1">
                      {settings.displayName}
                    </p>
                    {settings.creci && (
                      <p className="text-xs font-mono tabular-nums text-stone-500 mt-1">
                        CRECI {settings.creci}
                      </p>
                    )}
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-stone-500">
                      Região de Atuação
                    </p>
                    <p className="text-base font-semibold text-[#171513] mt-1">{settings.city}</p>
                    <a
                      href={instagramLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs text-[#9D7843] hover:underline mt-1"
                    >
                      <Instagram className="w-3.5 h-3.5" />
                      {settings.instagramHandle}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </section>
        );

      case 'differentials':
        return (
          <section key="differentials" className="py-24 bg-[#F5F2EB] border-t border-[#E5E0D5]">
            <div className="max-w-[1380px] mx-auto px-5 sm:px-10">
              <div className="max-w-2xl space-y-2.5 mb-14">
                <p className="text-xs uppercase tracking-[0.22em] text-[#9D7843] font-semibold">
                  04 · Método de Trabalho
                </p>
                <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[#171513]">
                  {cfg?.title || 'Como conduzimos sua busca'}
                </h2>
                <p className="text-sm sm:text-base text-stone-600">{cfg?.subtitle}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {content.differentials.map((item) => (
                  <SpotlightCard
                    key={item.number}
                    className="bg-[#FBF9F5] border border-[#E5E0D5] p-8 flex flex-col justify-between space-y-8"
                  >
                    <div className="flex items-center justify-between border-b border-[#E5E0D5] pb-4">
                      <span className="font-mono tabular-nums text-xs tracking-[0.18em] text-[#9D7843] font-semibold">
                        ETAPA {item.number}
                      </span>
                    </div>
                    <div className="space-y-3">
                      <h3 className="font-display text-2xl font-semibold text-[#171513] leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-sm text-stone-600 leading-relaxed">{item.description}</p>
                    </div>
                  </SpotlightCard>
                ))}
              </div>
            </div>
          </section>
        );

      case 'regions': {
        const activeRegion = content.regionsList[activeRegionIdx] || content.regionsList[0];
        return (
          <section key="regions" className="py-24 bg-[#11100E] text-white">
            <div className="max-w-[1380px] mx-auto px-5 sm:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-6 space-y-7">
                <p className="text-xs uppercase tracking-[0.22em] text-[#D8B47D] font-semibold">
                  05 · Território &amp; Mobilidade
                </p>
                <h2 className="font-display text-4xl sm:text-5xl font-semibold leading-[1.1] [text-wrap:balance]">
                  {content.regionTitle}
                </h2>
                <p className="text-sm sm:text-base text-stone-300 leading-relaxed">
                  {content.regionDescription}
                </p>

                {/* Interactive Regional Tabs */}
                <div className="space-y-2 pt-2">
                  {content.regionsList.map((reg, idx) => {
                    const isSelected = idx === activeRegionIdx;
                    return (
                      <button
                        key={reg.name}
                        type="button"
                        onClick={() => setActiveRegionIdx(idx)}
                        className={`w-full text-left p-4 border transition-colors ${
                          isSelected
                            ? 'border-[#B48A4E] bg-white/[0.06]'
                            : 'border-white/10 bg-transparent hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5 text-sm font-semibold text-white">
                            <MapPin className="w-3.5 h-3.5 text-[#D8B47D] shrink-0" />
                            <span>{reg.name}</span>
                          </div>
                          <span className="font-mono text-[11px] text-stone-400">
                            0{idx + 1}
                          </span>
                        </div>
                        <AnimatePresence mode="wait">
                          {isSelected && (
                            <motion.p
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              className="text-xs text-stone-300 leading-relaxed mt-2 pl-6"
                            >
                              {reg.summary}
                            </motion.p>
                          )}
                        </AnimatePresence>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-6 space-y-4">
                <ImageCurtainReveal className="aspect-[16/10] border border-white/10">
                  <ResilientImage
                    src={content.regionImageUrl || INSTITUTIONAL_IMAGES.region}
                    alt={activeRegion?.name || 'Indaiatuba e região'}
                    className="w-full h-full object-cover"
                  />
                </ImageCurtainReveal>
                {activeRegion && (
                  <div className="flex items-center justify-between text-xs text-stone-400 border-t border-white/10 pt-3">
                    <span>Região em foco: {activeRegion.name}</span>
                    <button
                      type="button"
                      onClick={() => onNavigate('/contato')}
                      className="text-[#D8B47D] hover:underline"
                    >
                      Consultar opções nesta região
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>
        );
      }

      case 'gallery':
        return (
          <section key="gallery" className="py-24 bg-[#FBF9F5] border-t border-[#E5E0D5]">
            <div className="max-w-[1380px] mx-auto px-5 sm:px-10">
              <div className="max-w-2xl space-y-2.5 mb-14">
                <p className="text-xs uppercase tracking-[0.22em] text-[#9D7843] font-semibold">
                  06 · Monografia Arquitetônica
                </p>
                <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[#171513]">
                  {cfg?.title || 'Estética, luz natural e arquitetura residencial'}
                </h2>
                <p className="text-sm sm:text-base text-stone-600">{cfg?.subtitle}</p>
              </div>

              {/* Staggered Asymmetric Editorial Mosaic */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                {content.institutionalGallery.map((img, i) => {
                  const span =
                    i === 0
                      ? 'md:col-span-7'
                      : i === 1
                        ? 'md:col-span-5'
                        : i === 2
                          ? 'md:col-span-5'
                          : 'md:col-span-7';
                  return (
                    <button
                      key={`${img.url}-${i}`}
                      type="button"
                      onClick={() => setLightboxIdx(i)}
                      className={`${span} group text-left overflow-hidden border border-[#E5E0D5] bg-[#F5F2EB] focus:outline-none`}
                    >
                      <ImageCurtainReveal className="aspect-[16/10] bg-[#171513]">
                        <ResilientImage
                          src={img.url}
                          alt={img.caption}
                          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                        />
                      </ImageCurtainReveal>
                      <div className="px-5 py-3.5 flex items-center justify-between text-xs text-stone-600">
                        <span className="font-display italic text-base text-[#171513]">
                          Fig. 0{i + 1} — {img.caption}
                        </span>
                        <span className="text-[11px] uppercase tracking-[0.14em] text-stone-400 group-hover:text-[#9D7843]">
                          Ampliar
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        );

      case 'testimonials': {
        const authorized = content.testimonials.filter((t) => t.authorized);
        if (authorized.length === 0) return null;
        return (
          <section key="testimonials" className="py-24 bg-[#EFECE4] border-t border-[#E5E0D5]">
            <div className="max-w-[1380px] mx-auto px-5 sm:px-10">
              <div className="max-w-2xl space-y-2 mb-14">
                <p className="text-xs uppercase tracking-[0.22em] text-[#9D7843] font-semibold">
                  Depoimentos Autorizados
                </p>
                <h2 className="font-display text-4xl font-semibold text-[#171513]">
                  {cfg?.title || 'Experiências de clientes atendidos'}
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {authorized.map((t) => (
                  <div key={t.id} className="bg-[#FBF9F5] border border-[#E5E0D5] p-8 space-y-5">
                    <p className="font-display italic text-xl text-stone-800 leading-relaxed">
                      “{t.quote}”
                    </p>
                    <div className="pt-4 border-t border-[#E5E0D5]">
                      <p className="text-sm font-semibold text-[#171513]">{t.authorName}</p>
                      {t.authorRole && (
                        <p className="text-xs text-stone-500 mt-0.5">{t.authorRole}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );
      }

      case 'cta':
        return (
          <section key="cta" className="py-20 bg-[#171513] text-white border-t border-white/10">
            <div className="max-w-[1380px] mx-auto px-5 sm:px-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
              <div className="max-w-2xl space-y-3">
                <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#D8B47D]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Atendimento Direto</span>
                </div>
                <h2 className="font-display text-3xl sm:text-5xl font-semibold [text-wrap:balance]">
                  {content.ctaTitle}
                </h2>
                <p className="text-sm sm:text-base text-stone-300">{content.ctaSubtitle}</p>
              </div>
              <MagneticWrapper strength={0.2}>
                <ShimmerButton
                  onClick={handleWhatsAppClick}
                  className="px-8 py-4 text-xs uppercase tracking-[0.16em] font-semibold text-white"
                  style={{ backgroundColor: settings.accentColor || '#B48A4E' }}
                >
                  <MessageCircle className="w-4 h-4" />
                  Iniciar Atendimento
                </ShimmerButton>
              </MagneticWrapper>
            </div>
          </section>
        );

      case 'contact':
        return (
          <section id="contato-home" key="contact" className="py-24 bg-[#F5F2EB] border-t border-[#E5E0D5]">
            <div className="max-w-[1380px] mx-auto px-5 sm:px-10 grid grid-cols-1 lg:grid-cols-12 gap-14 items-start">
              <div className="lg:col-span-5 space-y-6">
                <p className="text-xs uppercase tracking-[0.22em] text-[#9D7843] font-semibold">
                  07 · Contato Privado
                </p>
                <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[#171513] leading-[1.1] [text-wrap:balance]">
                  Conte qual imóvel você está buscando em Indaiatuba.
                </h2>
                <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
                  Compartilhe suas preferências de localização, planta e faixa de investimento. Suas
                  informações chegam diretamente a {settings.brokerName} em ambiente seguro e em
                  conformidade com a LGPD.
                </p>

                <div className="pt-5 border-t border-[#E5E0D5] space-y-2 text-sm text-stone-700">
                  <p className="font-semibold text-[#171513]">{settings.displayName}</p>
                  <p>{settings.city}</p>
                  {settings.creci && (
                    <p className="font-mono tabular-nums text-xs">CRECI {settings.creci}</p>
                  )}
                  {settings.phone && <p className="font-mono tabular-nums">{settings.phone}</p>}
                  {settings.email && <p>{settings.email}</p>}
                </div>
              </div>

              <div className="lg:col-span-7 bg-[#FBF9F5] border border-[#E5E0D5] p-7 sm:p-11">
                <LeadForm
                  settings={settings}
                  developments={developments}
                  sourcePage="/"
                  onNavigatePrivacy={() => onNavigate('/privacidade')}
                />
              </div>
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  const activeLightbox =
    lightboxIdx !== null ? content.institutionalGallery[lightboxIdx] : null;

  return (
    <div>
      {orderedSections.map((sec) => renderSection(sec.id))}

      {/* Fullscreen Keyboard-Navigable Gallery Lightbox */}
      {activeLightbox && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#0A0908]/95 flex items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxIdx(null)}
        >
          <button
            type="button"
            aria-label="Fechar imagem"
            onClick={() => setLightboxIdx(null)}
            className="absolute top-5 right-5 p-3 text-white bg-white/10 hover:bg-white/20"
          >
            <X className="w-5 h-5" />
          </button>

          <button
            type="button"
            aria-label="Anterior"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx((i) =>
                i === null
                  ? null
                  : (i - 1 + content.institutionalGallery.length) %
                    content.institutionalGallery.length,
              );
            }}
            className="absolute left-4 sm:left-8 p-3 text-white bg-white/10 hover:bg-white/20"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="max-w-5xl w-full space-y-4" onClick={(e) => e.stopPropagation()}>
            <img
              src={activeLightbox.url}
              alt={activeLightbox.caption}
              referrerPolicy="no-referrer"
              className="w-full max-h-[80vh] object-contain"
            />
            <p className="text-center font-display italic text-lg text-stone-300">
              {activeLightbox.caption}
            </p>
          </div>

          <button
            type="button"
            aria-label="Próxima"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx((i) =>
                i === null ? null : (i + 1) % content.institutionalGallery.length,
              );
            }}
            className="absolute right-4 sm:right-8 p-3 text-white bg-white/10 hover:bg-white/20"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
}
