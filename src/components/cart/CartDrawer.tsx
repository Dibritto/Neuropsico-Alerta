import { X, Plus, Minus, ShoppingBag, ArrowRight, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../contexts/CartContext';

export default function CartDrawer() {
  const { items, isDrawerOpen, setIsDrawerOpen, updateQuantity, removeFromCart, cartTotal } = useCart();
  const navigate = useNavigate();

  if (!isDrawerOpen) return null;

  const handleCheckout = () => {
    setIsDrawerOpen(false);
    navigate('/carrinho');
  };

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[60] transition-opacity animate-fade-in"
        onClick={() => setIsDrawerOpen(false)}
      />

      {/* Drawer */}
      <div className="fixed inset-y-0 right-0 w-full sm:w-96 bg-white shadow-2xl z-[70] flex flex-col transform transition-transform duration-300 ease-in-out">
        
        {/* Header */}
        <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2 text-slate-800">
            <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-500" />
            <h2 className="text-base sm:text-lg font-bold">Seu Carrinho</h2>
          </div>
          <button 
            onClick={() => setIsDrawerOpen(false)}
            className="p-1.5 sm:p-2 rounded-full hover:bg-slate-200 text-slate-500 transition-colors"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 hide-scrollbar">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-slate-50 rounded-full flex items-center justify-center text-slate-300">
                <ShoppingBag className="w-8 h-8 sm:w-10 sm:h-10" />
              </div>
              <p className="text-sm sm:text-base text-slate-500 font-medium">Seu carrinho está vazio.</p>
              <button 
                onClick={() => setIsDrawerOpen(false)}
                className="text-sm sm:text-base text-cyan-600 font-bold hover:text-cyan-700"
              >
                Continuar comprando
              </button>
            </div>
          ) : (
            <div className="space-y-4 sm:space-y-6">
              {items.map(item => (
                <div key={item.id} className="flex gap-3 sm:gap-4">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-slate-100 flex-shrink-0">
                    <img src={item.imagem} alt={item.titulo} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 flex flex-col min-w-0">
                    <h3 className="text-xs sm:text-sm font-bold text-slate-800 line-clamp-2 mb-1">{item.titulo}</h3>
                    <p className="text-emerald-600 font-bold text-xs sm:text-sm mb-2">{item.preco}</p>
                    
                    <div className="flex items-center justify-between mt-auto flex-shrink-0">
                      <div className="flex items-center gap-2 sm:gap-3 bg-slate-50 rounded-lg p-1 border border-slate-100 flex-shrink-0">
                        <button 
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="w-5 h-5 sm:w-6 sm:h-6 rounded-md flex items-center justify-center text-slate-500 hover:bg-white hover:shadow-sm transition-all"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs sm:text-sm font-bold text-slate-700 w-3 sm:w-4 text-center">{item.quantity}</span>
                        <button 
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="w-5 h-5 sm:w-6 sm:h-6 rounded-md flex items-center justify-center text-slate-500 hover:bg-white hover:shadow-sm transition-all"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <button 
                        onClick={() => removeFromCart(item.id)}
                        className="text-slate-400 hover:text-rose-500 transition-colors p-1 flex-shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-slate-100 p-4 sm:p-6 bg-slate-50">
            <div className="flex items-center justify-between mb-4 sm:mb-6">
              <span className="text-sm sm:text-base text-slate-600 font-medium">Subtotal</span>
              <span className="text-lg sm:text-xl font-bold text-slate-800">
                R$ {cartTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
            <button 
              onClick={handleCheckout}
              className="w-full py-3.5 sm:py-4 bg-gradient-to-r from-cyan-500 to-emerald-400 text-white rounded-xl font-bold shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/40 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 text-sm sm:text-base"
            >
              Finalizar Compra
              <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        )}
      </div>
    </>
  );
}
