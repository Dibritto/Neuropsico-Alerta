import { useState, useEffect } from 'react';
import { Search, Filter, BookOpen, Puzzle, ChevronRight, ShoppingBag, AlertCircle, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import SEO from '../components/seo/SEO';
import { PRODUCTS, Product } from '../data/products';
import { useSiteSettings } from '../contexts/SiteSettingsContext';

export default function StorePage() {
  const { siteSettings } = useSiteSettings();
  const [activeTab, setActiveTab] = useState('Todos');
  const location = useLocation();
  const navigate = useNavigate();
  const [message, setMessage] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (location.state?.message) {
      setMessage(location.state.message);
      // Clear the state so it doesn't show again on refresh
      navigate(location.pathname, { replace: true, state: {} });
      
      // Auto-hide after 5 seconds
      const timer = setTimeout(() => setMessage(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [location, navigate]);

  useEffect(() => {
    async function fetchProducts() {
      // 1. Carregar do localStorage primeiro para reação instantânea de modificações
      const savedProds = localStorage.getItem('neuro_products');
      if (savedProds) {
        try {
          const parsed = JSON.parse(savedProds);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const mapped = parsed.map((item: any) => {
              let parsedBenefits = [];
              if (item.beneficios) {
                try {
                  parsedBenefits = typeof item.beneficios === 'string' ? JSON.parse(item.beneficios) : item.beneficios;
                } catch (pe) {
                  parsedBenefits = [];
                }
              }
              const badgesArr = item.tags 
                ? (Array.isArray(item.tags) ? item.tags : item.tags.split(',').map((b: string) => b.trim())) 
                : [];
              return {
                id: item.id.toString(),
                titulo: item.titulo,
                slug: item.slug,
                categoria: item.categoria,
                preco: item.preco,
                tipo: item.tipo as 'E-book' | 'Jogo',
                descricao: item.descricao,
                imagem: item.imagem,
                autor_nome: item.autor_nome || 'Dra. Marina Silva',
              autor_cargo: item.autor_cargo || 'Neuropsicopedagoga',
                tags: badgesArr,
                beneficios: parsedBenefits
              };
            });
            setProducts(mapped);
          }
        } catch (e) {
          console.warn("Erro ao ler produtos do localStorage:", e);
        }
      }

      // 2. Tentar atualizar via rede em segundo plano para paridade de banco remoto
      try {
        const res = await fetch('/api/products');
        if (res.ok) {
          const text = await res.text();
          // Garante que é JSON de fato e não HTML de erro do Vite
          if (text.trim().startsWith('[')) {
            const data = JSON.parse(text);
            if (Array.isArray(data) && data.length > 0) {
              localStorage.setItem('neuro_products', JSON.stringify(data));
              const mapped = data.map((item: any) => {
                let parsedBenefits = [];
                if (item.beneficios) {
                  try {
                    parsedBenefits = typeof item.beneficios === 'string' ? JSON.parse(item.beneficios) : item.beneficios;
                  } catch (pe) {
                    parsedBenefits = [];
                  }
                }
                const badgesArr = item.tags 
                  ? (Array.isArray(item.tags) ? item.tags : item.tags.split(',').map((b: string) => b.trim())) 
                  : [];
                return {
                  id: item.id.toString(),
                  titulo: item.titulo,
                  slug: item.slug,
                  categoria: item.categoria,
                  preco: item.preco,
                  tipo: item.tipo as 'E-book' | 'Jogo',
                  descricao: item.descricao,
                  imagem: item.imagem,
                  autor_nome: item.autor_nome || 'Dra. Marina Silva',
              autor_cargo: item.autor_cargo || 'Neuropsicopedagoga',
                  tags: badgesArr,
                  beneficios: parsedBenefits
                };
              });
              setProducts(mapped);
            }
          }
        }
      } catch (err) {
        console.warn('Falha remota ao obter produtos, usando cache:', err);
      }
    }
    fetchProducts();
  }, []);

  const filteredProducts = products.filter(product => {
    const matchesTab = activeTab === 'Todos' || 
                      (activeTab === 'E-books' && product.tipo === 'E-book') || 
                      (activeTab === 'Jogos' && product.tipo === 'Jogo');
    const matchesSearch = product.titulo.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          product.descricao.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 6;
  const totalPages = Math.ceil(filteredProducts.length / productsPerPage);
  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = filteredProducts.slice(indexOfFirstProduct, indexOfLastProduct);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchQuery]);

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans text-slate-800 animate-slide-up">
      <SEO 
        title={`Loja | ${siteSettings.nome_clinica || 'Neuropsico Alerta'}`} 
        description="Recursos especializados, jogos educativos e e-books criados para auxiliar no desenvolvimento cognitivo e emocional."
      />
      <Header />
      
      {/* Page Header - Matching Hero Section Style */}
      <div className="pt-28 pb-12 lg:pt-40 lg:pb-20 relative overflow-hidden">
        {/* Background elements */}
        <div className="absolute inset-0 bg-gradient-to-b from-cyan-50/50 to-white -z-10" />
        <div className="w-[500px] h-[500px] bg-gradient-to-tr from-cyan-100 to-emerald-50 rounded-full blur-3xl absolute top-0 right-0 transform translate-x-1/3 -translate-y-1/3 -z-10 opacity-60"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative text-center">
          
          {/* Toast Message */}
          {message && (
            <div className="mb-8 inline-flex items-center gap-3 px-4 py-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl shadow-sm animate-fade-in text-sm sm:text-base text-left">
              <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0" />
              <span className="font-medium">{message}</span>
              <button onClick={() => setMessage(null)} className="ml-2 text-amber-600 hover:text-amber-900 flex-shrink-0">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 border border-blue-100 text-blue-600 text-sm font-medium mb-6">
            <ShoppingBag className="w-4 h-4" />
            <span>Materiais de Apoio</span>
          </div>
          
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-slate-800 mb-6">
            Loja <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 to-emerald-400">NeuropsicoAlerta</span>
          </h1>
          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto mb-10">
            Recursos especializados, jogos educativos e e-books criados para auxiliar no desenvolvimento cognitivo e emocional.
          </p>

          {/* Horizontal Filter - Soft Pill Style */}
          <div className="flex overflow-x-auto pb-4 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap sm:justify-center gap-2 sm:gap-3 hide-scrollbar">
            {['Todos', 'E-books', 'Jogos'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-5 sm:px-8 py-2.5 sm:py-3 rounded-full text-sm font-bold transition-all transform hover:-translate-y-0.5 whitespace-nowrap flex-shrink-0 ${
                  activeTab === tab 
                    ? 'bg-gradient-to-r from-cyan-500 to-emerald-400 text-white shadow-lg shadow-cyan-500/30' 
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      <main className="flex-grow pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Product Grid - Matching Services Section Style */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {currentProducts.length > 0 ? (
              currentProducts.map((product) => (
                <Link to={`/loja/${product.id}`} key={product.id} className="bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 transition-all group flex flex-col">
                  <div className="relative h-48 sm:h-56 overflow-hidden bg-slate-50 p-4">
                    <img 
                      src={product.imagem} 
                      alt={product.titulo} 
                      loading="lazy"
                      className="w-full h-full object-cover rounded-2xl group-hover:scale-105 transition-transform duration-500 shadow-sm"
                    />
                    <div className="absolute top-6 left-6 flex flex-col gap-2">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold shadow-sm ${
                        product.tipo === 'E-book' 
                          ? 'bg-blue-50 text-blue-600 border border-blue-100' 
                          : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                      }`}>
                        {product.tipo === 'E-book' ? <BookOpen className="w-3.5 h-3.5" /> : <Puzzle className="w-3.5 h-3.5" />}
                        {product.tipo}
                      </span>
                    </div>
                  </div>
                  
                  <div className="p-5 sm:p-8 flex flex-col flex-grow">
                    <div className="flex flex-wrap gap-2 mb-4">
                      {product.tags.map((badge, idx) => (
                        <span key={idx} className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-100 text-slate-600">
                          {badge}
                        </span>
                      ))}
                    </div>
                    
                    <h3 className="text-xl font-bold text-slate-800 mb-3 line-clamp-2 group-hover:text-cyan-600 transition-colors">
                      {product.titulo}
                    </h3>
                    <p className="text-sm sm:text-base text-slate-600 mb-4 line-clamp-2 flex-grow">{product.descricao}</p>
                    
                    <div 
                      className="flex items-center gap-3 mb-6 hover:bg-cyan-50 p-2 rounded-xl transition-colors cursor-pointer group/author"
                      onClick={(e) => { e.preventDefault(); e.stopPropagation(); window.location.href = '/perfil/admin'; }}
                    >
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 to-emerald-400 flex items-center justify-center text-white font-bold text-xs shadow-sm group-hover/author:scale-110 transition-transform">
                        {product.autor_nome?.charAt(0) || 'M'}
                      </div>
                      <span className="text-xs font-medium text-slate-500 group-hover/author:text-cyan-700 transition-colors">{product.autor_nome || 'Dra. Marina Silva'}</span>
                    </div>
                    
                    <div className="flex items-center justify-between mt-auto pt-6 border-t border-slate-100">
                      <span className="text-xl sm:text-2xl font-extrabold text-slate-800">
                        {product.preco}
                      </span>
                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 group-hover:bg-blue-100 transition-colors">
                        <ChevronRight className="w-5 h-5" />
                      </div>
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <div className="col-span-1 sm:col-span-2 lg:col-span-3 py-12 text-center text-slate-500">
                Nenhum produto encontrado.
              </div>
            )}
          </div>
          
          {/* Pagination - Soft Style */}
          {totalPages > 1 && (
            <div className="mt-12 sm:mt-16 flex justify-center">
              <div className="flex items-center gap-2 sm:gap-3">
                <button 
                  aria-label="Página anterior" 
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center border transition-colors ${currentPage === 1 ? 'border-slate-100 text-slate-300 cursor-not-allowed' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                >
                  <ChevronRight className="w-5 h-5 rotate-180" />
                </button>
                
                {Array.from({ length: totalPages }).map((_, idx) => (
                  <button 
                    key={idx}
                    aria-label={`Página ${idx + 1}`}
                    onClick={() => setCurrentPage(idx + 1)}
                    className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center font-bold transition-colors ${currentPage === idx + 1 ? 'bg-gradient-to-r from-cyan-500 to-emerald-400 text-white shadow-md' : 'border border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                  >
                    {idx + 1}
                  </button>
                ))}
                
                <button 
                  aria-label="Próxima página" 
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center border transition-colors ${currentPage === totalPages ? 'border-slate-100 text-slate-300 cursor-not-allowed' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}
          
        </div>
      </main>
      <Footer />
    </div>
  );
}
