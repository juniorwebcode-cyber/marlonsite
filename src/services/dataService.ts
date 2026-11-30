import { signInWithEmailAndPassword, signInWithPopup, signOut } from 'firebase/auth';
import {
  doc,
  setDoc,
  deleteDoc,
} from 'firebase/firestore';
import {
  DEFAULT_CONTENT,
  DEFAULT_INTEGRATIONS,
  DEFAULT_SETTINGS,
  DEFAULT_SOCIALS,
} from '../lib/defaults.ts';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testConnection,
} from '../lib/firebase.ts';
import type { StoreData } from '../server/store.ts';
import type {
  AnalyticsEventType,
  Development,
  IntegrationConfig,
  LandingPage,
  Lead,
  LeadActivity,
  LeadStatus,
  PublicBootstrapData,
  SiteContent,
  SiteSettings,
  SocialNetwork,
} from '../types/realestate.ts';

const FALLBACK_STORE_KEY = 'marlon_imoveis_fallback_store_v1';
let memoryAdminToken: string | null = null;

class BackendUnavailableError extends Error {
  constructor(message = 'Backend indisponível no momento.') {
    super(message);
    this.name = 'BackendUnavailableError';
  }
}

export function setMemoryAdminToken(token: string | null) {
  memoryAdminToken = token;
}

export function getMemoryAdminToken(): string | null {
  return memoryAdminToken;
}

function canWriteFirestoreDirectly(): boolean {
  const user = auth.currentUser;
  return Boolean(
    user &&
      user.emailVerified &&
      user.email?.toLowerCase() === 'juniorwebcode@gmail.com',
  );
}

function readLocalFallbackStore(): StoreData {
  const base: StoreData = {
    settings: { ...DEFAULT_SETTINGS },
    content: { ...DEFAULT_CONTENT },
    developments: [],
    landingPages: [],
    leads: [],
    leadActivities: [],
    socials: DEFAULT_SOCIALS.map((s) => ({ ...s })),
    integrations: { ...DEFAULT_INTEGRATIONS },
    analyticsEvents: [],
    auditLogs: [],
  };
  try {
    const raw = window.localStorage.getItem(FALLBACK_STORE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    return {
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
      content: { ...DEFAULT_CONTENT, ...(parsed.content || {}) },
      developments: Array.isArray(parsed.developments) ? parsed.developments : [],
      landingPages: Array.isArray(parsed.landingPages) ? parsed.landingPages : [],
      leads: Array.isArray(parsed.leads) ? parsed.leads : [],
      leadActivities: Array.isArray(parsed.leadActivities) ? parsed.leadActivities : [],
      socials:
        Array.isArray(parsed.socials) && parsed.socials.length > 0
          ? parsed.socials
          : DEFAULT_SOCIALS.map((s) => ({ ...s })),
      integrations: { ...DEFAULT_INTEGRATIONS, ...(parsed.integrations || {}) },
      analyticsEvents: Array.isArray(parsed.analyticsEvents) ? parsed.analyticsEvents : [],
      auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
    };
  } catch {
    return base;
  }
}

function writeLocalFallbackStore(store: StoreData) {
  try {
    window.localStorage.setItem(FALLBACK_STORE_KEY, JSON.stringify(store));
  } catch {
    // ignore quota errors
  }
}

async function getEffectiveAuthToken(): Promise<string | null> {
  if (memoryAdminToken) return memoryAdminToken;
  if (auth.currentUser) {
    return await auth.currentUser.getIdToken();
  }
  return null;
}

async function adminFetch<T>(url: string, options: RequestInit = {}): Promise<T> {
  const token = await getEffectiveAuthToken();
  if (!token) {
    throw new Error('Sessão administrativa não iniciada.');
  }
  const headers = new Headers(options.headers || {});
  headers.set('Authorization', `Bearer ${token}`);
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let res: Response;
  try {
    res = await fetch(url, { ...options, headers });
  } catch {
    throw new BackendUnavailableError();
  }

  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new BackendUnavailableError();
  }

  const data = await res.json().catch(() => ({}));
  if (res.status >= 500 || res.status === 404) {
    throw new BackendUnavailableError(data.error);
  }
  if (!res.ok) {
    throw new Error(data.error || `Erro HTTP ${res.status}`);
  }
  return data as T;
}

