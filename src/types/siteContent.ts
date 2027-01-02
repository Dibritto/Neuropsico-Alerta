export type SiteContentSectionKey = 'hero' | 'services' | 'about' | 'values' | 'contact' | 'theme';

export const SITE_CONTENT_SECTIONS: SiteContentSectionKey[] = [
  'hero',
  'services',
  'about',
  'values',
  'contact',
  'theme',
];

export type SectionIconKey =
  | 'activity'
  | 'book-open'
  | 'brain'
  | 'users'
  | 'message-circle'
  | 'lightbulb'
  | 'heart'
  | 'check-circle'
  | 'clock'
  | 'target'
  | 'award'
  | 'sparkles'
  | 'shield'
  | 'star';

export type BrandTone = 'primary' | 'secondary' | 'accent';

export interface HeroMetric {
  value: string;
  label: string;
  tone: BrandTone;
}

export interface HeroFloatingCard {
  title: string;
  subtitle: string;
  icon: SectionIconKey;
  tone: BrandTone;
}

export interface HeroContent {
  badge: string;
  titleStart: string;
  titleHighlight: string;
  description: string;
  metrics: HeroMetric[];
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  mainImage: string;
  mainImageAlt: string;
  bgImage: string;
  floatingCardTop: HeroFloatingCard;
  floatingCardBottom: HeroFloatingCard;
}

export interface ServiceItem {
  icon: SectionIconKey;
  tone: BrandTone;
  titulo: string;
  descricao: string;
  features: string[];
  buttonLabel: string;
}

export interface ServicesContent {
  badge: string;
  titleStart: string;
  titleHighlight: string;
  description: string;
  items: ServiceItem[];
  ctaTitle: string;
  ctaDescription: string;
  ctaButtonLabel: string;
}

export interface AboutStat {
  icon: SectionIconKey;
  tone: BrandTone;
  value: string;
  label: string;
}

export interface AboutContent {
  badge: string;
  titleStart: string;
  titleHighlight: string;
  subtitle: string;
  paragraphs: string[];
  highlights: string[];
  ctaLabel: string;
  stats: AboutStat[];
}

export interface ValueItem {
  icon: SectionIconKey;
  tone: BrandTone;
  titulo: string;
  descricao: string;
}

export interface ValuesContent {
  title: string;
  description: string;
  items: ValueItem[];
}

export interface ContactContent {
  badge: string;
  titleStart: string;
  titleHighlight: string;
  description: string;
  formTitle: string;
  submitLabel: string;
  urgencyTitle: string;
  urgencyDescription: string;
  visitTitle: string;
  visitDescription: string;
  visitMapsLabel: string;
  visitScheduleLabel: string;
}

export interface ThemeSettings {
  primary: string;
  primaryDark: string;
  secondary: string;
  accent: string;
  pageBg: string;
  surfaceBg: string;
  headingText: string;
  bodyText: string;
  footerBg: string;
}

export interface SiteContentMap {
  hero: HeroContent;
  services: ServicesContent;
  about: AboutContent;
  values: ValuesContent;
  contact: ContactContent;
  theme: ThemeSettings;
}

export const ICON_OPTIONS: { key: SectionIconKey; label: string }[] = [
  { key: 'activity', label: 'Atividade / Pulso' },
  { key: 'book-open', label: 'Livro Aberto' },
  { key: 'brain', label: 'Cérebro' },
  { key: 'users', label: 'Pessoas / Família' },
  { key: 'message-circle', label: 'Conversa' },
  { key: 'lightbulb', label: 'Ideia / Cognição' },
  { key: 'heart', label: 'Coração / Cuidado' },
  { key: 'check-circle', label: 'Check / Avaliação' },
  { key: 'clock', label: 'Relógio / Tempo' },
  { key: 'target', label: 'Alvo / Resultado' },
  { key: 'award', label: 'Prêmio / Excelência' },
  { key: 'sparkles', label: 'Destaque' },
  { key: 'shield', label: 'Proteção / Confiança' },
  { key: 'star', label: 'Estrela' },
];

export const TONE_OPTIONS: { key: BrandTone; label: string }[] = [
  { key: 'primary', label: 'Cor Primária' },
  { key: 'secondary', label: 'Cor Secundária' },
  { key: 'accent', label: 'Cor de Destaque' },
];

export const DEFAULT_THEME: ThemeSettings = {
  primary: '#06b6d4',
  primaryDark: '#0891b2',
  secondary: '#10b981',
  accent: '#3b82f6',
  pageBg: '#f8fafc',
  surfaceBg: '#ffffff',
  headingText: '#1e293b',
  bodyText: '#475569',
  footerBg: '#1e293b',
};

