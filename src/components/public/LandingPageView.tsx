import { useEffect } from 'react';
import { ArrowRight, CheckCircle2, MapPin, MessageCircle } from 'lucide-react';
import { INSTITUTIONAL_IMAGES } from '../../lib/defaults.ts';
import { buildWhatsAppLink, formatBRL } from '../../lib/format.ts';
import { trackPublicEvent } from '../../services/dataService.ts';
import type {
  Development,
  LandingPage,
  LandingTemplateId,
  SiteSettings,
} from '../../types/realestate.ts';
import {
  ArchitecturalGrid,
  ImageCurtainReveal,
  MagneticWrapper,
  RevealBlock,
  ShimmerButton,
  SplitLineReveal,
} from '../ui/MotionPrimitives.tsx';
import { ResilientImage } from '../ui/ResilientImage.tsx';
import { LeadForm } from './LeadForm.tsx';

const TEMPLATE_THEMES: Record<
  LandingTemplateId,
  {
    heroBg: string;
    accent: string;
    surfaceBg: string;
    cardBg: string;
    border: string;
    textPrimary: string;
    label: string;
  }
> = {
  luxo: {
    heroBg: 'bg-[#11100E] text-white editorial-grain',
    accent: '#9D7843',
    surfaceBg: 'bg-[#F5F2EB]',
    cardBg: 'bg-[#FBF9F5]',
    border: 'border-[#E5E0D5]',
    textPrimary: 'text-[#171513]',
    label: 'Coleção Alto Padrão',
  },
  moderno: {
    heroBg: 'bg-[#18181B] text-white editorial-grain',
    accent: '#52525B',
    surfaceBg: 'bg-[#F5F2EB]',
    cardBg: 'bg-[#FBF9F5]',
    border: 'border-[#E5E0D5]',
    textPrimary: 'text-zinc-900',
    label: 'Arquitetura Contemporânea',
  },
  lancamento: {
    heroBg: 'bg-[#0F172A] text-white editorial-grain',
    accent: '#B45309',
    surfaceBg: 'bg-[#F5F2EB]',
    cardBg: 'bg-[#FBF9F5]',
    border: 'border-[#E5E0D5]',
    textPrimary: 'text-slate-900',
    label: 'Lançamento Imobiliário',
  },
  familiar: {
    heroBg: 'bg-[#1B221D] text-white editorial-grain',
    accent: '#8B6F47',
    surfaceBg: 'bg-[#F5F2EB]',
    cardBg: 'bg-[#FBF9F5]',
    border: 'border-[#E5E0D5]',
    textPrimary: 'text-stone-900',
    label: 'Residencial Familiar',
  },
  investimento: {
    heroBg: 'bg-[#0B132B] text-white editorial-grain',
    accent: '#1D4ED8',
    surfaceBg: 'bg-[#F5F2EB]',
    cardBg: 'bg-[#FBF9F5]',
    border: 'border-[#E5E0D5]',
    textPrimary: 'text-slate-900',
    label: 'Tese de Investimento',
  },
  comercial: {
    heroBg: 'bg-[#111827] text-white editorial-grain',
    accent: '#0F766E',
    surfaceBg: 'bg-[#F5F2EB]',
    cardBg: 'bg-[#FBF9F5]',
    border: 'border-[#E5E0D5]',
    textPrimary: 'text-gray-900',
    label: 'Empreendimento Comercial',
  },
};

