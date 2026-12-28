import { ArrowLeft, ShoppingBag, Trash2, Plus, Minus, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import { useCart } from '../contexts/CartContext';

export default function CheckoutPage() {
  const { items, cartTotal, updateQuantity, removeFromCart } = useCart();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      <Header />
      
      <main className="flex-grow pt-24 sm:pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="mb-6 sm:mb-8">
            <Link to="/loja" className="inline-flex items-center gap-2 text-slate-500 hover:text-cyan-600 transition-colors font-medium text-sm sm:text-base">
              <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              Voltar para a Loja
            </Link>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-800 mb-8 sm:mb-10">Seu Carrinho</h1>

          {items.length === 0 ? (
            <div className="bg-white rounded-3xl p-6 sm:p-12 text-center shadow-sm border border-slate-100">
              <div className="w-20 h-20 sm:w-24 sm:h-24 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mx-auto mb-6">
                <ShoppingBag className="w-10 h-10 sm:w-12 sm:h-12" />
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-800 mb-4">Seu carrinho está vazio</h2>
              <p className="text-sm sm:text-base text-slate-600 mb-8 max-w-md mx-auto">
                Você ainda não adicionou nenhum material de apoio ao seu carrinho. Explore nossa loja para encontrar recursos incríveis.
              </p>
              <Link 
                to="/loja" 
                className="inline-flex items-center justify-center px-6 sm:px-8 py-3.5 sm:py-4 bg-gradient-to-r from-cyan-500 to-emerald-400 text-white rounded-xl font-bold shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/40 transition-all text-sm sm:text-base"
              >
                Ir para a Loja
              </Link>
            </div>
          ) : (
            <div className="flex flex-col lg:flex-row gap-8 sm:gap-10">
              
              <div className="lg:w-2/3">
                <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <Info className="w-5 h-5 text-cyan-500" />
                    Pagamento online em breve
                  </h2>
                  <p className="text-sm sm:text-base text-slate-600 mb-6">
                    A loja ainda não recebe pagamentos pelo site. Para adquirir os materiais, fale conosco e informe os itens do seu carrinho.
                  </p>
                  <a
                    href="/#contato"
                    className="inline-flex items-center justify-center px-6 py-3.5 bg-gradient-to-r from-cyan-500 to-emerald-400 text-white rounded-xl font-bold shadow-lg shadow-cyan-500/20"
                  >
                    Falar conosco
                  </a>
                </div>
              </div>

              {/* Order Summary */}
              <div className="lg:w-1/3">
                <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100 sticky top-24 sm:top-28">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-800 mb-6">Resumo do Pedido</h2>
                  
                  <div className="space-y-4 sm:space-y-6 mb-6 max-h-[300px] sm:max-h-[400px] overflow-y-auto pr-2 hide-scrollbar">
                    {items.map(item => (
                      <div key={item.id} className="flex gap-3 sm:gap-4">
                        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-lg overflow-hidden bg-slate-100 flex-shrink-0">
                          <img src={item.imagem} alt={item.titulo} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-xs sm:text-sm font-bold text-slate-800 line-clamp-2 mb-1">{item.titulo}</h3>
                          <p className="text-emerald-600 font-bold text-xs sm:text-sm mb-2">{item.preco}</p>
                          
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1 sm:gap-2 bg-slate-50 rounded-lg p-1 border border-slate-100">
                              <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="w-5 h-5 rounded flex items-center justify-center text-slate-500 hover:bg-white hover:shadow-sm">
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="text-xs font-bold text-slate-700 w-3 text-center">{item.quantity}</span>
                              <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="w-5 h-5 rounded flex items-center justify-center text-slate-500 hover:bg-white hover:shadow-sm">
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                            <button onClick={() => removeFromCart(item.id)} className="text-slate-400 hover:text-rose-500 p-1">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-slate-100 pt-4 sm:pt-6 mb-6">
                    <div className="flex items-center justify-between mb-2 text-sm sm:text-base">
                      <span className="text-slate-500">Subtotal</span>
                      <span className="font-medium text-slate-800">R$ {cartTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>
                    <div className="flex items-center justify-between mb-4 text-sm sm:text-base">
                      <span className="text-slate-500">Desconto</span>
                      <span className="font-medium text-emerald-500">R$ 0,00</span>
                    </div>
                    <div className="flex items-center justify-between text-base sm:text-lg font-bold">
                      <span className="text-slate-800">Total</span>
                      <span className="text-emerald-600">R$ {cartTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>
                  </div>

                </div>
              </div>

            </div>
          )}

        </div>
      </main>
      
      <Footer />
    </div>
  );
}
