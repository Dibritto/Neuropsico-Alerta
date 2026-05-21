import { useState } from 'react';
import { MessageSquare, Phone, Mail, MapPin, Clock, Send, Map, CheckCircle2, X } from 'lucide-react';

export default function ContactSection() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    service: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const response = await fetch(`${(import.meta as any).env?.VITE_API_URL || 'http://localhost:5000'}/api/contato`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (response.ok) {
        setShowSuccess(true);
        setFormData({ name: '', email: '', phone: '', service: '', message: '' });
        setTimeout(() => setShowSuccess(false), 5000);
      } else {
        alert(data.error || 'Erro ao enviar mensagem.');
      }
    } catch (error) {
      console.error('Erro no formulário:', error);
      alert('Falha na conexão com o servidor. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <section id="contato" className="section-padding bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-50 border border-brand-100 text-brand-600 text-sm font-medium mb-6">
            <MessageSquare className="w-4 h-4" />
            <span>Entre em Contato</span>
          </div>
          <h2 className="section-title mb-4 text-center">
            Pronto para <span className="text-brand-600">começar sua jornada?</span>
          </h2>
          <p className="text-slate-600 max-w-2xl mx-auto">
            Entre em contato conosco para agendar uma avaliação ou esclarecer suas dúvidas. Nossa equipe está pronta para ajudar.
          </p>
        </div>

        <div className="grid lg:grid-cols-5 gap-8">
          {/* Contact Form */}
          <div className="lg:col-span-3 card p-6 sm:p-8 relative h-full">
            
            {/* Success Toast */}
            {showSuccess && (
              <div className="absolute top-0 left-0 right-0 -mt-4 mx-4 sm:mx-8 z-10 animate-fade-in">
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl shadow-lg flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    <span className="font-medium">Mensagem enviada com sucesso!</span>
                  </div>
                  <button onClick={() => setShowSuccess(false)} className="text-emerald-600 hover:text-emerald-900">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            <h3 className="text-2xl font-bold text-slate-800 mb-6 font-sans">Envie uma mensagem</h3>
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Nome completo</label>
                  <input 
                    type="text" 
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder="Seu nome completo" 
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">E-mail</label>
                  <input 
                    type="email" 
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder="seu@email.com" 
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-colors"
                  />
                </div>
              </div>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Telefone</label>
                  <input 
                    type="tel" 
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    placeholder="(11) 99999-9999" 
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Serviço de interesse</label>
                  <select 
                    name="service"
                    value={formData.service}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-colors text-slate-600"
                  >
                    <option value="">Selecione um serviço</option>
                    <option value="avaliacao">Avaliação Neuropsicopedagógica</option>
                    <option value="dislexia">Tratamento de Dislexia</option>
                    <option value="tdah">Suporte para TDAH</option>
                    <option value="orientacao">Orientação Familiar</option>
                    <option value="terapia">Terapia Individual</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Mensagem</label>
                <textarea 
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows={4}
                  placeholder="Conte-nos mais sobre suas necessidades ou dúvidas..." 
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-colors resize-none"
                ></textarea>
              </div>
              
              <button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full btn-primary flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
                <span>{isSubmitting ? 'Enviando...' : 'Enviar mensagem'}</span>
              </button>
            </form>
          </div>
          
          {/* Contact Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100 flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-brand-50 text-brand-500 flex items-center justify-center flex-shrink-0">
                <Phone className="w-6 h-6" />
              </div>
              <div>
                <p className="font-bold text-slate-800 mb-1">Telefone</p>
                <p className="text-brand-600 font-medium">(11) 99999-9999</p>
                <p className="text-sm text-slate-500 mt-1">Ligue para agendar sua consulta</p>
              </div>
            </div>
            
            <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100 flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-brand-50 text-brand-500 flex items-center justify-center flex-shrink-0">
                <Mail className="w-6 h-6" />
              </div>
              <div>
                <p className="font-bold text-slate-800 mb-1">E-mail</p>
                <p className="text-brand-600 font-medium">contato@neuropsicoalerta.com.br</p>
                <p className="text-sm text-slate-500 mt-1">Responderemos em até 24h</p>
              </div>
            </div>
            
            <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100 flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-brand-50 text-brand-500 flex items-center justify-center flex-shrink-0">
                <MapPin className="w-6 h-6" />
              </div>
              <div>
                <p className="font-bold text-slate-800 mb-1">Endereço</p>
                <p className="text-slate-600">Rua das Flores, 123 - Centro</p>
                <p className="text-sm text-slate-500 mt-1">São Paulo - SP, 01234-567</p>
              </div>
            </div>
            
            <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100 flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-brand-50 text-brand-500 flex items-center justify-center flex-shrink-0">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <p className="font-bold text-slate-800 mb-1">Horário</p>
                <p className="text-slate-600 font-medium">Seg à Sex: 8h às 18h</p>
                <p className="text-sm text-slate-500 mt-1">Sáb: 8h às 12h</p>
              </div>
            </div>
            
            <div className="bg-brand-600 rounded-[2rem] p-6 shadow-lg text-white">
              <h4 className="font-bold text-lg mb-2">Atendimento de Urgência</h4>
              <p className="text-brand-50 text-sm mb-4">Para situações que necessitam atenção imediata, entre em contato via WhatsApp.</p>
              <button className="w-full py-3 rounded-xl bg-white/20 hover:bg-white/30 backdrop-blur-sm transition-colors flex items-center justify-center gap-2 font-medium">
                <MessageSquare className="w-5 h-5" />
                <span>WhatsApp: (11) 99999-9999</span>
              </button>
            </div>
          </div>
        </div>
        
        <div className="mt-16 card p-6 sm:p-10 text-center">
          <h3 className="text-2xl font-bold text-slate-800 mb-4">Venha nos conhecer pessoalmente</h3>
          <p className="text-slate-600 max-w-2xl mx-auto mb-8">
            Nossa clínica oferece um ambiente acolhedor e estimulante, pensado especialmente para o bem-estar de nossos pacientes e suas famílias.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button className="w-full sm:w-auto justify-center btn-primary flex items-center gap-2">
              <Map className="w-5 h-5" />
              Ver no Google Maps
            </button>
            <button className="w-full sm:w-auto justify-center px-8 py-3 rounded-full bg-white border border-slate-200 text-slate-700 font-medium hover:bg-slate-50 transition-colors flex items-center">
              Agendar visita
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