export async function initFirebaseConnectivity() {
  return testConnection();
}

export async function fetchPublicBootstrap(): Promise<PublicBootstrapData> {
  try {
    const res = await fetch('/api/public/bootstrap', { cache: 'no-store' });
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      return await res.json();
    }
  } catch {
    // Fall back to local cached/default public data
  }
  const store = readLocalFallbackStore();
  return {
    settings: store.settings,
    content: store.content,
    developments: store.developments
      .filter((d) => d.published)
      .sort((a, b) => a.displayOrder - b.displayOrder),
    landingPages: store.landingPages.filter((l) => l.published),
    socials: store.socials,
    integrations: store.integrations,
  };
}

export async function trackPublicEvent(payload: {
  eventType: AnalyticsEventType;
  path: string;
  developmentId?: string;
  landingSlug?: string;
}) {
  const body = {
    ...payload,
    referrer: document.referrer?.slice(0, 300) || '',
  };
  fetch('/api/public/analytics', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }).catch(() => {});

  const eventId = `evt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  setDoc(doc(db, 'analyticsEvents', eventId), {
    eventType: body.eventType,
    path: body.path,
    developmentId: body.developmentId || '',
    landingSlug: body.landingSlug || '',
    referrer: body.referrer,
    createdAt: new Date().toISOString(),
  }).catch(() => {});
}

export async function askVirtualAssistant(
  message: string,
  history: Array<{ role: 'user' | 'assistant'; text: string }>,
): Promise<{ reply: string }> {
  const res = await fetch('/api/public/assistant', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, history }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Assistente temporariamente indisponível.');
  }
  return data as { reply: string };
}

export async function submitPublicLead(payload: {
  name: string;
  whatsapp: string;
  email?: string;
  developmentId?: string;
  developmentName?: string;
  investmentRange?: string;
  message?: string;
  sourcePage: string;
  campaign?: string;
  trafficOrigin?: string;
  lgpdConsent: true;
  websiteTrap?: string;
}): Promise<{ ok: boolean; leadId: string }> {
  const now = new Date().toISOString();
  let leadId = `lead_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  try {
    const res = await fetch('/api/public/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        leadId = data.leadId || leadId;
      } else if (res.status < 500 && res.status !== 404) {
        throw new Error(data.error || 'Não foi possível enviar sua solicitação.');
      }
    }
  } catch (err) {
    if (err instanceof Error && err.message && !err.message.includes('fetch')) {
      throw err;
    }
  }

  // Always save to local fallback + Firestore
  if (leadId !== 'ignored') {
    const store = readLocalFallbackStore();
    store.leads.unshift({
      id: leadId,
      name: payload.name,
      whatsapp: payload.whatsapp,
      email: payload.email || '',
      developmentId: payload.developmentId || '',
      developmentName: payload.developmentName || '',
      investmentRange: payload.investmentRange || '',
      message: payload.message || '',
      sourcePage: payload.sourcePage,
      campaign: payload.campaign || '',
      trafficOrigin: payload.trafficOrigin || 'Direto',
      status: 'Novo',
      lgpdConsent: true,
      consentTimestamp: now,
      createdAt: now,
      updatedAt: now,
    });
    writeLocalFallbackStore(store);

    try {
      await setDoc(doc(db, 'leads', leadId), {
        name: payload.name,
        whatsapp: payload.whatsapp,
        email: payload.email || '',
        developmentId: payload.developmentId || '',
        developmentName: payload.developmentName || '',
        investmentRange: payload.investmentRange || '',
        message: payload.message || '',
        sourcePage: payload.sourcePage,
        campaign: payload.campaign || '',
        trafficOrigin: payload.trafficOrigin || 'Direto',
        status: 'Novo',
        lgpdConsent: true,
        createdAt: now,
        updatedAt: now,
      });
    } catch {
      // Server or local fallback already captured lead
    }
  }

  return { ok: true, leadId };
}

