import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Shield, CreditCard, ShoppingBag, Trash2, Plus, Minus, User, QrCode, Copy, Check, AlertCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import { useCart } from '../contexts/CartContext';
import { pagSeguroService, CustomerData, PaymentResponse } from '../services/pagseguro';

export default function CheckoutPage() {
  const { items, cartTotal, updateQuantity, removeFromCart, clearCart } = useCart();
  const navigate = useNavigate();
  
  const [orderStatus, setOrderStatus] = useState<'idle' | 'awaiting_pix' | 'processing_card' | 'success'>('idle');
  const [isSubmittingPix, setIsSubmittingPix] = useState(false);
  const [isSubmittingCard, setIsSubmittingCard] = useState(false);
  const [pixData, setPixData] = useState<PaymentResponse | null>(null);
  const [copied, setCopied] = useState(false);
  const [customer, setCustomer] = useState<CustomerData | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handlePayment = async (method: 'pix' | 'card') => {
    setErrorMessage(null);
    const form = document.getElementById('checkout-form') as HTMLFormElement;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const formData = new FormData(form);
    const customerObj: CustomerData = {
      name: formData.get('name') as string,
      email: formData.get('email') as string,
      cpf: formData.get('cpf') as string,
      phone: formData.get('phone') as string,
    };
    setCustomer(customerObj);

    if (method === 'pix') {
      setIsSubmittingPix(true);
      try {
        const response = await pagSeguroService.createPixPayment(cartTotal, customerObj);
        setPixData(response);
        setOrderStatus('awaiting_pix');
      } catch (error) {
        console.error(error);
        setErrorMessage('Erro ao gerar PIX. Tente novamente ou contate o suporte.');
      } finally {
        setIsSubmittingPix(false);
      }
    } else {
      setIsSubmittingCard(true);
      try {
        // Simula a chamada para criar a sessão do PagSeguro
        await pagSeguroService.createCardCheckout(cartTotal, customerObj, items);
        
        // Simula a abertura do lightbox do PagSeguro e o retorno de sucesso
        setOrderStatus('processing_card');
        
        setTimeout(async () => {
          // Registrar a venda via cartão no backend
          try {
            await fetch('/api/sales', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                cliente_nome: customerObj.name,
                cliente_email: customerObj.email,
                produtos: items,
                metodo_pagamento: 'Cartão'
              })
            });
          } catch (apiErr) {
            console.error("Erro ao registrar venda via Cartão:", apiErr);
          }

          setOrderStatus('success');
          clearCart();
        }, 3000); // Simula o tempo que o usuário leva preenchendo o cartão no lightbox
        
      } catch (error) {
        console.error(error);
        setErrorMessage('Erro ao processar cartão. Tente novamente.');
      } finally {
        setIsSubmittingCard(false);
      }
    }
  };

  const copyPixCode = () => {
    if (pixData?.qrCodeText) {
      navigator.clipboard.writeText(pixData.qrCodeText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const simulatePixPaid = async () => {
    if (customer) {
      try {
        await fetch('/api/sales', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            cliente_nome: customer.name,
            cliente_email: customer.email,
            produtos: items,
            metodo_pagamento: 'PIX'
          })
        });
      } catch (apiErr) {
        console.error("Erro ao registrar venda via PIX:", apiErr);
      }
    }
    setOrderStatus('success');
    clearCart();
  };

  if (orderStatus === 'success') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
        <Header />
        <main className="flex-grow flex items-center justify-center pt-24 sm:pt-28 pb-20 px-4">
          <div className="bg-white rounded-3xl p-6 sm:p-10 max-w-md w-full text-center shadow-sm border border-slate-100 animate-fade-in">
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-emerald-100 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-8 h-8 sm:w-10 sm:h-10" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 mb-4">Pagamento Aprovado!</h1>
            <p className="text-sm sm:text-base text-slate-600 mb-8">
              Obrigado pela sua compra. Seu pagamento foi confirmado com sucesso.
              <br/><br/>
              <strong>Enviamos um e-mail com o link de acesso aos seus produtos digitais.</strong>
            </p>
            <Link 
              to="/loja" 
              className="inline-block w-full py-3.5 sm:py-4 bg-gradient-to-r from-cyan-500 to-emerald-400 text-white rounded-xl font-bold shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/40 transition-all text-sm sm:text-base"
            >
              Continuar Explorando
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (orderStatus === 'awaiting_pix' && pixData) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
        <Header />
        <main className="flex-grow flex items-center justify-center pt-24 sm:pt-28 pb-20 px-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 md:p-12 max-w-lg w-full text-center shadow-sm border border-slate-100 animate-fade-in">
            <div className="w-12 h-12 sm:w-16 sm:h-16 bg-cyan-100 text-cyan-600 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6">
              <QrCode className="w-6 h-6 sm:w-8 sm:h-8" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-800 mb-2">Aguardando Pagamento</h1>
            <p className="text-sm sm:text-base text-slate-600 mb-6 sm:mb-8">
              Escaneie o QR Code abaixo com o aplicativo do seu banco para pagar via PIX. O pagamento é aprovado na hora!
            </p>
            
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 mb-6 inline-block">
              <img src={pixData.qrCodeUrl} alt="QR Code PIX" className="w-40 h-40 sm:w-48 sm:h-48 mx-auto mix-blend-multiply" />
            </div>

            <div className="mb-6 sm:mb-8 text-left">
              <p className="text-xs sm:text-sm font-medium text-slate-700 mb-2">Ou copie o código PIX (Copia e Cola):</p>
              <div className="flex items-center gap-2">
                <input 
                  type="text" 
                  readOnly 
                  value={pixData.qrCodeText} 
                  className="w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-500 text-xs sm:text-sm focus:outline-none"
                />
                <button 
                  onClick={copyPixCode}
                  className="p-2.5 sm:p-3 rounded-xl bg-cyan-50 text-cyan-600 hover:bg-cyan-100 transition-colors flex-shrink-0"
                  title="Copiar código"
                >
                  {copied ? <Check className="w-4 h-4 sm:w-5 sm:h-5" /> : <Copy className="w-4 h-4 sm:w-5 sm:h-5" />}
                </button>
              </div>
            </div>

            <button 
              onClick={simulatePixPaid}
              className="w-full py-3.5 sm:py-4 bg-gradient-to-r from-cyan-500 to-emerald-400 text-white rounded-xl font-bold shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/40 transition-all text-sm sm:text-base"
            >
              Simular Pagamento Realizado
            </button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (orderStatus === 'processing_card') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
        <Header />
        <main className="flex-grow flex items-center justify-center pt-24 sm:pt-28 pb-20 px-4">
          <div className="bg-white rounded-3xl p-6 sm:p-12 max-w-md w-full text-center shadow-sm border border-slate-100 animate-fade-in">
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6 relative">
              <div className="absolute inset-0 border-4 border-emerald-200 border-t-emerald-500 rounded-full animate-spin"></div>
              <CreditCard className="w-6 h-6 sm:w-8 sm:h-8 text-emerald-600" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-800 mb-4">Processando Pagamento...</h1>
            <p className="text-sm sm:text-base text-slate-600">
              Aguarde enquanto conectamos com o ambiente seguro do PagSeguro.
            </p>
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

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-800 mb-8 sm:mb-10">Finalizar Compra</h1>

          {errorMessage && (
            <div className="mb-8 p-4 bg-rose-50 border border-rose-200 text-rose-600 rounded-xl flex items-center gap-3 animate-fade-in shadow-sm">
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
            <div className="flex flex-col lg:flex-row gap-8 sm:gap-10">
              
              {/* Form Section */}
              <div className="lg:w-2/3">
                <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100 mb-6 sm:mb-8">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                    <User className="w-5 h-5 text-cyan-500" />
                    Seus Dados
                  </h2>
                  <form id="checkout-form" className="space-y-4 sm:space-y-6">
                    <div className="grid md:grid-cols-2 gap-4 sm:gap-6">
                      <div>
                        <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5 sm:mb-2">Nome completo</label>
                        <input type="text" name="name" required className="w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-colors text-sm" placeholder="João da Silva" />
                      </div>
                      <div>
                        <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5 sm:mb-2">E-mail</label>
                        <input type="email" name="email" required className="w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-colors text-sm" placeholder="joao@exemplo.com" />
                      </div>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4 sm:gap-6">
                      <div>
                        <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5 sm:mb-2">CPF</label>
                        <input type="text" name="cpf" required className="w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-colors text-sm" placeholder="000.000.000-00" />
                      </div>
                      <div>
                        <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5 sm:mb-2">Telefone</label>
                        <input type="tel" name="phone" required className="w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-colors text-sm" placeholder="(00) 00000-0000" />
                      </div>
                    </div>
                  </form>
                </div>

                <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                    <Shield className="w-5 h-5 text-emerald-500" />
                    Pagamento Seguro
                  </h2>
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-start gap-3">
                    <Shield className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-slate-800 text-sm sm:text-base">Ambiente Protegido</p>
                      <p className="text-xs sm:text-sm text-slate-500">Seus dados são criptografados e processados com segurança pelo PagSeguro.</p>
                    </div>
                  </div>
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

                  <div className="space-y-3">
                    <button 
                      type="button"
                      onClick={() => handlePayment('pix')}
                      disabled={isSubmittingPix || isSubmittingCard}
                      className="w-full py-3.5 sm:py-4 bg-[#00B4D8] hover:bg-[#0096B4] text-white rounded-xl font-bold shadow-lg shadow-cyan-500/20 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm sm:text-base"
                    >
                      {isSubmittingPix ? (
                        <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <QrCode className="w-4 h-4 sm:w-5 sm:h-5" />
                      )}
                      Pagar com PIX (Mais rápido)
                    </button>
                    
                    <button 
                      type="button"
                      onClick={() => handlePayment('card')}
                      disabled={isSubmittingPix || isSubmittingCard}
                      className="w-full py-3.5 sm:py-4 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-bold shadow-lg shadow-slate-800/20 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm sm:text-base"
                    >
                      {isSubmittingCard ? (
                        <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <CreditCard className="w-4 h-4 sm:w-5 sm:h-5" />
                      )}
                      Pagar com Cartão
                    </button>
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
