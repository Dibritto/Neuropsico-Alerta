import { Heart, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function HeroSection() {
  return (
    <section id="inicio" className="pt-28 pb-16 lg:pt-40 lg:pb-28 relative overflow-hidden">
      {/* Background elements */}
      <div className="absolute inset-0 bg-gradient-to-b from-cyan-50/50 to-slate-50/20 -z-10" />
      <div className="absolute top-0 right-0 w-full lg:w-1/2 h-full bg-[url('https://images.unsplash.com/photo-1587654780291-39c9404d746b?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-10 blur-[2px] -z-10 mask-image:linear-gradient(to_bottom,white,transparent)] lg:mask-image:linear-gradient(to_left,white,transparent)]" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="flex flex-col-reverse lg:grid lg:grid-cols-2 gap-12 items-center">
          <div className="max-w-2xl min-w-0 w-full text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-blue-50 border border-blue-100 text-blue-600 text-xs sm:text-sm font-medium mb-4 sm:mb-6">
              <Heart className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Cuidado especializado para o desenvolvimento</span>
            </div>
            
            <h1 className="text-[1.7rem] sm:text-4xl md:text-[2.75rem] lg:text-[2.5rem] xl:text-[3.15rem] font-extrabold tracking-tight text-slate-800 mb-4 sm:mb-6 leading-[1.18] break-words">
              Transformando vidas através da{' '}
              <span className="inline-block max-w-full break-words pb-1 text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 to-blue-600">
                Neuropsicopedagogia
              </span>
            </h1>
            
            <p className="text-base sm:text-lg text-slate-600 mb-6 sm:mb-8 leading-relaxed">
              Oferecemos avaliação e tratamento especializado para dificuldades de aprendizagem, TDAH, dislexia e outros desafios neurológicos que afetam o desenvolvimento cognitivo.
            </p>
            
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 sm:gap-8 mb-8 sm:mb-10">
              <div className="text-center lg:text-left">
                <p className="text-2xl sm:text-3xl font-bold text-cyan-600">500+</p>
                <p className="text-xs sm:text-sm text-slate-500 font-medium">Pacientes atendidos</p>
              </div>
              <div className="w-px h-10 sm:h-12 bg-slate-200 hidden sm:block"></div>
              <div className="text-center lg:text-left">
                <p className="text-2xl sm:text-3xl font-bold text-emerald-500">95%</p>
                <p className="text-xs sm:text-sm text-slate-500 font-medium">Taxa de melhoria</p>
              </div>
              <div className="w-px h-10 sm:h-12 bg-slate-200 hidden sm:block"></div>
              <div className="text-center lg:text-left">
                <p className="text-2xl sm:text-3xl font-bold text-blue-500">10+</p>
                <p className="text-xs sm:text-sm text-slate-500 font-medium">Anos de experiência</p>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-4">
              <button 
                onClick={() => document.getElementById('contato')?.scrollIntoView({ behavior: 'smooth' })}
                className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-3.5 rounded-full bg-gradient-to-r from-cyan-500 to-emerald-400 text-white font-semibold flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-cyan-500/30 transition-all transform hover:-translate-y-0.5 text-sm sm:text-base cursor-pointer"
              >
                <span>Agendar Avaliação</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button 
                onClick={() => document.getElementById('servicos')?.scrollIntoView({ behavior: 'smooth' })}
                className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-3.5 rounded-full bg-white border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 transition-colors text-sm sm:text-base cursor-pointer"
              >
                Saiba mais sobre nossos serviços
              </button>
            </div>
          </div>
          
          <div className="relative w-full max-w-md mx-auto lg:max-w-none">
             {/* Floating Cards */}
             <div className="absolute -top-4 -right-2 sm:top-10 sm:right-10 bg-white p-2.5 sm:p-4 rounded-xl sm:rounded-2xl shadow-xl shadow-slate-200/50 flex items-center gap-2 sm:gap-4 animate-bounce-slow z-10">
                <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-500 flex-shrink-0">
                  <CheckCircle2 className="w-4 h-4 sm:w-6 sm:h-6" />
                </div>
                <div>
                  <p className="font-bold text-slate-800 text-xs sm:text-base leading-tight">Avaliação Completa</p>
                  <p className="text-[10px] sm:text-sm text-slate-500 leading-tight">Diagnóstico preciso</p>
                </div>
             </div>
             
             <div className="absolute -bottom-4 -left-2 sm:bottom-20 sm:left-10 bg-white p-2.5 sm:p-4 rounded-xl sm:rounded-2xl shadow-xl shadow-slate-200/50 flex items-center gap-2 sm:gap-4 animate-bounce-slow z-10" style={{ animationDelay: '1s' }}>
                <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-500 flex-shrink-0">
                  <Heart className="w-4 h-4 sm:w-6 sm:h-6" />
                </div>
                <div>
                  <p className="font-bold text-slate-800 text-xs sm:text-base leading-tight">Tratamento Humanizado</p>
                  <p className="text-[10px] sm:text-sm text-slate-500 leading-tight">Cuidado individualizado</p>
                </div>
             </div>
             
             {/* Main Image Placeholder - using a soft shape */}
             <div className="w-[300px] h-[300px] sm:w-[400px] sm:h-[400px] lg:w-[500px] lg:h-[500px] bg-gradient-to-tr from-cyan-100 to-emerald-50 rounded-full blur-3xl absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 -z-10"></div>
             <img 
               src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=2070&auto=format&fit=crop" 
               alt="Criança em consulta" 
               className="w-full h-[300px] sm:h-[400px] lg:h-[600px] object-cover rounded-[2rem] sm:rounded-[3rem] shadow-2xl border-4 sm:border-8 border-white relative z-0"
             />
          </div>
        </div>
      </div>
    </section>
  );
}
