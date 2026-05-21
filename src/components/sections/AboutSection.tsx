import { Building, CheckCircle2, Users, Clock, Target, Award } from 'lucide-react';

export default function AboutSection() {
  return (
    <section id="sobre" className="section-padding bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-brand-50 border border-brand-100 text-brand-600 text-xs sm:text-sm font-medium mb-4 sm:mb-6">
            <Building className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>Sobre a Clínica</span>
          </div>
          <h2 className="section-title">
            Dedicados ao <span className="text-accent-500">desenvolvimento humano</span>
          </h2>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 sm:gap-16 items-center">
          <div>
            <h3 className="text-xl sm:text-2xl font-bold text-slate-800 mb-4 sm:mb-6">
              Uma jornada de transformação através da neurociência
            </h3>
            <p className="text-sm sm:text-base text-slate-600 mb-4 sm:mb-6 leading-relaxed">
              Nossa clínica nasceu do sonho de oferecer cuidado especializado para crianças e adolescentes com dificuldades de aprendizagem. Combinamos conhecimento científico avançado com uma abordagem humana e acolhedora.
            </p>
            <p className="text-sm sm:text-base text-slate-600 mb-6 sm:mb-8 leading-relaxed">
              Acreditamos que cada mente é única e merece uma abordagem personalizada. Nosso compromisso é desenvolver o potencial máximo de cada paciente, proporcionando ferramentas para uma vida mais plena e autônoma.
            </p>
            
            <ul className="space-y-3 sm:space-y-4 mb-8 sm:mb-10">
              {[
                "Equipe multidisciplinar qualificada",
                "Métodos baseados em evidências científicas",
                "Ambiente acolhedor e estimulante",
                "Acompanhamento personalizado",
                "Suporte integral à família"
              ].map((item, idx) => (
                <li key={idx} className="flex items-center gap-2 sm:gap-3 text-sm sm:text-base text-slate-700">
                  <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-500 flex-shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            
            <button className="w-full sm:w-auto btn-primary">
              Conheça nossa equipe
            </button>
          </div>
          
          <div className="grid grid-cols-2 gap-4 sm:gap-6">
            <div className="card p-6 sm:p-8 text-center flex flex-col items-center justify-center">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-brand-50 text-brand-500 flex items-center justify-center mb-3 sm:mb-4">
                <Users className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <p className="text-2xl sm:text-4xl font-bold text-slate-800 mb-1 sm:mb-2">500+</p>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">Pacientes atendidos</p>
            </div>
            
            <div className="card p-6 sm:p-8 text-center flex flex-col items-center justify-center sm:mt-8">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-accent-50 text-accent-500 flex items-center justify-center mb-3 sm:mb-4">
                <Clock className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <p className="text-2xl sm:text-4xl font-bold text-slate-800 mb-1 sm:mb-2">10+</p>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">Anos de experiência</p>
            </div>
            
            <div className="card p-6 sm:p-8 text-center flex flex-col items-center justify-center sm:-mt-8">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-accent-50 text-accent-500 flex items-center justify-center mb-3 sm:mb-4">
                <Target className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <p className="text-2xl sm:text-4xl font-bold text-slate-800 mb-1 sm:mb-2">95%</p>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">Taxa de melhoria</p>
            </div>
            
            <div className="card p-6 sm:p-8 text-center flex flex-col items-center justify-center">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-brand-50 text-brand-500 flex items-center justify-center mb-3 sm:mb-4">
                <Award className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <p className="text-2xl sm:text-4xl font-bold text-slate-800 mb-1 sm:mb-2">50+</p>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">Cursos e certificações</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
