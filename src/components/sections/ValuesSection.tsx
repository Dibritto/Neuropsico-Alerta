import { Award, Heart, Target } from 'lucide-react';

export default function ValuesSection() {
  return (
    <section className="py-16 sm:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 mb-3 sm:mb-4">Nossos Valores</h2>
          <p className="text-sm sm:text-base text-slate-600">
            Princípios que norteiam nosso trabalho e garantem a qualidade do atendimento
          </p>
        </div>

        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-10 sm:gap-12 relative">
          {/* Connecting line for desktop */}
          <div className="hidden md:block absolute top-12 left-[15%] right-[15%] h-px bg-slate-200 -z-10"></div>
          
          <div className="text-center bg-white">
            <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto bg-white border-4 border-slate-50 rounded-full flex items-center justify-center shadow-sm mb-4 sm:mb-6">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center">
                <Award className="w-6 h-6 sm:w-8 sm:h-8" />
              </div>
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-800 mb-2 sm:mb-3">Excelência Científica</h3>
            <p className="text-sm sm:text-base text-slate-600">
              Baseamos nossos tratamentos em evidências científicas e métodos comprovados.
            </p>
          </div>
          
          <div className="text-center bg-white">
            <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto bg-white border-4 border-slate-50 rounded-full flex items-center justify-center shadow-sm mb-4 sm:mb-6">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-cyan-50 text-cyan-500 flex items-center justify-center">
                <Heart className="w-6 h-6 sm:w-8 sm:h-8" />
              </div>
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-800 mb-2 sm:mb-3">Cuidado Humanizado</h3>
            <p className="text-sm sm:text-base text-slate-600">
              Cada paciente recebe atenção personalizada respeitando suas particularidades.
            </p>
          </div>
          
          <div className="text-center bg-white sm:col-span-2 md:col-span-1">
            <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto bg-white border-4 border-slate-50 rounded-full flex items-center justify-center shadow-sm mb-4 sm:mb-6">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center">
                <Target className="w-6 h-6 sm:w-8 sm:h-8" />
              </div>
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
