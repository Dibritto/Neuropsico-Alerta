import React, { useState, useEffect } from 'react';
import { ArrowLeft, Brain, Target, Heart, CheckCircle2, ShoppingCart, User, BookOpen, Puzzle, Star, Shield, Zap, Smile } from 'lucide-react';
import { Link, useParams, Navigate } from 'react-router-dom';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import SEO from '../components/seo/SEO';
import { PRODUCTS, Product } from '../data/products';
import { useCart } from '../contexts/CartContext';
import { useSiteSettings } from '../contexts/SiteSettingsContext';

const DEFAULT_BENEFIT_ICONS: Record<string, React.ReactNode> = {
  target: <Target className="w-5 h-5 text-cyan-500" />,
  brain: <Brain className="w-5 h-5 text-cyan-500" />,
  heart: <Heart className="w-5 h-5 text-rose-400" />,
  check: <CheckCircle2 className="w-5 h-5 text-emerald-500" />,
  smile: <Smile className="w-5 h-5 text-cyan-500" />,
  star: <Star className="w-5 h-5 text-emerald-500" />,
  shield: <Shield className="w-5 h-5 text-blue-500" />,
  zap: <Zap className="w-5 h-5 text-amber-500" />
};

export default function ProductDetailsPage() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { siteSettings } = useSiteSettings();
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchProducts() {
      // 1. Carregar do localStorage primeiro para reação instantânea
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
          console.warn("Erro ao ler produtos do localStorage em detalhes:", e);
        }
      }

      // 2. Tentar atualizar via rede em segundo plano para paridade de banco remoto
      try {
        const res = await fetch('/api/products');
        if (res.ok) {
          const text = await res.text();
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
      } finally {
        setIsLoading(false);
      }
    }
    fetchProducts();
  }, []);
  
  // Find the product by ID
  const product = products.find(p => p.id.toString() === id);

  // Redirect if not found
  if (!product) {
    if (isLoading) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center font-sans">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-slate-600 font-medium">Carregando produto...</p>
          </div>
        </div>
      );
    }
    return <Navigate to="/loja" state={{ message: 'Produto não encontrado. Confira nossos outros materiais disponíveis.' }} replace />;
  }

  // Get related products (same category, excluding current)
  const relatedProducts = products
    .filter(p => p.categoria === product.categoria && p.id !== product.id)
    .slice(0, 3);
    
  // If not enough related products in the same category, just get some random ones
  const displayRelated = relatedProducts.length > 0 
    ? relatedProducts 
    : products.filter(p => p.id !== product.id).slice(0, 3);

  // Use product benefits if available, otherwise fallback to defaults
  const benefits = (product.beneficios && product.beneficios.length > 0) 
    ? product.beneficios.map((b: any) => {
        // Conectar ícones lógicos dinamicamente baseado no texto para visual rico
        let icon = <CheckCircle2 className="w-5 h-5 text-cyan-500" />;
        const txt = b.text.toLowerCase();
        if (txt.includes('foco') || txt.includes('atenção')) icon = DEFAULT_BENEFIT_ICONS.target;
        if (txt.includes('mental') || txt.includes('cognitivo') || txt.includes('ciência')) icon = DEFAULT_BENEFIT_ICONS.brain;
        if (txt.includes('afeto') || txt.includes('emocional') || txt.includes('sentimento')) icon = DEFAULT_BENEFIT_ICONS.heart;
        if (txt.includes('rotina') || txt.includes('família') || txt.includes('prático')) icon = DEFAULT_BENEFIT_ICONS.check;
        if (txt.includes('autonomia') || txt.includes('brincando') || txt.includes('soci')) icon = DEFAULT_BENEFIT_ICONS.smile;
        if (txt.includes('memória') || txt.includes('estímulo')) icon = DEFAULT_BENEFIT_ICONS.zap;
        if (txt.includes('seguro') || txt.includes('proteção')) icon = DEFAULT_BENEFIT_ICONS.shield;
        return { icon, text: b.text };
      })
    : [
        { icon: <Target className="w-5 h-5 text-cyan-500" />, text: "Estratégias práticas para melhorar o foco e a atenção" },
        { icon: <Brain className="w-5 h-5 text-emerald-500" />, text: "Atividades para o desenvolvimento cognitivo" },
        { icon: <Heart className="w-5 h-5 text-rose-400" />, text: "Apoio no desenvolvimento da inteligência emocional" },
        { icon: <CheckCircle2 className="w-5 h-5 text-blue-500" />, text: "Rotinas adaptadas para a realidade familiar" }
      ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800 animate-slide-up">
      <SEO 
        title={`${product.titulo} | Loja ${siteSettings.nome_clinica || 'Neuropsico Alerta'}`}
        description={product.descricao}
        image={product.imagem}
        type="product"
      />
      <Header />
      
      <main className="flex-grow pt-24 sm:pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Back Button */}
          <div className="mb-6 sm:mb-8">
            <Link to="/loja" className="inline-flex items-center gap-2 text-slate-500 hover:text-cyan-600 transition-colors font-medium text-sm sm:text-base">
              <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              Voltar para a Loja
            </Link>
          </div>

          {/* Product Main Section */}
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden mb-12 sm:mb-16">
            <div className="flex flex-col lg:flex-row">
              
              {/* Product Image (Left) */}
              <div className="w-full lg:w-1/2 bg-slate-100 relative min-h-[250px] sm:min-h-[400px] lg:min-h-[600px]">
                <img 
                  src={product.imagem} 
                  alt={product.titulo} 
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover"
                />
                {/* Decorative overlay gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
              </div>

              {/* Product Info (Right) */}
              <div className="w-full lg:w-1/2 p-5 sm:p-8 lg:p-12 flex flex-col">
                
                {/* Badge */}
                <div className="mb-4 flex flex-wrap gap-2">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                    product.tipo === 'E-book' ? 'bg-cyan-50 text-cyan-700' : 'bg-emerald-50 text-emerald-700'
                  }`}>
                    {product.tipo === 'E-book' ? <BookOpen className="w-3.5 h-3.5" /> : <Puzzle className="w-3.5 h-3.5" />}
                    {product.tipo}
                  </span>
                  {product.tags.map((badge, idx) => (
                    <span key={idx} className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-slate-100 text-slate-600">
                      {badge}
                    </span>
                  ))}
                </div>

                {/* Title */}
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-800 mb-4 leading-tight">
                  {product.titulo}
                </h1>

                {/* Price */}
                <div className="flex items-end gap-3 mb-6 sm:mb-8">
                  <span className="text-3xl sm:text-4xl font-bold text-emerald-600">{product.preco}</span>
                </div>

                {/* Description */}
                <div className="prose prose-slate mb-8">
                  <p className="text-slate-600 leading-relaxed text-base sm:text-lg">
                    {product.descricao}
                  </p>
                </div>

                {/* Benefits */}
                <div className="mb-8 sm:mb-10">
                  <h3 className="text-base sm:text-lg font-bold text-slate-800 mb-4">O que você vai encontrar:</h3>
                  <ul className="space-y-3">
                    {benefits.map((benefit, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <div className="mt-0.5 bg-slate-50 p-1.5 rounded-lg flex-shrink-0">
                          {benefit.icon || <CheckCircle2 className="w-5 h-5 text-cyan-500" />}
                        </div>
                        <span className="text-sm sm:text-base text-slate-600 font-medium">{benefit.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Author Info */}
                <Link to={`/perfil/admin`} className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100 mb-8 sm:mb-10 hover:bg-cyan-50 hover:border-cyan-200 transition-colors group">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-cyan-400 to-emerald-400 flex items-center justify-center text-white font-bold text-base sm:text-lg shadow-sm flex-shrink-0 group-hover:scale-105 transition-transform">
                    {product.autor_nome.charAt(0)}
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm text-slate-500 font-medium">Criado por</p>
                    <p className="text-sm sm:text-base text-slate-800 font-bold group-hover:text-cyan-700 transition-colors">{product.autor_nome}</p>
                    <p className="text-xs text-slate-500">{product.autor_cargo}</p>
                  </div>
                </Link>

                {/* CTA Button */}
                <div className="mt-8 sm:mt-auto">
                  <button 
                    onClick={() => addToCart(product)}
                    className="w-full py-4 px-6 sm:px-8 bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-600 hover:to-emerald-600 text-white rounded-2xl font-bold text-lg shadow-lg shadow-emerald-500/30 hover:shadow-xl hover:shadow-emerald-500/40 hover:-translate-y-1 transition-all flex items-center justify-center gap-3 active:scale-[0.98]"
                  >
                    <ShoppingCart className="w-6 h-6" />
                    Adicionar ao Carrinho
                  </button>
                  <p className="text-center text-xs text-slate-400 mt-4 flex items-center justify-center gap-1.5 flex-wrap">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                    <span>Pagamento online em breve. Fale conosco para adquirir.</span>
                  </p>
                </div>

              </div>
            </div>
          </div>

          {/* Related Products Section */}
          <div>
            <div className="flex items-center justify-between mb-6 sm:mb-8">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-800">Produtos Relacionados</h2>
              <Link to="/loja" className="text-cyan-600 hover:text-cyan-700 font-medium text-sm flex items-center gap-1">
                Ver todos <ArrowLeft className="w-4 h-4 rotate-180" />
              </Link>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {displayRelated.map((relatedProduct) => (
                <Link to={`/loja/${relatedProduct.id}`} key={relatedProduct.id} className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-xl hover:shadow-slate-200/50 transition-all group flex flex-col">
                  <div className="relative h-48 overflow-hidden bg-slate-100">
                    <img 
                      src={relatedProduct.imagem} 
                      alt={relatedProduct.titulo} 
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-4 left-4">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold shadow-sm backdrop-blur-md ${
                        relatedProduct.tipo === 'E-book' ? 'bg-white/90 text-cyan-700' : 'bg-white/90 text-emerald-700'
                      }`}>
                        {relatedProduct.tipo}
                      </span>
                    </div>
                  </div>
                  
                  <div className="p-5 flex flex-col flex-grow">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                      {relatedProduct.categoria}
                    </span>
                    <h3 className="text-lg font-bold text-slate-800 mb-2 line-clamp-2 group-hover:text-cyan-600 transition-colors">
                      {relatedProduct.titulo}
                    </h3>
                    
                    <div className="mt-auto pt-4 flex items-center justify-between">
                      <span className="text-xl font-bold text-emerald-600">{relatedProduct.preco}</span>
                      <span className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-cyan-50 group-hover:text-cyan-600 transition-colors">
                        <ArrowLeft className="w-5 h-5 rotate-180" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

        </div>
      </main>
      
      <Footer />
    </div>
  );
}
