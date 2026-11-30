import { useEffect, useState } from 'react';
import { Menu, MessageCircle, X } from 'lucide-react';
import { AnimatePresence, motion, useScroll } from 'motion/react';
import { buildWhatsAppLink, safeUrl } from '../../lib/format.ts';
import { trackPublicEvent } from '../../services/dataService.ts';
import type { SiteSettings, SocialNetwork } from '../../types/realestate.ts';
import { MagneticWrapper } from '../ui/MotionPrimitives.tsx';

export function SiteHeader({
  settings,
  socials,
  currentPath,
  onNavigate,
  transparent = false,
}: {
  settings: SiteSettings;
  socials: SocialNetwork[];
  currentPath: string;
  onNavigate: (path: string) => void;
  transparent?: boolean;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();

  useEffect(() => {
    return scrollY.on('change', (latest) => {
      setScrolled(latest > 48);
    });
  }, [scrollY]);

  const whatsappUrl =
    buildWhatsAppLink(
      settings.whatsapp,
      `Olá ${settings.brokerName}, gostaria de atendimento sobre imóveis em Indaiatuba.`,
    ) || safeUrl(socials.find((s) => s.platform === 'whatsapp' && s.active)?.url);

  const handlePrimaryCta = () => {
    if (whatsappUrl) {
      trackPublicEvent({ eventType: 'whatsapp_click', path: currentPath });
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    } else {
      onNavigate('/contato');
    }
  };

  const navItems = [
    { label: 'Início', path: '/' },
    { label: 'Empreendimentos', path: '/empreendimentos' },
    { label: 'Lançamentos', path: '/lancamentos' },
    { label: 'Sobre', path: '/sobre' },
    { label: 'Contato', path: '/contato' },
  ];

  const isOverlayMode = transparent && !scrolled;

  const headerTone = isOverlayMode
    ? 'bg-transparent text-white border-b border-white/10'
    : transparent
      ? 'bg-[#11100E]/92 backdrop-blur-md text-white border-b border-white/10'
      : 'bg-[#F5F2EB]/95 backdrop-blur-md text-[#171513] border-b border-[#E5E0D5]';

  return (
    <header
      className={`${transparent ? 'fixed top-0 left-0 right-0' : 'sticky top-0'} z-40 transition-all duration-300 ${headerTone}`}
    >
      <div className="max-w-[1380px] mx-auto px-5 sm:px-10 h-20 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
            setMobileOpen(false);
          }}
          className="font-display text-2xl sm:text-[26px] font-semibold tracking-tight whitespace-nowrap shrink-0 flex items-center gap-2.5"
        >
          {safeUrl(settings.logoUrl) ? (
            <img
              src={safeUrl(settings.logoUrl) || ''}
              alt={`Logo ${settings.brokerName}`}
              referrerPolicy="no-referrer"
              className="h-10 w-10 object-cover border border-[#C49B63]/40 shrink-0"
            />
          ) : null}
          <span>{settings.brokerName}</span>
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav className="hidden lg:flex items-center gap-8 text-[13px] tracking-[0.06em] font-medium">
          {navItems.map((item) => {
            const active = currentPath === item.path;
            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.path);
                }}
                className={`relative whitespace-nowrap shrink-0 py-1.5 transition-colors ${
                  active
                    ? 'text-[#B48A4E]'
                    : transparent
                      ? 'text-stone-200 hover:text-white'
                      : 'text-stone-600 hover:text-[#171513]'
                }`}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="nav-underline"
                    className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#B48A4E]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <MagneticWrapper strength={0.18} className="hidden sm:inline-block">
            <button
              type="button"
              onClick={handlePrimaryCta}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold tracking-[0.08em] uppercase text-white whitespace-nowrap shrink-0 transition-opacity hover:opacity-90"
              style={{ backgroundColor: settings.accentColor || '#B48A4E' }}
            >
              <MessageCircle className="w-3.5 h-3.5" />
              Falar com o Corretor
            </button>
          </MagneticWrapper>

          <button
            type="button"
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center border border-current/20"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25, ease: [0.19, 1, 0.22, 1] }}
            className={`lg:hidden border-t px-6 py-7 space-y-5 ${
              transparent
                ? 'bg-[#11100E] border-white/10 text-white'
                : 'bg-[#F5F2EB] border-[#E5E0D5] text-[#171513]'
            }`}
          >
            <div className="flex flex-col space-y-1">
              {navItems.map((item) => (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.path);
                    setMobileOpen(false);
                  }}
                  className="py-3 font-display text-2xl font-medium border-b border-current/10"
                >
                  {item.label}
                </a>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                handlePrimaryCta();
              }}
              className="w-full py-3.5 px-5 text-xs uppercase tracking-[0.14em] font-semibold text-white flex items-center justify-center gap-2"
              style={{ backgroundColor: settings.accentColor || '#B48A4E' }}
            >
              <MessageCircle className="w-4 h-4" />
              Falar com o Corretor
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
