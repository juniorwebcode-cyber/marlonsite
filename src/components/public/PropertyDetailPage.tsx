import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  MapPin,
  MessageCircle,
  Share2,
  X,
} from 'lucide-react';
import { buildWhatsAppLink, formatBRL, safeUrl } from '../../lib/format.ts';
import { trackPublicEvent } from '../../services/dataService.ts';
import type { Development, SiteSettings } from '../../types/realestate.ts';
import {
  ArchitecturalGrid,
  ImageCurtainReveal,
  MagneticWrapper,
  RevealBlock,
  SplitLineReveal,
} from '../ui/MotionPrimitives.tsx';
import { ResilientImage } from '../ui/ResilientImage.tsx';
import { LeadForm } from './LeadForm.tsx';
import { PropertyCard } from './PropertyCard.tsx';

export function PropertyDetailPage({
  development,
  allDevelopments,
  settings,
  onNavigate,
}: {
  development: Development;
  allDevelopments: Development[];
  settings: SiteSettings;
  onNavigate: (path: string) => void;
}) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [customPlanUrl, setCustomPlanUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const allPhotos = [development.coverImageUrl, ...development.galleryUrls].filter(
    (u): u is string => Boolean(u && safeUrl(u)),
  );

  useEffect(() => {
    trackPublicEvent({
      eventType: 'property_view',
      path: `/empreendimento/${development.slug}`,
      developmentId: development.id,
    });
  }, [development.id, development.slug]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIdx(null);
        setCustomPlanUrl(null);
      }
      if (lightboxIdx !== null && allPhotos.length > 0) {
        if (e.key === 'ArrowRight') {
          setLightboxIdx((i) => (i === null ? null : (i + 1) % allPhotos.length));
        }
        if (e.key === 'ArrowLeft') {
          setLightboxIdx((i) =>
            i === null ? null : (i - 1 + allPhotos.length) % allPhotos.length,
          );
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, allPhotos.length]);

  const related = allDevelopments
    .filter((d) => d.id !== development.id && d.published)
    .slice(0, 3);

  const shareUrl = `${window.location.origin}/empreendimento/${development.slug}`;
  const whatsappUrl = buildWhatsAppLink(
    settings.whatsapp,
    `Olá ${settings.brokerName}, tenho interesse no imóvel "${development.name}" (${shareUrl}).`,
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      trackPublicEvent({
        eventType: 'share_click',
        path: `/empreendimento/${development.slug}`,
        developmentId: development.id,
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const shareTo = (network: 'whatsapp' | 'linkedin' | 'facebook' | 'x') => {
    trackPublicEvent({
      eventType: 'share_click',
      path: `/empreendimento/${development.slug}`,
      developmentId: development.id,
    });
    const encoded = encodeURIComponent(shareUrl);
    const title = encodeURIComponent(development.name);
    const map = {
      whatsapp: `https://wa.me/?text=${title}%20${encoded}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encoded}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encoded}`,
      x: `https://twitter.com/intent/tweet?text=${title}&url=${encoded}`,
    };
    window.open(map[network], '_blank', 'noopener,noreferrer');
  };

  const activeLightboxUrl =
    customPlanUrl || (lightboxIdx !== null ? allPhotos[lightboxIdx] || null : null);

  return (
    <div className="bg-[#F5F2EB] text-[#171513]">
      {/* Breadcrumb Back */}
      <div className="bg-[#FBF9F5] border-b border-[#E5E0D5]">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-10 py-4 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate('/empreendimentos')}
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-stone-600 hover:text-[#11100E] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Voltar à vitrine
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 border border-[#E5E0D5] bg-white text-xs font-medium hover:border-[#11100E] transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Link copiado' : 'Copiar link'}
            </button>
            <button
              type="button"
              onClick={() => shareTo('whatsapp')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 border border-[#E5E0D5] bg-white text-xs font-medium hover:border-[#11100E] transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" />
              Compartilhar
            </button>
          </div>
        </div>
      </div>

      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-[#11100E] text-white editorial-grain">
        <ArchitecturalGrid className="text-white" />
        <div className="relative z-10 max-w-[1380px] mx-auto px-5 sm:px-10 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono uppercase tracking-[0.14em] text-stone-300">
              <span className="text-[#C49B63] font-semibold">{development.commercialStatus}</span>
              <span aria-hidden="true">·</span>
              <span>{development.propertyType}</span>
              <span aria-hidden="true">·</span>
              <span>
                {development.neighborhood
                  ? `${development.neighborhood}, ${development.city}`
                  : development.city}
              </span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.6rem] font-semibold leading-[1.04] [text-wrap:balance]">
              <SplitLineReveal text={development.name} />
            </h1>

            {development.developerName && (
              <p className="text-sm text-stone-300">Incorporação: {development.developerName}</p>
            )}
          </div>

          <div className="lg:col-span-5 lg:text-right space-y-2">
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-stone-400">
              Investimento
            </p>
            <p className="font-mono tabular-nums text-3xl sm:text-4xl font-semibold text-white">
              {development.showPrice ? formatBRL(development.price) : 'Valor sob consulta'}
            </p>
            {development.deliveryForecast && (
              <p className="text-xs text-stone-300">
                Previsão de entrega: {development.deliveryForecast}
              </p>
            )}
          </div>
        </div>

        <div className="relative z-10 max-w-[1380px] mx-auto px-5 sm:px-10 pb-12">
          <ImageCurtainReveal>
            <button
              type="button"
              onClick={() => allPhotos.length > 0 && setLightboxIdx(0)}
              className="aspect-[16/9] max-h-[580px] w-full overflow-hidden border border-white/15 block text-left"
            >
              <ResilientImage
                src={development.coverImageUrl}
                alt={development.name}
                className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-700"
              />
            </button>
          </ImageCurtainReveal>
        </div>
      </section>

      {/* Specs Strip */}
      <section className="bg-[#FBF9F5] border-b border-[#E5E0D5]">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-10 py-7 grid grid-cols-2 sm:grid-cols-5 gap-6">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-stone-500">Área Privativa</p>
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
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-stone-500">Banheiros</p>
            <p className="font-mono tabular-nums text-xl font-semibold mt-1 text-[#171513]">
              {development.bathrooms ?? '—'}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-stone-500">Vagas</p>
            <p className="font-mono tabular-nums text-xl font-semibold mt-1 text-[#171513]">
              {development.parkingSpaces ?? '—'}
            </p>
          </div>
        </div>
      </section>

      {/* Main Content + Sticky Lead Sidebar */}
      <section className="max-w-[1380px] mx-auto px-5 sm:px-10 py-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-7 space-y-12">
          {/* Description */}
          <RevealBlock className="space-y-4">
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#9D7843]">
              Memorial Descritivo
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#171513]">
              Sobre o Imóvel
            </h2>
            <p className="text-base text-stone-700 leading-relaxed whitespace-pre-line">
              {development.description || 'Solicite o dossiê completo deste imóvel diretamente com o corretor.'}
            </p>
          </RevealBlock>

          {/* Gallery */}
          {allPhotos.length > 1 && (
            <RevealBlock className="space-y-4">
              <h2 className="font-display text-3xl font-semibold text-[#171513]">Galeria</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {allPhotos.map((url, idx) => (
                  <ImageCurtainReveal key={`${url}-${idx}`}>
                    <button
                      type="button"
                      onClick={() => {
                        setCustomPlanUrl(null);
                        setLightboxIdx(idx);
                      }}
                      className="aspect-[4/3] w-full overflow-hidden border border-[#E5E0D5] bg-[#11100E] block"
                    >
                      <ResilientImage
                        src={url}
                        alt={`${development.name} — Foto ${idx + 1}`}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                      />
                    </button>
                  </ImageCurtainReveal>
                ))}
              </div>
            </RevealBlock>
          )}

          {/* Typologies & Highlights */}
          {(development.typologies.length > 0 || development.highlights.length > 0) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-8 border-t border-[#E5E0D5]">
              {development.typologies.length > 0 && (
                <div className="space-y-3">
                  <h3 className="font-display text-2xl font-semibold">Tipologias</h3>
                  <ul className="space-y-2 text-sm text-stone-700">
                    {development.typologies.map((t) => (
                      <li key={t} className="pb-2 border-b border-[#E5E0D5]">
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {development.highlights.length > 0 && (
                <div className="space-y-3">
                  <h3 className="font-display text-2xl font-semibold">Diferenciais</h3>
                  <ul className="space-y-2 text-sm text-stone-700">
                    {development.highlights.map((h) => (
                      <li key={h} className="pb-2 border-b border-[#E5E0D5]">
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Leisure */}
          {development.leisureItems.length > 0 && (
            <div className="space-y-3 pt-8 border-t border-[#E5E0D5]">
              <h3 className="font-display text-2xl font-semibold">Lazer &amp; Infraestrutura</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-stone-700">
                {development.leisureItems.map((item) => (
                  <div key={item} className="py-2 border-b border-[#E5E0D5]">
                    {item}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Floor Plans */}
          {development.floorPlans.length > 0 && (
            <div className="space-y-4 pt-8 border-t border-[#E5E0D5]">
              <h2 className="font-display text-3xl font-semibold">Plantas</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {development.floorPlans.map((plan) => (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => {
                      setLightboxIdx(null);
                      setCustomPlanUrl(plan.imageUrl);
                    }}
                    className="text-left bg-[#FBF9F5] border border-[#E5E0D5] overflow-hidden hover:border-[#9D7843] transition-colors"
                  >
                    <div className="aspect-[4/3] bg-stone-100">
                      <ResilientImage
                        src={plan.imageUrl}
                        alt={plan.title}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="p-4 flex items-center justify-between text-sm">
                      <span className="font-medium text-[#171513]">{plan.title}</span>
                      {plan.areaSqm && (
                        <span className="font-mono tabular-nums text-xs text-stone-500">
                          {plan.areaSqm} m²
                        </span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Video */}
          {safeUrl(development.videoUrl) && (
            <div className="space-y-4 pt-8 border-t border-[#E5E0D5]">
              <h2 className="font-display text-3xl font-semibold">Apresentação em Vídeo</h2>
              <div className="aspect-video bg-black border border-[#E5E0D5]">
                <video
                  src={safeUrl(development.videoUrl) || ''}
                  controls
                  className="w-full h-full"
                />
              </div>
            </div>
          )}

          {/* Location */}
          <div className="space-y-3 pt-8 border-t border-[#E5E0D5]">
            <h2 className="font-display text-3xl font-semibold">Localização</h2>
            <div className="bg-[#FBF9F5] border border-[#E5E0D5] p-6 flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#9D7843] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold text-[#171513]">
                  {[development.address, development.neighborhood, development.city]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                <p className="text-xs text-stone-500">
                  Agende uma visita acompanhada para conhecer o entorno e a implantação do imóvel.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Sticky Capture Card */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
          <div className="bg-[#FBF9F5] border border-[#E5E0D5] p-6 sm:p-8 space-y-6">
            <div className="space-y-2">
              <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#9D7843] font-semibold">
                Atendimento Exclusivo
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#171513] leading-snug">
                Receba informações completas sobre {development.name}
              </h3>
            </div>

            <LeadForm
              settings={settings}
              developments={allDevelopments}
              defaultDevelopment={development}
              sourcePage={`/empreendimento/${development.slug}`}
              onNavigatePrivacy={() => onNavigate('/privacidade')}
              compact
            />

            {whatsappUrl && (
              <MagneticWrapper strength={0.14} className="w-full">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackPublicEvent({
                      eventType: 'whatsapp_click',
                      path: `/empreendimento/${development.slug}`,
                      developmentId: development.id,
                    })
                  }
                  className="w-full py-3.5 px-5 border border-[#E5E0D5] bg-white text-xs uppercase tracking-[0.12em] font-semibold text-[#171513] hover:border-[#11100E] flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-700" />
                  Conversar direto no WhatsApp
                </a>
              </MagneticWrapper>
            )}

            <div className="pt-4 border-t border-[#E5E0D5] flex items-center justify-between text-xs text-stone-500">
              <span>Compartilhar imóvel:</span>
              <div className="flex items-center gap-3 font-medium text-[#171513]">
                <button type="button" onClick={() => shareTo('whatsapp')} className="hover:underline">
                  WhatsApp
                </button>
                <button type="button" onClick={() => shareTo('linkedin')} className="hover:underline">
                  LinkedIn
                </button>
                <button type="button" onClick={() => shareTo('facebook')} className="hover:underline">
                  Facebook
                </button>
                <button type="button" onClick={() => shareTo('x')} className="hover:underline">
                  X
                </button>
              </div>
            </div>
          </div>
        </aside>
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section className="py-16 bg-[#FBF9F5] border-t border-[#E5E0D5]">
          <div className="max-w-[1380px] mx-auto px-5 sm:px-10 space-y-8">
            <h2 className="font-display text-3xl font-semibold text-[#171513]">
              Outros Imóveis em Indaiatuba
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {related.map((item) => (
                <PropertyCard
                  key={item.id}
                  development={item}
                  onSelect={(slug) => onNavigate(`/empreendimento/${slug}`)}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {activeLightboxUrl && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#11100E]/95 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => {
            setLightboxIdx(null);
            setCustomPlanUrl(null);
          }}
        >
          <button
            type="button"
            aria-label="Fechar"
            onClick={() => {
              setLightboxIdx(null);
              setCustomPlanUrl(null);
            }}
            className="absolute top-6 right-6 p-3 text-white border border-white/20 bg-white/5 hover:bg-white/15"
          >
            <X className="w-5 h-5" />
          </button>

          {lightboxIdx !== null && allPhotos.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Foto anterior"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((lightboxIdx - 1 + allPhotos.length) % allPhotos.length);
                }}
                className="absolute left-5 p-3 text-white border border-white/20 bg-white/5 hover:bg-white/15"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="Próxima foto"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((lightboxIdx + 1) % allPhotos.length);
                }}
                className="absolute right-5 p-3 text-white border border-white/20 bg-white/5 hover:bg-white/15"
              >
                <ArrowRight className="w-5 h-5" />
              </button>
            </>
          )}

          <img
            src={activeLightboxUrl}
            alt={development.name}
            referrerPolicy="no-referrer"
            className="max-w-5xl max-h-[84vh] object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
