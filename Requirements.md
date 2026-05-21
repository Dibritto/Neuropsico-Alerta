# Requirements - Neuropsico-Alerta
**Última Atualização:** 14/05/2026

## 1. Visão Geral do Projeto
A plataforma "Neuropsico-Alerta" é uma aplicação full-stack de e-commerce e blog focada na venda de materiais de intervenção clínica e pedagógica (e-books, jogos, cartilhas) voltados a distúrbios de neurodesenvolvimento (TDAH, Dislexia, Autismo, etc).

## 2. Tecnologias Utilizadas
- **Frontend:** React 19, Vite 6, Tailwind CSS v4, React Router DOM (Lazy Loading), Framer Motion, Helmet para SEO.
- **Backend:** Node.js, Express.js.
- **Banco de Dados:** MySQL2 (preparado para hospedagem Hostinger).
- **Serviços Externos:** 
  - **Imagens:** Cloudinary (SDK integrado).
  - **E-mails:** Nodemailer (SMTP).
  - **Pagamentos:** Integração PagSeguro via rota `/api/checkout`.

## 3. Requisitos Funcionais
- **Loja e Catálogo:** Listagem dinâmica, filtro por categorias, páginas de detalhamento e **paginação real (backend)**.
- **Carrinho e Pagamento:** Carrinho em contexto global (Context API), persistência em LocalStorage e redirecionamento seguro para checkout PagSeguro.
- **Blog Clínico:** Plataforma para publicação de artigos com extração automática de categorias e cálculo de tempo de leitura.
- **Painel Administrativo (Admin):** 
  - Acesso protegido via JWT com validade de 8 horas.
  - CRUD completo de Produtos e Artigos.
  - Upload de imagens diretamente para nuvem.
  - Visualização de logs de vendas.
- **Comunicação:** Formulário de contato dinâmico com integração SMTP.

## 4. Requisitos Não Funcionais
- **Design System v1.3:** UI/UX premium, animações suaves, modo claro/escuro nativo e alta acessibilidade.
- **Performance:** Carregamento assíncrono das páginas (`React.lazy`), otimização de imagens e rotas eficientes.
- **Segurança:** 
  - Validação de expiração de token no frontend (`ProtectedRoute`).
  - Proteção de rotas backend via Middleware de autenticação.
  - Tratamento centralizado de erros de autorização (Auto-logout).
- **Infraestrutura:** Proxy reverso configurado no Vite para desenvolvimento unificado.

## 5. Estado Atual (Finalizado)
- [x] Design System v1.3 aplicado integralmente.
- [x] Banco de dados Hostinger conectado e populado (Seed de Blog e Produtos).
- [x] Autenticação JWT estabilizada (Encoding UTF-8).
- [x] Upload Cloudinary funcional com gestão de credenciais corrigida.
- [x] Paginação real implementada em todos os listados públicos.
- [x] Validação de sessão no frontend ativa.

## 6. Próximas Etapas (Opcionais)
- Substituição dos dados de contato fictícios pelos reais da clínica.
- Implementação de decodificação completa do JWT para gestão granular de permissões.
- Dashboard de analytics para visualização de conversão de vendas.