export interface ThemePreset {
  id: string;
  name: string;
  description: string;
  colors: ThemeSettings;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'clinical-default',
    name: 'Ciano & Esmeralda',
    description: 'Paleta clínica original equilibrada e luminosa.',
    colors: { ...DEFAULT_THEME },
  },
  {
    id: 'calm-blue',
    name: 'Azul Confiança',
    description: 'Tons de azul médico e celeste que transmitem serenidade.',
    colors: {
      primary: '#0284c7',
      primaryDark: '#0369a1',
      secondary: '#14b8a6',
      accent: '#2563eb',
      pageBg: '#f4f8fc',
      surfaceBg: '#ffffff',
      headingText: '#0f172a',
      bodyText: '#475569',
      footerBg: '#0f172a',
    },
  },
  {
    id: 'welcoming-green',
    name: 'Verde Acolhedor',
    description: 'Inspiração orgânica para cuidado infantil e familiar.',
    colors: {
      primary: '#059669',
      primaryDark: '#047857',
      secondary: '#0d9488',
      accent: '#16a34a',
      pageBg: '#f4fbf8',
      surfaceBg: '#ffffff',
      headingText: '#132a24',
      bodyText: '#475569',
      footerBg: '#132a24',
    },
  },
  {
    id: 'lavender-calm',
    name: 'Lavanda & Íris',
    description: 'Sofisticada e calma, ideal para neuropsicologia.',
    colors: {
      primary: '#6366f1',
      primaryDark: '#4f46e5',
      secondary: '#8b5cf6',
      accent: '#06b6d4',
      pageBg: '#f7f7fc',
      surfaceBg: '#ffffff',
      headingText: '#1e1b4b',
      bodyText: '#475569',
      footerBg: '#1e1b4b',
    },
  },
  {
    id: 'soft-terracotta',
    name: 'Terracota & Sálvia',
    description: 'Aconchegante e humanizada com contraste editorial.',
    colors: {
      primary: '#c26d4a',
      primaryDark: '#a55636',
      secondary: '#4d7c6f',
      accent: '#d97706',
      pageBg: '#faf7f4',
      surfaceBg: '#ffffff',
      headingText: '#2c221e',
      bodyText: '#57534e',
      footerBg: '#2c221e',
    },
  },
];

