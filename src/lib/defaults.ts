import type {
  IntegrationConfig,
  SiteContent,
  SiteSettings,
  SocialNetwork,
} from '../types/realestate.ts';

export const INSTITUTIONAL_IMAGES = {
  hero: '/src/assets/images/hero_indaiatuba_residence_1796038019027.jpg',
  about: '/src/assets/images/about_advisory_office_1796038018065.jpg',
  region: '/src/assets/images/region_indaiatuba_park_1796038019026.jpg',
  pavilion: '/src/assets/images/showcase_architecture_pavilion_1796038018217.jpg',
  interior: '/src/assets/images/landing_luxury_interior_1796038019548.jpg',
  logo: '/src/assets/images/marlon_rodrigues_logo_1796039580035.jpg',
};

export const DEFAULT_SETTINGS: SiteSettings = {
  brokerName: 'Marlon Gomes Rodrigues',
  displayName: 'Corretor de Imóveis - Marlon Rodrigues',
  instagramHandle: '@marlongomesrodrigues.corretor',
  creci: '',
  city: 'Indaiatuba – São Paulo e região',
  bio: 'Auxiliando você a encontrar o imóvel que melhor atende suas necessidades!',
  profilePhotoUrl: '',
  logoUrl: INSTITUTIONAL_IMAGES.logo,
  faviconUrl: INSTITUTIONAL_IMAGES.logo,
  phone: '',
  whatsapp: '',
  email: '',
  address: '',
  primaryColor: '#11100E',
  accentColor: '#9D7843',
  canvasColor: '#F5F2EB',
  fontDisplay: 'Cormorant Garamond',
  fontBody: 'Plus Jakarta Sans',
  seoTitle: 'Marlon Rodrigues — Corretor de Imóveis em Indaiatuba',
  seoDescription:
    'Auxiliando você a encontrar o imóvel que melhor atende suas necessidades em Indaiatuba e região. Assessoria imobiliária personalizada com Marlon Gomes Rodrigues.',
  lgpdCompany: 'Marlon Gomes Rodrigues — Assessoria Imobiliária',
  lgpdText:
    'Seus dados são utilizados exclusivamente para atendimento imobiliário personalizado e contato sobre imóveis de seu interesse, em conformidade com a Lei Geral de Proteção de Dados (LGPD — Lei nº 13.709/2018). Você pode solicitar alteração ou exclusão a qualquer momento.',
  updatedAt: new Date().toISOString(),
};

