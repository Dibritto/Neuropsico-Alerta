import { useState, useEffect } from 'react';
import { Heart, ArrowRight } from 'lucide-react';
import { useSiteContent } from '../../contexts/SiteContentContext';
import { DEFAULT_SITE_CONTENT, toneCssVar } from '../../types/siteContent';
import SectionIcon from './SectionIcon';

export default function HeroSection() {
  const { content } = useSiteContent();
  const hero = content.hero;
  const [imgSrc, setImgSrc] = useState(hero.mainImage || DEFAULT_SITE_CONTENT.hero.mainImage);

  useEffect(() => {
    setImgSrc(hero.mainImage || DEFAULT_SITE_CONTENT.hero.mainImage);
  }, [hero.mainImage]);

  const bgImageUrl = hero.bgImage || '';

  return (
    <section id="inicio" className="pt-28 pb-16 lg:pt-40 lg:pb-28 relative overflow-hidden">
      {/* Background elements */}
      <div
        className="absolute inset-0 -z-10"
        style={{
          backgroundImage:
            'linear-gradient(to bottom, color-mix(in srgb, var(--brand-primary) 9%, transparent), transparent)',
        }}
      />
      <div
        className="absolute top-0 right-0 w-full lg:w-1/2 h-full bg-cover bg-center opacity-10 blur-[2px] -z-10"
        style={bgImageUrl ? { backgroundImage: `url("${bgImageUrl.replace(/"/g, '\\"')}")` } : undefined}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="flex flex-col-reverse lg:grid lg:grid-cols-2 gap-12 items-center">
          <div className="max-w-2xl min-w-0 w-full text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-brand-accent-soft border border-brand-accent-soft text-brand-accent text-xs sm:text-sm font-medium mb-4 sm:mb-6">
              <Heart className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>{hero.badge}</span>
            </div>

            <h1 className="text-[1.7rem] sm:text-4xl md:text-[2.75rem] lg:text-[2.5rem] xl:text-[3.15rem] font-extrabold tracking-tight text-brand-heading mb-4 sm:mb-6 leading-[1.18] break-words">
              {hero.titleStart}{' '}
              <span className="inline-block max-w-full break-words pb-1 text-brand-accent-gradient">
                {hero.titleHighlight}
              </span>
            </h1>

            <p className="text-base sm:text-lg text-brand-body mb-6 sm:mb-8 leading-relaxed">
              {hero.description}
            </p>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 sm:gap-8 mb-8 sm:mb-10">
              {hero.metrics.map((metric, idx) => (
                <div key={idx} className="flex items-center gap-4 sm:gap-8">
                  {idx > 0 && <div className="w-px h-10 sm:h-12 bg-slate-200 hidden sm:block" />}
                  <div className="text-center lg:text-left">
                    <p
                      className="text-2xl sm:text-3xl font-bold"
                      style={{ color: toneCssVar(metric.tone) }}
                    >
                      {metric.value}
                    </p>
                    <p className="text-xs sm:text-sm text-brand-body font-medium opacity-80">
                      {metric.label}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-4">
              <button
                onClick={() => document.getElementById('contato')?.scrollIntoView({ behavior: 'smooth' })}
                className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-3.5 rounded-full btn-brand-gradient font-semibold flex items-center justify-center gap-2 transform hover:-translate-y-0.5 text-sm sm:text-base cursor-pointer"
              >
                <span>{hero.primaryCtaLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => document.getElementById('servicos')?.scrollIntoView({ behavior: 'smooth' })}
                className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-3.5 rounded-full bg-brand-card border border-slate-200 text-brand-heading font-semibold hover:opacity-90 transition-colors text-sm sm:text-base cursor-pointer"
              >
                {hero.secondaryCtaLabel}
              </button>
            </div>
          </div>

          <div className="relative w-full max-w-md mx-auto lg:max-w-none">
            {/* Floating Cards */}
            <div className="absolute -top-4 -right-2 sm:top-10 sm:right-10 bg-brand-card p-2.5 sm:p-4 rounded-xl sm:rounded-2xl shadow-xl shadow-slate-200/50 flex items-center gap-2 sm:gap-4 animate-bounce-slow z-10">
              <div
                className="w-8 h-8 sm:w-12 sm:h-12 rounded-full flex items-center justify-center flex-shrink-0"
                style={{
                  backgroundColor: `color-mix(in srgb, ${toneCssVar(hero.floatingCardTop.tone)} 12%, transparent)`,
                  color: toneCssVar(hero.floatingCardTop.tone),
                }}
              >
                <SectionIcon name={hero.floatingCardTop.icon} className="w-4 h-4 sm:w-6 sm:h-6" />
              </div>
              <div>
                <p className="font-bold text-brand-heading text-xs sm:text-base leading-tight">
                  {hero.floatingCardTop.title}
                </p>
                <p className="text-[10px] sm:text-sm text-brand-body opacity-80 leading-tight">
                  {hero.floatingCardTop.subtitle}
                </p>
              </div>
            </div>

            <div
              className="absolute -bottom-4 -left-2 sm:bottom-20 sm:left-10 bg-brand-card p-2.5 sm:p-4 rounded-xl sm:rounded-2xl shadow-xl shadow-slate-200/50 flex items-center gap-2 sm:gap-4 animate-bounce-slow z-10"
              style={{ animationDelay: '1s' }}
            >
              <div
                className="w-8 h-8 sm:w-12 sm:h-12 rounded-full flex items-center justify-center flex-shrink-0"
                style={{
                  backgroundColor: `color-mix(in srgb, ${toneCssVar(hero.floatingCardBottom.tone)} 12%, transparent)`,
                  color: toneCssVar(hero.floatingCardBottom.tone),
                }}
              >
                <SectionIcon name={hero.floatingCardBottom.icon} className="w-4 h-4 sm:w-6 sm:h-6" />
              </div>
              <div>
                <p className="font-bold text-brand-heading text-xs sm:text-base leading-tight">
                  {hero.floatingCardBottom.title}
                </p>
                <p className="text-[10px] sm:text-sm text-brand-body opacity-80 leading-tight">
                  {hero.floatingCardBottom.subtitle}
                </p>
              </div>
            </div>

            {/* Main Image Placeholder - using a soft shape */}
            <div
              className="w-[300px] h-[300px] sm:w-[400px] sm:h-[400px] lg:w-[500px] lg:h-[500px] rounded-full blur-3xl absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 -z-10"
              style={{
                backgroundImage:
                  'linear-gradient(to top right, color-mix(in srgb, var(--brand-primary) 22%, transparent), color-mix(in srgb, var(--brand-secondary) 16%, transparent))',
              }}
            ></div>
            <img
              src={imgSrc}
              alt={hero.mainImageAlt || 'Criança em consulta'}
              referrerPolicy="no-referrer"
              onError={() => {
                if (imgSrc !== DEFAULT_SITE_CONTENT.hero.mainImage) {
                  setImgSrc(DEFAULT_SITE_CONTENT.hero.mainImage);
                }
              }}
              className="w-full h-[300px] sm:h-[400px] lg:h-[600px] object-cover rounded-[2rem] sm:rounded-[3rem] shadow-2xl border-4 sm:border-8 border-white relative z-0"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
