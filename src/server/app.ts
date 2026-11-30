import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { put } from '@vercel/blob';
import { z } from 'zod';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  AnalyticsEventSchema,
  DevelopmentSchema,
  LandingPageSchema,
  LeadSubmissionSchema,
  SiteSettingsSchema,
} from '../schemas/validation.ts';
import {
  appendAuditLog,
  ensureAdminCredential,
  readStore,
  signAdminToken,
  updateAdminPassword,
  verifyAdminLogin,
  verifyAdminToken,
  writeStore,
} from './store.ts';
import type {
  Development,
  LandingPage,
  Lead,
  LeadStatus,
} from '../types/realestate.ts';

try {
  dotenv.config();
} catch {
  // Ignore missing .env in serverless environments
}

const IS_VERCEL = Boolean(process.env.VERCEL || process.env.VERCEL_ENV);
const UPLOADS_DIR = IS_VERCEL
  ? path.join('/tmp', 'marlon-imoveis-uploads')
  : path.resolve(process.cwd(), 'uploads');

const ALLOWED_MIME_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/avif': '.avif',
  'video/mp4': '.mp4',
  'application/pdf': '.pdf',
};

const ALLOWED_GOOGLE_ADMINS = new Set(['juniorwebcode@gmail.com']);
const recentLeadFingerprints = new Map<string, number>();

interface AuthedRequest extends Request {
  adminEmail?: string;
}

function ensureUploadsDir(): boolean {
  try {
    if (!fs.existsSync(UPLOADS_DIR)) {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }
    return true;
  } catch {
    return false;
  }
}

async function verifyFirebaseAdminToken(token: string): Promise<string | null> {
  const fbProjectId = readFirebaseProjectId();
  if (!fbProjectId || fbProjectId === 'remixed-project-id') {
    return null;
  }
  try {
    const [{ getApp, getApps, initializeApp }, { getAuth: getAdminAuth }] = await Promise.all([
      import('firebase-admin/app'),
      import('firebase-admin/auth'),
    ]);
    if (!getApps().length) {
      initializeApp({ projectId: fbProjectId });
    }
    const decoded = await getAdminAuth(getApp()).verifyIdToken(token);
    const email = (decoded.email || '').toLowerCase();
    const provider = decoded.firebase?.sign_in_provider;
    if (decoded.email_verified && ALLOWED_GOOGLE_ADMINS.has(email)) {
      return decoded.email || email;
    }
    if (email === 'admin@x.com' && provider === 'password') {
      return 'admin@x.com';
    }
  } catch {
    // Fall through
  }
  return null;
}

async function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Autenticação administrativa obrigatória.' });
    return;
  }
  const token = authHeader.slice(7).trim();

  const localSession = verifyAdminToken(token);
  if (localSession) {
    req.adminEmail = localSession.email;
    next();
    return;
  }

  const firebaseAdminEmail = await verifyFirebaseAdminToken(token);
  if (firebaseAdminEmail) {
    req.adminEmail = firebaseAdminEmail;
    next();
    return;
  }

  res.status(401).json({ error: 'Sessão expirada ou sem permissão administrativa.' });
}

