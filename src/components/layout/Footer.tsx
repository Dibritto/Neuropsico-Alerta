import { Brain, Instagram, Facebook, Linkedin, Mail, Phone, MapPin } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

export default function Footer() {
  const location = useLocation();

  const scrollToSection = (id: string) => {
    if (location.pathname !== '/') {
      window.location.href = `/#${id}`;
      return;
    }
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="bg-slate-800 text-slate-300 pt-12 sm:pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-12 mb-10 sm:mb-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-6">
              <div className="bg-gradient-to-br from-cyan-500 to-emerald-400 p-2 rounded-lg text-white">
                <Brain className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white leading-tight">Neuropsico Alerta</h2>
                <p className="text-xs text-slate-400 font-medium">Neuropsicopedagogia</p>
              </div>
            </div>
            <p className="text-sm text-slate-400 mb-6 leading-relaxed">
              Dedicados ao desenvolvimento humano através da neuropsicopedagogia, oferecendo cuidado especializado e personalizado.
            </p>
            <div className="flex items-center gap-4">
              <a href="#" aria-label="Instagram" className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center hover:bg-cyan-500 hover:text-white transition-colors">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="#" aria-label="Facebook" className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center hover:bg-cyan-500 hover:text-white transition-colors">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" aria-label="LinkedIn" className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center hover:bg-cyan-500 hover:text-white transition-colors">
                <Linkedin className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-white font-bold mb-6">Navegação</h3>
            <ul className="space-y-3">
              <li><button onClick={() => scrollToSection('inicio')} className="text-sm hover:text-cyan-400 transition-colors">Início</button></li>
              <li><button onClick={() => scrollToSection('servicos')} className="text-sm hover:text-cyan-400 transition-colors">Serviços</button></li>
              <li><button onClick={() => scrollToSection('sobre')} className="text-sm hover:text-cyan-400 transition-colors">Sobre</button></li>
              <li><button onClick={() => scrollToSection('contato')} className="text-sm hover:text-cyan-400 transition-colors">Contato</button></li>
              <li><Link to="/loja" className="text-sm hover:text-cyan-400 transition-colors">Loja</Link></li>
              <li><Link to="/blog" className="text-sm hover:text-cyan-400 transition-colors">Blog</Link></li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-white font-bold mb-6">Nossos Serviços</h3>
            <ul className="space-y-3">
              <li className="text-sm hover:text-cyan-400 transition-colors cursor-pointer">Avaliação Neuropsicopedagógica</li>
              <li className="text-sm hover:text-cyan-400 transition-colors cursor-pointer">Tratamento de Dislexia</li>
              <li className="text-sm hover:text-cyan-400 transition-colors cursor-pointer">Suporte para TDAH</li>
              <li className="text-sm hover:text-cyan-400 transition-colors cursor-pointer">Orientação Familiar</li>
              <li className="text-sm hover:text-cyan-400 transition-colors cursor-pointer">Terapia Individual</li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-bold mb-6">Contato</h3>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-cyan-400 flex-shrink-0" />
                <span className="text-sm">(11) 99999-9999</span>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-cyan-400 flex-shrink-0" />
                <span className="text-sm">contato@neuropsicoalerta.com.br</span>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-cyan-400 flex-shrink-0" />
                <span className="text-sm">Rua das Flores, 123 - Centro<br/>São Paulo - SP, 01234-567</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-700 flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left">
          <p className="text-xs text-slate-500">
            &copy; {new Date().getFullYear()} Neuropsico Alerta. Todos os direitos reservados.
          </p>
          <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
            <a href="#" className="text-xs text-slate-500 hover:text-white transition-colors">Política de Privacidade</a>
            <a href="#" className="text-xs text-slate-500 hover:text-white transition-colors">Termos de Uso</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
