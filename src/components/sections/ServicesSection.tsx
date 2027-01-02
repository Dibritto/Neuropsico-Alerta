import { Activity, MessageSquare } from 'lucide-react';
import { useSiteContent } from '../../contexts/SiteContentContext';
import { toneCssVar } from '../../types/siteContent';
import SectionIcon from './SectionIcon';

export default function ServicesSection() {
  const { content } = useSiteContent();
  const services = content.services;

  return (
    <section id="servicos" className="py-16 sm:py-20 bg-brand-card transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-brand-accent-soft border border-brand-accent-soft text-brand-accent text-xs sm:text-sm font-medium mb-4 sm:mb-6">
            <Activity className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>{services.badge}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-brand-heading mb-4 sm:mb-6">
            {services.titleStart}{' '}
            <span className="text-brand-gradient">{services.titleHighlight}</span>
          </h2>
          <p className="text-base sm:text-lg text-brand-body">
            {services.description}
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {services.items.map((service, index) => {
            const color = toneCssVar(service.tone);
            return (
              <div
                key={index}
                className="bg-brand-card rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 transition-all group flex flex-col"
              >
                <div
                  className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center mb-4 sm:mb-6"
                  style={{
                    backgroundColor: `color-mix(in srgb, ${color} 12%, transparent)`,
                    color,
                  }}
                >
                  <SectionIcon name={service.icon} className="w-6 h-6" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-brand-heading mb-2 sm:mb-3">
                  {service.titulo}
                </h3>
                <p className="text-sm sm:text-base text-brand-body mb-4 sm:mb-6 sm:min-h-[72px]">
                  {service.descricao}
                </p>

                <ul className="space-y-2 sm:space-y-3 mb-6 sm:mb-8 flex-1">
                  {service.features.map((feature, idx) => (
                    <li
                      key={idx}
                      className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm text-brand-body"
                    >
                      <div
                        className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: color }}
                      />
                      {feature}
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => {
                    document.getElementById('contato')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="w-full py-2.5 sm:py-3 rounded-xl font-medium transition-colors text-sm sm:text-base cursor-pointer"
                  style={
                    index % 2 === 0
                      ? {
                          backgroundColor: 'color-mix(in srgb, var(--brand-accent) 10%, transparent)',
                          color: 'var(--brand-accent)',
                        }
                      : {
                          backgroundColor: 'var(--surface-card)',
                          border: '1px solid #e2e8f0',
                          color: 'var(--text-heading)',
                        }
                  }
                >
                  {service.buttonLabel || 'Saiba mais'}
                </button>
              </div>
            );
          })}
        </div>

        <div className="mt-12 sm:mt-16 text-center bg-brand-page rounded-3xl p-6 sm:p-10 border border-slate-100">
          <h3 className="text-xl sm:text-2xl font-bold text-brand-heading mb-2 sm:mb-3">
            {services.ctaTitle}
          </h3>
          <p className="text-sm sm:text-base text-brand-body mb-6 sm:mb-8 max-w-2xl mx-auto">
            {services.ctaDescription}
          </p>
          <button
            onClick={() => {
              document.getElementById('contato')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="w-full sm:w-auto px-6 sm:px-8 py-3 rounded-full btn-brand-secondary font-medium transition-colors inline-flex items-center justify-center gap-2 text-sm sm:text-base cursor-pointer"
          >
            <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5" />
            {services.ctaButtonLabel}
          </button>
        </div>
      </div>
    </section>
  );
}
