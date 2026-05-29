import { Helmet } from 'react-helmet-async';
import { useSiteSettings } from '../../contexts/SiteSettingsContext';

interface SEOProps {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
  type?: string;
}

export default function SEO({ 
  title,
  description = 'Recursos especializados, jogos educativos e e-books criados para auxiliar no desenvolvimento cognitivo, emocional e aprendizagem infantil.',
  image = 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=1200&auto=format&fit=crop',
  url = 'https://neuropsicoalerta.com.br',
  type = 'website'
}: SEOProps) {
  const { siteSettings } = useSiteSettings();

  const baseTitle = siteSettings?.titulo_site || 'Neuropsico Alerta | Desenvolvimento Cognitivo e Emocional';
  const clinicName = siteSettings?.nome_clinica || 'Neuropsico Alerta';

  let finalTitle = baseTitle;
  if (title) {
    finalTitle = title.includes(clinicName) ? title : `${title} | ${clinicName}`;
  }

  return (
    <Helmet>
      {/* Primary Meta Tags */}
      <title>{finalTitle}</title>
      <meta name="title" content={finalTitle} />
      <meta name="description" content={description} />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={type} />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={finalTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />

      {/* Twitter */}
      <meta property="twitter:card" content="summary_large_image" />
      <meta property="twitter:url" content={url} />
      <meta property="twitter:title" content={finalTitle} />
      <meta property="twitter:description" content={description} />
      <meta property="twitter:image" content={image} />
    </Helmet>
  );
}
