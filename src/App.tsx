import { useCallback, useEffect, useState } from 'react';
import { AdminLoginPage } from './components/admin/AdminLoginPage.tsx';
import { AdminPanel } from './components/admin/AdminPanel.tsx';
import { AboutPage, ContactPage, CookieConsentBanner, PrivacyPage } from './components/public/AboutAndContactPages.tsx';
import { CinematicIntro } from './components/public/CinematicIntro.tsx';
import { FloatingWidgets } from './components/public/FloatingWidgets.tsx';
import { HomePage, type SearchFilters } from './components/public/HomePage.tsx';
import { LandingPageView } from './components/public/LandingPageView.tsx';
import { PropertyDetailPage } from './components/public/PropertyDetailPage.tsx';
import { ShowcasePage } from './components/public/ShowcasePage.tsx';
import { SiteFooter } from './components/public/SiteFooter.tsx';
import { SiteHeader } from './components/public/SiteHeader.tsx';
import { StickyReadingProgress } from './components/ui/MotionPrimitives.tsx';
import {
  DEFAULT_CONTENT,
  DEFAULT_INTEGRATIONS,
  DEFAULT_SETTINGS,
  DEFAULT_SOCIALS,
} from './lib/defaults.ts';
import {
  fetchPublicBootstrap,
  initFirebaseConnectivity,
  trackPublicEvent,
} from './services/dataService.ts';
import type { PublicBootstrapData } from './types/realestate.ts';

function updateSeoHead(title: string, description: string, canonicalPath: string, verificationCode?: string) {
  document.title = title;
  const setMeta = (selector: string, attr: string, key: string, content: string) => {
    let el = document.querySelector<HTMLMetaElement>(selector);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  setMeta('meta[name="description"]', 'name', 'description', description);
  setMeta('meta[property="og:title"]', 'property', 'og:title', title);
  setMeta('meta[property="og:description"]', 'property', 'og:description', description);
  setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title);
  setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);

  if (verificationCode) {
    setMeta('meta[name="google-site-verification"]', 'name', 'google-site-verification', verificationCode);
  }

  let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = `${window.location.origin}${canonicalPath}`;
}

