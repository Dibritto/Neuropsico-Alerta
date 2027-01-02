import { useSiteContent } from '../../contexts/SiteContentContext';
import { toneCssVar } from '../../types/siteContent';
import SectionIcon from './SectionIcon';

export default function ValuesSection() {
  const { content } = useSiteContent();
  const values = content.values;

  return (
    <section className="py-16 sm:py-20 bg-brand-card transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <h2 className="text-2xl sm:text-3xl font-bold text-brand-heading mb-3 sm:mb-4">
            {values.title}
          </h2>
          <p className="text-sm sm:text-base text-brand-body">{values.description}</p>
        </div>

        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-10 sm:gap-12 relative">
          {/* Connecting line for desktop */}
          <div className="hidden md:block absolute top-12 left-[15%] right-[15%] h-px bg-slate-200 -z-10" />

          {values.items.map((item, idx) => {
            const color = toneCssVar(item.tone);
            const isLastOdd = values.items.length % 2 === 1 && idx === values.items.length - 1;
            return (
              <div
                key={idx}
                className={`text-center bg-brand-card ${isLastOdd ? 'sm:col-span-2 md:col-span-1' : ''}`}
              >
                <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto bg-brand-card border-4 border-slate-50 rounded-full flex items-center justify-center shadow-sm mb-4 sm:mb-6">
                  <div
                    className="w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center"
                    style={{
                      backgroundColor: `color-mix(in srgb, ${color} 12%, transparent)`,
                      color,
                    }}
                  >
                    <SectionIcon name={item.icon} className="w-6 h-6 sm:w-8 sm:h-8" />
                  </div>
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-brand-heading mb-2 sm:mb-3">
                  {item.titulo}
                </h3>
                <p className="text-sm sm:text-base text-brand-body">{item.descricao}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
