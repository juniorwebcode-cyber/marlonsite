import { z } from 'zod';

export const slugPattern = /^[a-z0-9-]+$/;
export const idPattern = /^[a-zA-Z0-9_-]+$/;
export const hexPattern = /^#[0-9a-fA-F]{3,8}$/;

export const LeadSubmissionSchema = z.object({
  name: z.string().trim().min(2, 'Informe seu nome completo').max(140),
  whatsapp: z.string().trim().min(8, 'Informe um WhatsApp válido').max(40),
  email: z
    .string()
    .trim()
    .max(160)
    .refine((v) => v === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'E-mail inválido')
    .optional()
    .default(''),
  developmentId: z.string().max(128).optional().default(''),
  developmentName: z.string().max(180).optional().default(''),
  investmentRange: z.string().max(100).optional().default(''),
  message: z.string().trim().max(2000).optional().default(''),
  sourcePage: z.string().max(240).default('/'),
  campaign: z.string().max(120).optional().default(''),
  trafficOrigin: z.string().max(120).optional().default('Direto'),
  lgpdConsent: z.literal(true, {
    message: 'É necessário concordar com a Política de Privacidade (LGPD).',
  }),
  websiteTrap: z.string().max(100).optional().default(''),
});

export const DevelopmentSchema = z.object({
  id: z.string().regex(idPattern).max(128).optional(),
  slug: z.string().trim().min(2).max(140).regex(slugPattern, 'Slug deve conter apenas letras minúsculas, números e hífen'),
  name: z.string().trim().min(2).max(160),
  description: z.string().max(6000).default(''),
  developerName: z.string().max(140).optional().default(''),
  city: z.string().trim().min(2).max(100),
  neighborhood: z.string().max(120).optional().default(''),
  address: z.string().max(240).optional().default(''),
  price: z.number().nonnegative().optional(),
  showPrice: z.boolean().default(false),
  propertyType: z.enum([
    'Casa em Condomínio',
    'Apartamento',
    'Cobertura',
    'Terreno / Lote',
    'Comercial',
    'Lançamento',
    'Alto Padrão',
  ]),
  commercialStatus: z.enum([
    'Disponível',
    'Lançamento',
    'Em Construção',
    'Pronto para Morar',
    'Oportunidade Exclusiva',
    'Vendido',
  ]),
  areaSqm: z.number().nonnegative().optional(),
  bedrooms: z.number().int().nonnegative().optional(),
  suites: z.number().int().nonnegative().optional(),
  bathrooms: z.number().int().nonnegative().optional(),
  parkingSpaces: z.number().int().nonnegative().optional(),
  deliveryForecast: z.string().max(80).optional().default(''),
  coverImageUrl: z.string().max(500).optional().default(''),
  galleryUrls: z.array(z.string().max(500)).max(30).default([]),
  floorPlans: z
    .array(
      z.object({
        id: z.string().max(80),
        title: z.string().max(120),
        areaSqm: z.number().nonnegative().optional(),
        imageUrl: z.string().max(500),
      }),
    )
    .max(15)
    .default([]),
  videoUrl: z.string().max(500).optional().default(''),
  highlights: z.array(z.string().max(160)).max(25).default([]),
  leisureItems: z.array(z.string().max(160)).max(25).default([]),
  typologies: z.array(z.string().max(160)).max(15).default([]),
  published: z.boolean().default(false),
  featured: z.boolean().default(false),
  displayOrder: z.number().int().default(0),
  seoTitle: z.string().max(140).optional().default(''),
  seoDescription: z.string().max(320).optional().default(''),
});

export const LandingPageSchema = z.object({
  id: z.string().regex(idPattern).max(128).optional(),
  developmentId: z.string().regex(idPattern).max(128),
  slug: z.string().trim().min(2).max(140).regex(slugPattern, 'Slug inválido'),
  template: z.enum(['luxo', 'moderno', 'lancamento', 'familiar', 'investimento', 'comercial']),
  headline: z.string().trim().min(2).max(220),
  subheadline: z.string().max(600).default(''),
  ctaText: z.string().max(80).default('Solicitar Apresentação Privada'),
  heroImageUrl: z.string().max(500).optional().default(''),
  highlights: z.array(z.string().max(160)).max(12).default([]),
  showPriceSection: z.boolean().default(true),
  showGallerySection: z.boolean().default(true),
  showFloorPlansSection: z.boolean().default(true),
  published: z.boolean().default(false),
  seoTitle: z.string().max(140).optional().default(''),
  seoDescription: z.string().max(320).optional().default(''),
});

export const SiteSettingsSchema = z.object({
  brokerName: z.string().trim().min(2).max(120),
  displayName: z.string().trim().min(2).max(120),
  instagramHandle: z.string().max(80).default('@marlongomesrodrigues.corretor'),
  creci: z.string().max(60).default(''),
  city: z.string().trim().min(2).max(120),
  bio: z.string().max(1000).default(''),
  profilePhotoUrl: z.string().max(500).default(''),
  logoUrl: z.string().max(500).default(''),
  faviconUrl: z.string().max(500).default(''),
  phone: z.string().max(40).default(''),
  whatsapp: z.string().max(40).default(''),
  email: z.string().max(160).default(''),
  address: z.string().max(240).default(''),
  primaryColor: z.string().regex(hexPattern).max(20).default('#14171C'),
  accentColor: z.string().regex(hexPattern).max(20).default('#B48A4E'),
  canvasColor: z.string().regex(hexPattern).max(20).default('#FAFAF9'),
  fontDisplay: z.string().max(60).default('Cormorant Garamond'),
  fontBody: z.string().max(60).default('Plus Jakarta Sans'),
  seoTitle: z.string().max(140).default(''),
  seoDescription: z.string().max(320).default(''),
  lgpdCompany: z.string().max(160).default(''),
  lgpdText: z.string().max(2000).default(''),
});

export const AnalyticsEventSchema = z.object({
  eventType: z.enum([
    'page_view',
    'property_view',
    'landing_view',
    'whatsapp_click',
    'share_click',
    'lead_submit',
  ]),
  path: z.string().min(1).max(240),
  developmentId: z.string().max(128).optional().default(''),
  landingSlug: z.string().max(140).optional().default(''),
  referrer: z.string().max(300).optional().default(''),
});