export function LandingPageView({
  landing,
  development,
  allDevelopments,
  settings,
  onNavigate,
}: {
  landing: LandingPage;
  development?: Development;
  allDevelopments: Development[];
  settings: SiteSettings;
  onNavigate: (path: string) => void;
}) {
  const theme = TEMPLATE_THEMES[landing.template] || TEMPLATE_THEMES.luxo;

  useEffect(() => {
    trackPublicEvent({
      eventType: 'landing_view',
      path: `/lancamento/${landing.slug}`,
      developmentId: landing.developmentId,
      landingSlug: landing.slug,
    });
  }, [landing.slug, landing.developmentId]);

  const whatsappUrl = buildWhatsAppLink(
    settings.whatsapp,
    `Olá ${settings.brokerName}, vi a apresentação "${landing.headline}" e gostaria de mais informações.`,
  );

  const heroImage =
    landing.heroImageUrl || development?.coverImageUrl || INSTITUTIONAL_IMAGES.interior;

  const bullets =
    landing.highlights.length > 0 ? landing.highlights : development?.highlights || [];

  return (
    <div className={theme.surfaceBg}>
      {/* Top Minimal Landing Strip */}
      <div className={`${theme.heroBg} border-b border-white/10`}>
        <div className="max-w-[1380px] mx-auto px-5 sm:px-10 h-20 flex items-center justify-between gap-4">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="font-display text-2xl font-semibold tracking-tight text-white flex items-center gap-3"
          >
            {settings.logoUrl && (
              <img
                src={settings.logoUrl}
                alt={`Logo ${settings.brokerName}`}
                referrerPolicy="no-referrer"
                className="h-10 w-10 object-cover border border-[#C49B63]/35 shrink-0"
              />
            )}
            <span>{settings.brokerName}</span>
          </a>
          <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-stone-300">
            {theme.label}
          </span>
        </div>
      </div>

      {/* Hero Split */}
      <section className={`relative overflow-hidden ${theme.heroBg} py-20 sm:py-24`}>
        <ArchitecturalGrid className="text-white" />
        <div className="relative z-10 max-w-[1380px] mx-auto px-5 sm:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            {development && (
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.14em] text-stone-300">
                <MapPin className="w-3.5 h-3.5" style={{ color: theme.accent }} />
                <span>
                  {[development.neighborhood, development.city].filter(Boolean).join(' · ')}
                </span>
                <span aria-hidden="true">·</span>
                <span>{development.commercialStatus}</span>
              </div>
            )}

            <h1 className="font-display text-[clamp(2.4rem,4.4vw,4rem)] font-semibold leading-[1.04] [text-wrap:balance]">
              <SplitLineReveal text={landing.headline} />
            </h1>

            <p className="text-base sm:text-lg text-stone-300 leading-relaxed">
              {landing.subheadline}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <MagneticWrapper strength={0.18}>
                <ShimmerButton
                  onClick={() =>
                    document.getElementById('lp-cadastro')?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="px-7 py-4 text-xs uppercase tracking-[0.12em] font-semibold text-white"
                  style={{ backgroundColor: theme.accent }}
                >
                  {landing.ctaText || 'Solicitar Apresentação'}
                  <ArrowRight className="w-4 h-4" />
                </ShimmerButton>
              </MagneticWrapper>

              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackPublicEvent({
                      eventType: 'whatsapp_click',
                      path: `/lancamento/${landing.slug}`,
                      developmentId: landing.developmentId,
                      landingSlug: landing.slug,
                    })
                  }
                  className="px-6 py-4 text-xs uppercase tracking-[0.12em] font-semibold border border-white/25 hover:bg-white/10 inline-flex items-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp Direto
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-6">
            <ImageCurtainReveal>
              <div className="aspect-[16/10] overflow-hidden border border-white/15">
                <ResilientImage
                  src={heroImage}
                  alt={landing.headline}
                  className="w-full h-full object-cover"
                />
              </div>
            </ImageCurtainReveal>
          </div>
        </div>
      </section>

      {/* Metrics & Price Strip */}
      {development && (
        <section className={`${theme.cardBg} border-b ${theme.border}`}>
          <div className="max-w-[1380px] mx-auto px-5 sm:px-10 py-8 grid grid-cols-2 sm:grid-cols-5 gap-6">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-stone-500">Tipologia</p>
              <p className="text-base font-semibold mt-1 text-[#171513]">{development.propertyType}</p>
            </div>
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-stone-500">Metragem</p>
              <p className="font-mono tabular-nums text-xl font-semibold mt-1 text-[#171513]">
                {development.areaSqm ? `${development.areaSqm} m²` : '—'}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-stone-500">Dormitórios</p>
              <p className="font-mono tabular-nums text-xl font-semibold mt-1 text-[#171513]">
                {development.bedrooms ?? '—'}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-stone-500">Suítes</p>
              <p className="font-mono tabular-nums text-xl font-semibold mt-1 text-[#171513]">
                {development.suites ?? '—'}
              </p>
            </div>
            {landing.showPriceSection && (
              <div>
                <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-stone-500">
                  Investimento
                </p>
                <p className="font-mono tabular-nums text-xl font-semibold mt-1 text-[#171513]">
                  {development.showPrice ? formatBRL(development.price) : 'Sob consulta'}
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Highlights & Lead Capture */}
      <section id="lp-cadastro" className="max-w-[1380px] mx-auto px-5 sm:px-10 py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <RevealBlock className="lg:col-span-6 space-y-8">
          <div className="space-y-3">
            <p className="text-[11px] font-mono uppercase tracking-[0.2em]" style={{ color: theme.accent }}>
              Dossiê de Apresentação
            </p>
            <h2 className={`font-display text-3xl sm:text-4xl font-semibold ${theme.textPrimary}`}>
              Destaques do Empreendimento
            </h2>
            {development?.description && (
              <p className="text-base text-stone-600 leading-relaxed whitespace-pre-line">
                {development.description}
              </p>
            )}
          </div>

          {bullets.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {bullets.map((b) => (
                <div key={b} className={`${theme.cardBg} border ${theme.border} p-4 flex items-start gap-3`}>
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: theme.accent }} />
                  <span className="text-sm text-stone-800">{b}</span>
                </div>
              ))}
            </div>
          )}

          {landing.showGallerySection && development && development.galleryUrls.length > 0 && (
            <div className="grid grid-cols-2 gap-3 pt-2">
              {development.galleryUrls.slice(0, 4).map((url, idx) => (
                <ImageCurtainReveal key={`${url}-${idx}`}>
                  <div className={`aspect-[4/3] overflow-hidden border ${theme.border}`}>
                    <ResilientImage
                      src={url}
                      alt={`${development.name} ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </ImageCurtainReveal>
              ))}
            </div>
          )}
        </RevealBlock>

        <RevealBlock delay={0.08} className={`lg:col-span-6 ${theme.cardBg} border ${theme.border} p-6 sm:p-10`}>
          <div className="space-y-2 mb-6">
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] font-semibold" style={{ color: theme.accent }}>
              Cadastro Prioritário
            </p>
            <h3 className="font-display text-3xl font-semibold text-[#171513]">
              Receba tabela, plantas e disponibilidade
            </h3>
            <p className="text-sm text-stone-600">
              Atendimento direto com {settings.brokerName} em Indaiatuba.
            </p>
          </div>
          <LeadForm
            settings={settings}
            developments={allDevelopments}
            defaultDevelopment={development}
            sourcePage={`/lancamento/${landing.slug}`}
            onNavigatePrivacy={() => onNavigate('/privacidade')}
          />
        </RevealBlock>
      </section>
    </div>
  );
}
