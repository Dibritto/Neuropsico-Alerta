import React, { useState } from 'react';
import { MessageSquare, Phone, Mail, MapPin, Clock, Send, Map, CheckCircle2, AlertCircle, X } from 'lucide-react';
import { useSiteSettings } from '../../contexts/SiteSettingsContext';

export default function ContactSection() {
  const { siteSettings } = useSiteSettings();
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    telefone: '',
    servico: '',
    mensagem: ''
  });
  const [showSuccess, setShowSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setShowSuccess(false);
    setErrorMessage(null);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMessage(data?.error || 'Não foi possível enviar sua mensagem agora. Tente novamente ou fale conosco pelo WhatsApp.');
        return;
      }

      setShowSuccess(true);
      setFormData({
        nome: '',
        email: '',
        telefone: '',
        servico: '',
        mensagem: ''
      });

      setTimeout(() => {
        setShowSuccess(false);
      }, 5000);
    } catch {
      setErrorMessage('Falha de conexão ao enviar sua mensagem. Verifique sua internet ou entre em contato pelo WhatsApp.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <section id="contato" className="py-20 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 border border-blue-100 text-blue-600 text-sm font-medium mb-6">
            <MessageSquare className="w-4 h-4" />
            <span>Entre em Contato</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-slate-800 mb-4">
            Pronto para <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 to-emerald-400">começar sua jornada?</span>
          </h2>
          <p className="text-slate-600 max-w-2xl mx-auto">
            Entre em contato conosco para agendar uma avaliação ou esclarecer suas dúvidas. Nossa equipe está pronta para ajudar.
          </p>
        </div>

        <div className="grid lg:grid-cols-5 gap-8">
          {/* Contact Form */}
          <div className="lg:col-span-3 bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100 relative">
            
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

            {/* Error Alert */}
            {errorMessage && (
              <div className="mb-6 bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 rounded-xl flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-rose-500 flex-shrink-0 mt-0.5" />
                  <span className="text-sm font-medium">{errorMessage}</span>
                </div>
                <button type="button" onClick={() => setErrorMessage(null)} className="text-rose-600 hover:text-rose-900">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <h3 className="text-2xl font-bold text-slate-800 mb-6">Envie uma mensagem</h3>
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Nome completo</label>
                  <input 
                    type="text" 
                    name="nome"
                    value={formData.nome}
                    onChange={handleChange}
                    required
                    placeholder="Seu nome completo" 
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-colors"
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
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-colors"
                  />
                </div>
              </div>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Telefone</label>
                  <input 
                    type="tel" 
                    name="telefone"
                    value={formData.telefone}
                    onChange={handleChange}
                    required
                    placeholder="(11) 99999-9999" 
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Serviço de interesse</label>
                  <select 
                    name="servico"
                    value={formData.servico}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-colors text-slate-600"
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
                  name="mensagem"
                  value={formData.mensagem}
                  onChange={handleChange}
                  required
                  rows={4}
                  placeholder="Conte-nos mais sobre suas necessidades ou dúvidas..." 
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-colors resize-none"
                ></textarea>
              </div>
              
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-400 text-white font-bold flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-cyan-500/30 transition-all transform hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                <Send className="w-5 h-5" />
                <span>{isSubmitting ? 'Enviando...' : 'Enviar mensagem'}</span>
              </button>
            </form>
          </div>
          
          {/* Contact Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center flex-shrink-0">
                <Phone className="w-6 h-6" />
              </div>
              <div>
                <p className="font-bold text-slate-800 mb-1">Telefone</p>
                <p className="text-cyan-600 font-medium">{siteSettings.telefone}</p>
                <p className="text-sm text-slate-500 mt-1">Ligue para agendar sua consulta</p>
              </div>
            </div>
            
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center flex-shrink-0">
                <Mail className="w-6 h-6" />
              </div>
              <div>
                <p className="font-bold text-slate-800 mb-1">E-mail</p>
                <p className="text-cyan-600 font-medium">{siteSettings.email}</p>
                <p className="text-sm text-slate-500 mt-1">Responderemos em até 24h</p>
              </div>
            </div>
            
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center flex-shrink-0">
                <MapPin className="w-6 h-6" />
              </div>
              <div>
                <p className="font-bold text-slate-800 mb-1">Endereço</p>
                <p className="text-slate-600 whitespace-pre-line">{siteSettings.endereco}</p>
              </div>
            </div>
            
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center flex-shrink-0">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <p className="font-bold text-slate-800 mb-1">Horário</p>
                <p className="text-slate-600 font-medium whitespace-pre-line">{siteSettings.horario_funcionamento || 'Segunda a Sexta: 08:00 às 18:00'}</p>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-cyan-500 to-emerald-400 rounded-2xl p-6 shadow-lg text-white">
              <h4 className="font-bold text-lg mb-2">Atendimento de Urgência</h4>
              <p className="text-cyan-50 text-sm mb-4">Para situações que necessitam atenção imediata, entre em contato via WhatsApp.</p>
              <a 
                href={`https://wa.me/${(siteSettings?.whatsapp || '').replace(/\D/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 rounded-xl bg-white/20 hover:bg-white/30 backdrop-blur-sm transition-colors flex items-center justify-center gap-2 font-medium text-center block"
              >
                <MessageSquare className="w-5 h-5" />
                <span>WhatsApp: {siteSettings?.whatsapp}</span>
              </a>
            </div>
          </div>
        </div>
        
        <div className="mt-16 bg-white rounded-3xl p-6 sm:p-10 shadow-sm border border-slate-100 text-center">
          <h3 className="text-2xl font-bold text-slate-800 mb-4">Venha nos conhecer pessoalmente</h3>
          <p className="text-slate-600 max-w-2xl mx-auto mb-8">
            Nossa clínica oferece um ambiente acolhedor e estimulante, pensado especialmente para o bem-estar de nossos pacientes e suas famílias.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a 
              href={`https://maps.google.com/?q=${encodeURIComponent(siteSettings?.endereco || '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto justify-center px-8 py-3 rounded-full bg-cyan-500 text-white font-medium hover:bg-cyan-600 transition-colors flex items-center gap-2"
            >
              <Map className="w-5 h-5" />
              Ver no Google Maps
            </a>
            <a 
              href={`https://wa.me/${(siteSettings?.whatsapp || '').replace(/\D/g, '')}?text=Olá,%20gostaria%20de%20agendar%20uma%20visita!`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto justify-center px-8 py-3 rounded-full bg-white border border-slate-200 text-slate-700 font-medium hover:bg-slate-50 transition-colors flex items-center"
            >
              Agendar visita
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
