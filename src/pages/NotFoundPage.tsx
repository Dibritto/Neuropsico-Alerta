import { Link } from 'react-router-dom';
import { Home, ShoppingBag, Map } from 'lucide-react';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col font-sans text-slate-800 bg-slate-50">
      <Header />
      
      <main className="flex-grow flex items-center justify-center relative overflow-hidden py-20">
        {/* Background Blobs */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
          <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-cyan-200/30 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
          <div className="absolute top-[20%] right-[-10%] w-96 h-96 bg-emerald-200/30 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000"></div>
          <div className="absolute bottom-[-20%] left-[20%] w-96 h-96 bg-blue-200/30 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-4000"></div>
        </div>

        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-4xl mx-auto bg-white/60 backdrop-blur-xl rounded-3xl shadow-xl border border-white/50 overflow-hidden flex flex-col md:flex-row">
            
            {/* Image Section */}
            <div className="md:w-1/2 relative h-64 md:h-auto">
              <img 
                src="https://images.unsplash.com/photo-1587654780291-39c9404d746b?q=80&w=1000&auto=format&fit=crop" 
                alt="Criança brincando com blocos" 
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-cyan-900/40 to-transparent mix-blend-overlay"></div>
            </div>

            {/* Content Section */}
            <div className="md:w-1/2 p-6 sm:p-10 md:p-14 flex flex-col justify-center text-center md:text-left">
              <div className="w-16 h-16 bg-cyan-100 text-cyan-600 rounded-2xl flex items-center justify-center mb-6 mx-auto md:mx-0 shadow-sm">
                <Map className="w-8 h-8" />
              </div>
              
              <h1 className="text-4xl md:text-5xl font-extrabold text-slate-800 mb-4 tracking-tight">
                Ops! <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 to-emerald-500">404</span>
              </h1>
              
              <h2 className="text-2xl font-bold text-slate-700 mb-4">
                Página não encontrada
              </h2>
              
              <p className="text-slate-600 mb-8 leading-relaxed">
                Parece que você se perdeu na nossa trilha de aprendizado. A página que você está procurando pode ter sido movida, excluída ou talvez nunca tenha existido.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
                <Link 
                  to="/" 
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-gradient-to-r from-cyan-500 to-emerald-400 text-white font-bold rounded-xl shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/40 hover:-translate-y-0.5 transition-all duration-300"
                >
                  <Home className="w-5 h-5" />
                  Voltar para Home
                </Link>
                <Link 
                  to="/loja" 
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-white text-cyan-600 font-bold rounded-xl shadow-sm border border-cyan-100 hover:border-cyan-300 hover:bg-cyan-50 hover:-translate-y-0.5 transition-all duration-300"
                >
                  <ShoppingBag className="w-5 h-5" />
                  Ir para a Loja
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
