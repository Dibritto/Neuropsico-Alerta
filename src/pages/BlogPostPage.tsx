import { useState, useEffect } from 'react';
import { ArrowLeft, Calendar, Clock, Tag, Share2, Facebook, Twitter, Linkedin, ChevronRight } from 'lucide-react';
import { Link, useParams, Navigate } from 'react-router-dom';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import SEO from '../components/seo/SEO';
import { BLOG_POSTS, BlogPost } from '../data/blog';
import { useSiteSettings } from '../contexts/SiteSettingsContext';

export default function BlogPostPage() {
  const { slug } = useParams();
  const { siteSettings } = useSiteSettings();
  const [posts, setPosts] = useState<BlogPost[]>(BLOG_POSTS);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchBlogPosts() {
      // 1. Carregar do localStorage primeiro para carregamento instantâneo de artigos novos/editados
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
              autor_cargo: item.autor_cargo || 'Neuropsicopedagoga',
              conteudo: item.conteudo
            }));
            setPosts(mapped);
          }
        } catch (e) {
          console.warn("Erro ao ler localStorage do blog em detalhes:", e);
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
              autor_cargo: item.autor_cargo || 'Neuropsicopedagoga',
                conteudo: item.conteudo
              }));
              setPosts(mapped);
            }
          }
        }
      } catch (err) {
        console.warn('Falha remota ao obter posts, usando cache:', err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchBlogPosts();
  }, []);

  const post = posts.find(p => p.slug === slug);

  // Redirect if not found
  if (!post) {
    if (isLoading) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center font-sans">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-slate-600 font-medium animate-pulse">Carregando conteúdo clínico...</p>
          </div>
        </div>
      );
    }
    return <Navigate to="/blog" state={{ message: 'Artigo não encontrado. Que tal ler um destes?' }} replace />;
  }

  // Get related posts (same category, excluding current)
  const relatedPosts = posts
    .filter(p => p.categoria === post.categoria && p.id !== post.id)
    .slice(0, 3);
    
  // If not enough related posts in the same category, just get some random ones
  const displayRelated = relatedPosts.length > 0 
    ? relatedPosts 
    : posts.filter(p => p.id !== post.id).slice(0, 3);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800 animate-slide-up">
      <SEO 
        title={`${post.titulo} | Blog ${siteSettings.nome_clinica || 'Neuropsico Alerta'}`}
        description={post.resumo}
        image={post.imagem}
        type="article"
      />
      <Header />
      
      <main className="flex-grow pt-28 pb-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Back Button */}
          <div className="mb-8">
            <Link to="/blog" className="inline-flex items-center gap-2 text-slate-500 hover:text-emerald-600 transition-colors font-medium">
              <ArrowLeft className="w-5 h-5" />
              Voltar para o Blog
            </Link>
          </div>

          {/* Article Header */}
          <header className="mb-10">
            <div className="flex items-center gap-3 mb-6">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-cyan-50 text-cyan-700">
                {post.categoria}
              </span>
              <div className="flex items-center gap-1.5 text-sm text-slate-500 font-medium">
                <Calendar className="w-4 h-4 text-cyan-500" />
                <span>{post.data_publicacao}</span>
              </div>
              <div className="flex items-center gap-1.5 text-sm text-slate-500 font-medium">
                <Clock className="w-4 h-4 text-emerald-500" />
                <span>{post.tempo_leitura}</span>
              </div>
            </div>

            <h1 className="text-3xl md:text-5xl font-bold text-slate-800 mb-6 leading-tight">
              {post.titulo}
            </h1>

            <p className="text-xl text-slate-600 leading-relaxed mb-8">
              {post.resumo}
            </p>

            {/* Author Info */}
            <Link to={`/perfil/admin`} className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-slate-100 shadow-sm inline-flex hover:bg-cyan-50 hover:border-cyan-200 transition-colors group">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-400 to-emerald-400 flex items-center justify-center text-white font-bold text-lg shadow-sm group-hover:scale-105 transition-transform">
                {post.autor_nome.charAt(0)}
              </div>
              <div>
                <p className="text-slate-800 font-bold group-hover:text-cyan-700 transition-colors">{post.autor_nome}</p>
                <p className="text-xs text-slate-500">{post.autor_cargo}</p>
              </div>
            </Link>
          </header>

          {/* Featured Image */}
          <div className="rounded-3xl overflow-hidden mb-12 shadow-md">
            <img 
              src={post.imagem} 
              alt={post.titulo} 
              className="w-full h-[400px] md:h-[500px] object-cover"
            />
          </div>
          {/* Article Content */}
          <article className="prose prose-lg prose-slate max-w-none mb-16 prose-headings:text-slate-800 prose-a:text-cyan-600 hover:prose-a:text-cyan-700 prose-img:rounded-2xl">
            {post.conteudo ? (
              <div className="space-y-6 whitespace-pre-line text-slate-700 leading-relaxed font-sans text-base sm:text-lg">
                {post.conteudo.split('\n\n').map((paragraph, index) => {
                  if (paragraph.startsWith('### ')) {
                    return <h3 key={index} className="text-xl sm:text-2xl font-bold text-slate-800 mt-8 mb-4">{paragraph.replace('### ', '')}</h3>;
                  }
                  if (paragraph.startsWith('## ')) {
                    return <h2 key={index} className="text-2xl sm:text-3xl font-bold text-slate-800 mt-10 mb-5">{paragraph.replace('## ', '')}</h2>;
                  }
                  if (paragraph.startsWith('- ')) {
                    return (
                      <ul key={index} className="list-disc pl-6 space-y-2 text-slate-700">
                        {paragraph.split('\n').map((li, i) => (
                          <li key={i}>{li.replace('- ', '')}</li>
                        ))}
                      </ul>
                    );
                  }
                  return <p key={index}>{paragraph}</p>;
                })}
              </div>
            ) : (
              <>
                <p>
                  O desenvolvimento infantil é uma jornada complexa e fascinante. Cada criança tem seu próprio ritmo, 
                  mas existem marcos importantes que nos ajudam a entender se o progresso está ocorrendo como esperado. 
                  Neste artigo, vamos explorar aspectos fundamentais da neuropsicopedagogia aplicados ao dia a dia.
                </p>
                
                <h2>A Importância da Observação Atenta</h2>
                <p>
                  Muitas vezes, os primeiros sinais de que uma criança precisa de um apoio diferenciado surgem em 
                  situações cotidianas: na hora de brincar, durante as refeições ou no momento de fazer a lição de casa. 
                  A observação atenta e sem julgamentos é a ferramenta mais poderosa que pais e educadores possuem.
                </p>
                
                <blockquote>
                  "O cérebro da criança é como uma esponja, mas cada esponja absorve a água de uma maneira diferente. 
                  Nosso papel não é mudar a esponja, mas entender como ela funciona."
                </blockquote>

                <h2>Estratégias Práticas para o Dia a Dia</h2>
                <p>
                  Aqui estão algumas abordagens validadas pela neuropsicopedagogia que você pode começar a aplicar hoje mesmo:
                </p>
                <ul>
                  <li><strong>Estabeleça rotinas visuais:</strong> Crianças, especialmente aquelas com TDAH ou Autismo, beneficiam-se imensamente de quadros de rotina com imagens claras.</li>
                  <li><strong>Divida tarefas complexas:</strong> Em vez de pedir "arrume seu quarto", tente "primeiro guarde os brinquedos na caixa, depois arrume a cama".</li>
                  <li><strong>Valide as emoções:</strong> Antes de corrigir um comportamento, reconheça o sentimento por trás dele. "Eu vejo que você está frustrado porque o brinquedo quebrou".</li>
                  <li><strong>Celebre o esforço, não apenas o resultado:</strong> O foco deve estar no processo de aprendizagem e na persistência.</li>
                </ul>

                <h2>O Papel do Brincar</h2>
                <p>
                  O brincar não é apenas um passatempo; é o trabalho da criança. É através da brincadeira que conexões 
                  neurais vitais são formadas, habilidades sociais são testadas e a regulação emocional é praticada. 
                  Jogos de tabuleiro, brincadeiras ao ar livre e atividades de faz-de-conta são laboratórios de 
                  desenvolvimento cognitivo.
                </p>

                <h2>Conclusão</h2>
                <p>
                  Lembre-se: buscar ajuda profissional não é um sinal de falha, mas um ato de amor e responsabilidade. 
                  Se você tem dúvidas sobre o desenvolvimento do seu filho, um neuropsicopedagogo pode oferecer a 
                  orientação e as ferramentas necessárias para que a criança alcance seu pleno potencial.
                </p>
              </>
            )}
          </article>

          {/* Share and Tags */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 py-8 border-t border-b border-slate-200 mb-16">
            <div className="flex items-center gap-3">
              <Tag className="w-5 h-5 text-slate-400" />
              <div className="flex gap-2">
                <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-sm font-medium hover:bg-slate-200 transition-colors cursor-pointer">
                  {post.categoria}
                </span>
                <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-sm font-medium hover:bg-slate-200 transition-colors cursor-pointer">
                  Educação
                </span>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <span className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Share2 className="w-4 h-4" /> Compartilhar:
              </span>
              <div className="flex gap-2">
                <button 
                  onClick={() => window.open(`https://www.facebook.com/sharer/sharer.php?u=${window.location.href}`, '_blank')}
                  className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-blue-50 hover:text-blue-600 transition-colors cursor-pointer"
                >
                  <Facebook className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => window.open(`https://twitter.com/intent/tweet?url=${window.location.href}&text=${encodeURIComponent(post.titulo)}`, '_blank')}
                  className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-sky-50 hover:text-sky-500 transition-colors cursor-pointer"
                >
                  <Twitter className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${window.location.href}`, '_blank')}
                  className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-blue-50 hover:text-blue-700 transition-colors cursor-pointer"
                >
                  <Linkedin className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Related Articles */}
          <div>
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-slate-800">Leia também</h2>
              <Link to="/blog" className="text-emerald-600 hover:text-emerald-700 font-medium text-sm flex items-center gap-1">
                Ver todos <ArrowLeft className="w-4 h-4 rotate-180" />
              </Link>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {displayRelated.map((article) => (
                <Link to={`/blog/${article.slug}`} key={article.id} className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-xl hover:shadow-slate-200/50 transition-all group flex flex-col">
                  <div className="relative h-48 overflow-hidden bg-slate-100">
                    <img 
                      src={article.imagem} 
                      alt={article.titulo} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-4 left-4">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-white/90 text-cyan-700 shadow-sm backdrop-blur-md">
                        {article.categoria}
                      </span>
                    </div>
                  </div>
                  
                  <div className="p-6 flex flex-col flex-grow">
                    <h3 className="text-lg font-bold text-slate-800 mb-3 line-clamp-2 group-hover:text-emerald-600 transition-colors">
                      {article.titulo}
                    </h3>
                    
                    <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-cyan-500" />
                        <span>{article.data_publicacao}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-emerald-500" />
                        <span>{article.tempo_leitura}</span>
                      </div>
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
