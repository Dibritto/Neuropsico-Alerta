import { useState, useEffect } from 'react';
import { Search, Filter, BookOpen, Puzzle, ChevronRight, ShoppingBag, AlertCircle, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import SEO from '../components/seo/SEO';
import { Product } from '../data/products';
import { apiService } from '../services/api';

export default function StorePage() {
  const [activeTab, setActiveTab] = useState('Todos');
  const location = useLocation();
  const navigate = useNavigate();
  const [message, setMessage] = useState<string | null>(null);
  const [productsData, setProductsData] = useState<Product[]>([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Busca inicial de Produtos
    const loadProducts = async () => {
      setIsLoading(true);
      const response = await apiService.getProducts(pagination.page, 9); // 9 produtos por página
      setProductsData(response.data || []);
      setPagination(prev => ({ ...prev, totalPages: response.pagination?.totalPages || 1 }));
      setIsLoading(false);
    };
    
    loadProducts();

    if (location.state?.message) {
      setMessage(location.state.message);
      // Clear the state so it doesn't show again on refresh
      navigate(location.pathname, { replace: true, state: {} });
      
      // Auto-hide after 5 seconds
      const timer = setTimeout(() => setMessage(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [location, navigate, pagination.page]);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      setPagination(prev => ({ ...prev, page: newPage }));
      window.scrollTo(0, 0);
    }
  };

  const filteredProducts = productsData.filter(product => {
    if (activeTab === 'Todos') return true;
    if (activeTab === 'E-books') return product.type === 'E-book';
    if (activeTab === 'Jogos') return product.type === 'Jogo';
    return true;
  });

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans text-slate-800">
      <SEO 
        title="Loja | Neuropsico Alerta" 
        description="Recursos especializados, jogos educativos e e-books criados para auxiliar no desenvolvimento cognitivo e emocional."
      />
      <Header />
      
      {/* Page Header - Matching Hero Section Style */}
      <div className="pt-28 pb-12 lg:pt-40 lg:pb-20 relative overflow-hidden">
        {/* Background elements */}
        <div className="absolute inset-0 bg-gradient-to-b from-brand-50/50 to-white -z-10" />
        <div className="w-[500px] h-[500px] bg-brand-100 rounded-full blur-3xl absolute top-0 right-0 transform translate-x-1/3 -translate-y-1/3 -z-10 opacity-40"></div>
        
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

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-50 border border-brand-100 text-brand-600 text-sm font-medium mb-6">
            <ShoppingBag className="w-4 h-4" />
            <span>Materiais de Apoio</span>
          </div>
          
          <h1 className="section-title mb-6">
            Loja <span className="text-accent-500">NeuropsicoAlerta</span>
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
                    ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/30' 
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
          {isLoading ? (
            <div className="flex justify-center items-center py-20">
              <div className="w-10 h-10 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin"></div>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {filteredProducts.map((product) => (
                <Link to={`/loja/${product.id}`} key={product.id} className="card overflow-hidden group flex flex-col">
                <div className="relative h-48 sm:h-56 overflow-hidden bg-slate-50 p-4">
                  <img 
                    src={product.image} 
                    alt={product.title} 
                    loading="lazy"
                    className="w-full h-full object-cover rounded-2xl group-hover:scale-105 transition-transform duration-500 shadow-sm"
                  />
                  <div className="absolute top-6 left-6 flex flex-col gap-2">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold shadow-sm ${
                      product.type === 'E-book' 
                        ? 'bg-brand-50 text-brand-600 border border-brand-100' 
                        : 'bg-accent-50 text-accent-600 border border-accent-100'
                    }`}>
                      {product.type === 'E-book' ? <BookOpen className="w-3.5 h-3.5" /> : <Puzzle className="w-3.5 h-3.5" />}
                      {product.type}
                    </span>
                  </div>
                </div>
                
                <div className="p-5 sm:p-8 flex flex-col flex-grow">
                  <div className="flex flex-wrap gap-2 mb-4">
                    {product.badges.map((badge, idx) => (
                      <span key={idx} className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-100 text-slate-600">
                        {badge}
                      </span>
                    ))}
                  </div>
                  
                  <h3 className="text-xl font-bold text-slate-800 mb-3 line-clamp-2 group-hover:text-brand-600 transition-colors">
                    {product.title}
                  </h3>
                  <p className="text-sm sm:text-base text-slate-600 mb-6 line-clamp-2 flex-grow">{product.description}</p>
                  
                  <div className="flex items-center justify-between mt-auto pt-6 border-t border-slate-100">
                    <span className="text-xl sm:text-2xl font-extrabold text-slate-800">
                      {product.price}
                    </span>
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-brand-50 flex items-center justify-center text-brand-600 group-hover:bg-brand-600 group-hover:text-white transition-colors">
                      <ChevronRight className="w-5 h-5" />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          )}
          
          {/* Pagination - Soft Style */}
          {pagination.totalPages > 1 && (
            <div className="mt-12 sm:mt-16 flex justify-center">
              <div className="flex items-center gap-2 sm:gap-3">
                <button 
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page === 1}
                  aria-label="Página anterior" 
                  className="w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center border border-slate-200 text-slate-400 hover:bg-slate-50 transition-colors disabled:opacity-50"
                >
                  <ChevronRight className="w-5 h-5 rotate-180" />
                </button>
                
                {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(p => (
                  <button 
                    key={p}
                    onClick={() => handlePageChange(p)}
                    aria-label={`Página ${p}`} 
                    className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center font-bold transition-all ${
                      pagination.page === p 
                        ? 'bg-brand-600 text-white shadow-md' 
                        : 'border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium'
                    }`}
                  >
                    {p}
                  </button>
                ))}

                <button 
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page === pagination.totalPages}
                  aria-label="Próxima página" 
                  className="w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50"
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
