import React, { useState, useEffect } from 'react';
import { Search, Calendar, Clock, ChevronRight, Tag, BookOpen, AlertCircle, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import SEO from '../components/seo/SEO';
import { BLOG_POSTS, BlogPost } from '../data/blog';
import { useSiteSettings } from '../contexts/SiteSettingsContext';

const CATEGORIES = ['Todas', 'TDAH', 'Dislexia', 'Dicas para Pais', 'Desenvolvimento Cognitivo', 'Autismo'];

export default function BlogPage() {
  const { siteSettings } = useSiteSettings();
  const [activeTab, setActiveTab] = useState('Todas');
  const location = useLocation();
  const navigate = useNavigate();
  const [message, setMessage] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [posts, setPosts] = useState<BlogPost[]>(BLOG_POSTS);

  // Estados da Newsletter
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterLoading, setNewsletterLoading] = useState(false);
  const [newsletterStatus, setNewsletterStatus] = useState<{ type: 'success' | 'error' | null, message: string }>({ type: null, message: '' });

  const handleSubscribeNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail || !newsletterEmail.includes('@')) {
      setNewsletterStatus({ type: 'error', message: 'Por favor, insira um e-mail válido.' });
      return;
    }
    setNewsletterLoading(true);
    setNewsletterStatus({ type: null, message: '' });
    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail }),
      });
      const data = await response.json();
      if (response.ok) {
        setNewsletterStatus({ type: 'success', message: data.msg || 'Inscrição realizada com sucesso!' });
        setNewsletterEmail('');
      } else {
        setNewsletterStatus({ type: 'error', message: data.error || 'Erro ao realizar inscrição.' });
      }
    } catch (err) {
      setNewsletterStatus({ type: 'error', message: 'Erro de conexão com o servidor.' });
    } finally {
      setNewsletterLoading(false);
    }
  };

  // Função para contar dinamicamente as categorias baseadas nos posts ativos
  const getCategoryCount = (categoryName: string) => {
    return posts.filter(post => post.categoria === categoryName).length;
  };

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
    async function fetchBlogPosts() {
      // 1. Carregar do localStorage primeiro para carregamento instantâneo de artigos editados/novos
      const savedBlog = localStorage.getItem('neuro_blog');
      if (savedBlog) {
        try {
          const parsed = JSON.parse(savedBlog);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const mapped = parsed.map((item: any) => ({
              id: item.id.toString(),
              titulo: item.titulo,
              slug: item.slug,
              categoria: item.categoria,
              data_publicacao: item.data_publicacao,
              tempo_leitura: item.tempo_leitura,
              imagem: item.imagem,
              resumo: item.resumo,
              autor_nome: item.autor_nome || 'Dra. Marina Silva',
              autor_cargo: item.autor_cargo || 'Neuropsicopedagoga'
            }));
            setPosts(mapped);
          }
        } catch (e) {
          console.warn("Erro ao carregar blog do localStorage:", e);
        }
      }

      // 2. Paridade em segundo plano com MySQL remoto se online
      try {
        const res = await fetch('/api/blog');
        if (res.ok) {
          const text = await res.text();
          if (text.trim().startsWith('[')) {
            const data = JSON.parse(text);
            if (Array.isArray(data) && data.length > 0) {
              localStorage.setItem('neuro_blog', JSON.stringify(data));
              const mapped = data.map((item: any) => ({
                id: item.id.toString(),
                titulo: item.titulo,
                slug: item.slug,
                categoria: item.categoria,
                data_publicacao: item.data_publicacao,
                tempo_leitura: item.tempo_leitura,
                imagem: item.imagem,
                resumo: item.resumo,
                autor_nome: item.autor_nome || 'Dra. Marina Silva',
              autor_cargo: item.autor_cargo || 'Neuropsicopedagoga'
              }));
              setPosts(mapped);
            }
          }
        }
      } catch (err) {
        console.warn('Falha remota ao carregar artigos, usando cache:', err);
      }
    }
    fetchBlogPosts();
  }, []);

  const filteredArticles = posts.filter(article => {
    const matchesCategory = activeTab === 'Todas' || article.categoria === activeTab;
    const matchesSearch = article.titulo.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          article.resumo.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const [currentPage, setCurrentPage] = useState(1);
  const postsPerPage = 6;
  const totalPages = Math.ceil(filteredArticles.length / postsPerPage);
  const indexOfLastPost = currentPage * postsPerPage;
  const indexOfFirstPost = indexOfLastPost - postsPerPage;
  const currentPosts = filteredArticles.slice(indexOfFirstPost, indexOfLastPost);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchQuery]);

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans text-slate-800 animate-slide-up">
      <SEO 
        title={`Blog | ${siteSettings.nome_clinica || 'Neuropsico Alerta'}`} 
        description="Artigos, dicas e novidades sobre neuropsicopedagogia, desenvolvimento infantil e aprendizagem."
      />
      <Header />
      
      {/* Page Header - Matching Hero Section Style */}
      <div className="pt-28 pb-12 lg:pt-40 lg:pb-20 relative overflow-hidden">
        {/* Background elements */}
        <div className="absolute inset-0 bg-gradient-to-b from-cyan-50/50 to-white -z-10" />
        <div className="w-[500px] h-[500px] bg-gradient-to-bl from-emerald-100 to-cyan-50 rounded-full blur-3xl absolute top-0 left-0 transform -translate-x-1/3 -translate-y-1/3 -z-10 opacity-60"></div>
        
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
            <BookOpen className="w-4 h-4" />
            <span>Conteúdo Educativo</span>
          </div>
          
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-slate-800 mb-6">
            Blog <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 to-emerald-400">{siteSettings.nome_clinica || 'Neuropsico Alerta'}</span>
          </h1>
          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto mb-10">
            Artigos, dicas e novidades sobre neuropsicopedagogia, desenvolvimento infantil e aprendizagem.
          </p>

          {/* Horizontal Filter - Soft Pill Style */}
          <div className="flex overflow-x-auto pb-4 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap sm:justify-center gap-2 sm:gap-3 hide-scrollbar">
            {CATEGORIES.map((tab) => (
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
          <div className="flex flex-col lg:flex-row gap-12">
            
            {/* Main Content - Article Grid */}
            <div className="flex-grow">
              <div className="grid sm:grid-cols-2 gap-6 sm:gap-8">
                {currentPosts.length > 0 ? currentPosts.map((article) => (
                  <Link to={`/blog/${article.slug}`} key={article.id} className="bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 transition-all group flex flex-col">
                    <div className="relative h-48 sm:h-56 overflow-hidden bg-slate-50 p-4">
                      <img 
                        src={article.imagem} 
                        alt={article.titulo} 
                        loading="lazy"
                        className="w-full h-full object-cover rounded-2xl group-hover:scale-105 transition-transform duration-500 shadow-sm"
                      />
                      <div className="absolute top-6 left-6">
                        <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold bg-blue-50 text-blue-600 border border-blue-100 shadow-sm">
                          {article.categoria}
                        </span>
                      </div>
                    </div>
                    
                    <div className="p-5 sm:p-8 flex flex-col flex-grow">
                      <h3 className="text-xl font-bold text-slate-800 mb-4 line-clamp-2 group-hover:text-cyan-600 transition-colors">
                        {article.titulo}
                      </h3>
                      <p className="text-sm sm:text-base text-slate-600 mb-4 line-clamp-3 flex-grow">
                        {article.resumo}
                      </p>
                      
                      <div 
                        className="flex items-center gap-3 mb-6 hover:bg-cyan-50 p-2 rounded-xl transition-colors cursor-pointer group/author"
                        onClick={(e) => { e.preventDefault(); e.stopPropagation(); window.location.href = '/perfil/admin'; }}
                      >
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 to-emerald-400 flex items-center justify-center text-white font-bold text-xs shadow-sm group-hover/author:scale-110 transition-transform">
                          {article.autor_nome?.charAt(0) || 'M'}
                        </div>
                        <span className="text-xs font-medium text-slate-500 group-hover/author:text-cyan-700 transition-colors">{article.autor_nome || 'Dra. Marina Silva'}</span>
                      </div>
                      
                      <div className="mt-auto pt-6 border-t border-slate-100 flex items-center justify-between text-xs sm:text-sm text-slate-500 font-medium">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-cyan-500" />
                          <span>{article.data_publicacao}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-emerald-500" />
                          <span>{article.tempo_leitura}</span>
                        </div>
                      </div>
                    </div>
                  </Link>
                )) : (
                  <div className="col-span-1 sm:col-span-2 py-12 text-center text-slate-500">
                    Nenhum artigo encontrado.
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

            {/* Sidebar (Right) - Soft Style */}
            <aside className="w-full lg:w-80 flex-shrink-0 space-y-8">
              {/* Search */}
              <div className="bg-white p-5 sm:p-8 rounded-3xl border border-slate-100 shadow-sm">
                <h3 className="font-bold text-slate-800 mb-4 text-lg">Buscar no blog</h3>
                <div className="relative">
                  <input 
                    type="text" 
                    placeholder="Digite sua busca..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-colors text-sm"
                  />
                  <Search className="w-5 h-5 text-slate-400 absolute left-4 top-3.5" />
                </div>
              </div>

              {/* Most Read Categories */}
              <div className="bg-white p-5 sm:p-8 rounded-3xl border border-slate-100 shadow-sm">
                <h3 className="font-bold text-slate-800 mb-6 text-lg flex items-center gap-2">
                  <Tag className="w-5 h-5 text-cyan-500" />
                  Categorias mais lidas
                </h3>
                <ul className="space-y-4">
                  {[
                    { name: 'TDAH', count: getCategoryCount('TDAH') },
                    { name: 'Dislexia', count: getCategoryCount('Dislexia') },
                    { name: 'Dicas para Pais', count: getCategoryCount('Dicas para Pais') },
                    { name: 'Desenvolvimento Cognitivo', count: getCategoryCount('Desenvolvimento Cognitivo') },
                    { name: 'Autismo', count: getCategoryCount('Autismo') }
                  ].map((cat) => (
                    <li key={cat.name}>
                      <button 
                        onClick={() => {
                          setActiveTab(cat.name);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="w-full flex items-center justify-between group text-left focus:outline-none"
                      >
                        <span className={`font-medium transition-colors text-left ${activeTab === cat.name ? 'text-cyan-600 font-bold' : 'text-slate-600 group-hover:text-cyan-600'}`}>{cat.name}</span>
                        <span className={`text-xs font-bold px-3 py-1 rounded-full transition-colors flex-shrink-0 ml-2 ${activeTab === cat.name ? 'bg-cyan-100 text-cyan-700' : 'bg-blue-50 text-blue-600 group-hover:bg-cyan-100'}`}>
                          {cat.count}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Latest Articles */}
              <div className="bg-white p-5 sm:p-8 rounded-3xl border border-slate-100 shadow-sm">
                <h3 className="font-bold text-slate-800 mb-6 text-lg">Últimos Artigos</h3>
                <div className="space-y-6">
                  {posts.slice(0, 3).map((article) => (
                    <Link to={`/blog/${article.slug}`} key={`latest-${article.id}`} className="flex gap-4 group cursor-pointer items-center">
                      <div className="w-20 h-20 rounded-2xl overflow-hidden flex-shrink-0 bg-slate-50 p-1.5">
                        <img 
                          src={article.imagem} 
                          alt={article.titulo} 
                          loading="lazy"
                          className="w-full h-full object-cover rounded-xl group-hover:scale-110 transition-transform duration-500"
                        />
                      </div>
                      <div className="flex flex-col justify-center">
                        <h4 className="text-sm font-bold text-slate-800 line-clamp-2 group-hover:text-cyan-600 transition-colors mb-1.5">
                          {article.titulo}
                        </h4>
                        <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-emerald-500" />
                          {article.data_publicacao}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
              
              {/* Newsletter Banner - Soft Gradient */}
              <div className="bg-gradient-to-br from-cyan-500 to-emerald-400 p-5 sm:p-8 rounded-3xl shadow-lg text-white text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl transform translate-x-1/2 -translate-y-1/2"></div>
                <h3 className="font-bold text-xl mb-3 relative z-10">Assine nossa Newsletter</h3>
                <p className="text-cyan-50 text-sm mb-6 relative z-10">Receba dicas e novidades exclusivas sobre neuropsicopedagogia.</p>
                <form onSubmit={handleSubscribeNewsletter} className="relative z-10 space-y-3">
                  <input 
                    type="email" 
                    placeholder="Seu melhor e-mail" 
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    disabled={newsletterLoading}
                    className="w-full px-5 py-3.5 rounded-2xl bg-white/20 border border-white/30 text-white placeholder:text-white/80 focus:outline-none focus:ring-2 focus:ring-white/50 text-sm"
                    required
                  />
                  <button 
                    type="submit"
                    disabled={newsletterLoading}
                    className="w-full py-3.5 rounded-2xl bg-white text-cyan-600 font-bold hover:bg-slate-50 hover:shadow-lg transition-all transform hover:-translate-y-0.5 text-sm flex items-center justify-center gap-2 disabled:opacity-80"
                  >
                    {newsletterLoading ? (
                      <div className="w-5 h-5 border-2 border-cyan-600 border-t-transparent rounded-full animate-spin"></div>
                    ) : 'Inscrever-se'}
                  </button>
                </form>
                {newsletterStatus.type && (
                  <div className={`mt-4 p-3 rounded-xl text-xs font-medium relative z-10 animate-fade-in ${
                    newsletterStatus.type === 'success' ? 'bg-emerald-500/20 text-white border border-emerald-500/30' : 'bg-rose-500/20 text-white border border-rose-500/30'
                  }`}>
                    {newsletterStatus.message}
                  </div>
                )}
              </div>
            </aside>
            
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
