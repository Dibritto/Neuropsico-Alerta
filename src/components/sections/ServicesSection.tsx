import { Activity, BookOpen, Brain, Users, MessageCircle, Lightbulb, MessageSquare } from 'lucide-react';

const services = [
  {
    icon: <Activity className="w-6 h-6" />,
    titulo: "Avaliação Neuropsicopedagógica",
    descricao: "Diagnóstico completo para identificar dificuldades de aprendizagem e desenvolvimento cognitivo.",
    features: ["Testes especializados", "Relatório detalhado", "Plano de intervenção"],
    color: "blue"
  },
  {
    icon: <BookOpen className="w-6 h-6" />,
    titulo: "Tratamento de Dislexia",
    descricao: "Acompanhamento especializado para crianças e adolescentes com dificuldades de leitura e escrita.",
    features: ["Métodos comprovados", "Acompanhamento familiar", "Relatórios de progresso"],
    color: "emerald"
  },
  {
    icon: <Brain className="w-6 h-6" />,
    titulo: "Suporte para TDAH",
    descricao: "Estratégias e técnicas para melhorar a atenção, concentração e controle da hiperatividade.",
    features: ["Técnicas comportamentais", "Orientação escolar", "Apoio familiar"],
    color: "cyan"
  },
  {
    icon: <Users className="w-6 h-6" />,
    titulo: "Orientação Familiar",
    descricao: "Consultoria especializada para famílias lidarem com desafios de aprendizagem em casa.",
    features: ["Sessões familiares", "Estratégias práticas", "Suporte contínuo"],
    color: "green"
  },
  {
    icon: <MessageCircle className="w-6 h-6" />,
    titulo: "Terapia Individual",
    descricao: "Sessões personalizadas focadas nas necessidades específicas de cada paciente.",
    features: ["Atendimento individual", "Plano personalizado", "Flexibilidade de horários"],
    color: "blue"
  },
  {
    icon: <Lightbulb className="w-6 h-6" />,
    titulo: "Desenvolvimento Cognitivo",
    descricao: "Programas para estimular e desenvolver habilidades cognitivas essenciais para o aprendizado.",
    features: ["Exercícios cognitivos", "Jogos educativos", "Monitoramento constante"],
    color: "emerald"
  }
];

export default function ServicesSection() {
  return (
    <section id="servicos" className="py-16 sm:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-blue-50 border border-blue-100 text-blue-600 text-xs sm:text-sm font-medium mb-4 sm:mb-6">
            <Activity className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>Nossos Serviços</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-800 mb-4 sm:mb-6">
            Soluções especializadas para <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 to-emerald-400">cada necessidade</span>
          </h2>
          <p className="text-base sm:text-lg text-slate-600">
            Oferecemos uma gama completa de serviços neuropsicopedagógicos com abordagem personalizada e baseada em evidências científicas.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {services.map((service, index) => (
            <div key={index} className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 transition-all group">
              <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center mb-4 sm:mb-6 
                ${service.color === 'blue' ? 'bg-blue-50 text-blue-500' : 
                  service.color === 'emerald' ? 'bg-emerald-50 text-emerald-500' : 
                  service.color === 'cyan' ? 'bg-cyan-50 text-cyan-500' : 
                  'bg-green-50 text-green-500'}`}>
                {service.icon}
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-800 mb-2 sm:mb-3">{service.titulo}</h3>
              <p className="text-sm sm:text-base text-slate-600 mb-4 sm:mb-6 sm:min-h-[80px]">{service.descricao}</p>
              
              <ul className="space-y-2 sm:space-y-3 mb-6 sm:mb-8">
                {service.features.map((feature, idx) => (
                  <li key={idx} className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm text-slate-600">
                    <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0
                      ${service.color === 'blue' ? 'bg-blue-500' : 
                        service.color === 'emerald' ? 'bg-emerald-500' : 
                        service.color === 'cyan' ? 'bg-cyan-500' : 
                        'bg-green-500'}`} />
                    {feature}
                  </li>
                ))}
              </ul>
              
              <button 
                onClick={() => {
                  const element = document.getElementById('contato');
                  if (element) {
                    // Pre-fill the service in contact form if possible by storing it somewhere, but for now just scroll
                    element.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className={`w-full py-2.5 sm:py-3 rounded-xl font-medium transition-colors text-sm sm:text-base cursor-pointer
                ${index % 2 === 0 
                  ? 'bg-blue-50 text-blue-600 hover:bg-blue-100' 
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'}`}>
                Saiba mais
              </button>
            </div>
          ))}
        </div>

        <div className="mt-12 sm:mt-16 text-center bg-slate-50 rounded-3xl p-6 sm:p-10 border border-slate-100">
          <h3 className="text-xl sm:text-2xl font-bold text-slate-800 mb-2 sm:mb-3">Não encontrou o que procura?</h3>
          <p className="text-sm sm:text-base text-slate-600 mb-6 sm:mb-8 max-w-2xl mx-auto">
            Entre em contato conosco para discutir suas necessidades específicas. Oferecemos consultas personalizadas.
          </p>
          <button 
            onClick={() => {
              document.getElementById('contato')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="w-full sm:w-auto px-6 sm:px-8 py-3 rounded-full bg-emerald-500 text-white font-medium hover:bg-emerald-600 transition-colors inline-flex items-center justify-center gap-2 text-sm sm:text-base cursor-pointer">
            <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5" />
            Fale conosco
          </button>
        </div>
      </div>
    </section>
  );
}
