import { Instagram, Linkedin, Mail, MapPin, Phone, Youtube } from 'lucide-react';
import { safeUrl } from '../../lib/format.ts';
import type { SiteContent, SiteSettings, SocialNetwork } from '../../types/realestate.ts';

function SocialIcon({ platform }: { platform: string }) {
  switch (platform) {
    case 'instagram':
      return <Instagram className="w-4 h-4" />;
    case 'youtube':
      return <Youtube className="w-4 h-4" />;
    case 'linkedin':
      return <Linkedin className="w-4 h-4" />;
    default:
      return <span className="text-[11px] uppercase font-semibold">{platform.slice(0, 2)}</span>;
  }
}

export function SiteFooter({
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
  const activeSocials = socials.filter((s) => s.active && safeUrl(s.url));

  return (
    <footer className="bg-[#11100E] text-stone-300 border-t border-white/10">
      <div className="max-w-[1380px] mx-auto px-5 sm:px-10 py-16 grid grid-cols-1 md:grid-cols-12 gap-12">
        <div className="md:col-span-5 space-y-5">
          <div className="flex items-center gap-4">
            {safeUrl(settings.logoUrl) && (
              <img
                src={safeUrl(settings.logoUrl) || ''}
                alt={`Logo ${settings.brokerName}`}
                referrerPolicy="no-referrer"
                className="h-14 w-14 object-cover border border-[#C49B63]/35 shrink-0"
              />
            )}
            <p className="font-display text-3xl sm:text-4xl text-white font-semibold tracking-tight">
              {settings.brokerName}
            </p>
          </div>
          <p className="text-sm text-stone-400 leading-relaxed max-w-md">{settings.bio}</p>
          <div className="text-xs text-stone-400 space-y-2 pt-2">
            <div className="flex items-center gap-2.5">
              <MapPin className="w-3.5 h-3.5 text-[#B48A4E]" />
              <span>{settings.address || settings.city}</span>
            </div>
            {settings.creci && (
              <div className="font-mono tabular-nums text-stone-400">
                CRECI {settings.creci}
              </div>
            )}
            {settings.phone && (
              <div className="flex items-center gap-2.5 font-mono tabular-nums">
                <Phone className="w-3.5 h-3.5 text-[#B48A4E]" />
                <span>{settings.phone}</span>
              </div>
            )}
            {settings.email && (
              <div className="flex items-center gap-2.5">
                <Mail className="w-3.5 h-3.5 text-[#B48A4E]" />
                <span>{settings.email}</span>
              </div>
            )}
          </div>
        </div>

        <div className="md:col-span-3 space-y-3.5">
          <p className="text-xs uppercase tracking-[0.2em] text-stone-400 font-semibold">
            Navegação
          </p>
          <ul className="space-y-2.5 text-sm">
            {[
              { label: 'Início', path: '/' },
              { label: 'Empreendimentos', path: '/empreendimentos' },
              { label: 'Lançamentos', path: '/lancamentos' },
              { label: 'Sobre o Corretor', path: '/sobre' },
              { label: 'Contato', path: '/contato' },
              { label: 'Política de Privacidade (LGPD)', path: '/privacidade' },
            ].map((item) => (
              <li key={item.path}>
                <a
                  href={item.path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.path);
                  }}
                  className="hover:text-white transition-colors"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-4 space-y-4">
          <p className="text-xs uppercase tracking-[0.2em] text-stone-400 font-semibold">
            Canais Oficiais
          </p>
          <div className="flex flex-wrap gap-2.5">
            {activeSocials.map((social) => (
              <a
                key={social.id}
                href={safeUrl(social.url) || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 border border-white/15 text-xs text-stone-200 hover:border-[#B48A4E] hover:text-white transition-colors"
              >
                <SocialIcon platform={social.platform} />
                <span>{social.handle || social.platform}</span>
              </a>
            ))}
          </div>
          <p className="text-xs text-stone-500 leading-relaxed pt-1">
            Consultoria imobiliária personalizada com atendimento presencial mediante agendamento
            prévio em Indaiatuba e região.
          </p>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-10 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <span>{content.footerCopyright}</span>

          <a
            href="/admin/login"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/admin/login');
            }}
            className="text-[11px] tracking-[0.22em] uppercase text-stone-500 hover:text-stone-300 transition-colors"
          >
            PAINEL ADMIN
          </a>

          <a
            href="/privacidade"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/privacidade');
            }}
            className="hover:text-stone-300 transition-colors"
          >
            LGPD &amp; Privacidade
          </a>
        </div>
      </div>
    </footer>
  );
}