export async function loginAdminWithPassword(email: string, password: string): Promise<{
  email: string;
  mustChangePassword: boolean;
}> {
  const normalizedEmail = email.trim().toLowerCase();

  // 1. Primary authentication via backend /api/admin/login
  try {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: normalizedEmail, password }),
    });
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      const data = await res.json().catch(() => ({}));
      if (data.token) {
        setMemoryAdminToken(data.token);
        return {
          email: data.email || normalizedEmail,
          mustChangePassword: Boolean(data.mustChangePassword),
        };
      }
    }
  } catch {
    // Fall through to Firebase Email/Password authentication
  }

  // 2. Firebase Email/Password authentication fallback (uses registered user in Firebase Auth)
  try {
    const cred = await signInWithEmailAndPassword(auth, normalizedEmail, password);
    const firebaseEmail = (cred.user.email || normalizedEmail).toLowerCase();
    if (firebaseEmail !== 'admin@x.com' && firebaseEmail !== 'juniorwebcode@gmail.com') {
      await signOut(auth);
      throw new Error('Conta sem permissão administrativa.');
    }
    setMemoryAdminToken(null);
    return {
      email: firebaseEmail,
      mustChangePassword: false,
    };
  } catch (err) {
    if (err instanceof Error && err.message === 'Conta sem permissão administrativa.') {
      throw err;
    }
    throw new Error('E-mail ou senha inválidos.');
  }
}

export async function loginAdminWithGoogle(): Promise<{
  email: string;
  mustChangePassword: boolean;
}> {
  const cred = await signInWithPopup(auth, googleProvider);
  const email = (cred.user.email || '').toLowerCase();
  const idToken = await cred.user.getIdToken();
  try {
    const res = await fetch('/api/admin/session', {
      headers: { Authorization: `Bearer ${idToken}` },
    });
    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        await signOut(auth);
        throw new Error(data.error || 'Conta Google não autorizada como administrador.');
      }
      return {
        email: data.email,
        mustChangePassword: false,
      };
    }
  } catch (err) {
    if (err instanceof Error && err.message.includes('não autorizada')) {
      throw err;
    }
  }

  if (email !== 'juniorwebcode@gmail.com') {
    await signOut(auth);
    throw new Error('Conta Google não autorizada como administrador.');
  }
  return { email, mustChangePassword: false };
}

export async function logoutAdmin() {
  setMemoryAdminToken(null);
  try {
    await signOut(auth);
  } catch {
    // ignore
  }
}

export async function changeAdminPassword(newPassword: string) {
  return adminFetch<{ ok: boolean; mustChangePassword: boolean }>('/api/admin/change-password', {
    method: 'POST',
    body: JSON.stringify({ newPassword }),
  });
}

export async function fetchAdminDashboardData(): Promise<StoreData> {
  try {
    const data = await adminFetch<StoreData>('/api/admin/dashboard-data');
    writeLocalFallbackStore(data);
    return data;
  } catch (err) {
    if (err instanceof BackendUnavailableError) {
      return readLocalFallbackStore();
    }
    throw err;
  }
}

export async function uploadMediaFile(file: File): Promise<{ url: string; storage: string }> {
  const base64Data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Falha ao ler arquivo selecionado.'));
    reader.readAsDataURL(file);
  });

  try {
    return await adminFetch<{ url: string; storage: string }>('/api/admin/upload', {
      method: 'POST',
      body: JSON.stringify({
        fileName: file.name,
        mimeType: file.type,
        base64Data,
      }),
    });
  } catch (err) {
    if (err instanceof BackendUnavailableError && base64Data) {
      return { url: base64Data, storage: 'inline-fallback' };
    }
    throw err;
  }
}

export async function saveSiteSettings(settings: SiteSettings): Promise<SiteSettings> {
  const updated = { ...settings, updatedAt: new Date().toISOString() };
  let saved = updated;
  try {
    saved = await adminFetch<SiteSettings>('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
  } catch (err) {
    if (!(err instanceof BackendUnavailableError)) throw err;
  }

  const store = readLocalFallbackStore();
  store.settings = saved;
  writeLocalFallbackStore(store);

  if (canWriteFirestoreDirectly()) {
    try {
      await setDoc(doc(db, 'settings', 'main'), saved);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'settings/main');
    }
  }
  return saved;
}

