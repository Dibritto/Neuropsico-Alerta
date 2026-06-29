import { Building, CheckCircle2, Users, Clock, Target, Award } from 'lucide-react';

export default function AboutSection() {
  return (
    <section id="sobre" className="py-16 sm:py-20 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-blue-50 border border-blue-100 text-blue-600 text-xs sm:text-sm font-medium mb-4 sm:mb-6">
            <Building className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>Sobre a Clínica</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-800">
            Dedicados ao <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 to-emerald-400">desenvolvimento humano</span>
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
            
            <button 
              onClick={() => document.getElementById('contato')?.scrollIntoView({ behavior: 'smooth' })}
              className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-3.5 rounded-full bg-cyan-500 text-white font-medium hover:bg-cyan-600 transition-colors text-sm sm:text-base cursor-pointer">
              Fale com um especialista
            </button>
          </div>
          
          <div className="grid grid-cols-2 gap-4 sm:gap-6">
            <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-100 text-center flex flex-col items-center justify-center">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center mb-3 sm:mb-4">
                <Users className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <p className="text-2xl sm:text-4xl font-bold text-slate-800 mb-1 sm:mb-2">500+</p>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">Pacientes atendidos</p>
            </div>
            
            <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-100 text-center flex flex-col items-center justify-center sm:mt-8">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-cyan-50 text-cyan-500 flex items-center justify-center mb-3 sm:mb-4">
                <Clock className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <p className="text-2xl sm:text-4xl font-bold text-slate-800 mb-1 sm:mb-2">10+</p>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">Anos de experiência</p>
            </div>
            
            <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-100 text-center flex flex-col items-center justify-center sm:-mt-8">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center mb-3 sm:mb-4">
                <Target className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <p className="text-2xl sm:text-4xl font-bold text-slate-800 mb-1 sm:mb-2">95%</p>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">Taxa de melhoria</p>
            </div>
            
            <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-100 text-center flex flex-col items-center justify-center">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-indigo-50 text-indigo-500 flex items-center justify-center mb-3 sm:mb-4">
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
