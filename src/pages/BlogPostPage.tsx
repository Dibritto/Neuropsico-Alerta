import { ArrowLeft, Calendar, Clock, Tag, Share2, Facebook, Twitter, Linkedin, ChevronRight } from 'lucide-react';
import { Link, useParams, Navigate } from 'react-router-dom';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import SEO from '../components/seo/SEO';
import { useState, useEffect } from 'react';
import { BlogPost } from '../data/blog';
import { apiService } from '../services/api';

export default function BlogPostPage() {
  const { slug } = useParams();
  
  const [blogData, setBlogData] = useState<BlogPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadBlogData = async () => {
      setIsLoading(true);
      const response = await apiService.getBlogPosts();
      setBlogData(response.data || []);
      setIsLoading(false);
    };
    loadBlogData();
  }, []);

  // Find the post by slug
  const post = blogData.find(p => p.slug === slug);

  // Redirect if not found after loading
  if (!isLoading && !post) {
    return <Navigate to="/blog" state={{ message: 'Artigo não encontrado. Que tal ler um destes?' }} replace />;
  }

  if (isLoading || !post) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
        <Header />
        <div className="flex-grow flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  // Get related posts (same category, excluding current)
  const relatedPosts = blogData
    .filter(p => p.category === post.category && p.id !== post.id)
    .slice(0, 3);
    
  // If not enough related posts in the same category, just get some random ones
  const displayRelated = relatedPosts.length > 0 
    ? relatedPosts 
    : blogData.filter(p => p.id !== post.id).slice(0, 3);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      <SEO 
        title={`${post.title} | Blog Neuropsico Alerta`}
        description={post.summary}
        image={post.image}
        type="article"
      />
      <Header />
      
      <main className="flex-grow pt-28 pb-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Back Button */}
          <div className="mb-8">
            <Link to="/blog" className="inline-flex items-center gap-2 text-slate-500 hover:text-brand-600 transition-colors font-medium">
              <ArrowLeft className="w-5 h-5" />
              Voltar para o Blog
            </Link>
          </div>

          {/* Article Header */}
          <header className="mb-10">
            <div className="flex items-center gap-3 mb-6">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-brand-50 text-brand-700">
                {post.category}
              </span>
              <div className="flex items-center gap-1.5 text-sm text-slate-500 font-medium">
                <Calendar className="w-4 h-4 text-brand-500" />
                <span>{post.date}</span>
              </div>
              <div className="flex items-center gap-1.5 text-sm text-slate-500 font-medium">
                <Clock className="w-4 h-4 text-emerald-500" />
                <span>{post.readTime}</span>
              </div>
            </div>

            <h1 className="text-3xl md:text-5xl font-bold text-slate-800 mb-6 leading-tight">
              {post.title}
            </h1>

            <p className="text-xl text-slate-600 leading-relaxed mb-8">
              {post.summary}
            </p>

            {/* Author Info */}
            <div className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-slate-100 shadow-sm inline-flex">
              <div className="w-12 h-12 rounded-full bg-brand-600 flex items-center justify-center text-white font-bold text-lg shadow-sm">
                {post.author.name.charAt(0)}
              </div>
              <div>
                <p className="text-slate-800 font-bold">{post.author.name}</p>
                <p className="text-xs text-slate-500">{post.author.role}</p>
              </div>
            </div>
          </header>

          {/* Featured Image */}
          <div className="rounded-3xl overflow-hidden mb-12 shadow-md">
            <img 
              src={post.image} 
              alt={post.title} 
              className="w-full h-[400px] md:h-[500px] object-cover"
            />
          </div>

          {/* Article Content */}
          <article className="prose prose-lg prose-slate max-w-none mb-16 prose-headings:text-slate-800 prose-a:text-brand-600 hover:prose-a:text-brand-700 prose-img:rounded-2xl">
            {post.content ? (
              post.content.split('\n\n').map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))
            ) : (
              <p>{post.summary}</p>
            )}
          </article>

          {/* Share and Tags */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 py-8 border-t border-b border-slate-200 mb-16">
            <div className="flex items-center gap-3">
              <Tag className="w-5 h-5 text-slate-400" />
              <div className="flex gap-2">
                <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-sm font-medium hover:bg-slate-200 transition-colors cursor-pointer">
                  {post.category}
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
                <button className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-blue-50 hover:text-blue-600 transition-colors">
                  <Facebook className="w-4 h-4" />
                </button>
                <button className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-sky-50 hover:text-sky-500 transition-colors">
                  <Twitter className="w-4 h-4" />
                </button>
                <button className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-blue-50 hover:text-blue-700 transition-colors">
                  <Linkedin className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Related Articles */}
          <div>
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-slate-800">Leia também</h2>
              <Link to="/blog" className="text-brand-600 hover:text-brand-700 font-medium text-sm flex items-center gap-1">
                Ver todos <ArrowLeft className="w-4 h-4 rotate-180" />
              </Link>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {displayRelated.map((article) => (
                <Link to={`/blog/${article.slug}`} key={article.id} className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-xl hover:shadow-slate-200/50 transition-all group flex flex-col">
                  <div className="relative h-48 overflow-hidden bg-slate-100">
                    <img 
                      src={article.image} 
                      alt={article.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-4 left-4">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-white/90 text-brand-700 shadow-sm backdrop-blur-md">
                        {article.category}
                      </span>
                    </div>
                  </div>
                  
                  <div className="p-6 flex flex-col flex-grow">
                    <h3 className="text-lg font-bold text-slate-800 mb-3 line-clamp-2 group-hover:text-emerald-600 transition-colors">
                      {article.title}
                    </h3>
                    
                    <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-cyan-500" />
                        <span>{article.date}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-emerald-500" />
                        <span>{article.readTime}</span>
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
