import React from 'react';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import SEO from '../components/seo/SEO';
import { useSiteSettings } from '../contexts/SiteSettingsContext';
import { useLocation } from 'react-router-dom';

export default function LegalPage() {
  const { siteSettings } = useSiteSettings();
  const location = useLocation();
  
  const isPrivacy = location.pathname.includes('privacidade');
  
  const title = isPrivacy ? 'Política de Privacidade' : 'Termos de Uso';
  const lastUpdated = 'Maio de 2026';

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      <SEO title={`${title} | ${siteSettings.titulo_site}`} />
      <Header />
      
      <main className="pt-32 pb-24 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <div className="bg-white rounded-3xl p-8 sm:p-12 shadow-sm border border-slate-100">
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-800 mb-4">{title}</h1>
          <p className="text-slate-500 mb-10 pb-10 border-b border-slate-100">
            Última atualização: {lastUpdated}
          </p>

          <div className="prose prose-slate max-w-none prose-headings:text-slate-800 prose-a:text-cyan-500">
            {isPrivacy ? (
              <>
                <h2>1. Coleta de Informações</h2>
                <p>O <strong>{siteSettings.nome_clinica}</strong> coleta informações pessoais fornecidas voluntariamente por você ao preencher formulários, enviar mensagens através de nossa plataforma de contato ou efetuar uma compra. Isso pode incluir nome, e-mail, telefone e endereço.</p>
                
                <h2>2. Uso das Informações</h2>
                <p>As informações coletadas são utilizadas exclusivamente para prestação do serviço solicitado (agendamento, envio de material clínico restrito ou produtos digitais). O <strong>{siteSettings.nome_clinica}</strong> garante que as informações não são vendidas ou compartilhadas ilegalmente.</p>

                <h2>3. Segurança dos Dados</h2>
                <p>Adotamos diretrizes de privacidade compatíveis com a LGPD para armazenar com segurança suas informações clínicas. Restringimos o acesso ao administrador logado através de tokens de autenticação rigorosos.</p>
              </>
            ) : (
              <>
                <h2>1. Aceite dos Termos</h2>
                <p>Ao acessar e utilizar os materiais, consultorias ou e-books digitais disponibilizados pelo <strong>{siteSettings.nome_clinica}</strong>, de autoria da profissional <strong>{siteSettings.nome_responsavel}</strong>, você concorda com estes termos.</p>
                
                <h2>2. Propriedade Intelectual</h2>
                <p>Todos os conteúdos, e-books, avaliações, rotinas e artigos de neuropsicopedagogia protegidos comercialmente neste portal são propriedades intelectuais exclusivas. É proibida sua revenda, distribuição, ou cópia não autorizada por terceiros.</p>
                
                <h2>3. Utilização dos Materiais</h2>
                <p>Os conteúdos são para uso domiciliar e terapêutico e não devem substituir a avaliação presencial de um médico especialista. A plataforma não se responsabiliza por resultados não suportados por um devido acompanhamento multidisciplinar.</p>
              </>
            )}
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
