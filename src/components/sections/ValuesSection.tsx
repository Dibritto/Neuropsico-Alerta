import { Award, Heart, Target } from 'lucide-react';

export default function ValuesSection() {
  return (
    <section className="section-padding bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <h2 className="section-title mb-3 sm:mb-4 text-center">Nossos Valores</h2>
          <p className="text-sm sm:text-base text-slate-600">
            Princípios que norteiam nosso trabalho e garantem a qualidade do atendimento
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-10 sm:gap-12 relative">
          <div className="text-center">
            <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto bg-brand-50 rounded-full flex items-center justify-center mb-4 sm:mb-6 shadow-sm border border-brand-100">
              <Award className="w-8 h-8 sm:w-10 sm:h-10 text-brand-600" />
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-800 mb-2 sm:mb-3">Excelência Científica</h3>
            <p className="text-sm sm:text-base text-slate-600">
              Baseamos nossos tratamentos em evidências científicas e métodos comprovados.
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto bg-accent-50 rounded-full flex items-center justify-center mb-4 sm:mb-6 shadow-sm border border-accent-100">
              <Heart className="w-8 h-8 sm:w-10 sm:h-10 text-accent-600" />
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-800 mb-2 sm:mb-3">Cuidado Humanizado</h3>
            <p className="text-sm sm:text-base text-slate-600">
              Cada paciente recebe atenção personalizada respeitando suas particularidades.
            </p>
          </div>
          
          <div className="text-center sm:col-span-2 lg:col-span-1">
            <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto bg-brand-50 rounded-full flex items-center justify-center mb-4 sm:mb-6 shadow-sm border border-brand-100">
              <Target className="w-8 h-8 sm:w-10 sm:h-10 text-brand-600" />
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-800 mb-2 sm:mb-3">Abordagem Integral</h3>
            <p className="text-sm sm:text-base text-slate-600">
              Tratamos não apenas os sintomas, mas buscamos o desenvolvimento completo.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