export const DEFAULT_SITE_CONTENT: SiteContentMap = {
  hero: {
    badge: 'Cuidado especializado para o desenvolvimento',
    titleStart: 'Transformando vidas através da',
    titleHighlight: 'Neuropsicopedagogia',
    description:
      'Oferecemos avaliação e tratamento especializado para dificuldades de aprendizagem, TDAH, dislexia e outros desafios neurológicos que afetam o desenvolvimento cognitivo.',
    metrics: [
      { value: '500+', label: 'Pacientes atendidos', tone: 'primary' },
      { value: '95%', label: 'Taxa de melhoria', tone: 'secondary' },
      { value: '10+', label: 'Anos de experiência', tone: 'accent' },
    ],
    primaryCtaLabel: 'Agendar Avaliação',
    secondaryCtaLabel: 'Saiba mais sobre nossos serviços',
    mainImage:
      'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=2070&auto=format&fit=crop',
    mainImageAlt: 'Criança em consulta',
    bgImage:
      'https://images.unsplash.com/photo-1587654780291-39c9404d746b?q=80&w=2070&auto=format&fit=crop',
    floatingCardTop: {
      title: 'Avaliação Completa',
      subtitle: 'Diagnóstico preciso',
      icon: 'check-circle',
      tone: 'secondary',
    },
    floatingCardBottom: {
      title: 'Tratamento Humanizado',
      subtitle: 'Cuidado individualizado',
      icon: 'heart',
      tone: 'accent',
    },
  },
  services: {
    badge: 'Nossos Serviços',
    titleStart: 'Soluções especializadas para',
    titleHighlight: 'cada necessidade',
    description:
      'Oferecemos uma gama completa de serviços neuropsicopedagógicos com abordagem personalizada e baseada em evidências científicas.',
    items: [
      {
        icon: 'activity',
        tone: 'accent',
        titulo: 'Avaliação Neuropsicopedagógica',
        descricao:
          'Diagnóstico completo para identificar dificuldades de aprendizagem e desenvolvimento cognitivo.',
        features: ['Testes especializados', 'Relatório detalhado', 'Plano de intervenção'],
        buttonLabel: 'Saiba mais',
      },
      {
        icon: 'book-open',
        tone: 'secondary',
        titulo: 'Tratamento de Dislexia',
        descricao:
          'Acompanhamento especializado para crianças e adolescentes com dificuldades de leitura e escrita.',
        features: ['Métodos comprovados', 'Acompanhamento familiar', 'Relatórios de progresso'],
        buttonLabel: 'Saiba mais',
      },
      {
        icon: 'brain',
        tone: 'primary',
        titulo: 'Suporte para TDAH',
        descricao:
          'Estratégias e técnicas para melhorar a atenção, concentração e controle da hiperatividade.',
        features: ['Técnicas comportamentais', 'Orientação escolar', 'Apoio familiar'],
        buttonLabel: 'Saiba mais',
      },
      {
        icon: 'users',
        tone: 'secondary',
        titulo: 'Orientação Familiar',
        descricao:
          'Consultoria especializada para famílias lidarem com desafios de aprendizagem em casa.',
        features: ['Sessões familiares', 'Estratégias práticas', 'Suporte contínuo'],
        buttonLabel: 'Saiba mais',
      },
      {
        icon: 'message-circle',
        tone: 'accent',
        titulo: 'Terapia Individual',
        descricao:
          'Sessões personalizadas focadas nas necessidades específicas de cada paciente.',
        features: ['Atendimento individual', 'Plano personalizado', 'Flexibilidade de horários'],
        buttonLabel: 'Saiba mais',
      },
      {
        icon: 'lightbulb',
        tone: 'primary',
        titulo: 'Desenvolvimento Cognitivo',
        descricao:
          'Programas para estimular e desenvolver habilidades cognitivas essenciais para o aprendizado.',
        features: ['Exercícios cognitivos', 'Jogos educativos', 'Monitoramento constante'],
        buttonLabel: 'Saiba mais',
      },
    ],
    ctaTitle: 'Não encontrou o que procura?',
    ctaDescription:
      'Entre em contato conosco para discutir suas necessidades específicas. Oferecemos consultas personalizadas.',
    ctaButtonLabel: 'Fale conosco',
  },
  about: {
    badge: 'Sobre a Clínica',
    titleStart: 'Dedicados ao',
    titleHighlight: 'desenvolvimento humano',
    subtitle: 'Uma jornada de transformação através da neurociência',
    paragraphs: [
      'Nossa clínica nasceu do sonho de oferecer cuidado especializado para crianças e adolescentes com dificuldades de aprendizagem. Combinamos conhecimento científico avançado com uma abordagem humana e acolhedora.',
      'Acreditamos que cada mente é única e merece uma abordagem personalizada. Nosso compromisso é desenvolver o potencial máximo de cada paciente, proporcionando ferramentas para uma vida mais plena e autônoma.',
    ],
    highlights: [
      'Equipe multidisciplinar qualificada',
      'Métodos baseados em evidências científicas',
      'Ambiente acolhedor e estimulante',
      'Acompanhamento personalizado',
      'Suporte integral à família',
    ],
    ctaLabel: 'Fale com um especialista',
    stats: [
      { icon: 'users', tone: 'accent', value: '500+', label: 'Pacientes atendidos' },
      { icon: 'clock', tone: 'primary', value: '10+', label: 'Anos de experiência' },
      { icon: 'target', tone: 'secondary', value: '95%', label: 'Taxa de melhoria' },
      { icon: 'award', tone: 'accent', value: '50+', label: 'Cursos e certificações' },
    ],
  },
  values: {
    title: 'Nossos Valores',
    description: 'Princípios que norteiam nosso trabalho e garantem a qualidade do atendimento',
    items: [
      {
        icon: 'award',
        tone: 'accent',
        titulo: 'Excelência Científica',
        descricao: 'Baseamos nossos tratamentos em evidências científicas e métodos comprovados.',
      },
      {
        icon: 'heart',
        tone: 'primary',
        titulo: 'Cuidado Humanizado',
        descricao: 'Cada paciente recebe atenção personalizada respeitando suas particularidades.',
      },
      {
        icon: 'target',
        tone: 'secondary',
        titulo: 'Abordagem Integral',
        descricao: 'Tratamos não apenas os sintomas, mas buscamos o desenvolvimento completo.',
      },
    ],
  },
  contact: {
    badge: 'Entre em Contato',
    titleStart: 'Pronto para',
    titleHighlight: 'começar sua jornada?',
    description:
      'Entre em contato conosco para agendar uma avaliação ou esclarecer suas dúvidas. Nossa equipe está pronta para ajudar.',
    formTitle: 'Envie uma mensagem',
    submitLabel: 'Enviar mensagem',
    urgencyTitle: 'Atendimento de Urgência',
    urgencyDescription:
      'Para situações que necessitam atenção imediata, entre em contato via WhatsApp.',
    visitTitle: 'Venha nos conhecer pessoalmente',
    visitDescription:
      'Nossa clínica oferece um ambiente acolhedor e estimulante, pensado especialmente para o bem-estar de nossos pacientes e suas famílias.',
    visitMapsLabel: 'Ver no Google Maps',
    visitScheduleLabel: 'Agendar visita',
  },
  theme: { ...DEFAULT_THEME },
};

