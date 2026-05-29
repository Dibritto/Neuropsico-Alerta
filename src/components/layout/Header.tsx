import { Link, useLocation } from 'react-router-dom';
import { ShoppingBag, Calendar, Brain, FileText, ShoppingCart, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useCart } from '../../contexts/CartContext';
import { useSiteSettings } from '../../contexts/SiteSettingsContext';

export default function Header() {
  const location = useLocation();
  const { cartCount, setIsDrawerOpen } = useCart();
  const { siteSettings } = useSiteSettings();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const scrollToSection = (id: string) => {
    setIsMobileMenuOpen(false);
    if (location.pathname !== '/') {
      window.location.href = `/#${id}`;
      return;
    }
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace('#', '');
      setTimeout(() => {
        const element = document.getElementById(id);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    }
  }, [location]);

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMobileMenuOpen]);

  return (
    <header className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-md z-50 border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-14 sm:h-18 lg:h-20 transition-all duration-300 ease-in-out gap-2 sm:gap-8">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0" onClick={() => setIsMobileMenuOpen(false)}>
            <div className="bg-gradient-to-br from-cyan-500 to-emerald-400 p-1.5 sm:p-2 rounded-lg text-white">
              <Brain className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <h1 className="text-base sm:text-xl font-bold text-slate-800 leading-tight">{siteSettings.nome_clinica || 'Neuropsico Alerta'}</h1>
              <p className="text-[9px] sm:text-xs text-slate-500 font-medium">Neuropsicopedagogia</p>
            </div>
          </Link>

          {/* Navigation - Desktop */}
          <nav className="hidden lg:flex items-center gap-8 flex-shrink-0">
            <button onClick={() => scrollToSection('inicio')} className="text-slate-600 hover:text-cyan-600 font-medium transition-colors">Início</button>
            <button onClick={() => scrollToSection('servicos')} className="text-slate-600 hover:text-cyan-600 font-medium transition-colors">Serviços</button>
            <button onClick={() => scrollToSection('sobre')} className="text-slate-600 hover:text-cyan-600 font-medium transition-colors">Sobre</button>
            <button onClick={() => scrollToSection('contato')} className="text-slate-600 hover:text-cyan-600 font-medium transition-colors">Contato</button>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2 sm:gap-4 ml-auto">
            <Link to="/blog" className="hidden md:flex items-center gap-2 text-emerald-600 font-medium hover:text-emerald-700 transition-colors px-3 py-2 rounded-full hover:bg-emerald-50 whitespace-nowrap">
              <FileText className="w-4 h-4" />
              <span>Blog</span>
            </Link>
            <Link to="/loja" className="hidden md:flex items-center gap-2 text-cyan-600 font-medium hover:text-cyan-700 transition-colors px-3 py-2 rounded-full hover:bg-cyan-50 whitespace-nowrap">
              <ShoppingBag className="w-4 h-4" />
              <span>Loja</span>
            </Link>
            
            {/* Cart Button */}
            <button 
              onClick={() => setIsDrawerOpen(true)}
              className="relative p-2 text-slate-600 hover:text-cyan-600 transition-colors rounded-full hover:bg-slate-50 flex-shrink-0"
              aria-label="Carrinho"
            >
              <ShoppingCart className="w-5 h-5 sm:w-6 sm:h-6" />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 -mt-1 -mr-1 flex h-4 w-4 sm:h-5 sm:w-5 items-center justify-center rounded-full bg-rose-500 text-[9px] sm:text-[10px] font-bold text-white shadow-sm">
                  {cartCount}
                </span>
              )}
            </button>

            <button 
              onClick={() => scrollToSection('contato')} 
              className="hidden sm:flex bg-gradient-to-r from-cyan-500 to-emerald-400 text-white px-4 lg:px-6 py-2 rounded-full font-medium items-center gap-2 hover:shadow-lg hover:shadow-cyan-500/30 transition-all transform hover:-translate-y-0.5 whitespace-nowrap flex-shrink-0 text-sm lg:text-base border-none outline-none"
            >
              <Calendar className="w-4 h-4 flex-shrink-0" />
              <span>Agendar</span>
              <span className="hidden lg:inline"> Consulta</span>
            </button>

            {/* Mobile Menu Toggle */}
            <button 
              className="lg:hidden p-2 text-slate-600 hover:text-cyan-600 transition-colors rounded-full hover:bg-slate-50 flex-shrink-0"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Menu"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <Menu className="w-5 h-5 sm:w-6 sm:h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <>
          <div 
            className="lg:hidden fixed inset-0 top-14 sm:top-18 bg-slate-900/50 backdrop-blur-sm z-40 animate-fade-in" 
            onClick={() => setIsMobileMenuOpen(false)} 
          />
          <div className="lg:hidden absolute top-14 sm:top-18 left-0 right-0 bg-white border-b border-slate-100 shadow-lg animate-fade-in max-h-[calc(100vh-3.5rem)] sm:max-h-[calc(100vh-4.5rem)] overflow-y-auto z-50">
            <div className="flex flex-col p-4 gap-2">
            <button onClick={() => scrollToSection('inicio')} className="text-left px-4 py-3 text-slate-600 hover:text-cyan-600 hover:bg-cyan-50 rounded-xl font-medium transition-colors">Início</button>
            <button onClick={() => scrollToSection('servicos')} className="text-left px-4 py-3 text-slate-600 hover:text-cyan-600 hover:bg-cyan-50 rounded-xl font-medium transition-colors">Serviços</button>
            <button onClick={() => scrollToSection('sobre')} className="text-left px-4 py-3 text-slate-600 hover:text-cyan-600 hover:bg-cyan-50 rounded-xl font-medium transition-colors">Sobre</button>
            <button onClick={() => scrollToSection('contato')} className="text-left px-4 py-3 text-slate-600 hover:text-cyan-600 hover:bg-cyan-50 rounded-xl font-medium transition-colors">Contato</button>
            
            <div className="h-px bg-slate-100 my-2"></div>
            
            <Link to="/blog" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 text-emerald-600 hover:bg-emerald-50 rounded-xl font-medium transition-colors">
              <FileText className="w-5 h-5" />
              <span>Blog</span>
            </Link>
            <Link to="/loja" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 text-cyan-600 hover:bg-cyan-50 rounded-xl font-medium transition-colors">
              <ShoppingBag className="w-5 h-5" />
              <span>Loja de Materiais</span>
            </Link>
            
            <button onClick={() => scrollToSection('contato')} className="mt-4 w-full flex justify-center bg-gradient-to-r from-cyan-500 to-emerald-400 text-white px-6 py-3.5 rounded-xl font-bold items-center gap-2 shadow-md">
              <Calendar className="w-5 h-5" />
              <span>Agende sua Consulta</span>
            </button>
          </div>
        </div>
        </>
      )}
    </header>
  );
}