export default function App() {
  const [pathname, setPathname] = useState<string>(() => window.location.pathname || '/');
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    const p = window.location.pathname || '/';
    return p === '/';
  });
  const [searchFilters, setSearchFilters] = useState<Partial<SearchFilters> | undefined>(undefined);
  const [adminSession, setAdminSession] = useState<{
    email: string;
    mustChangePassword: boolean;
  } | null>(null);

  const [publicData, setPublicData] = useState<PublicBootstrapData>({
    settings: DEFAULT_SETTINGS,
    content: DEFAULT_CONTENT,
    developments: [],
    landingPages: [],
    socials: DEFAULT_SOCIALS,
    integrations: DEFAULT_INTEGRATIONS,
  });

  const refreshPublic = useCallback(async () => {
    try {
      const data = await fetchPublicBootstrap();
      setPublicData(data);
    } catch {
      // Keep confirmed defaults on transient failure
    }
  }, []);

  useEffect(() => {
    initFirebaseConnectivity();
    refreshPublic();
  }, [refreshPublic]);

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname || '/');
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextPath: string) => {
    if (nextPath !== window.location.pathname) {
      window.history.pushState({}, '', nextPath);
    }
    setPathname(nextPath);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Inject GA4 script only if configured
  useEffect(() => {
    const gaId = publicData.integrations.ga4MeasurementId?.trim();
    if (!gaId || !/^G-[A-Z0-9]+$/i.test(gaId)) return;
    if (document.getElementById('ga4-script')) return;
    const s = document.createElement('script');
    s.id = 'ga4-script';
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    document.head.appendChild(s);
    const inline = document.createElement('script');
    inline.text = `window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId}');`;
    document.head.appendChild(inline);
  }, [publicData.integrations.ga4MeasurementId]);

  // Dynamic SEO & page_view telemetry
  useEffect(() => {
    const { settings, developments, landingPages, integrations } = publicData;
    const isAdminRoute = pathname.startsWith('/admin');

    if (isAdminRoute) {
      updateSeoHead(
        `Administração | ${settings.brokerName}`,
        'Área administrativa restrita.',
        pathname,
      );
      return;
    }

    if (pathname.startsWith('/empreendimento/') || pathname.startsWith('/imovel/')) {
      const slug = pathname.replace(/^\/(empreendimento|imovel)\//, '');
      const dev = developments.find((d) => d.slug === slug);
      if (dev) {
        updateSeoHead(
          dev.seoTitle || `${dev.name} | ${settings.brokerName}`,
          dev.seoDescription || dev.description.slice(0, 155) || settings.seoDescription,
          pathname,
          integrations.searchConsoleVerification,
        );
        return;
      }
    }

    if (pathname.startsWith('/lancamento/')) {
      const slug = pathname.replace(/^\/lancamento\//, '');
      const lp = landingPages.find((l) => l.slug === slug);
      if (lp) {
        updateSeoHead(
          lp.seoTitle || `${lp.headline} | ${settings.brokerName}`,
          lp.seoDescription || lp.subheadline.slice(0, 155) || settings.seoDescription,
          pathname,
          integrations.searchConsoleVerification,
        );
        return;
      }
    }

    updateSeoHead(
      settings.seoTitle || `${settings.brokerName} — Corretor de Imóveis em Indaiatuba`,
      settings.seoDescription || settings.bio,
      pathname,
      integrations.searchConsoleVerification,
    );

    trackPublicEvent({ eventType: 'page_view', path: pathname });
  }, [pathname, publicData]);

  // Admin Routes
  if (pathname === '/admin/login' || pathname === '/admin') {
    if (!adminSession) {
      return (
        <AdminLoginPage
          settings={publicData.settings}
          onLoginSuccess={(session) => {
            setAdminSession(session);
            if (window.location.pathname !== '/admin') {
              window.history.replaceState({}, '', '/admin');
              setPathname('/admin');
            }
          }}
          onNavigateHome={() => navigate('/')}
        />
      );
    }

    return (
      <AdminPanel
        adminSession={adminSession}
        onPasswordUpdated={() =>
          setAdminSession((prev) => (prev ? { ...prev, mustChangePassword: false } : null))
        }
        onLogout={() => {
          setAdminSession(null);
          navigate('/admin/login');
        }}
        onRefreshPublic={refreshPublic}
        onNavigatePublic={(p) => navigate(p)}
      />
    );
  }

  // Dedicated Marketing Landing Page Route
  if (pathname.startsWith('/lancamento/')) {
    const slug = pathname.replace(/^\/lancamento\//, '');
    const landing = publicData.landingPages.find((l) => l.slug === slug);
    const linkedDev = landing
      ? publicData.developments.find((d) => d.id === landing.developmentId)
      : undefined;

    if (!landing) {
      return (
        <div className="min-h-screen flex flex-col bg-[#F5F2EB]">
          <StickyReadingProgress color={publicData.settings.accentColor} />
          <SiteHeader
            settings={publicData.settings}
            socials={publicData.socials}
            currentPath={pathname}
            onNavigate={navigate}
          />
          <main className="flex-1 flex items-center justify-center p-8 text-center">
            <div className="max-w-md space-y-4">
              <h1 className="font-display text-4xl font-semibold text-[#171513]">Página não encontrada</h1>
              <p className="text-sm text-stone-600">
                Esta página de lançamento não está mais publicada ou o endereço foi alterado.
              </p>
              <button
                type="button"
                onClick={() => navigate('/empreendimentos')}
                className="px-6 py-3 bg-[#11100E] text-white text-xs font-semibold uppercase tracking-[0.14em]"
              >
                Explorar Imóveis
              </button>
            </div>
          </main>
          <SiteFooter
            settings={publicData.settings}
            content={publicData.content}
            socials={publicData.socials}
            onNavigate={navigate}
          />
        </div>
      );
    }

    return (
      <div className="min-h-screen flex flex-col bg-[#F5F2EB]">
        <StickyReadingProgress color={publicData.settings.accentColor} />
        <LandingPageView
          landing={landing}
          development={linkedDev}
          allDevelopments={publicData.developments}
          settings={publicData.settings}
          onNavigate={navigate}
        />
        <SiteFooter
          settings={publicData.settings}
          content={publicData.content}
          socials={publicData.socials}
          onNavigate={navigate}
        />
        <FloatingWidgets
          settings={publicData.settings}
          socials={publicData.socials}
          developments={publicData.developments}
          currentPath={pathname}
          onNavigate={navigate}
        />
        <CookieConsentBanner onOpenPrivacy={() => navigate('/privacidade')} />
      </div>
    );
  }

  // Property Detail Route
  const isPropertyRoute =
    pathname.startsWith('/empreendimento/') || pathname.startsWith('/imovel/');
  const propertySlug = isPropertyRoute ? pathname.replace(/^\/(empreendimento|imovel)\//, '') : '';
  const activeDevelopment = isPropertyRoute
    ? publicData.developments.find((d) => d.slug === propertySlug)
    : undefined;

  return (
    <div
      className="min-h-screen flex flex-col text-[#171513]"
      style={{ backgroundColor: publicData.settings.canvasColor || '#F5F2EB' }}
    >
      <CinematicIntro
        active={showIntro}
        settings={publicData.settings}
        onComplete={() => setShowIntro(false)}
      />
      <StickyReadingProgress color={publicData.settings.accentColor} />
      <SiteHeader
        settings={publicData.settings}
        socials={publicData.socials}
        currentPath={pathname}
        onNavigate={navigate}
        transparent={pathname === '/'}
      />

      <main className="flex-1">
        {pathname === '/' && (
          <HomePage
            settings={publicData.settings}
            content={publicData.content}
            developments={publicData.developments}
            socials={publicData.socials}
            onNavigate={navigate}
            onSearchSubmit={(filters) => {
              setSearchFilters(filters);
              navigate('/empreendimentos');
            }}
          />
        )}

        {pathname === '/empreendimentos' && (
          <ShowcasePage
            title="Empreendimentos & Imóveis em Indaiatuba"
            subtitle="Explore residências em condomínios, apartamentos, terrenos e oportunidades selecionadas."
            developments={publicData.developments}
            settings={publicData.settings}
            initialFilters={searchFilters}
            onSelectProperty={(slug) => navigate(`/empreendimento/${slug}`)}
            onNavigateContact={() => navigate('/contato')}
          />
        )}

        {pathname === '/lancamentos' && (
          <ShowcasePage
            title="Lançamentos Imobiliários"
            subtitle="Novos projetos e empreendimentos em fase de lançamento na região de Indaiatuba."
            developments={publicData.developments}
            settings={publicData.settings}
            launchesOnly
            onSelectProperty={(slug) => navigate(`/empreendimento/${slug}`)}
            onNavigateContact={() => navigate('/contato')}
          />
        )}

        {isPropertyRoute && (
          activeDevelopment ? (
            <PropertyDetailPage
              development={activeDevelopment}
              allDevelopments={publicData.developments}
              settings={publicData.settings}
              onNavigate={navigate}
            />
          ) : (
            <div className="max-w-xl mx-auto py-24 px-6 text-center space-y-4">
              <h1 className="font-display text-4xl font-semibold text-[#171513]">Imóvel não encontrado</h1>
              <p className="text-sm text-stone-600">
                Este imóvel não está disponível na vitrine pública no momento.
              </p>
              <button
                type="button"
                onClick={() => navigate('/empreendimentos')}
                className="px-6 py-3 bg-[#11100E] text-white text-xs font-semibold uppercase tracking-[0.14em]"
              >
                Ver Vitrine Completa
              </button>
            </div>
          )
        )}

        {pathname === '/sobre' && (
          <AboutPage
            settings={publicData.settings}
            content={publicData.content}
            socials={publicData.socials}
            onNavigate={navigate}
          />
        )}

        {pathname === '/contato' && (
          <ContactPage
            settings={publicData.settings}
            developments={publicData.developments}
            onNavigate={navigate}
          />
        )}

        {pathname === '/privacidade' && <PrivacyPage settings={publicData.settings} />}
      </main>

      <SiteFooter
        settings={publicData.settings}
        content={publicData.content}
        socials={publicData.socials}
        onNavigate={navigate}
      />

      {!showIntro && (
        <FloatingWidgets
          settings={publicData.settings}
          socials={publicData.socials}
          developments={publicData.developments}
          currentPath={pathname}
          onNavigate={navigate}
        />
      )}

      <CookieConsentBanner onOpenPrivacy={() => navigate('/privacidade')} />
    </div>
  );
}
