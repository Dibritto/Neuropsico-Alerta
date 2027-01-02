import { Building, CheckCircle2 } from 'lucide-react';
import { useSiteContent } from '../../contexts/SiteContentContext';
import { toneCssVar } from '../../types/siteContent';
import SectionIcon from './SectionIcon';

export default function AboutSection() {
  const { content } = useSiteContent();
  const about = content.about;

  return (
    <section id="sobre" className="py-16 sm:py-20 bg-brand-page transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-brand-accent-soft border border-brand-accent-soft text-brand-accent text-xs sm:text-sm font-medium mb-4 sm:mb-6">
            <Building className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>{about.badge}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-brand-heading">
            {about.titleStart}{' '}
            <span className="text-brand-gradient">{about.titleHighlight}</span>
          </h2>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 sm:gap-16 items-center">
          <div>
            <h3 className="text-xl sm:text-2xl font-bold text-brand-heading mb-4 sm:mb-6">
              {about.subtitle}
            </h3>
            {about.paragraphs.map((paragraph, idx) => (
              <p
                key={idx}
                className="text-sm sm:text-base text-brand-body mb-4 sm:mb-6 leading-relaxed"
              >
                {paragraph}
              </p>
            ))}

            <ul className="space-y-3 sm:space-y-4 mb-8 sm:mb-10 mt-2">
              {about.highlights.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-center gap-2 sm:gap-3 text-sm sm:text-base text-brand-heading"
                >
                  <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-brand-secondary flex-shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <button
              onClick={() => document.getElementById('contato')?.scrollIntoView({ behavior: 'smooth' })}
              className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-3.5 rounded-full btn-brand-primary font-medium transition-colors text-sm sm:text-base cursor-pointer"
            >
              {about.ctaLabel}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:gap-6">
            {about.stats.map((stat, idx) => {
              const color = toneCssVar(stat.tone);
              const staggerClass = idx === 1 ? 'sm:mt-8' : idx === 2 ? 'sm:-mt-8' : '';
              return (
                <div
                  key={idx}
                  className={`bg-brand-card p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-100 text-center flex flex-col items-center justify-center ${staggerClass}`}
                >
                  <div
                    className="w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center mb-3 sm:mb-4"
                    style={{
                      backgroundColor: `color-mix(in srgb, ${color} 12%, transparent)`,
                      color,
                    }}
                  >
                    <SectionIcon name={stat.icon} className="w-5 h-5 sm:w-6 sm:h-6" />
                  </div>
                  <p className="text-2xl sm:text-4xl font-bold text-brand-heading mb-1 sm:mb-2">
                    {stat.value}
                  </p>
                  <p className="text-xs sm:text-sm text-brand-body opacity-80 font-medium">
                    {stat.label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
