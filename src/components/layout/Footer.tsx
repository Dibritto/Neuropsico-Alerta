import { Brain, Instagram, Facebook, Mail, Phone, MapPin, Clock } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useSiteSettings } from '../../contexts/SiteSettingsContext';
import { useSiteContent } from '../../contexts/SiteContentContext';

export default function Footer() {
  const location = useLocation();
  const { siteSettings } = useSiteSettings();
  const { content } = useSiteContent();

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

  const instagramUser = (siteSettings?.instagram || '').replace('@', '').trim();
  const instagramUrl = instagramUser ? `https://instagram.com/${instagramUser}` : '#';
  const facebookUrl = (siteSettings?.facebook || '').trim() ? `https://facebook.com/${(siteSettings?.facebook || '').trim()}` : '#';

  return (
    <footer className="bg-brand-footer text-slate-300 pt-12 sm:pt-16 pb-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-12 mb-10 sm:mb-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-6">
              <div className="bg-brand-gradient p-2 rounded-lg text-white">
                <Brain className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white leading-tight">{siteSettings.nome_clinica}</h2>
                <p className="text-xs text-slate-300/80 font-medium">Neuropsicopedagogia</p>
              </div>
            </div>
            <p className="text-sm text-slate-300/80 mb-6 leading-relaxed">
              Dedicados ao desenvolvimento humano através da neuropsicopedagogia, oferecendo cuidado especializado e personalizado com a responsabilidade técnica de {siteSettings.nome_responsavel}.
            </p>
            <div className="flex items-center gap-4">
              <a href={instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-brand-primary hover:text-white transition-colors">
                <Instagram className="w-5 h-5" />
              </a>
              <a href={facebookUrl} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-brand-primary hover:text-white transition-colors">
                <Facebook className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-white font-bold mb-6">Navegação</h3>
            <ul className="space-y-3">
              <li><button onClick={() => scrollToSection('inicio')} className="text-sm hover-text-brand-primary transition-colors cursor-pointer">Início</button></li>
              <li><button onClick={() => scrollToSection('servicos')} className="text-sm hover-text-brand-primary transition-colors cursor-pointer">Serviços</button></li>
              <li><button onClick={() => scrollToSection('sobre')} className="text-sm hover-text-brand-primary transition-colors cursor-pointer">Sobre</button></li>
              <li><button onClick={() => scrollToSection('contato')} className="text-sm hover-text-brand-primary transition-colors cursor-pointer">Contato</button></li>
              <li><Link to="/loja" className="text-sm hover-text-brand-primary transition-colors">Loja</Link></li>
              <li><Link to="/blog" className="text-sm hover-text-brand-primary transition-colors">Blog</Link></li>
              <li><Link to="/perfil/admin" className="text-sm hover-text-brand-primary transition-colors">Perfil Profissional</Link></li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-white font-bold mb-6">{content.services.badge || 'Nossos Serviços'}</h3>
            <ul className="space-y-3">
              {content.services.items.slice(0, 5).map((item, idx) => (
                <li key={idx} onClick={() => scrollToSection('servicos')} className="text-sm hover-text-brand-primary transition-colors cursor-pointer">
                  {item.titulo}
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-bold mb-6">Contato</h3>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-brand-primary flex-shrink-0" />
                <span className="text-sm">{siteSettings.telefone}</span>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-brand-primary flex-shrink-0" />
                <span className="text-sm">{siteSettings.email}</span>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-brand-primary flex-shrink-0" />
                <span className="text-sm whitespace-pre-line">{siteSettings.endereco}</span>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-brand-primary flex-shrink-0" />
                <span className="text-sm">{siteSettings.horario_funcionamento || 'Segunda a Sexta: 08:00 às 18:00'}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left">
          <p className="text-xs text-slate-400">
            &copy; {new Date().getFullYear()} {siteSettings.nome_clinica}. Todos os direitos reservados.
          </p>
          <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
            <Link to="/privacidade" className="text-xs text-slate-400 hover:text-white transition-colors">Política de Privacidade</Link>
            <Link to="/termos" className="text-xs text-slate-400 hover:text-white transition-colors">Termos de Uso</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
