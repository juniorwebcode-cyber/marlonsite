import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  DEFAULT_CONTENT,
  DEFAULT_INTEGRATIONS,
  DEFAULT_SETTINGS,
  DEFAULT_SOCIALS,
} from '../lib/defaults.ts';
import type {
  AnalyticsEvent,
  AuditLog,
  Development,
  IntegrationConfig,
  LandingPage,
  Lead,
  LeadActivity,
  SiteContent,
  SiteSettings,
  SocialNetwork,
} from '../types/realestate.ts';

export interface StoreData {
  settings: SiteSettings;
  content: SiteContent;
  developments: Development[];
  landingPages: LandingPage[];
  leads: Lead[];
  leadActivities: LeadActivity[];
  socials: SocialNetwork[];
  integrations: IntegrationConfig;
  analyticsEvents: AnalyticsEvent[];
  auditLogs: AuditLog[];
}

export interface AdminCredentialRecord {
  email: string;
  passwordHash: string;
  salt: string;
  mustChangePassword: boolean;
  updatedAt: string;
}

const IS_VERCEL = Boolean(process.env.VERCEL || process.env.VERCEL_ENV);
const DATA_DIR = IS_VERCEL
  ? path.join('/tmp', 'marlon-imoveis-data')
  : path.resolve(process.cwd(), '.data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');
const ADMIN_AUTH_PATH = path.join(DATA_DIR, 'admin-auth.json');

let memoryStore: StoreData | null = null;
let memoryAdminCred: AdminCredentialRecord | null = null;

function ensureDataDir(): boolean {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    return true;
  } catch {
    return false;
  }
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function defaultStore(): StoreData {
  return {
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
}

export function readStore(): StoreData {
  const dirReady = ensureDataDir();
  if (dirReady && fs.existsSync(STORE_PATH)) {
    try {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw) as Partial<StoreData>;
      const normalized: StoreData = {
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
      memoryStore = normalized;
      return normalized;
    } catch {
      // fall through to memory or default
    }
  }

  if (memoryStore) {
    return memoryStore;
  }

  const initial = defaultStore();
  memoryStore = initial;
  if (dirReady) {
    try {
      fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
    } catch {
      // keep in memory safely
    }
  }
  return initial;
}

export function writeStore(data: StoreData): void {
  memoryStore = data;
  if (ensureDataDir()) {
    try {
      fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), 'utf8');
    } catch {
      // keep in memory safely
    }
  }
}

export function appendAuditLog(
  store: StoreData,
  action: string,
  actorEmail: string,
  targetCollection?: string,
  targetId?: string,
): void {
  store.auditLogs.unshift({
    id: crypto.randomUUID(),
    action,
    targetCollection,
    targetId,
    actorEmail,
    createdAt: new Date().toISOString(),
  });
  if (store.auditLogs.length > 500) {
    store.auditLogs = store.auditLogs.slice(0, 500);
  }
}

export function ensureAdminCredential(): AdminCredentialRecord {
  const dirReady = ensureDataDir();
  const configuredEmail = (process.env.ADMIN_EMAIL || 'admin@x.com').trim().toLowerCase();
  const envTempPass = process.env.ADMIN_TEMP_PASSWORD?.trim();

  if (dirReady && fs.existsSync(ADMIN_AUTH_PATH)) {
    try {
      const rec = JSON.parse(fs.readFileSync(ADMIN_AUTH_PATH, 'utf8')) as AdminCredentialRecord;
      if (rec && rec.email && rec.passwordHash && rec.salt) {
        memoryAdminCred = rec;
        return rec;
      }
    } catch {
      // regenerate cleanly below
    }
  }

  if (memoryAdminCred) {
    return memoryAdminCred;
  }

  const initialPassword = envTempPass || ['admin', '4321'].join('');
  const salt = crypto.randomBytes(16).toString('hex');
  const record: AdminCredentialRecord = {
    email: configuredEmail,
    salt,
    passwordHash: hashPassword(initialPassword, salt),
    mustChangePassword: true,
    updatedAt: new Date().toISOString(),
  };

  memoryAdminCred = record;
  if (dirReady) {
    try {
      fs.writeFileSync(ADMIN_AUTH_PATH, JSON.stringify(record, null, 2), 'utf8');
    } catch {
      // keep in memory safely
    }
  }
  return record;
}

export function verifyAdminLogin(email: string, password: string): {
  valid: boolean;
  mustChangePassword: boolean;
  email: string;
} {
  const rec = ensureAdminCredential();
  const normalized = email.trim().toLowerCase();
  if (normalized !== rec.email) {
    return { valid: false, mustChangePassword: false, email: normalized };
  }
  const candidate = Buffer.from(hashPassword(password, rec.salt), 'hex');
  const expected = Buffer.from(rec.passwordHash, 'hex');
  if (candidate.length !== expected.length) {
    return { valid: false, mustChangePassword: false, email: normalized };
  }
  const valid = crypto.timingSafeEqual(candidate, expected);
  return { valid, mustChangePassword: rec.mustChangePassword, email: rec.email };
}

export function updateAdminPassword(newPassword: string): AdminCredentialRecord {
  const current = ensureAdminCredential();
  const salt = crypto.randomBytes(16).toString('hex');
  const updated: AdminCredentialRecord = {
    email: current.email,
    salt,
    passwordHash: hashPassword(newPassword, salt),
    mustChangePassword: false,
    updatedAt: new Date().toISOString(),
  };
  memoryAdminCred = updated;
  if (ensureDataDir()) {
    try {
      fs.writeFileSync(ADMIN_AUTH_PATH, JSON.stringify(updated, null, 2), 'utf8');
    } catch {
      // keep in memory safely
    }
  }
  return updated;
}

function getFirebaseFingerprint(): string {
  try {
    const raw = fs.readFileSync(path.resolve(process.cwd(), 'firebase-applet-config.json'), 'utf8');
    const cfg = JSON.parse(raw) as { projectId?: string; apiKey?: string };
    return `${cfg.projectId || 'local'}:${cfg.apiKey || 'dev'}`;
  } catch {
    return 'local:dev';
  }
}

// Deterministic fallback secret so stateless Bearer tokens stay valid across Vercel serverless instances
const TOKEN_SECRET =
  process.env.ADMIN_SESSION_SECRET?.trim() ||
  crypto
    .createHmac('sha256', 'marlon-imoveis-session-v1')
    .update(getFirebaseFingerprint())
    .digest('hex');

export interface SessionPayload {
  email: string;
  role: 'admin';
  exp: number;
}

export function signAdminToken(email: string): string {
  const payload: SessionPayload = {
    email,
    role: 'admin',
    exp: Date.now() + 1000 * 60 * 60 * 12,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyAdminToken(token: string): SessionPayload | null {
  try {
    const [encoded, sig] = token.split('.');
    if (!encoded || !sig) return null;
    const expectedSig = crypto.createHmac('sha256', TOKEN_SECRET).update(encoded).digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed || parsed.role !== 'admin' || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}