export const DEFAULT_CONTENT: SiteContent = {
  heroEyebrow: 'Indaiatuba – São Paulo e Região',
  heroHeadline: 'Auxiliando você a encontrar o imóvel que melhor atende suas necessidades.',
  heroSubheadline:
    'Assessoria imobiliária direta, criteriosa e orientada a solução com Marlon Gomes Rodrigues. Seleção de residências, condomínios fechados e lançamentos em Indaiatuba.',
  heroImageUrl: INSTITUTIONAL_IMAGES.hero,
  heroPrimaryCta: 'Explorar Imóveis',
  heroSecondaryCta: 'Falar com o Corretor',
  aboutTitle: 'Atendimento consultivo com foco no que realmente faz sentido para você.',
  aboutBody:
    'Atuando em Indaiatuba e região, Marlon Gomes Rodrigues conduz cada etapa da jornada de compra ou venda com escuta ativa, transparência documental e seleção assertiva de imóveis. Em vez de volume sem critério, cada visita e cada oportunidade é filtrada pelo perfil real da sua família ou estratégia patrimonial.',
  aboutImageUrl: INSTITUTIONAL_IMAGES.about,
  regionTitle: 'Indaiatuba e Região: qualidade de vida, segurança e valorização contínua.',
  regionDescription:
    'Reconhecida nacionalmente pelo planejamento urbano, áreas verdes preservadas ao redor do Parque Ecológico e fácil acesso ao Aeroporto Internacional de Viracopos e às rodovias Bandeirantes e Anhanguera, Indaiatuba reúne condomínios horizontais de referência, infraestrutura completa e sólido potencial de valorização.',
  regionImageUrl: INSTITUTIONAL_IMAGES.region,
  ctaTitle: 'Pronto para dar o próximo passo com segurança?',
  ctaSubtitle:
    'Compartilhe seu perfil de busca ou agende um atendimento direto para receber opções alinhadas às suas necessidades em Indaiatuba.',
  footerCopyright: '© 2026 Marlon Gomes Rodrigues · Corretor de Imóveis em Indaiatuba',
  sectionsOrder: [
    { id: 'hero', label: 'Banner Principal', enabled: true, order: 1 },
    { id: 'search', label: 'Busca de Imóveis', enabled: true, order: 2 },
    {
      id: 'featured',
      label: 'Empreendimentos em Destaque',
      enabled: true,
      order: 3,
      title: 'Seleção em Destaque',
      subtitle: 'Imóveis e empreendimentos selecionados para quem busca padrão construtivo, localização e liquidez.',
    },
    {
      id: 'launches',
      label: 'Lançamentos Imobiliários',
      enabled: true,
      order: 4,
      title: 'Lançamentos em Indaiatuba',
      subtitle: 'Projetos contemporâneos com condições de incorporação e alto potencial de valorização.',
    },
    {
      id: 'opportunities',
      label: 'Oportunidades Exclusivas',
      enabled: true,
      order: 5,
      title: 'Oportunidades Selecionadas',
      subtitle: 'Condições comerciais diferenciadas e unidades disponíveis para atendimento imediato.',
    },
    { id: 'about', label: 'Sobre o Corretor', enabled: true, order: 6 },
    {
      id: 'differentials',
      label: 'Diferenciais da Assessoria',
      enabled: true,
      order: 7,
      title: 'Como conduzimos sua busca',
      subtitle: 'Processo objetivo do primeiro contato à entrega das chaves.',
    },
    { id: 'regions', label: 'Regiões de Atuação', enabled: true, order: 8 },
    {
      id: 'gallery',
      label: 'Galeria Arquitetônica',
      enabled: true,
      order: 9,
      title: 'Estética, luz natural e arquitetura residencial',
      subtitle: 'Referências construtivas presentes nos condomínios e residências de Indaiatuba.',
    },
    {
      id: 'testimonials',
      label: 'Depoimentos Autorizados',
      enabled: true,
      order: 10,
      title: 'Experiências de clientes atendidos',
      subtitle: 'Relatos reais publicados mediante autorização expressa.',
    },
    { id: 'cta', label: 'Chamada para Atendimento', enabled: true, order: 11 },
    { id: 'contact', label: 'Formulário de Interesse', enabled: true, order: 12 },
  ],
  testimonials: [],
  differentials: [
    {
      number: '01',
      title: 'Diagnóstico preciso de necessidades',
      description:
        'Mapeamento objetivo de localização, planta, mobilidade familiar e faixa de investimento antes de agendar qualquer visita.',
    },
    {
      number: '02',
      title: 'Seleção técnica em Indaiatuba',
      description:
        'Conhecimento local sobre condomínios, construtoras, padrão de acabamento, insolação e histórico de valorização por bairro.',
    },
    {
      number: '03',
      title: 'Negociação transparente e orientada a solução',
      description:
        'Intermediação clara entre comprador e proprietário ou incorporadora, cuidando das etapas contratuais com rigor.',
    },
    {
      number: '04',
      title: 'Atendimento direto com o corretor',
      description:
        'Comunicação ágil, objetiva e sem ruídos — do primeiro contato até a conclusão segura da escritura ou financiamento.',
    },
  ],
  regionsList: [
    {
      name: 'Parque Ecológico & Jardim Paulista',
      summary: 'Acesso imediato ao principal eixo verde de Indaiatuba, serviços e mobilidade urbana.',
    },
    {
      name: 'Helvetia & Colinas de Indaiatuba',
      summary: 'Condomínios horizontais consolidados com amplos lotes e arquitetura contemporânea.',
    },
    {
      name: 'Itaici & Eixo Viracopos',
      summary: 'Alta procura residencial e corporativa com conexão estratégica à capital e região de Campinas.',
    },
    {
      name: 'Jardim Esplanada & Vila Suíça',
      summary: 'Bairros tradicionais valorizados pela tranquilidade residencial e proximidade ao centro.',
    },
  ],
  institutionalGallery: [
    { url: INSTITUTIONAL_IMAGES.hero, caption: 'Arquitetura contemporânea integrada à área externa' },
    { url: INSTITUTIONAL_IMAGES.interior, caption: 'Living com pé-direito duplo e iluminação natural' },
    { url: INSTITUTIONAL_IMAGES.pavilion, caption: 'Pátios privativos com concreto aparente e madeira' },
    { url: INSTITUTIONAL_IMAGES.region, caption: 'Condomínios arborizados em Indaiatuba – SP' },
  ],
  updatedAt: new Date().toISOString(),
};

export const DEFAULT_SOCIALS: SocialNetwork[] = [
  {
    id: 'instagram',
    platform: 'instagram',
    url: 'https://instagram.com/marlongomesrodrigues.corretor',
    handle: '@marlongomesrodrigues.corretor',
    active: true,
  },
  { id: 'whatsapp', platform: 'whatsapp', url: '', handle: '', active: false },
  { id: 'facebook', platform: 'facebook', url: '', handle: '', active: false },
  { id: 'youtube', platform: 'youtube', url: '', handle: '', active: false },
  { id: 'linkedin', platform: 'linkedin', url: '', handle: '', active: false },
  { id: 'tiktok', platform: 'tiktok', url: '', handle: '', active: false },
  { id: 'x', platform: 'x', url: '', handle: '', active: false },
  { id: 'pinterest', platform: 'pinterest', url: '', handle: '', active: false },
];

export const DEFAULT_INTEGRATIONS: IntegrationConfig = {
  ga4MeasurementId: '',
  googleAdsId: '',
  googleAdsConversionLabel: '',
  searchConsoleVerification: '',
  updatedAt: new Date().toISOString(),
};