export async function saveSiteContent(content: SiteContent): Promise<SiteContent> {
  const updated = { ...content, updatedAt: new Date().toISOString() };
  let saved = updated;
  try {
    saved = await adminFetch<SiteContent>('/api/admin/content', {
      method: 'PUT',
      body: JSON.stringify(content),
    });
  } catch (err) {
    if (!(err instanceof BackendUnavailableError)) throw err;
  }

  const store = readLocalFallbackStore();
  store.content = saved;
  writeLocalFallbackStore(store);

  if (canWriteFirestoreDirectly()) {
    try {
      await setDoc(doc(db, 'siteContent', 'main'), {
        heroEyebrow: saved.heroEyebrow,
        heroHeadline: saved.heroHeadline,
        heroSubheadline: saved.heroSubheadline,
        heroImageUrl: saved.heroImageUrl,
        heroPrimaryCta: saved.heroPrimaryCta,
        heroSecondaryCta: saved.heroSecondaryCta,
        aboutTitle: saved.aboutTitle,
        aboutBody: saved.aboutBody,
        aboutImageUrl: saved.aboutImageUrl,
        regionTitle: saved.regionTitle,
        regionDescription: saved.regionDescription,
        regionImageUrl: saved.regionImageUrl,
        ctaTitle: saved.ctaTitle,
        ctaSubtitle: saved.ctaSubtitle,
        footerCopyright: saved.footerCopyright,
        sectionsOrderJson: JSON.stringify(saved.sectionsOrder),
        testimonialsJson: JSON.stringify(saved.testimonials),
        updatedAt: saved.updatedAt,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'siteContent/main');
    }
  }
  return saved;
}

export async function saveSocialNetworks(socials: SocialNetwork[]): Promise<SocialNetwork[]> {
  let saved = socials;
  try {
    saved = await adminFetch<SocialNetwork[]>('/api/admin/socials', {
      method: 'PUT',
      body: JSON.stringify(socials),
    });
  } catch (err) {
    if (!(err instanceof BackendUnavailableError)) throw err;
  }

  const store = readLocalFallbackStore();
  store.socials = saved;
  writeLocalFallbackStore(store);

  if (canWriteFirestoreDirectly()) {
    for (const s of saved) {
      try {
        await setDoc(doc(db, 'socialNetworks', s.id), {
          platform: s.platform,
          url: s.url,
          handle: s.handle,
          active: s.active,
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `socialNetworks/${s.id}`);
      }
    }
  }
  return saved;
}

export async function saveIntegrations(config: IntegrationConfig): Promise<IntegrationConfig> {
  const updated = { ...config, updatedAt: new Date().toISOString() };
  let saved = updated;
  try {
    saved = await adminFetch<IntegrationConfig>('/api/admin/integrations', {
      method: 'PUT',
      body: JSON.stringify(config),
    });
  } catch (err) {
    if (!(err instanceof BackendUnavailableError)) throw err;
  }

  const store = readLocalFallbackStore();
  store.integrations = saved;
  writeLocalFallbackStore(store);

  if (canWriteFirestoreDirectly()) {
    try {
      await setDoc(doc(db, 'integrations', 'google'), saved);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'integrations/google');
    }
  }
  return saved;
}

export async function saveDevelopment(dev: Partial<Development>): Promise<Development> {
  const now = new Date().toISOString();
  const fallbackDev: Development = {
    id: dev.id || `dev_${Date.now()}`,
    slug: dev.slug || `imovel-${Date.now()}`,
    name: dev.name || 'Novo Imóvel',
    description: dev.description || '',
    developerName: dev.developerName || '',
    city: dev.city || 'Indaiatuba',
    neighborhood: dev.neighborhood || '',
    address: dev.address || '',
    price: dev.price,
    showPrice: Boolean(dev.showPrice),
    propertyType: dev.propertyType || 'Casa em Condomínio',
    commercialStatus: dev.commercialStatus || 'Disponível',
    areaSqm: dev.areaSqm,
    bedrooms: dev.bedrooms,
    suites: dev.suites,
    bathrooms: dev.bathrooms,
    parkingSpaces: dev.parkingSpaces,
    deliveryForecast: dev.deliveryForecast || '',
    coverImageUrl: dev.coverImageUrl || '',
    galleryUrls: dev.galleryUrls || [],
    floorPlans: dev.floorPlans || [],
    videoUrl: dev.videoUrl || '',
    highlights: dev.highlights || [],
    leisureItems: dev.leisureItems || [],
    typologies: dev.typologies || [],
    published: Boolean(dev.published),
    featured: Boolean(dev.featured),
    displayOrder: dev.displayOrder ?? 0,
    seoTitle: dev.seoTitle || '',
    seoDescription: dev.seoDescription || '',
    createdAt: dev.createdAt || now,
    updatedAt: now,
  };

  let saved = fallbackDev;
  try {
    saved = await adminFetch<Development>('/api/admin/developments', {
      method: 'POST',
      body: JSON.stringify(dev),
    });
  } catch (err) {
    if (!(err instanceof BackendUnavailableError)) throw err;
  }

  const store = readLocalFallbackStore();
  const idx = store.developments.findIndex((d) => d.id === saved.id);
  if (idx >= 0) store.developments[idx] = saved;
  else store.developments.unshift(saved);
  writeLocalFallbackStore(store);

  if (canWriteFirestoreDirectly()) {
    try {
      await setDoc(doc(db, 'developments', saved.id), {
        slug: saved.slug,
        name: saved.name,
        description: saved.description,
        developerName: saved.developerName || '',
        city: saved.city,
        neighborhood: saved.neighborhood || '',
        address: saved.address || '',
        price: saved.price || 0,
        showPrice: saved.showPrice,
        propertyType: saved.propertyType,
        commercialStatus: saved.commercialStatus,
        areaSqm: saved.areaSqm || 0,
        bedrooms: saved.bedrooms || 0,
        suites: saved.suites || 0,
        bathrooms: saved.bathrooms || 0,
        parkingSpaces: saved.parkingSpaces || 0,
        deliveryForecast: saved.deliveryForecast || '',
        coverImageUrl: saved.coverImageUrl || '',
        videoUrl: saved.videoUrl || '',
        galleryCount: saved.galleryUrls.length,
        published: saved.published,
        featured: saved.featured,
        displayOrder: saved.displayOrder,
        seoTitle: saved.seoTitle || '',
        seoDescription: saved.seoDescription || '',
        createdAt: saved.createdAt,
        updatedAt: saved.updatedAt,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `developments/${saved.id}`);
    }
  }
  return saved;
}

export async function duplicateDevelopment(id: string): Promise<Development> {
  try {
    return await adminFetch<Development>(`/api/admin/developments/${encodeURIComponent(id)}/duplicate`, {
      method: 'POST',
    });
  } catch (err) {
    if (err instanceof BackendUnavailableError) {
      const store = readLocalFallbackStore();
      const source = store.developments.find((d) => d.id === id);
      if (!source) throw new Error('Empreendimento não encontrado.');
      const now = new Date().toISOString();
      const copy: Development = {
        ...source,
        id: `dev_${Date.now()}`,
        name: `${source.name} (Cópia)`,
        slug: `${source.slug}-${Date.now().toString().slice(-4)}`,
        published: false,
        featured: false,
        createdAt: now,
        updatedAt: now,
      };
      store.developments.unshift(copy);
      writeLocalFallbackStore(store);
      return copy;
    }
    throw err;
  }
}

export async function deleteDevelopment(id: string): Promise<void> {
  try {
    await adminFetch<{ ok: boolean }>(`/api/admin/developments/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  } catch (err) {
    if (!(err instanceof BackendUnavailableError)) throw err;
  }

  const store = readLocalFallbackStore();
  store.developments = store.developments.filter((d) => d.id !== id);
  writeLocalFallbackStore(store);

  if (canWriteFirestoreDirectly()) {
    try {
      await deleteDoc(doc(db, 'developments', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `developments/${id}`);
    }
  }
}

export async function saveLandingPage(lp: Partial<LandingPage>): Promise<LandingPage> {
  const now = new Date().toISOString();
  const fallbackLp: LandingPage = {
    id: lp.id || `lp_${Date.now()}`,
    developmentId: lp.developmentId || '',
    slug: lp.slug || `lancamento-${Date.now()}`,
    template: lp.template || 'luxo',
    headline: lp.headline || 'Lançamento Exclusivo',
    subheadline: lp.subheadline || '',
    ctaText: lp.ctaText || 'Solicitar Apresentação Privada',
    heroImageUrl: lp.heroImageUrl || '',
    highlights: lp.highlights || [],
    showPriceSection: lp.showPriceSection ?? true,
    showGallerySection: lp.showGallerySection ?? true,
    showFloorPlansSection: lp.showFloorPlansSection ?? true,
    published: Boolean(lp.published),
    seoTitle: lp.seoTitle || '',
    seoDescription: lp.seoDescription || '',
    createdAt: lp.createdAt || now,
    updatedAt: now,
  };

  let saved = fallbackLp;
  try {
    saved = await adminFetch<LandingPage>('/api/admin/landing-pages', {
      method: 'POST',
      body: JSON.stringify(lp),
    });
  } catch (err) {
    if (!(err instanceof BackendUnavailableError)) throw err;
  }

  const store = readLocalFallbackStore();
  const idx = store.landingPages.findIndex((l) => l.id === saved.id);
  if (idx >= 0) store.landingPages[idx] = saved;
  else store.landingPages.unshift(saved);
  writeLocalFallbackStore(store);

  if (canWriteFirestoreDirectly()) {
    try {
      await setDoc(doc(db, 'landingPages', saved.id), {
        developmentId: saved.developmentId,
        slug: saved.slug,
        template: saved.template,
        headline: saved.headline,
        subheadline: saved.subheadline,
        ctaText: saved.ctaText,
        heroImageUrl: saved.heroImageUrl || '',
        published: saved.published,
        seoTitle: saved.seoTitle || '',
        seoDescription: saved.seoDescription || '',
        createdAt: saved.createdAt,
        updatedAt: saved.updatedAt,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `landingPages/${saved.id}`);
    }
  }
  return saved;
}

export async function deleteLandingPage(id: string): Promise<void> {
  try {
    await adminFetch<{ ok: boolean }>(`/api/admin/landing-pages/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  } catch (err) {
    if (!(err instanceof BackendUnavailableError)) throw err;
  }

  const store = readLocalFallbackStore();
  store.landingPages = store.landingPages.filter((l) => l.id !== id);
  writeLocalFallbackStore(store);

  if (canWriteFirestoreDirectly()) {
    try {
      await deleteDoc(doc(db, 'landingPages', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `landingPages/${id}`);
    }
  }
}

export async function updateLead(
  id: string,
  patch: Partial<Pick<Lead, 'status' | 'name' | 'whatsapp' | 'email' | 'investmentRange'>>,
): Promise<Lead> {
  try {
    return await adminFetch<Lead>(`/api/admin/leads/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
  } catch (err) {
    if (err instanceof BackendUnavailableError) {
      const store = readLocalFallbackStore();
      const lead = store.leads.find((l) => l.id === id);
      if (!lead) throw new Error('Lead não encontrado.');
      Object.assign(lead, patch, { updatedAt: new Date().toISOString() });
      writeLocalFallbackStore(store);
      return lead;
    }
    throw err;
  }
}

export async function addLeadActivity(id: string, note: string): Promise<LeadActivity> {
  try {
    return await adminFetch<LeadActivity>(`/api/admin/leads/${encodeURIComponent(id)}/activities`, {
      method: 'POST',
      body: JSON.stringify({ note }),
    });
  } catch (err) {
    if (err instanceof BackendUnavailableError) {
      const store = readLocalFallbackStore();
      const lead = store.leads.find((l) => l.id === id);
      if (!lead) throw new Error('Lead não encontrado.');
      const activity: LeadActivity = {
        id: `act_${Date.now()}`,
        leadId: id,
        note,
        statusAfter: lead.status,
        authorEmail: auth.currentUser?.email || 'admin@x.com',
        createdAt: new Date().toISOString(),
      };
      store.leadActivities.unshift(activity);
      writeLocalFallbackStore(store);
      return activity;
    }
    throw err;
  }
}

export async function deleteLead(id: string): Promise<void> {
  try {
    await adminFetch<{ ok: boolean }>(`/api/admin/leads/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  } catch (err) {
    if (!(err instanceof BackendUnavailableError)) throw err;
  }
  const store = readLocalFallbackStore();
  store.leads = store.leads.filter((l) => l.id !== id);
  store.leadActivities = store.leadActivities.filter((a) => a.leadId !== id);
  writeLocalFallbackStore(store);
}

export function isValidLeadStatus(status: string): status is LeadStatus {
  return [
    'Novo',
    'Em atendimento',
    'Interessado',
    'Visita agendada',
    'Proposta',
    'Convertido',
    'Perdido',
  ].includes(status);
}
