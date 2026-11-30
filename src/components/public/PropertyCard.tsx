import { ArrowUpRight } from 'lucide-react';
import { formatBRL } from '../../lib/format.ts';
import type { Development } from '../../types/realestate.ts';
import { SpotlightCard, TiltedShowcaseFrame } from '../ui/MotionPrimitives.tsx';
import { ResilientImage } from '../ui/ResilientImage.tsx';

export function PropertyCard({
  development,
  onSelect,
  featuredLayout = false,
}: {
  development: Development;
  onSelect: (slug: string) => void;
  featuredLayout?: boolean;
}) {
  const specs = [
    development.areaSqm ? `${development.areaSqm} m²` : null,
    development.bedrooms ? `${development.bedrooms} dorms` : null,
    development.suites ? `${development.suites} suítes` : null,
    development.parkingSpaces ? `${development.parkingSpaces} vagas` : null,
  ].filter(Boolean);

  if (featuredLayout) {
    return (
      <TiltedShowcaseFrame className="bg-[#FBF9F5] border border-[#E5E0D5] group">
        <a
          href={`/empreendimento/${development.slug}`}
          onClick={(e) => {
            e.preventDefault();
            onSelect(development.slug);
          }}
          className="grid grid-cols-1 lg:grid-cols-12 items-stretch focus:outline-none"
        >
          <div className="lg:col-span-7 aspect-[16/10] lg:aspect-auto min-h-[340px] overflow-hidden bg-[#171513] relative">
            <ResilientImage
              src={development.coverImageUrl}
              alt={development.name}
              fallbackTitle={development.name}
              className="w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.04]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
          </div>

          <div className="lg:col-span-5 p-8 sm:p-11 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs text-stone-500">
                <span className="text-[#9D7843] font-semibold">{development.commercialStatus}</span>
                <span aria-hidden="true">·</span>
                <span>{development.propertyType}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {development.neighborhood
                    ? `${development.neighborhood}, ${development.city}`
                    : development.city}
                </span>
              </div>

              <h3 className="font-display text-3xl sm:text-4xl font-semibold text-[#171513] leading-[1.12] group-hover:text-[#9D7843] transition-colors">
                {development.name}
              </h3>

              {development.description && (
                <p className="text-sm text-stone-600 leading-relaxed line-clamp-3">
                  {development.description}
                </p>
              )}
            </div>

            <div className="space-y-4 pt-6 border-t border-[#E5E0D5]">
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-xs uppercase tracking-[0.16em] text-stone-500">
                  Investimento
                </span>
                <span className="font-mono tabular-nums text-2xl font-semibold text-[#171513]">
                  {development.showPrice ? formatBRL(development.price) : 'Sob consulta'}
                </span>
              </div>

              {specs.length > 0 && (
                <div className="text-xs text-stone-600 font-mono tabular-nums flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  {specs.map((spec, i) => (
                    <span key={spec} className="inline-flex items-center gap-2.5">
                      {i > 0 && <span aria-hidden="true" className="text-stone-300">/</span>}
                      <span>{spec}</span>
                    </span>
                  ))}
                </div>
              )}

              <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] font-semibold text-[#171513] group-hover:text-[#9D7843] transition-colors pt-1">
                <span>Explorar Dossiê do Imóvel</span>
                <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </div>
          </div>
        </a>
      </TiltedShowcaseFrame>
    );
  }

  return (
    <SpotlightCard className="group bg-[#FBF9F5] border border-[#E5E0D5] transition-colors hover:border-[#9D7843]/60">
      <a
        href={`/empreendimento/${development.slug}`}
        onClick={(e) => {
          e.preventDefault();
          onSelect(development.slug);
        }}
        className="block focus:outline-none"
      >
        <div className="aspect-[4/3] w-full overflow-hidden bg-[#171513] relative">
          <ResilientImage
            src={development.coverImageUrl}
            alt={development.name}
            fallbackTitle={development.name}
            className="w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.05]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
          <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-xs text-white/95">
            <span className="font-medium tracking-wide">{development.commercialStatus}</span>
            <span className="font-mono tabular-nums font-medium">
              {development.showPrice ? formatBRL(development.price) : 'Sob consulta'}
            </span>
          </div>
        </div>

        <div className="p-6 sm:p-7 space-y-3.5">
          {/* Zero-pill unboxed metadata */}
          <div className="flex items-center gap-2 text-xs text-stone-500">
            <span>{development.propertyType}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">
              {development.neighborhood
                ? `${development.neighborhood}, ${development.city}`
                : development.city}
            </span>
          </div>

          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display text-2xl font-semibold text-[#171513] leading-snug group-hover:text-[#9D7843] transition-colors">
              {development.name}
            </h3>
            <ArrowUpRight className="w-4 h-4 text-stone-400 group-hover:text-[#171513] shrink-0 mt-1.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>

          {specs.length > 0 && (
            <div className="pt-3.5 border-t border-[#E5E0D5] text-xs text-stone-600 font-mono tabular-nums flex flex-wrap items-center gap-x-2.5 gap-y-1">
              {specs.map((spec, i) => (
                <span key={spec} className="inline-flex items-center gap-2.5">
                  {i > 0 && <span aria-hidden="true" className="text-stone-300">/</span>}
                  <span>{spec}</span>
                </span>
              ))}
            </div>
          )}
        </div>
      </a>
    </SpotlightCard>
  );
}
