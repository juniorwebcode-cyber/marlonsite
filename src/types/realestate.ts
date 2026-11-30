export type PropertyType =
  | 'Casa em Condomínio'
  | 'Apartamento'
  | 'Cobertura'
  | 'Terreno / Lote'
  | 'Comercial'
  | 'Lançamento'
  | 'Alto Padrão';

export type CommercialStatus =
  | 'Disponível'
  | 'Lançamento'
  | 'Em Construção'
  | 'Pronto para Morar'
  | 'Oportunidade Exclusiva'
  | 'Vendido';

export type LandingTemplateId =
  | 'luxo'
  | 'moderno'
  | 'lancamento'
  | 'familiar'
  | 'investimento'
  | 'comercial';

export type LeadStatus =
  | 'Novo'
  | 'Em atendimento'
  | 'Interessado'
  | 'Visita agendada'
  | 'Proposta'
  | 'Convertido'
  | 'Perdido';

export type SocialPlatform =
  | 'instagram'
  | 'facebook'
  | 'tiktok'
  | 'youtube'
  | 'linkedin'
  | 'whatsapp'
  | 'x'
  | 'pinterest';

export interface FloorPlan {
  id: string;
  title: string;
  areaSqm?: number;
  imageUrl: string;
}

export interface Development {
  id: string;
  slug: string;
  name: string;
  description: string;
  developerName?: string;
  city: string;
  neighborhood?: string;
  address?: string;
  price?: number;
  showPrice: boolean;
  propertyType: PropertyType;
  commercialStatus: CommercialStatus;
  areaSqm?: number;
  bedrooms?: number;
  suites?: number;
  bathrooms?: number;
  parkingSpaces?: number;
  deliveryForecast?: string;
  coverImageUrl?: string;
  galleryUrls: string[];
  floorPlans: FloorPlan[];
  videoUrl?: string;
  highlights: string[];
  leisureItems: string[];
  typologies: string[];
  published: boolean;
  featured: boolean;
  displayOrder: number;
  seoTitle?: string;
  seoDescription?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LandingPage {
  id: string;
  developmentId: string;
  slug: string;
  template: LandingTemplateId;
  headline: string;
  subheadline: string;
  ctaText: string;
  heroImageUrl?: string;
  highlights: string[];
  showPriceSection: boolean;
  showGallerySection: boolean;
  showFloorPlansSection: boolean;
  published: boolean;
  seoTitle?: string;
  seoDescription?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Lead {
  id: string;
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
  status: LeadStatus;
  lgpdConsent: boolean;
  consentTimestamp: string;
  createdAt: string;
  updatedAt: string;
}

export interface LeadActivity {
  id: string;
  leadId: string;
  note: string;
  statusAfter?: LeadStatus;
  authorEmail: string;
  createdAt: string;
}

export interface SiteSettings {
  brokerName: string;
  displayName: string;
  instagramHandle: string;
  creci: string;
  city: string;
  bio: string;
  profilePhotoUrl: string;
  logoUrl: string;
  faviconUrl: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  primaryColor: string;
  accentColor: string;
  canvasColor: string;
  fontDisplay: string;
  fontBody: string;
  seoTitle: string;
  seoDescription: string;
  lgpdCompany: string;
  lgpdText: string;
  updatedAt: string;
}

export interface HomeSectionConfig {
  id:
    | 'hero'
    | 'search'
    | 'featured'
    | 'launches'
    | 'opportunities'
    | 'about'
    | 'differentials'
    | 'regions'
    | 'gallery'
    | 'testimonials'
    | 'cta'
    | 'contact';
  label: string;
  enabled: boolean;
  order: number;
  title?: string;
  subtitle?: string;
}

export interface TestimonialItem {
  id: string;
  authorName: string;
  authorRole: string;
  quote: string;
  authorized: boolean;
}

export interface SiteContent {
  heroEyebrow: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroImageUrl: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  aboutTitle: string;
  aboutBody: string;
  aboutImageUrl: string;
  regionTitle: string;
  regionDescription: string;
  regionImageUrl: string;
  ctaTitle: string;
  ctaSubtitle: string;
  footerCopyright: string;
  sectionsOrder: HomeSectionConfig[];
  testimonials: TestimonialItem[];
  differentials: { number: string; title: string; description: string }[];
  regionsList: { name: string; summary: string }[];
  institutionalGallery: { url: string; caption: string }[];
  updatedAt: string;
}

export interface SocialNetwork {
  id: string;
  platform: SocialPlatform;
  url: string;
  handle: string;
  active: boolean;
}

export interface IntegrationConfig {
  ga4MeasurementId: string;
  googleAdsId: string;
  googleAdsConversionLabel: string;
  searchConsoleVerification: string;
  updatedAt: string;
}

export type AnalyticsEventType =
  | 'page_view'
  | 'property_view'
  | 'landing_view'
  | 'whatsapp_click'
  | 'share_click'
  | 'lead_submit';

export interface AnalyticsEvent {
  id: string;
  eventType: AnalyticsEventType;
  path: string;
  developmentId?: string;
  landingSlug?: string;
  referrer?: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  action: string;
  targetCollection?: string;
  targetId?: string;
  actorEmail: string;
  createdAt: string;
}

export interface PublicBootstrapData {
  settings: SiteSettings;
  content: SiteContent;
  developments: Development[];
  landingPages: LandingPage[];
  socials: SocialNetwork[];
  integrations: IntegrationConfig;
}
