import { signInWithEmailAndPassword, signInWithPopup, signOut } from 'firebase/auth';
import {
  doc,
  setDoc,
  deleteDoc,
} from 'firebase/firestore';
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

let memoryAdminToken: string | null = null;

export function setMemoryAdminToken(token: string | null) {
  memoryAdminToken = token;
}

export function getMemoryAdminToken(): string | null {
  return memoryAdminToken;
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
  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Erro HTTP ${res.status}`);
  }
  return data as T;
}

export async function initFirebaseConnectivity() {
  return testConnection();
}

export async function fetchPublicBootstrap(): Promise<PublicBootstrapData> {
  const res = await fetch('/api/public/bootstrap', { cache: 'no-store' });
  if (!res.ok) {
    throw new Error('Falha ao carregar dados do site.');
  }
  return res.json();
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

  // Mirror telemetry to Firestore asynchronously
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
  const res = await fetch('/api/public/leads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Não foi possível enviar sua solicitação.');
  }

  // Mirror valid lead to Firestore as well (enforced by firestore.rules)
  if (data.leadId && data.leadId !== 'ignored') {
    const now = new Date().toISOString();
    try {
      await setDoc(doc(db, 'leads', data.leadId), {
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
      // Server store already captured lead securely
    }
  }

  return data;
}

export async function loginAdminWithPassword(email: string, password: string): Promise<{
  email: string;
  mustChangePassword: boolean;
}> {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('Serviço de autenticação indisponível. Verifique o backend /api/admin/login.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Credenciais inválidas.');
  }
  setMemoryAdminToken(data.token);

  // Opportunistic Firebase Auth Email/Password sync if enabled in Firebase Console
  try {
    await signInWithEmailAndPassword(auth, email, password);
  } catch {
    // Expected when Email/Password provider is not manually enabled in Firebase Console; server Bearer session remains active.
  }

  return {
    email: data.email,
    mustChangePassword: Boolean(data.mustChangePassword),
  };
}

export async function loginAdminWithGoogle(): Promise<{
  email: string;
  mustChangePassword: boolean;
}> {
  const cred = await signInWithPopup(auth, googleProvider);
  const idToken = await cred.user.getIdToken();
  const res = await fetch('/api/admin/session', {
    headers: { Authorization: `Bearer ${idToken}` },
  });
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
  return adminFetch<StoreData>('/api/admin/dashboard-data');
}

export async function uploadMediaFile(file: File): Promise<{ url: string; storage: string }> {
  const base64Data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Falha ao ler arquivo selecionado.'));
    reader.readAsDataURL(file);
  });

  return adminFetch<{ url: string; storage: string }>('/api/admin/upload', {
    method: 'POST',
    body: JSON.stringify({
      fileName: file.name,
      mimeType: file.type,
      base64Data,
    }),
  });
}

export async function saveSiteSettings(settings: SiteSettings): Promise<SiteSettings> {
  const saved = await adminFetch<SiteSettings>('/api/admin/settings', {
    method: 'PUT',
    body: JSON.stringify(settings),
  });
  if (auth.currentUser) {
    try {
      await setDoc(doc(db, 'settings', 'main'), saved);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'settings/main');
    }
  }
  return saved;
}

export async function saveSiteContent(content: SiteContent): Promise<SiteContent> {
  const saved = await adminFetch<SiteContent>('/api/admin/content', {
    method: 'PUT',
    body: JSON.stringify(content),
  });
  if (auth.currentUser) {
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
  const saved = await adminFetch<SocialNetwork[]>('/api/admin/socials', {
    method: 'PUT',
    body: JSON.stringify(socials),
  });
  if (auth.currentUser) {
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
  const saved = await adminFetch<IntegrationConfig>('/api/admin/integrations', {
    method: 'PUT',
    body: JSON.stringify(config),
  });
  if (auth.currentUser) {
    try {
      await setDoc(doc(db, 'integrations', 'google'), saved);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'integrations/google');
    }
  }
  return saved;
}

export async function saveDevelopment(dev: Partial<Development>): Promise<Development> {
  const saved = await adminFetch<Development>('/api/admin/developments', {
    method: 'POST',
    body: JSON.stringify(dev),
  });
  if (auth.currentUser) {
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
  return adminFetch<Development>(`/api/admin/developments/${encodeURIComponent(id)}/duplicate`, {
    method: 'POST',
  });
}

export async function deleteDevelopment(id: string): Promise<void> {
  await adminFetch<{ ok: boolean }>(`/api/admin/developments/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  if (auth.currentUser) {
    try {
      await deleteDoc(doc(db, 'developments', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `developments/${id}`);
    }
  }
}

export async function saveLandingPage(lp: Partial<LandingPage>): Promise<LandingPage> {
  const saved = await adminFetch<LandingPage>('/api/admin/landing-pages', {
    method: 'POST',
    body: JSON.stringify(lp),
  });
  if (auth.currentUser) {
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
  await adminFetch<{ ok: boolean }>(`/api/admin/landing-pages/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  if (auth.currentUser) {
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
  return adminFetch<Lead>(`/api/admin/leads/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
}

export async function addLeadActivity(id: string, note: string): Promise<LeadActivity> {
  return adminFetch<LeadActivity>(`/api/admin/leads/${encodeURIComponent(id)}/activities`, {
    method: 'POST',
    body: JSON.stringify({ note }),
  });
}

export async function deleteLead(id: string): Promise<void> {
  await adminFetch<{ ok: boolean }>(`/api/admin/leads/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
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
