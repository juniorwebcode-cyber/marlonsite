import { useState } from 'react';
import { ArrowRight, Instagram, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { INSTITUTIONAL_IMAGES } from '../../lib/defaults.ts';
import { safeUrl } from '../../lib/format.ts';
import type {
  Development,
  SiteContent,
  SiteSettings,
  SocialNetwork,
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

export function AboutPage({
  settings,
  content,
  socials,
  onNavigate,
}: {
  settings: SiteSettings;
  content: SiteContent;
  socials: SocialNetwork[];
  onNavigate: (path: string) => void;
}) {
  const instagram =
    safeUrl(socials.find((s) => s.platform === 'instagram')?.url) ||
    'https://instagram.com/marlongomesrodrigues.corretor';

  return (
    <div className="bg-[#F5F2EB] text-[#171513]">
      <section className="relative overflow-hidden bg-[#11100E] text-white py-20 border-b border-white/10 editorial-grain">
        <ArchitecturalGrid className="text-white" />
        <div className="relative z-10 max-w-[1380px] mx-auto px-5 sm:px-10 space-y-4">
          <div className="flex items-center gap-3 text-[11px] font-mono uppercase tracking-[0.22em] text-[#C49B63]">
            <span>Perfil Institucional</span>
            <span className="h-[1px] w-10 bg-[#C49B63]/60" />
            <span>{settings.city}</span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold leading-[1.04] [text-wrap:balance]">
            <SplitLineReveal text={settings.brokerName} />
          </h1>
          <p className="text-base text-stone-300 max-w-2xl leading-relaxed">{settings.bio}</p>
        </div>
      </section>

      <section className="max-w-[1380px] mx-auto px-5 sm:px-10 py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
        <div className="lg:col-span-5">
          <ImageCurtainReveal className="h-full min-h-[420px] border border-[#E5E0D5] bg-[#11100E]">
            <ResilientImage
              src={settings.profilePhotoUrl || content.aboutImageUrl || INSTITUTIONAL_IMAGES.about}
              alt={settings.brokerName}
              className="w-full h-full object-cover"
            />
          </ImageCurtainReveal>
        </div>

        <RevealBlock className="lg:col-span-7 space-y-6 flex flex-col justify-center">
          <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#9D7843]">
            Assessoria Imobiliária em Indaiatuba
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#171513] leading-[1.1]">
            {content.aboutTitle}
          </h2>
          <p className="text-base text-stone-700 leading-relaxed whitespace-pre-line">
            {content.aboutBody}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#E5E0D5] text-sm">
            <div className="bg-[#FBF9F5] border border-[#E5E0D5] p-5 space-y-1.5">
              <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-stone-500">
                Atuação
              </p>
              <p className="font-semibold text-[#171513]">{settings.city}</p>
              {settings.creci && (
                <p className="font-mono tabular-nums text-xs text-stone-500">
                  CRECI {settings.creci}
                </p>
              )}
            </div>
            <div className="bg-[#FBF9F5] border border-[#E5E0D5] p-5 space-y-1.5">
              <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-stone-500">
                Instagram Oficial
              </p>
              <a
                href={instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-semibold text-[#9D7843] hover:underline"
              >
                <Instagram className="w-4 h-4" />
                {settings.instagramHandle}
              </a>
            </div>
          </div>

          <div className="pt-2">
            <MagneticWrapper strength={0.18}>
              <ShimmerButton
                onClick={() => onNavigate('/contato')}
                className="px-7 py-4 bg-[#11100E] text-white text-xs uppercase tracking-[0.12em] font-semibold"
              >
                Agendar Atendimento
                <ArrowRight className="w-4 h-4" />
              </ShimmerButton>
            </MagneticWrapper>
          </div>
        </RevealBlock>
      </section>
    </div>
  );
}

export function ContactPage({
  settings,
  developments,
  onNavigate,
}: {
  settings: SiteSettings;
  developments: Development[];
  onNavigate: (path: string) => void;
}) {
  return (
    <div className="bg-[#F5F2EB] text-[#171513]">
      <section className="relative overflow-hidden bg-[#11100E] text-white py-20 border-b border-white/10 editorial-grain">
        <ArchitecturalGrid className="text-white" />
        <div className="relative z-10 max-w-[1380px] mx-auto px-5 sm:px-10 space-y-4">
          <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#C49B63] font-semibold">
            Atendimento Personalizado
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold leading-[1.04]">
            <SplitLineReveal text={`Fale com ${settings.brokerName}`} />
          </h1>
          <p className="text-base text-stone-300 max-w-2xl leading-relaxed">
            Envie sua solicitação de compra, venda ou agendamento de visita em Indaiatuba e região.
          </p>
        </div>
      </section>

      <section className="max-w-[1380px] mx-auto px-5 sm:px-10 py-20 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <RevealBlock className="lg:col-span-5 space-y-6">
          <div className="bg-[#FBF9F5] border border-[#E5E0D5] p-8 space-y-5">
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#9D7843]">
              Canais Confirmados
            </p>
            <h2 className="font-display text-3xl font-semibold text-[#171513]">
              Informações de Contato
            </h2>
            <div className="space-y-4 text-sm text-stone-700 pt-2">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#9D7843] mt-0.5 shrink-0" />
                <span>{settings.address || settings.city}</span>
              </div>
              {settings.phone && (
                <div className="flex items-center gap-3 font-mono tabular-nums">
                  <Phone className="w-4 h-4 text-[#9D7843] shrink-0" />
                  <span>{settings.phone}</span>
                </div>
              )}
              {settings.email && (
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-[#9D7843] shrink-0" />
                  <span>{settings.email}</span>
                </div>
              )}
              <div className="flex items-center gap-3">
                <Instagram className="w-4 h-4 text-[#9D7843] shrink-0" />
                <span>{settings.instagramHandle}</span>
              </div>
            </div>
          </div>
        </RevealBlock>

        <RevealBlock delay={0.08} className="lg:col-span-7 bg-[#FBF9F5] border border-[#E5E0D5] p-6 sm:p-10">
          <LeadForm
            settings={settings}
            developments={developments}
            sourcePage="/contato"
            onNavigatePrivacy={() => onNavigate('/privacidade')}
          />
        </RevealBlock>
      </section>
    </div>
  );
}

export function PrivacyPage({ settings }: { settings: SiteSettings }) {
  return (
    <div className="bg-[#F5F2EB] py-16 text-[#171513]">
      <div className="max-w-3xl mx-auto px-5 sm:px-8 bg-[#FBF9F5] border border-[#E5E0D5] p-8 sm:p-12 space-y-6">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.18em] text-[#9D7843] font-semibold">
          <ShieldCheck className="w-4 h-4" />
          <span>Conformidade LGPD — Lei nº 13.709/2018</span>
        </div>
        <h1 className="font-display text-4xl font-semibold text-[#171513]">
          Política de Privacidade e Proteção de Dados
        </h1>
        <p className="text-sm text-stone-700 leading-relaxed">{settings.lgpdText}</p>
        <div className="space-y-3 text-sm text-stone-700 leading-relaxed">
          <h2 className="font-display text-2xl font-semibold text-[#171513]">
            1. Finalidade da coleta
          </h2>
          <p>
            Coletamos nome, telefone/WhatsApp, e-mail e preferências de imóvel apenas quando
            fornecidos voluntariamente nos formulários do site, com consentimento expresso, para
            prestar atendimento imobiliário e enviar informações solicitadas sobre imóveis em
            Indaiatuba e região.
          </p>
          <h2 className="font-display text-2xl font-semibold text-[#171513]">
            2. Armazenamento e Segurança
          </h2>
          <p>
            Os registros de contato são armazenados em ambiente protegido com acesso restrito ao
            corretor responsável ({settings.lgpdCompany || settings.brokerName}). Não comercializamos
            nem cedemos seus dados a terceiros não relacionados ao atendimento solicitado.
          </p>
          <h2 className="font-display text-2xl font-semibold text-[#171513]">
            3. Direitos do Titular e Solicitação de Exclusão
          </h2>
          <p>
            Você pode solicitar confirmação de tratamento, correção ou exclusão definitiva dos
            seus dados pessoais a qualquer momento através dos canais de contato informados neste
            site.
          </p>
        </div>
      </div>
    </div>
  );
}

export function CookieConsentBanner({ onOpenPrivacy }: { onOpenPrivacy: () => void }) {
  const [dismissed, setDismissed] = useState(() => {
    try {
      return document.cookie.includes('mr_lgpd_ack=1');
    } catch {
      return false;
    }
  });

  if (dismissed) return null;

  const accept = () => {
    document.cookie = 'mr_lgpd_ack=1; path=/; max-age=15552000; SameSite=Lax';
    setDismissed(true);
  };

  return (
    <div className="fixed bottom-20 sm:bottom-6 left-4 right-4 sm:left-1/2 sm:-translate-x-1/2 sm:w-[440px] z-30 bg-[#11100E] text-stone-200 border border-white/15 p-4 sm:p-5 shadow-2xl">
      <p className="text-xs leading-relaxed mb-3.5">
        Utilizamos armazenamento essencial e métricas anônimas de navegação para melhorar sua
        experiência, em conformidade com a{' '}
        <button
          type="button"
          onClick={onOpenPrivacy}
          className="underline underline-offset-2 text-[#C49B63]"
        >
          Política de Privacidade (LGPD)
        </button>
        .
      </p>
      <div className="flex justify-end">
        <button
          type="button"
          onClick={accept}
          className="px-4 py-2 bg-[#9D7843] text-white text-xs uppercase tracking-[0.12em] font-semibold hover:opacity-90 transition-opacity"
        >
          Compreendi
        </button>
      </div>
    </div>
  );
}