export function isValidHexColor(value: unknown): value is string {
  return typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value.trim());
}

export function toneCssVar(tone: BrandTone): string {
  if (tone === 'secondary') return 'var(--brand-secondary)';
  if (tone === 'accent') return 'var(--brand-accent)';
  return 'var(--brand-primary)';
}

export function mergeSiteContent(partial?: Partial<Record<SiteContentSectionKey, any>> | null): SiteContentMap {
  if (!partial || typeof partial !== 'object') {
    return DEFAULT_SITE_CONTENT;
  }

  const heroRaw = partial.hero && typeof partial.hero === 'object' ? partial.hero : {};
  const servicesRaw = partial.services && typeof partial.services === 'object' ? partial.services : {};
  const aboutRaw = partial.about && typeof partial.about === 'object' ? partial.about : {};
  const valuesRaw = partial.values && typeof partial.values === 'object' ? partial.values : {};
  const contactRaw = partial.contact && typeof partial.contact === 'object' ? partial.contact : {};
  const themeRaw = partial.theme && typeof partial.theme === 'object' ? partial.theme : {};

  return {
    hero: {
      ...DEFAULT_SITE_CONTENT.hero,
      ...heroRaw,
      metrics: Array.isArray(heroRaw.metrics) && heroRaw.metrics.length > 0
        ? heroRaw.metrics
        : DEFAULT_SITE_CONTENT.hero.metrics,
      floatingCardTop: {
        ...DEFAULT_SITE_CONTENT.hero.floatingCardTop,
        ...(heroRaw.floatingCardTop || {}),
      },
      floatingCardBottom: {
        ...DEFAULT_SITE_CONTENT.hero.floatingCardBottom,
        ...(heroRaw.floatingCardBottom || {}),
      },
    },
    services: {
      ...DEFAULT_SITE_CONTENT.services,
      ...servicesRaw,
      items: Array.isArray(servicesRaw.items) && servicesRaw.items.length > 0
        ? servicesRaw.items
        : DEFAULT_SITE_CONTENT.services.items,
    },
    about: {
      ...DEFAULT_SITE_CONTENT.about,
      ...aboutRaw,
      paragraphs: Array.isArray(aboutRaw.paragraphs) && aboutRaw.paragraphs.length > 0
        ? aboutRaw.paragraphs
        : DEFAULT_SITE_CONTENT.about.paragraphs,
      highlights: Array.isArray(aboutRaw.highlights) && aboutRaw.highlights.length > 0
        ? aboutRaw.highlights
        : DEFAULT_SITE_CONTENT.about.highlights,
      stats: Array.isArray(aboutRaw.stats) && aboutRaw.stats.length > 0
        ? aboutRaw.stats
        : DEFAULT_SITE_CONTENT.about.stats,
    },
    values: {
      ...DEFAULT_SITE_CONTENT.values,
      ...valuesRaw,
      items: Array.isArray(valuesRaw.items) && valuesRaw.items.length > 0
        ? valuesRaw.items
        : DEFAULT_SITE_CONTENT.values.items,
    },
    contact: {
      ...DEFAULT_SITE_CONTENT.contact,
      ...contactRaw,
    },
    theme: {
      primary: isValidHexColor(themeRaw.primary) ? themeRaw.primary : DEFAULT_THEME.primary,
      primaryDark: isValidHexColor(themeRaw.primaryDark) ? themeRaw.primaryDark : DEFAULT_THEME.primaryDark,
      secondary: isValidHexColor(themeRaw.secondary) ? themeRaw.secondary : DEFAULT_THEME.secondary,
      accent: isValidHexColor(themeRaw.accent) ? themeRaw.accent : DEFAULT_THEME.accent,
      pageBg: isValidHexColor(themeRaw.pageBg) ? themeRaw.pageBg : DEFAULT_THEME.pageBg,
      surfaceBg: isValidHexColor(themeRaw.surfaceBg) ? themeRaw.surfaceBg : DEFAULT_THEME.surfaceBg,
      headingText: isValidHexColor(themeRaw.headingText) ? themeRaw.headingText : DEFAULT_THEME.headingText,
      bodyText: isValidHexColor(themeRaw.bodyText) ? themeRaw.bodyText : DEFAULT_THEME.bodyText,
      footerBg: isValidHexColor(themeRaw.footerBg) ? themeRaw.footerBg : DEFAULT_THEME.footerBg,
    },
  };
}