function escapeXml(str: string): string {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function readFirebaseProjectId(): string {
  const cfg = firebaseConfig as { projectId?: string };
  return cfg?.projectId || '';
}

export function createApiApp(): Express {
  ensureUploadsDir();
  ensureAdminCredential();

  const app = express();
  app.set('trust proxy', 1);
  app.use((req, res, next) => {
    if (req.body && typeof req.body === 'object' && Object.keys(req.body).length > 0) {
      next();
      return;
    }
    express.json({ limit: '16mb' })(req, res, next);
  });

  app.use('/uploads', (req, res) => {
    const cleanName = path.basename(req.path);
    const resolved = path.resolve(UPLOADS_DIR, cleanName);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).end();
      return;
    }
    res.sendFile(resolved);
  });

  // SEO technical routes
  app.get('/robots.txt', (req, res) => {
    const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    res.type('text/plain').send(
      `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: ${baseUrl}/sitemap.xml\n`,
    );
  });

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    const store = readStore();
    const urls = [
      { loc: `${baseUrl}/`, priority: '1.0' },
      { loc: `${baseUrl}/empreendimentos`, priority: '0.9' },
      { loc: `${baseUrl}/lancamentos`, priority: '0.9' },
      { loc: `${baseUrl}/sobre`, priority: '0.7' },
      { loc: `${baseUrl}/contato`, priority: '0.8' },
      { loc: `${baseUrl}/privacidade`, priority: '0.4' },
      ...store.developments
        .filter((d) => d.published)
        .map((d) => ({ loc: `${baseUrl}/empreendimento/${encodeURIComponent(d.slug)}`, priority: '0.85' })),
      ...store.landingPages
        .filter((l) => l.published)
        .map((l) => ({ loc: `${baseUrl}/lancamento/${encodeURIComponent(l.slug)}`, priority: '0.85' })),
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map(
        (u) =>
          `  <url><loc>${escapeXml(u.loc)}</loc><priority>${u.priority}</priority></url>`,
      )
      .join('\n')}\n</urlset>`;
    res.type('application/xml').send(xml);
  });

  // Public Endpoints
  app.get('/api/public/bootstrap', (_req, res) => {
    const store = readStore();
    res.json({
      settings: store.settings,
      content: store.content,
      developments: store.developments
        .filter((d) => d.published)
        .sort((a, b) => a.displayOrder - b.displayOrder),
      landingPages: store.landingPages.filter((l) => l.published),
      socials: store.socials,
      integrations: store.integrations,
    });
  });

  app.post('/api/public/leads', (req, res) => {
    const parsed = LeadSubmissionSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Dados inválidos.' });
      return;
    }

    const input = parsed.data;
    if (input.websiteTrap && input.websiteTrap.trim().length > 0) {
      res.status(200).json({ ok: true, id: 'ignored' });
      return;
    }

    const fingerprint = `${input.whatsapp.replace(/\D/g, '')}:${input.developmentId || 'general'}`;
    const lastSeen = recentLeadFingerprints.get(fingerprint);
    if (lastSeen && Date.now() - lastSeen < 30_000) {
      res.status(429).json({
        error: 'Recebemos sua solicitação recentemente. Aguarde alguns segundos antes de reenviar.',
      });
      return;
    }
    recentLeadFingerprints.set(fingerprint, Date.now());

    const store = readStore();
    const now = new Date().toISOString();
    const lead: Lead = {
      id: crypto.randomUUID(),
      name: input.name,
      whatsapp: input.whatsapp,
      email: input.email || '',
      developmentId: input.developmentId || '',
      developmentName: input.developmentName || '',
      investmentRange: input.investmentRange || '',
      message: input.message || '',
      sourcePage: input.sourcePage || '/',
      campaign: input.campaign || '',
      trafficOrigin: input.trafficOrigin || 'Direto',
      status: 'Novo',
      lgpdConsent: true,
      consentTimestamp: now,
      createdAt: now,
      updatedAt: now,
    };

    store.leads.unshift(lead);
    store.analyticsEvents.push({
      id: crypto.randomUUID(),
      eventType: 'lead_submit',
      path: lead.sourcePage,
      developmentId: lead.developmentId,
      createdAt: now,
    });
    writeStore(store);

    res.status(201).json({ ok: true, leadId: lead.id });
  });

  app.post('/api/public/analytics', (req, res) => {
    const parsed = AnalyticsEventSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Evento inválido.' });
      return;
    }
    const store = readStore();
    store.analyticsEvents.push({
      id: crypto.randomUUID(),
      ...parsed.data,
      createdAt: new Date().toISOString(),
    });
    if (store.analyticsEvents.length > 5000) {
      store.analyticsEvents = store.analyticsEvents.slice(-5000);
    }
    writeStore(store);
    res.status(201).json({ ok: true });
  });

  const AssistantRequestSchema = z.object({
    message: z.string().trim().min(1, 'Digite sua pergunta.').max(400),
    history: z
      .array(
        z.object({
          role: z.enum(['user', 'assistant']),
          text: z.string().max(800),
        }),
      )
      .max(8)
      .optional(),
  });

  app.post('/api/public/assistant', async (req, res) => {
    const parsed = AssistantRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Pergunta inválida.' });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error: 'Assistente com IA temporariamente indisponível sem chave configurada.',
      });
      return;
    }

    const store = readStore();
    const activeSocials = store.socials.filter((s) => s.active && s.url);
    const publishedDevs = store.developments
      .filter((d) => d.published)
      .slice(0, 8)
      .map((d) => ({
        name: d.name,
        city: d.city,
        neighborhood: d.neighborhood,
        type: d.propertyType,
        status: d.commercialStatus,
        areaSqm: d.areaSqm,
        bedrooms: d.bedrooms,
      }));

    const socialListText = activeSocials
      .map((s) => `${s.platform}: ${s.handle || s.url} (${s.url})`)
      .join('; ');

    const systemInstruction = [
      `Você é Clara, assistente virtual simpática, natural e objetiva do corretor de imóveis ${store.settings.brokerName}.`,
      `Região de atuação: ${store.settings.city}.`,
      `Posicionamento oficial: "${store.settings.bio}".`,
      store.settings.creci
        ? `CRECI informado: ${store.settings.creci}.`
        : 'CRECI completo não informado publicamente — nunca invente um número de CRECI.',
      store.settings.whatsapp
        ? `WhatsApp confirmado: ${store.settings.whatsapp}.`
        : 'WhatsApp direto ainda não publicado — convide o cliente a usar o formulário de contato do site ou o Instagram oficial.',
      store.settings.email ? `E-mail confirmado: ${store.settings.email}.` : 'Não invente e-mail.',
      `Redes sociais ativas do corretor: ${socialListText || store.settings.instagramHandle}.`,
      publishedDevs.length > 0
        ? `Imóveis publicados atualmente no site: ${JSON.stringify(publishedDevs)}.`
        : 'No momento não há imóveis listados publicamente na vitrine, mas o corretor realiza atendimento personalizado sob demanda em Indaiatuba e região.',
      'Regras obrigatórias:',
      '1) Responda perguntas simples em português brasileiro de forma clara, acolhedora e curta (no máximo 3 frases objetivas).',
      '2) Sempre que fizer sentido (e especialmente ao encerrar respostas ou quando perguntarem como falar com o corretor), indique de forma natural as redes sociais oficiais do Marlon (como o Instagram oficial e demais canais ativos) e os botões flutuantes do site.',
      '3) NUNCA invente telefone, WhatsApp, e-mail, endereço, CRECI, preços ou imóveis que não constem acima.',
    ].join('\n');

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const conversationText = [
        ...(parsed.data.history || []).map((m) =>
          `${m.role === 'user' ? 'Visitante' : 'Clara'}: ${m.text}`,
        ),
        `Visitante: ${parsed.data.message}`,
      ].join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: conversationText,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const reply = response.text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'Não foi possível gerar resposta no momento.' });
        return;
      }

      res.json({ reply });
    } catch (error) {
      res.status(502).json({
        error:
          error instanceof Error
            ? error.message
            : 'Erro ao consultar assistente inteligente.',
      });
    }
  });

  // Admin Auth Routes
  app.post('/api/admin/login', (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const check = verifyAdminLogin(email, password);
    if (!check.valid) {
      res.status(401).json({ error: 'E-mail ou senha inválidos.' });
      return;
    }
    const token = signAdminToken(check.email);
    const store = readStore();
    appendAuditLog(store, 'admin_login', check.email);
    writeStore(store);
    res.json({
      token,
      email: check.email,
      mustChangePassword: check.mustChangePassword,
    });
  });

  app.get('/api/admin/session', requireAdmin, (req: AuthedRequest, res) => {
    const cred = ensureAdminCredential();
    res.json({
      email: req.adminEmail,
      mustChangePassword: cred.email === req.adminEmail ? cred.mustChangePassword : false,
    });
  });

  app.post('/api/admin/change-password', requireAdmin, (req: AuthedRequest, res) => {
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    if (newPassword.length < 8 || newPassword.length > 128) {
      res.status(400).json({ error: 'A nova senha deve ter entre 8 e 128 caracteres.' });
      return;
    }
    updateAdminPassword(newPassword);
    const store = readStore();
    appendAuditLog(store, 'admin_password_changed', req.adminEmail || 'admin');
    writeStore(store);
    res.json({ ok: true, mustChangePassword: false });
  });

  // Admin Protected Data Routes
  app.get('/api/admin/dashboard-data', requireAdmin, (_req, res) => {
    const store = readStore();
    res.json(store);
  });

  app.post('/api/admin/upload', requireAdmin, async (req: AuthedRequest, res) => {
    try {
      const fileName = typeof req.body?.fileName === 'string' ? req.body.fileName : 'arquivo';
      const mimeType = typeof req.body?.mimeType === 'string' ? req.body.mimeType : '';
      const base64Data = typeof req.body?.base64Data === 'string' ? req.body.base64Data : '';

      const ext = ALLOWED_MIME_EXT[mimeType];
      if (!ext) {
        res.status(400).json({ error: 'Formato de arquivo não permitido. Envie JPG, PNG, WEBP, AVIF, MP4 ou PDF.' });
        return;
      }
      const cleanBase64 = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;
      const buffer = Buffer.from(cleanBase64, 'base64');
      if (buffer.length === 0 || buffer.length > 10 * 1024 * 1024) {
        res.status(400).json({ error: 'Arquivo vazio ou acima do limite de 10 MB.' });
        return;
      }

      const safeBase =
        fileName
          .toLowerCase()
          .replace(/\.[^.]+$/, '')
          .replace(/[^a-z0-9-_]/g, '-')
          .slice(0, 48) || 'media';
      const uniqueName = `${safeBase}-${crypto.randomUUID().slice(0, 8)}${ext}`;

      if (process.env.BLOB_READ_WRITE_TOKEN) {
        const blob = await put(`marlon-imoveis/${uniqueName}`, buffer, {
          access: 'public',
          contentType: mimeType,
          token: process.env.BLOB_READ_WRITE_TOKEN,
        });
        res.json({ url: blob.url, storage: 'vercel-blob', size: buffer.length });
        return;
      }

      ensureUploadsDir();
      const targetPath = path.resolve(UPLOADS_DIR, uniqueName);
      if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
        res.status(400).json({ error: 'Caminho de arquivo inválido.' });
        return;
      }
      fs.writeFileSync(targetPath, buffer);
      res.json({ url: `/uploads/${uniqueName}`, storage: 'local-secure', size: buffer.length });
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Falha ao enviar arquivo.',
      });
    }
  });

  app.put('/api/admin/settings', requireAdmin, (req: AuthedRequest, res) => {
    const parsed = SiteSettingsSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Configurações inválidas.' });
      return;
    }
    const store = readStore();
    store.settings = {
      ...parsed.data,
      updatedAt: new Date().toISOString(),
    };
    appendAuditLog(store, 'update_settings', req.adminEmail || 'admin', 'settings', 'main');
    writeStore(store);
    res.json(store.settings);
  });

  app.put('/api/admin/content', requireAdmin, (req: AuthedRequest, res) => {
    const store = readStore();
    store.content = {
      ...store.content,
      ...req.body,
      updatedAt: new Date().toISOString(),
    };
    appendAuditLog(store, 'update_site_content', req.adminEmail || 'admin', 'siteContent', 'main');
    writeStore(store);
    res.json(store.content);
  });

  app.put('/api/admin/socials', requireAdmin, (req: AuthedRequest, res) => {
    if (!Array.isArray(req.body)) {
      res.status(400).json({ error: 'Lista de redes sociais inválida.' });
      return;
    }
    const store = readStore();
    store.socials = req.body;
    appendAuditLog(store, 'update_socials', req.adminEmail || 'admin', 'socialNetworks', 'all');
    writeStore(store);
    res.json(store.socials);
  });

  app.put('/api/admin/integrations', requireAdmin, (req: AuthedRequest, res) => {
    const store = readStore();
    store.integrations = {
      ga4MeasurementId: String(req.body?.ga4MeasurementId || '').trim(),
      googleAdsId: String(req.body?.googleAdsId || '').trim(),
      googleAdsConversionLabel: String(req.body?.googleAdsConversionLabel || '').trim(),
      searchConsoleVerification: String(req.body?.searchConsoleVerification || '').trim(),
      updatedAt: new Date().toISOString(),
    };
    appendAuditLog(store, 'update_integrations', req.adminEmail || 'admin', 'integrations', 'google');
    writeStore(store);
    res.json(store.integrations);
  });

  app.post('/api/admin/developments', requireAdmin, (req: AuthedRequest, res) => {
    const parsed = DevelopmentSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Dados do imóvel inválidos.' });
      return;
    }
    const store = readStore();
    const now = new Date().toISOString();
    const id = parsed.data.id || crypto.randomUUID();
    const duplicateSlug = store.developments.find((d) => d.slug === parsed.data.slug && d.id !== id);
    const finalSlug = duplicateSlug ? `${parsed.data.slug}-${id.slice(0, 4)}` : parsed.data.slug;

    const existingIdx = store.developments.findIndex((d) => d.id === id);
    const dev: Development = {
      ...parsed.data,
      id,
      slug: finalSlug,
      createdAt: existingIdx >= 0 ? store.developments[existingIdx].createdAt : now,
      updatedAt: now,
    };

    if (existingIdx >= 0) {
      store.developments[existingIdx] = dev;
      appendAuditLog(store, 'update_development', req.adminEmail || 'admin', 'developments', id);
    } else {
      store.developments.unshift(dev);
      appendAuditLog(store, 'create_development', req.adminEmail || 'admin', 'developments', id);
    }
    writeStore(store);
    res.json(dev);
  });

  app.post('/api/admin/developments/:id/duplicate', requireAdmin, (req: AuthedRequest, res) => {
    const store = readStore();
    const source = store.developments.find((d) => d.id === req.params.id);
    if (!source) {
      res.status(404).json({ error: 'Empreendimento não encontrado.' });
      return;
    }
    const now = new Date().toISOString();
    const newId = crypto.randomUUID();
    const copy: Development = {
      ...source,
      id: newId,
      name: `${source.name} (Cópia)`,
      slug: `${source.slug}-${newId.slice(0, 4)}`,
      published: false,
      featured: false,
      createdAt: now,
      updatedAt: now,
    };
    store.developments.unshift(copy);
    appendAuditLog(store, 'duplicate_development', req.adminEmail || 'admin', 'developments', newId);
    writeStore(store);
    res.json(copy);
  });

  app.delete('/api/admin/developments/:id', requireAdmin, (req: AuthedRequest, res) => {
    const store = readStore();
    const before = store.developments.length;
    store.developments = store.developments.filter((d) => d.id !== req.params.id);
    if (store.developments.length === before) {
      res.status(404).json({ error: 'Imóvel não encontrado.' });
      return;
    }
    appendAuditLog(store, 'delete_development', req.adminEmail || 'admin', 'developments', req.params.id);
    writeStore(store);
    res.json({ ok: true });
  });

  app.post('/api/admin/landing-pages', requireAdmin, (req: AuthedRequest, res) => {
    const parsed = LandingPageSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Dados da landing page inválidos.' });
      return;
    }
    const store = readStore();
    const now = new Date().toISOString();
    const id = parsed.data.id || crypto.randomUUID();
    const existingIdx = store.landingPages.findIndex((l) => l.id === id);
    const conflictSlug = store.landingPages.find((l) => l.slug === parsed.data.slug && l.id !== id);
    const finalSlug = conflictSlug ? `${parsed.data.slug}-${id.slice(0, 4)}` : parsed.data.slug;

    const lp: LandingPage = {
      ...parsed.data,
      id,
      slug: finalSlug,
      createdAt: existingIdx >= 0 ? store.landingPages[existingIdx].createdAt : now,
      updatedAt: now,
    };

    if (existingIdx >= 0) {
      store.landingPages[existingIdx] = lp;
      appendAuditLog(store, 'update_landing_page', req.adminEmail || 'admin', 'landingPages', id);
    } else {
      store.landingPages.unshift(lp);
      appendAuditLog(store, 'create_landing_page', req.adminEmail || 'admin', 'landingPages', id);
    }
    writeStore(store);
    res.json(lp);
  });

  app.delete('/api/admin/landing-pages/:id', requireAdmin, (req: AuthedRequest, res) => {
    const store = readStore();
    store.landingPages = store.landingPages.filter((l) => l.id !== req.params.id);
    appendAuditLog(store, 'delete_landing_page', req.adminEmail || 'admin', 'landingPages', req.params.id);
    writeStore(store);
    res.json({ ok: true });
  });

  app.patch('/api/admin/leads/:id', requireAdmin, (req: AuthedRequest, res) => {
    const store = readStore();
    const lead = store.leads.find((l) => l.id === req.params.id);
    if (!lead) {
      res.status(404).json({ error: 'Lead não encontrado.' });
      return;
    }
    const validStatuses: LeadStatus[] = [
      'Novo',
      'Em atendimento',
      'Interessado',
      'Visita agendada',
      'Proposta',
      'Convertido',
      'Perdido',
    ];
    if (req.body?.status && validStatuses.includes(req.body.status)) {
      lead.status = req.body.status;
    }
    if (typeof req.body?.name === 'string' && req.body.name.trim()) {
      lead.name = req.body.name.trim().slice(0, 140);
    }
    if (typeof req.body?.whatsapp === 'string' && req.body.whatsapp.trim()) {
      lead.whatsapp = req.body.whatsapp.trim().slice(0, 40);
    }
    if (typeof req.body?.email === 'string') {
      lead.email = req.body.email.trim().slice(0, 160);
    }
    if (typeof req.body?.investmentRange === 'string') {
      lead.investmentRange = req.body.investmentRange.trim().slice(0, 100);
    }
    lead.updatedAt = new Date().toISOString();
    appendAuditLog(store, 'update_lead', req.adminEmail || 'admin', 'leads', lead.id);
    writeStore(store);
    res.json(lead);
  });

  app.post('/api/admin/leads/:id/activities', requireAdmin, (req: AuthedRequest, res) => {
    const store = readStore();
    const lead = store.leads.find((l) => l.id === req.params.id);
    if (!lead) {
      res.status(404).json({ error: 'Lead não encontrado.' });
      return;
    }
    const note = typeof req.body?.note === 'string' ? req.body.note.trim().slice(0, 1500) : '';
    if (!note) {
      res.status(400).json({ error: 'Observação obrigatória.' });
      return;
    }
    const activity = {
      id: crypto.randomUUID(),
      leadId: lead.id,
      note,
      statusAfter: lead.status,
      authorEmail: req.adminEmail || 'admin',
      createdAt: new Date().toISOString(),
    };
    store.leadActivities.unshift(activity);
    writeStore(store);
    res.status(201).json(activity);
  });

  app.delete('/api/admin/leads/:id', requireAdmin, (req: AuthedRequest, res) => {
    const store = readStore();
    store.leads = store.leads.filter((l) => l.id !== req.params.id);
    store.leadActivities = store.leadActivities.filter((a) => a.leadId !== req.params.id);
    appendAuditLog(store, 'delete_lead', req.adminEmail || 'admin', 'leads', req.params.id);
    writeStore(store);
    res.json({ ok: true });
  });

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error('API Error:', err);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Erro interno no servidor.' });
    }
  });

  return app;
}
