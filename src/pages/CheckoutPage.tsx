import { useState, type FormEvent } from 'react';
import { ArrowLeft, CheckCircle2, Info, ShoppingBag, Trash2, Plus, Minus, User, MessageCircle, AlertCircle, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import { useCart } from '../contexts/CartContext';
import { useSiteSettings } from '../contexts/SiteSettingsContext';
import { pagSeguroService, CustomerData } from '../services/pagseguro';

interface CreatedOrder {
  pedido_id: string;
  produto_nome: string;
  valor: string;
  status: string;
  metodo_pagamento: string;
}

export default function CheckoutPage() {
  const { items, cartTotal, updateQuantity, removeFromCart, clearCart } = useCart();
  const { siteSettings } = useSiteSettings();

  const [orderStatus, setOrderStatus] = useState<'idle' | 'submitted'>('idle');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentPreference, setPaymentPreference] = useState<'A combinar' | 'PIX' | 'Cartão'>('A combinar');
  const [createdOrders, setCreatedOrders] = useState<CreatedOrder[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const whatsappDigits = (siteSettings?.whatsapp || '').replace(/\D/g, '');

  const handleSubmitOrder = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    const form = e.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const formData = new FormData(form);
    const customerObj: CustomerData = {
      name: String(formData.get('name') || '').trim(),
      email: String(formData.get('email') || '').trim(),
      cpf: String(formData.get('cpf') || '').trim(),
      phone: String(formData.get('phone') || '').trim(),
    };

    if (!customerObj.name || !customerObj.email) {
      setErrorMessage('Informe seu nome completo e e-mail para registrar o pedido.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await pagSeguroService.registerPendingOrder(
        customerObj,
        items.map((item) => ({ id: item.id, quantity: item.quantity })),
        paymentPreference
      );

      if (!response.success) {
        setErrorMessage(response.error || 'Não foi possível registrar seu pedido agora. Tente novamente em instantes.');
        return;
      }

      setCreatedOrders(response.orders || []);
      setOrderStatus('submitted');
      clearCart();
    } catch (error) {
      console.error('Erro ao registrar pedido:', error);
      setErrorMessage('Falha de comunicação com o servidor ao registrar seu pedido. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (orderStatus === 'submitted') {
    const orderCodes = createdOrders.map((o) => o.pedido_id).filter(Boolean).join(', ');
    const whatsappMessage = encodeURIComponent(
      `Olá! Acabei de registrar o pedido ${orderCodes || ''} no site e gostaria de combinar o pagamento e o envio dos materiais.`
    );

    return (
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
        <Header />
        <main className="flex-grow flex items-center justify-center pt-24 sm:pt-28 pb-20 px-4">
          <div className="bg-white rounded-3xl p-6 sm:p-10 max-w-lg w-full text-center shadow-sm border border-slate-100 animate-fade-in">
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-8 h-8 sm:w-10 sm:h-10" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 mb-3">Pedido Registrado (Pendente)</h1>
            <p className="text-sm sm:text-base text-slate-600 mb-6">
              Seu pedido foi salvo como <strong>Pendente de Pagamento</strong>. Nenhuma cobrança foi realizada automaticamente.
              Nossa equipe entrará em contato para confirmar o pagamento e enviar os materiais.
            </p>

            {createdOrders.length > 0 && (
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 mb-6 text-left space-y-2">
                {createdOrders.map((order, idx) => (
                  <div key={`${order.pedido_id}-${idx}`} className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800 truncate">{order.produto_nome}</p>
                      <p className="text-slate-500">Pedido {order.pedido_id} · {order.status}</p>
                    </div>
                    <span className="font-bold text-slate-700 whitespace-nowrap">
                      R$ {Number(order.valor).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-3">
              {whatsappDigits && (
                <a
                  href={`https://wa.me/${whatsappDigits}?text=${whatsappMessage}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 w-full py-3.5 sm:py-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-bold shadow-lg shadow-emerald-500/20 transition-all text-sm sm:text-base"
                >
                  <MessageCircle className="w-5 h-5" />
                  Confirmar Pagamento pelo WhatsApp
                </a>
              )}
              <Link
                to="/loja"
                className="inline-block w-full py-3.5 sm:py-4 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold transition-all text-sm sm:text-base"
              >
                Voltar para a Loja
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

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

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-800 mb-8 sm:mb-10">Solicitar Pedido</h1>

          {errorMessage && (
            <div className="mb-8 p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl flex items-center gap-3 animate-fade-in shadow-sm">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <p className="text-sm font-medium">{errorMessage}</p>
            </div>
          )}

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
            <form onSubmit={handleSubmitOrder} className="flex flex-col lg:flex-row gap-8 sm:gap-10">
              {/* Form Section */}
              <div className="lg:w-2/3">
                <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100 mb-6 sm:mb-8">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                    <User className="w-5 h-5 text-cyan-500" />
                    Seus Dados
                  </h2>
                  <div className="space-y-4 sm:space-y-6">
                    <div className="grid md:grid-cols-2 gap-4 sm:gap-6">
                      <div>
                        <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5 sm:mb-2">Nome completo</label>
                        <input type="text" name="name" required className="w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-colors text-sm" placeholder="Seu nome completo" />
                      </div>
                      <div>
                        <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5 sm:mb-2">E-mail</label>
                        <input type="email" name="email" required className="w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-colors text-sm" placeholder="seu@email.com" />
                      </div>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4 sm:gap-6">
                      <div>
                        <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5 sm:mb-2">Telefone / WhatsApp</label>
                        <input type="tel" name="phone" required className="w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-colors text-sm" placeholder="(00) 00000-0000" />
                      </div>
                      <div>
                        <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5 sm:mb-2">CPF (opcional)</label>
                        <input type="text" name="cpf" className="w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-colors text-sm" placeholder="000.000.000-00" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <Info className="w-5 h-5 text-amber-500" />
                    Como funciona o pagamento
                  </h2>
                  <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3 mb-6">
                    <Info className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-amber-900 text-sm sm:text-base">Pagamento online temporariamente indisponível</p>
                      <p className="text-xs sm:text-sm text-amber-800 mt-1">
                        A integração com gateway de pagamento ainda não está ativa. Ao confirmar abaixo, seu pedido será registrado como <strong>Pendente</strong> e nenhuma cobrança será feita neste momento. Nossa equipe combinará o pagamento e o envio dos materiais com você.
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-2">Preferência de pagamento (para combinar com a equipe)</label>
                    <div className="grid grid-cols-3 gap-3">
                      {(['A combinar', 'PIX', 'Cartão'] as const).map((option) => (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setPaymentPreference(option)}
                          className={`py-2.5 px-3 rounded-xl border text-xs sm:text-sm font-semibold transition-colors ${
                            paymentPreference === option
                              ? 'border-cyan-500 bg-cyan-50 text-cyan-700'
                              : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Order Summary */}
              <div className="lg:w-1/3">
                <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100 sticky top-24 sm:top-28">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-800 mb-6">Resumo do Pedido</h2>

                  <div className="space-y-4 sm:space-y-6 mb-6 max-h-[300px] sm:max-h-[400px] overflow-y-auto pr-2 hide-scrollbar">
                    {items.map((item) => (
                      <div key={item.id} className="flex gap-3 sm:gap-4">
                        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-lg overflow-hidden bg-slate-100 flex-shrink-0">
                          <img src={item.imagem} alt={item.titulo} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-xs sm:text-sm font-bold text-slate-800 line-clamp-2 mb-1">{item.titulo}</h3>
                          <p className="text-emerald-600 font-bold text-xs sm:text-sm mb-2">{item.preco}</p>

                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1 sm:gap-2 bg-slate-50 rounded-lg p-1 border border-slate-100">
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                className="w-5 h-5 rounded flex items-center justify-center text-slate-500 hover:bg-white hover:shadow-sm"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="text-xs font-bold text-slate-700 w-3 text-center">{item.quantity}</span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                className="w-5 h-5 rounded flex items-center justify-center text-slate-500 hover:bg-white hover:shadow-sm"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.id)}
                              className="text-slate-400 hover:text-rose-500 p-1"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-slate-100 pt-4 sm:pt-6 mb-6">
                    <div className="flex items-center justify-between mb-2 text-sm sm:text-base">
                      <span className="text-slate-500">Subtotal estimado</span>
                      <span className="font-medium text-slate-800">R$ {cartTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>
                    <div className="flex items-center justify-between text-base sm:text-lg font-bold">
                      <span className="text-slate-800">Total</span>
                      <span className="text-emerald-600">R$ {cartTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-2">
                      O valor final é conferido no servidor com base no catálogo oficial.
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 sm:py-4 bg-gradient-to-r from-cyan-500 to-emerald-400 hover:opacity-95 text-white rounded-xl font-bold shadow-lg shadow-cyan-500/20 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm sm:text-base"
                  >
                    {isSubmitting ? (
                      <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <Send className="w-4 h-4 sm:w-5 sm:h-5" />
                    )}
                    Registrar Pedido (Pendente)
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
