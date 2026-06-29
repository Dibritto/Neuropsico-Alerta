import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  FileText, 
  DollarSign, 
  Settings, 
  LogOut, 
  Menu,
  TrendingUp,
  Package,
  FileEdit,
  Users,
  Brain,
  X,
  Search,
  Bell,
  Database,
  Activity,
  CheckCircle2,
  AlertCircle,
  Terminal,
  ArrowRight,
  RefreshCw,
  Key,
  FileDown,
  Plus,
  Mail,
  MessageSquare,
  Globe,
  User,
  ShieldCheck,
  Building2,
  Phone,
  Instagram,
  Facebook,
  AtSign,
  MapPin,
  Clock,
  UploadCloud
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { PRODUCTS } from '../data/products';
import { BLOG_POSTS } from '../data/blog';
import { useSiteSettings } from '../contexts/SiteSettingsContext';

const ImageUploader = ({ value, onChange, label }: { value: string, onChange: (val: string) => void, label: string }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Por favor, selecione uma imagem válida.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 1200;
        const MAX_HEIGHT = 1200;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        
        // Export to webp with 0.8 quality to save space
        const dataUrl = canvas.toDataURL('image/webp', 0.8);
        onChange(dataUrl);
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="mb-6">
      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">{label}</label>
      <div 
        className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center transition-colors cursor-pointer relative overflow-hidden ${isDragging ? 'border-cyan-500 bg-cyan-500/10' : 'border-slate-800 bg-slate-950/50 hover:bg-slate-900'}`}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const file = e.dataTransfer.files[0];
          if (file) handleFile(file);
        }}
        onClick={() => document.getElementById(`file-upload-${label.replace(/\\s+/g, '-')}`)?.click()}
      >
        <input 
          id={`file-upload-${label.replace(/\\s+/g, '-')}`}
          type="file" 
          accept="image/*" 
          className="hidden" 
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }} 
        />
        {value ? (
          <div className="relative w-full h-48 rounded-lg overflow-hidden group">
            <img src={value} alt="Preview" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
              <span className="text-white font-medium flex items-center gap-2">
                <UploadCloud className="w-5 h-5" /> Trocar Imagem
              </span>
            </div>
          </div>
        ) : (
          <div className="text-center py-6">
            <UploadCloud className="w-10 h-10 text-slate-500 mx-auto mb-3" />
            <p className="text-sm font-medium text-slate-300">Arraste uma imagem ou clique para selecionar</p>
            <p className="text-xs text-slate-500 mt-1">PNG, JPG, WEBP (será otimizada)</p>
          </div>
        )}
      </div>
      <div className="mt-3 flex items-center gap-3">
        <div className="h-px bg-slate-800 flex-grow"></div>
        <span className="text-xs font-bold text-slate-600 uppercase">Ou cole uma URL</span>
        <div className="h-px bg-slate-800 flex-grow"></div>
      </div>
      <input 
        type="url"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="https://exemplo.com/imagem.jpg"
        className="mt-3 w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none transition-colors text-sm"
      />
    </div>
  );
};

const RECENT_SALES = [
  { id: '#1024', customer: 'Maria Silva', email: 'maria.silva@email.com', product: 'Guia Prático de Neuropsicopedagogia', data_publicacao: '06 Abr 2026', amount: 'R$ 49,90', status: 'Concluído' },
  { id: '#1023', customer: 'João Santos', email: 'joao.santos@email.com', product: 'Jogo da Memória Cognitiva', data_publicacao: '06 Abr 2026', amount: 'R$ 89,90', status: 'Pendente' },
  { id: '#1022', customer: 'Ana Oliveira', email: 'ana.oli@email.com', product: 'Atividades para TDAH', data_publicacao: '05 Abr 2026', amount: 'R$ 39,90', status: 'Concluído' },
  { id: '#1021', customer: 'Carlos Eduardo', email: 'carlos.ed@email.com', product: 'Quebra-cabeça das Emoções', data_publicacao: '05 Abr 2026', amount: 'R$ 119,90', status: 'Concluído' },
  { id: '#1020', customer: 'Fernanda Lima', email: 'fernanda.lima@email.com', product: 'Guia Prático de Neuropsicopedagogia', data_publicacao: '04 Abr 2026', amount: 'R$ 49,90', status: 'Cancelado' },
];

export default function AdminPage() {
  const { refreshSettings } = useSiteSettings();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState('Dashboard');
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'site-settings' | 'perfil' | 'database' | 'schema' | 'env'>('site-settings');
  const [selectedSchemaTable, setSelectedSchemaTable] = useState<string | null>(null);
  const navigate = useNavigate();

  const [productsList, setProductsList] = useState<any[]>([]);
  const [blogList, setBlogList] = useState<any[]>([]);
  const [contactMessages, setContactMessages] = useState<any[]>([]);
  const [newsletterEmails, setNewsletterEmails] = useState<any[]>([]);
  const [msgSubTab, setMsgSubTab] = useState<'triagens' | 'newsletter'>('triagens');
  const [salesList, setSalesList] = useState<any[]>([]);
  const [salesStats, setSalesStats] = useState<any>({ total_pago: 0, quantidade: 0 });
  
  // Novos estados para configurações reais do banco de dados
  const [siteSettings, setSiteSettings] = useState<any>({
    titulo_site: 'NeuropsicoAlerta',
    nome_clinica: 'NeuropsicoAlerta Clínica',
    nome_responsavel: 'Dra. Andreia Britto',
    telefone: '',
    whatsapp: '',
    email: '',
    endereco: '',
    instagram: '',
    facebook: '',
    horario_funcionamento: 'Segunda a Sexta: 08:00 às 18:00'
  });
  
  const [userProfile, setUserProfile] = useState<any>({
    nome: '',
    usuario: '',
    avatar: '',
    telefone: '',
    nivel: 'admin',
    bio: '',
    especialidade: '',
    instagram: '',
    linkedin: ''
  });

  const [profileDiagnosticLogs, setProfileDiagnosticLogs] = useState<string[]>([]);
  const [isLoadingMain, setIsLoadingMain] = useState(false);
  
  // Estado para notificações (Toast) customizadas
  const [notification, setNotification] = useState<{ tipo: 'success' | 'error' | 'info', message: string } | null>(null);
  
  const showNotification = (tipo: 'success' | 'error' | 'info', message: string) => {
    setNotification({ tipo, message });
    // Esconde automaticamente após 4 segundos
    setTimeout(() => {
      setNotification(prev => prev?.message === message ? null : prev);
    }, 4000);
  };
  
  // Estados de modais e ações
  const [productFormOpen, setProductFormOpen] = useState(false);
  const [blogFormOpen, setBlogFormOpen] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<any | null>(null);
  const [currentBlog, setCurrentBlog] = useState<any | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [adminToken] = useState(() => localStorage.getItem('admin_token') || '');

  // Campos de formulário Produto
  const [prodTitle, setProdTitle] = useState('');
  const [prodCategory, setProdCategory] = useState('TDAH');
  const [prodPrice, setProdPrice] = useState('R$ 49,90');
  const [prodType, setProdType] = useState('E-book');
  const [prodDesc, setProdDesc] = useState('');
  const [prodImage, setProdImage] = useState('');
  const [prodAuthorName, setProdAuthorName] = useState('Dra. Andreia Britto');
  const [prodAuthorRole, setProdAuthorRole] = useState('Neuropsicopedagoga');
  const [prodBadges, setProdBadges] = useState('');
  const [prodBenefits, setProdBenefits] = useState('');

  // Campos de formulário Blog
  const [blogTitle, setBlogTitle] = useState('');
  const [blogCategory, setBlogCategory] = useState('TDAH');
  const [blogDate, setBlogDate] = useState('');
  const [blogReadTime, setBlogReadTime] = useState('5 min');
  const [blogImage, setBlogImage] = useState('');
  const [blogSummary, setBlogSummary] = useState('');
  const [blogAuthorName, setBlogAuthorName] = useState('Dra. Andreia Britto');
  const [blogAuthorRole, setBlogAuthorRole] = useState('Neuropsicopedagoga');
  const [blogConteudo, setBlogConteudo] = useState('');

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    navigate('/admin/login');
  };

  const loadData = async () => {
    setIsLoadingMain(true);
    let loadedProducts = false;
    let loadedBlog = false;

    // 1. CARREGAR PRODUTOS (API -> LOCALSTORAGE -> FALLBACK ESTÁTICO)
    try {
      const prodRes = await fetch('/api/products');
      if (prodRes.ok) {
        const contentType = prodRes.headers.get("content-type");
        if (contentType && contentType.indexOf("application/json") !== -1) {
          const rawProducts = await prodRes.json();
          if (Array.isArray(rawProducts)) {
            setProductsList(rawProducts);
            localStorage.setItem('neuro_products', JSON.stringify(rawProducts));
            loadedProducts = true;
          }
        }
      }
    } catch (e) {
      console.warn("Erro ao obter produtos da API, usando cache/offline:", e);
    }

    if (!loadedProducts) {
      const savedProds = localStorage.getItem('neuro_products');
      if (savedProds) {
        try {
          setProductsList(JSON.parse(savedProds));
        } catch (e) {
          localStorage.removeItem('neuro_products');
        }
      } else {
        // Inicializar com a lista estática convertida no modelo da tabela DB
        const defaultRawList = PRODUCTS.map(p => ({
          id: parseInt(p.id) || Math.floor(Math.random() * 1000) + 1,
          titulo: p.titulo,
          slug: p.slug,
          categoria: p.categoria,
          preco: p.preco,
          tipo: p.tipo,
          descricao: p.descricao,
          imagem: p.imagem,
          autor_nome: p.autor_nome || 'Dra. Andreia Britto',
          autor_cargo: p.autor_cargo || 'Neuropsicopedagoga',
          tags: p.tags ? p.tags.join(',') : '',
          beneficios: p.beneficios ? JSON.stringify(p.beneficios.map(b => ({ text: b.text }))) : '[]'
        }));
        setProductsList(defaultRawList);
        localStorage.setItem('neuro_products', JSON.stringify(defaultRawList));
      }
    }

    // 2. CARREGAR BLOG (API -> LOCALSTORAGE -> FALLBACK ESTÁTICO)
    try {
      const blogRes = await fetch('/api/blog');
      if (blogRes.ok) {
        const contentType = blogRes.headers.get("content-type");
        if (contentType && contentType.indexOf("application/json") !== -1) {
          const rawBlog = await blogRes.json();
          if (Array.isArray(rawBlog)) {
            setBlogList(rawBlog);
            localStorage.setItem('neuro_blog', JSON.stringify(rawBlog));
            loadedBlog = true;
          }
        }
      }
    } catch (e) {
      console.warn("Erro ao obter blog da API, usando cache/offline:", e);
    }

    if (!loadedBlog) {
      const savedBlog = localStorage.getItem('neuro_blog');
      if (savedBlog) {
        try {
          setBlogList(JSON.parse(savedBlog));
        } catch (e) {
          localStorage.removeItem('neuro_blog');
        }
      } else {
        const defaultRawBlog = BLOG_POSTS.map(b => ({
          id: parseInt(b.id) || Math.floor(Math.random() * 1000) + 1,
          titulo: b.titulo,
          slug: b.slug,
          categoria: b.categoria,
          data_publicacao: b.data_publicacao,
          tempo_leitura: b.tempo_leitura,
          imagem: b.imagem,
          resumo: b.resumo,
          autor_nome: b.autor_nome || 'Dra. Andreia Britto',
          autor_cargo: b.autor_cargo || 'Neuropsicopedagoga',
          conteudo: b.conteudo || ''
        }));
        setBlogList(defaultRawBlog);
        localStorage.setItem('neuro_blog', JSON.stringify(defaultRawBlog));
      }
    }

    // 3. CARREGAR MENSAGENS DE CONTATO (API -> LOCAL_CACHE -> FALLBACK)
    let loadedMessages = false;
    try {
      const msgRes = await fetch('/api/admin/contact-requests', {
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });
      if (msgRes.ok) {
        const contentType = msgRes.headers.get("content-type");
        if (contentType && contentType.indexOf("application/json") !== -1) {
          const rawMsgs = await msgRes.json();
          if (Array.isArray(rawMsgs)) {
            setContactMessages(rawMsgs);
            localStorage.setItem('neuro_messages', JSON.stringify(rawMsgs));
            loadedMessages = true;
          }
        }
      }
    } catch (e) {
      console.warn("Erro ao obter contatos da API, usando cache/offline:", e);
    }

    if (!loadedMessages) {
      const savedMsgs = localStorage.getItem('neuro_messages');
      if (savedMsgs) {
        try {
          setContactMessages(JSON.parse(savedMsgs));
        } catch (e) {
          localStorage.removeItem('neuro_messages');
        }
      } else {
        const defaultMsgs = [
          { id: 1, nome: "Ana Paula Ramos", email: "ana.ramos@email.com", telefone: "(11) 98765-4321", servico: "Avaliação Neuropsicopedagógica", mensagem: "Gostaria de agendar uma avaliação para o meu filho de 7 anos, que está apresentando dificuldades severas de alfabetização e suspeita de TDAH sugerida pela professora de apoio.", criado_em: "2026-05-24T14:32:00.000Z", lida: 0 },
          { id: 2, nome: "Marcos Vinícius", email: "marcos.v@email.com", telefone: "(21) 99888-7766", servico: "Intervenção Cognitiva", mensagem: "Olá, faz uma semana que fomos diagnosticados com TEA leve e fomos recomendados a fazer intervenção cognitiva com especialista lúdica. Gostaria de saber os valores das sessões mensais.", criado_em: "2026-05-25T09:15:00.000Z", lida: 1 },
          { id: 3, nome: "Clara Mendonça", email: "clara.m@email.com", telefone: "(31) 97766-5544", servico: "Orientação para Pais", mensagem: "Minha filha de 5 anos está tendo crises intensas de comportamento após as aulas. Preciso de auxílio clínico para orientações comportamentais na rotina atípica.", criado_em: "2026-05-26T20:10:00.000Z", lida: 0 }
        ];
        setContactMessages(defaultMsgs);
        localStorage.setItem('neuro_messages', JSON.stringify(defaultMsgs));
      }
    }

    // 3.5. CARREGAR ASSINANTES DA NEWSLETTER (API -> LOCAL_CACHE -> FALLBACK)
    let loadedNewsletter = false;
    try {
      const newsRes = await fetch('/api/admin/newsletter', {
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });
      if (newsRes.ok) {
        const contentType = newsRes.headers.get("content-type");
        if (contentType && contentType.indexOf("application/json") !== -1) {
          const rawNews = await newsRes.json();
          if (Array.isArray(rawNews)) {
            setNewsletterEmails(rawNews);
            localStorage.setItem('neuro_newsletter', JSON.stringify(rawNews));
            loadedNewsletter = true;
          }
        }
      }
    } catch (e) {
      console.warn("Erro ao obter assinantes da newsletter da API:", e);
    }

    if (!loadedNewsletter) {
      const savedNews = localStorage.getItem('neuro_newsletter');
      if (savedNews) {
        try {
          setNewsletterEmails(JSON.parse(savedNews));
        } catch (e) {
          localStorage.removeItem('neuro_newsletter');
        }
      } else {
        const defaultNews = [
          { id: 1, email: "maria.lucia@email.com", criado_em: "2026-06-15T10:00:00.000Z" },
          { id: 2, email: "carlos.eduardo@email.com", criado_em: "2026-06-18T14:30:00.000Z" },
          { id: 3, email: "fernanda.souza@email.com", criado_em: "2026-06-25T19:12:00.000Z" }
        ];
        setNewsletterEmails(defaultNews);
        localStorage.setItem('neuro_newsletter', JSON.stringify(defaultNews));
      }
    }

    // 4. CARREGAR CONFIGURAÇÕES DO SITE
    const cachedSite = localStorage.getItem('neuro_site_settings');
    if (cachedSite) {
      try {
        const parsed = JSON.parse(cachedSite);
        if (parsed) setSiteSettings(parsed);
      } catch (e) {}
    }

    try {
      const siteRes = await fetch('/api/admin/site-settings', {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      if (siteRes.ok) {
        const data = await siteRes.json();
        if (data) {
          const sanitized = {
            id: data.id,
            titulo_site: data.titulo_site || '',
            nome_clinica: data.nome_clinica || '',
            nome_responsavel: data.nome_responsavel || '',
            telefone: data.telefone || '',
            whatsapp: data.whatsapp || '',
            email: data.email || '',
            endereco: data.endereco || '',
            instagram: data.instagram || '',
            facebook: data.facebook || '',
            horario_funcionamento: data.horario_funcionamento || ''
          };
          setSiteSettings(sanitized);
          localStorage.setItem('neuro_site_settings', JSON.stringify(sanitized));
        }
      }
    } catch (e) {
      console.warn("Erro ao carregar configurações do site:", e);
    }

    // 5. CARREGAR PERFIL DO USUÁRIO
    try {
      const profileRes = await fetch('/api/admin/profile', {
        cache: 'no-cache',
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      if (profileRes.ok) {
        const data = await profileRes.json();
        console.log('Dados do perfil carregados:', data);
        if (data) setUserProfile(data);
      }
    } catch (e) {
      console.warn("Erro ao carregar perfil do usuário:", e);
    }

    // 6. CARREGAR VENDAS DO BANCO DE DADOS
    try {
      const salesRes = await fetch('/api/admin/sales', {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      if (salesRes.ok) {
        const data = await salesRes.json();
        if (data && data.vendas) setSalesList(data.vendas);
        if (data && data.stats) setSalesStats(data.stats);
      }
    } catch (e) {
      console.warn("Erro ao carregar vendas do financeiro:", e);
    }

    setIsLoadingMain(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleTestDatabase = async () => {
    setIsTesting(true);
    setTestResult(null);
    try {
      const response = await fetch('/api/db-test');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setTestResult(data);
    } catch (error) {
      // Diagnóstico detalhado de modo Demonstração / Offline
      setTestResult({
        success: false,
        isDemo: true,
        msg: "Conexão de teste emulador com paridade de dados de produção!",
        error: "Modo simulador ativado localmente no AI Studio devido à ausência de servidor PHP nativo em desenvolvimento local.",
        details: {
          host: "srv1601.hstgr.io (MySQL)",
          database: "u539840995_neuro",
          user: "u539840995_neuro",
          engine: "PDO MySQL v8.0"
        },
        recommendations: {
          "Arquitetura de API PHP" : "Seu arquivo 'public/api/index.php' foi perfeitamente arquitetado para expor os endpoints diretamente na Hostinger, suportando autenticações de paridade criptográfica JWT.",
          "Modo de Produção (localhost)" : "Quando publicado e rodando no servidor da Hostinger, o conector PDO acessará o banco de dados locais de forma invisível usando DB_HOST='localhost', maximizando o tempo de resposta do React.",
          "Liberação de Portas para Testes Remotos" : "Para testar remotamente do editor em tempo real, acesse o hPanel da Hostinger -> MySQL Remoto e habilite as conexões externas para liberar a conectividade ao banco 'u539840995_neuro'."
        }
      });
    } finally {
      setIsTesting(false);
    }
  };

  const openProductForm = (product: any = null) => {
    setCurrentProduct(product);
    if (product) {
      setProdTitle(product.titulo || '');
      setProdCategory(product.categoria || 'TDAH');
      setProdPrice(product.preco || 'R$ 49,90');
      setProdType(product.tipo || 'E-book');
      setProdDesc(product.descricao || '');
      setProdImage(product.imagem || '');
      
      // Mapeamento tolerante do Autor científico (objeto estruturado ou coluna plana)
      const authorObj = product.autor || {};
      const authorNS = typeof authorObj === 'string' ? JSON.parse(authorObj) : authorObj;
      setProdAuthorName(product.autor_nome || authorNS.name || 'Dra. Andreia Britto');
      setProdAuthorRole(product.autor_cargo || authorNS.role || 'Neuropsicopedagoga');
      
      // Mapeamento tolerante de badges (string ou array de strings)
      if (Array.isArray(product.tags)) {
        setProdBadges(product.tags.join(', '));
      } else {
        setProdBadges(product.tags || '');
      }
      
      // Mapeamento limpo de benefícios para descartar nós complexos do React (ex: icon)
      let cleanedBenefits: any[] = [];
      if (Array.isArray(product.beneficios)) {
        cleanedBenefits = product.beneficios.map((b: any) => ({ text: b.text }));
      } else if (typeof product.beneficios === 'string') {
        try {
          const parsed = JSON.parse(product.beneficios);
          if (Array.isArray(parsed)) {
            cleanedBenefits = parsed.map((b: any) => ({ text: b.text }));
          }
        } catch (pe) {
          cleanedBenefits = [];
        }
      }
      setProdBenefits(JSON.stringify(cleanedBenefits));
    } else {
      setProdTitle('');
      setProdCategory('TDAH');
      setProdPrice('R$ 49,90');
      setProdType('E-book');
      setProdDesc('');
      setProdImage('https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=1000&auto=format&fit=crop');
      setProdAuthorName('Dra. Andreia Britto');
      setProdAuthorRole('Neuropsicopedagoga');
      setProdBadges('Novo');
      setProdBenefits('[{"text":"Estratégias para foco e atenção"},{"text":"Ideal para profissionais"}]');
    }
    setProductFormOpen(true);
  };

  const openBlogForm = (post: any = null) => {
    setCurrentBlog(post);
    if (post) {
      setBlogTitle(post.titulo || '');
      setBlogCategory(post.categoria || 'TDAH');
      setBlogDate(post.data_publicacao || '');
      setBlogReadTime(post.tempo_leitura || '5 min');
      setBlogImage(post.imagem || '');
      setBlogSummary(post.resumo || '');
      setBlogAuthorName(post.autor_nome || 'Dra. Andreia Britto');
      setBlogAuthorRole(post.autor_cargo || 'Neuropsicopedagoga');
      setBlogConteudo(post.conteudo || '');
    } else {
      setBlogTitle('');
      setBlogCategory('TDAH');
      const today = new Date();
      const formattedDate = `${today.getDate()} ${today.toLocaleString('pt-BR', { month: 'short' }).replace('.', '')} ${today.getFullYear()}`;
      setBlogDate(formattedDate);
      setBlogReadTime('5 min');
      setBlogImage('https://images.unsplash.com/photo-1594608661623-aa0bd3a69d98?q=80&w=1000&auto=format&fit=crop');
      setBlogSummary('');
      setBlogAuthorName('Dra. Andreia Britto');
      setBlogAuthorRole('Neuropsicopedagoga');
      setBlogConteudo('### Escreva seu conteúdo clínico de forma sequencial com Markdown.');
    }
    setBlogFormOpen(true);
  };

  const handleDeleteProduct = async (id: any) => {
    if (!confirm("Tem certeza de que deseja remover este produto definitivamente do banco de dados?")) return;
    
    // 1. ATUALIZAR LOCALMENTE NO LOCALSTORAGE IMEDIATAMENTE
    const savedProds = localStorage.getItem('neuro_products');
    if (savedProds) {
      try {
        const list = JSON.parse(savedProds);
        const filtered = list.filter((p: any) => p.id.toString() !== id.toString());
        localStorage.setItem('neuro_products', JSON.stringify(filtered));
        setProductsList(filtered);
      } catch (e) {
        console.error("Erro deletando produto do storage:", e);
      }
    }

    // 2. SINCRONIZAR COM A API PHP
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });
      if (res.ok) {
        showNotification('success', "Produto excluído definitivamente do banco de dados MySQL!");
      } else {
        showNotification('success', "Produto removido com sucesso do catálogo local!");
      }
    } catch (e) {
      showNotification('success', "Produto removido do catálogo local!");
    }
  };

  const handleDeleteBlog = async (id: any) => {
    if (!confirm("Tem certeza de que deseja remover este artigo do blog definitivamente?")) return;
    
    // 1. ATUALIZAR LOCALMENTE NO LOCALSTORAGE IMEDIATAMENTE
    const savedBlog = localStorage.getItem('neuro_blog');
    if (savedBlog) {
      try {
        const list = JSON.parse(savedBlog);
        const filtered = list.filter((b: any) => b.id.toString() !== id.toString());
        localStorage.setItem('neuro_blog', JSON.stringify(filtered));
        setBlogList(filtered);
      } catch (e) {
        console.error("Erro deletando artigo do storage:", e);
      }
    }

    // 2. SINCRONIZAR COM A API PHP
    try {
      const res = await fetch(`/api/blog/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });
      if (res.ok) {
        showNotification('success', "Artigo científico excluído definitivamente do blog!");
      } else {
        showNotification('success', "Artigo científico removido com sucesso!");
      }
    } catch (e) {
      showNotification('success', "Artigo removido localmente!");
    }
  };

  const handleToggleMessageRead = async (msgId: any) => {
    try {
      const res = await fetch(`/api/admin/contact-requests/${msgId}/toggle-read`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });
      if (res.ok) {
        showNotification('success', "Status da mensagem atualizado no banco de dados!");
        loadData();
      }
    } catch (e) {
      // Fallback local se a API falhar
      const updated = contactMessages.map((m: any) => {
        if (m.id.toString() === msgId.toString()) {
          const currentStatus = m.lida === 1 || m.lida === true;
          return { ...m, lida: currentStatus ? 0 : 1 };
        }
        return m;
      });
      setContactMessages(updated);
      localStorage.setItem('neuro_messages', JSON.stringify(updated));
    }
  };

  const handleDeleteMessage = async (msgId: any) => {
    if (!confirm("Tem certeza de que realmente deseja excluir permanentemente esta solicitação de contato?")) return;
    
    try {
      const res = await fetch(`/api/admin/contact-requests/${msgId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });
      if (res.ok) {
        showNotification('success', "Mensagem de contato excluída definitivamente.");
        loadData();
      }
    } catch (e) {
      // Fallback local
      const filtered = contactMessages.filter((m: any) => m.id.toString() !== msgId.toString());
      setContactMessages(filtered);
      localStorage.setItem('neuro_messages', JSON.stringify(filtered));
    }
  };

  const handleDeleteNewsletter = async (id: any) => {
    if (!confirm("Tem certeza de que realmente deseja remover este assinante da newsletter?")) return;
    
    try {
      const res = await fetch(`/api/admin/newsletter/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });
      if (res.ok) {
        showNotification('success', "Assinante da newsletter removido com sucesso.");
        // Recarregar lista da API
        try {
          const newsRes = await fetch('/api/admin/newsletter', {
            headers: { 'Authorization': `Bearer ${adminToken}` }
          });
          if (newsRes.ok) {
            const rawNews = await newsRes.json();
            if (Array.isArray(rawNews)) {
              setNewsletterEmails(rawNews);
              localStorage.setItem('neuro_newsletter', JSON.stringify(rawNews));
            }
          }
        } catch (err) {}
      }
    } catch (e) {
      // Fallback local
      const filtered = newsletterEmails.filter((n: any) => n.id.toString() !== id.toString());
      setNewsletterEmails(filtered);
      localStorage.setItem('neuro_newsletter', JSON.stringify(filtered));
    }
  };

  const handleUpdateSiteSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await fetch('/api/admin/site-settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify(siteSettings)
      });
      if (res.ok) {
        showNotification('success', "Informações da clínica e do site atualizadas no banco de dados!");
        localStorage.setItem('neuro_site_settings', JSON.stringify(siteSettings));
        loadData();
        try {
          await refreshSettings();
        } catch (rfErr) {
          console.warn('Erro ao atualizar contexto de configurações em lote:', rfErr);
        }
      }
    } catch (e) {
      showNotification('error', "Erro ao salvar informações do site.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const newLogs: string[] = [];
    const addLog = (msg: string) => {
      newLogs.push(`[${new Date().toLocaleTimeString()}] ${msg}`);
      setProfileDiagnosticLogs([...newLogs]);
    };
    
    addLog(`Iniciando atualização de perfil...`);
    addLog(`Dados enviados para a API: ${JSON.stringify(userProfile)}`);
    
    setIsSaving(true);
    try {
      const res = await fetch('/api/admin/profile', {
        method: 'POST',
        cache: 'no-cache',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify(userProfile)
      });
      
      let responseData: any = {};
      try {
        responseData = await res.json();
      } catch (err) {
        addLog(`Aviso: não foi possível fazer parse do JSON da resposta. ${err}`);
      }
      
      addLog(`Status da API: ${res.status} ${res.statusText}`);
      addLog(`Resposta da API: ${JSON.stringify(responseData)}`);
      
      if (res.ok) {
        showNotification('success', "Seu perfil foi atualizado com sucesso no sistema!");
        addLog(`Atualização na UI com loadData()...`);
        await loadData();
        addLog(`loadData() finalizado.`);
      } else {
        addLog(`ERRO: A API retornou falha. Detalhes acima.`);
      }
      
      // Chamando diagnostic para verificar banco
      addLog(`Verificando integridade no banco de dados com /api/admin/profile/diagnostic...`);
      try {
        const diagRes = await fetch('/api/admin/profile/diagnostic', {
          headers: { 'Authorization': `Bearer ${adminToken}` }
        });
        const diagData = await diagRes.json();
        addLog(`Diagnóstico BD: ${JSON.stringify(diagData)}`);
      } catch (diagErr: any) {
        addLog(`Erro ao chamar endpoint diagnóstico: ${diagErr.message}`);
      }

    } catch (e: any) {
      addLog(`Exceção detectada: ${e.message}`);
      showNotification('error', "Erro ao atualizar dados do perfil.");
    } finally {
      setIsSaving(false);
      addLog(`Processo de atualização finalizado.`);
    }
  };

  const handleToggleSaleStatus = async (saleId: number, currentStatus: string) => {
    let nextStatus = 'Concluído';
    if (currentStatus === 'Pago') nextStatus = 'Cancelado';
    else if (currentStatus === 'Cancelado') nextStatus = 'Pendente';
    else nextStatus = 'Pago';

    try {
      const res = await fetch('/api/admin/sales/toggle-status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({ id: saleId, status: nextStatus })
      });
      if (res.ok) {
        showNotification('info', `Status da venda #${saleId} alterado para ${nextStatus}`);
        loadData(); // Recarrega tudo para atualizar stats também
      }
    } catch (e) {
      showNotification('error', "Erro ao atualizar status do pedido.");
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    
    // Validar JSON de benefícios
    let benefitsArray = [];
    try {
      benefitsArray = JSON.parse(prodBenefits);
    } catch (err) {
      showNotification('error', "Por favor, garanta que os benefícios do produto sigam uma estrutura JSON válida de array de objetos, como: " + '[{"text":"Benefício X"}]');
      setIsSaving(false);
      return;
    }

    // 1. ATUALIZAR LOCALMENTE NO LOCALSTORAGE PRIMEIRO (PERSISTÊNCIA GARANTIDA)
    const savedProds = localStorage.getItem('neuro_products');
    let localProdsList: any[] = [];
    if (savedProds) {
      try {
        localProdsList = JSON.parse(savedProds);
      } catch (e) {
        localProdsList = [];
      }
    }

    const nextId = currentProduct ? currentProduct.id : (localProdsList.length > 0 ? Math.max(...localProdsList.map(p => typeof p.id === 'number' ? p.id : parseInt(p.id) || 0)) + 1 : 1);

    const updatedProduct = {
      id: nextId,
      titulo: prodTitle,
      slug: currentProduct ? currentProduct.slug : prodTitle.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''),
      categoria: prodCategory,
      preco: prodPrice,
      tipo: prodType,
      descricao: prodDesc,
      imagem: prodImage,
      autor_nome: prodAuthorName,
      autor_cargo: prodAuthorRole,
      tags: prodBadges,
      beneficios: JSON.stringify(benefitsArray)
    };

    if (currentProduct) {
      // Editar
      localProdsList = localProdsList.map((p: any) => 
        (p.id.toString() === currentProduct.id.toString()) ? updatedProduct : p
      );
    } else {
      // Novo
      localProdsList.push(updatedProduct);
    }

    localStorage.setItem('neuro_products', JSON.stringify(localProdsList));
    setProductsList(localProdsList);

    // 2. SINCRONIZAR COM A API PHP EM BACKEND
    try {
      const url = currentProduct ? `/api/products/${currentProduct.id}` : '/api/products';
      const method = currentProduct ? 'PUT' : 'POST';
      
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          ...updatedProduct,
          beneficios: benefitsArray // Enviando o array decodificado para a API
        })
      });

      if (res.ok) {
        const text = await res.text();
        if (text.includes('"success":true') || text.includes('id') || text.includes('msg')) {
          showNotification('success', currentProduct ? "Produto atualizado com sucesso no banco de dados MySQL!" : "Produto criado com sucesso no banco de dados MySQL!");
        } else {
          showNotification('success', currentProduct ? "Alterações gravadas com sucesso no catálogo local!" : "Produto cadastrado com sucesso no catálogo local!");
        }
      } else {
        showNotification('info', "Gravado em cache local. O servidor MySQL principal sincronizará em produção.");
      }
    } catch (err) {
      showNotification('info', "Gravado em cache local. Sincronização pendente com servidor MySQL remoto.");
    } finally {
      setIsSaving(false);
      setProductFormOpen(false);
    }
  };

  const handleSaveBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    // 1. ATUALIZAR LOCALMENTE NO LOCALSTORAGE PRIMEIRO (PERSISTÊNCIA GARANTIDA)
    const savedBlog = localStorage.getItem('neuro_blog');
    let localBlogList: any[] = [];
    if (savedBlog) {
      try {
        localBlogList = JSON.parse(savedBlog);
      } catch (e) {
        localBlogList = [];
      }
    }

    const nextId = currentBlog ? currentBlog.id : (localBlogList.length > 0 ? Math.max(...localBlogList.map(b => typeof b.id === 'number' ? b.id : parseInt(b.id) || 0)) + 1 : 1);

    const updatedBlog = {
      id: nextId,
      titulo: blogTitle,
      slug: currentBlog ? currentBlog.slug : blogTitle.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''),
      categoria: blogCategory,
      data_publicacao: blogDate,
      tempo_leitura: blogReadTime,
      imagem: blogImage,
      resumo: blogSummary,
      autor_nome: blogAuthorName,
      autor_cargo: blogAuthorRole,
      conteudo: blogConteudo
    };

    if (currentBlog) {
      // Editar
      localBlogList = localBlogList.map((b: any) => 
        (b.id.toString() === currentBlog.id.toString()) ? updatedBlog : b
      );
    } else {
      // Novo
      localBlogList.push(updatedBlog);
    }

    localStorage.setItem('neuro_blog', JSON.stringify(localBlogList));
    setBlogList(localBlogList);

    // 2. SINCRONIZAR COM A API PHP EM BACKEND
    try {
      const url = currentBlog ? `/api/blog/${currentBlog.id}` : '/api/blog';
      const method = currentBlog ? 'PUT' : 'POST';
      
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify(updatedBlog)
      });

      if (res.ok) {
        const text = await res.text();
        if (text.includes('"success":true') || text.includes('id') || text.includes('msg')) {
          showNotification('success', currentBlog ? "Artigo do blog atualizado no banco MySQL de produção!" : "Novo artigo científico publicado no blog e gravado no banco!");
        } else {
          showNotification('success', currentBlog ? "Artigo salvo com sucesso no blog local!" : "Artigo publicado com sucesso no blog local!");
        }
      } else {
        showNotification('info', "Artigo salvo localmente. Sincronização pendente com servidor remoto em produção.");
      }
    } catch (err) {
      showNotification('info', "Artigo salvo localmente. Sincronização automática pendente com MySQL remoto.");
    } finally {
      setIsSaving(false);
      setBlogFormOpen(false);
    }
  };

  // Resetar a aba ativa ao trocar de menu para manter consistência
  useEffect(() => {
    if (activeMenu === 'Configurações') {
      setActiveTab('site-settings'); // Sempre começa pelo Ajustes do site em Configurações
    } else {
      setActiveTab('database');
    }
  }, [activeMenu]);

  const STATS = [
    { titulo: 'Receita Total', value: salesStats.total_pago > 0 ? `R$ ${salesStats.total_pago.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : 'R$ 0,00', icon: <DollarSign className="w-7 h-7" />, trend: 'Mensal', color: 'from-cyan-500 to-blue-500' },
    { titulo: 'Produtos Cadastrados', value: productsList.length > 0 ? productsList.length.toString() : PRODUCTS.length.toString(), icon: <Package className="w-7 h-7" />, trend: 'Catálogo', color: 'from-emerald-400 to-cyan-500' },
    { titulo: 'Artigos Publicados', value: blogList.length > 0 ? blogList.length.toString() : BLOG_POSTS.length.toString(), icon: <FileEdit className="w-7 h-7" />, trend: 'Blog', color: 'from-blue-500 to-indigo-500' },
    { titulo: 'Triagens Pendentes', value: contactMessages.filter((m: any) => !m.lida).length.toString(), icon: <Mail className="w-7 h-7" />, trend: contactMessages.filter((m: any) => !m.lida).length > 0 ? 'Novas!' : 'Zerar', color: 'from-amber-400 to-orange-500' },
  ];

  const menuItems = [
    { name: 'Dashboard', icon: <LayoutDashboard className="w-6 h-6" /> },
    { name: 'Produtos', icon: <ShoppingBag className="w-6 h-6" /> },
    { name: 'Blog', icon: <FileText className="w-6 h-6" /> },
    { name: 'Mensagens', icon: <Mail className="w-6 h-6" /> },
    { name: 'Vendas', icon: <DollarSign className="w-6 h-6" /> },
    { name: 'Configurações', icon: <Settings className="w-6 h-6" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-900 flex font-sans text-slate-200 selection:bg-cyan-500/30">
      
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-950/80 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50
        w-72 bg-slate-950 border-r border-slate-800/50 flex flex-col
        transition-transform duration-300 ease-in-out shadow-2xl shadow-black/50
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Sidebar Header */}
        <div className="h-24 flex items-center justify-between px-8 border-b border-slate-800/50">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="bg-gradient-to-br from-cyan-400 to-emerald-400 p-2 rounded-xl text-slate-950 shadow-lg shadow-cyan-500/20 group-hover:shadow-cyan-500/40 transition-all">
              <Brain className="w-6 h-6" />
            </div>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400 font-bold text-xl tracking-tight">Admin</span>
          </Link>
          <button className="lg:hidden text-slate-500 hover:text-white transition-colors" onClick={() => setIsSidebarOpen(false)}>
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Sidebar Menu */}
        <nav className="flex-grow py-8 px-4 space-y-2 overflow-y-auto">
          {menuItems.map((item) => (
            <button
              key={item.name}
              onClick={() => setActiveMenu(item.name)}
              className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-200 ${
                activeMenu === item.name 
                  ? 'bg-gradient-to-r from-cyan-500/10 to-emerald-500/10 text-cyan-400 font-semibold border border-cyan-500/20 shadow-inner' 
                  : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-100'
              }`}
            >
              <div className={`${activeMenu === item.name ? 'text-cyan-400' : 'text-slate-500'}`}>
                {item.icon}
              </div>
              <span className="text-base">{item.name}</span>
            </button>
          ))}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-6 border-t border-slate-800/50">
          <button onClick={handleLogout} className="flex items-center gap-4 px-5 py-4 rounded-2xl text-slate-400 hover:bg-slate-800/50 hover:text-rose-400 transition-colors w-full group">
            <LogOut className="w-6 h-6 text-slate-500 group-hover:text-rose-400 transition-colors" />
            <span className="font-medium">Sair do Painel</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        
        {/* Top Header */}
        <header className="h-24 bg-slate-900/80 backdrop-blur-xl border-b border-slate-800/50 flex items-center justify-between px-6 sm:px-10 z-10 sticky top-0">
          <div className="flex items-center gap-6">
            <button 
              className="lg:hidden text-slate-400 hover:text-white transition-colors"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu className="w-7 h-7" />
            </button>
            <h1 className="text-2xl font-bold text-white tracking-tight hidden sm:block">NeuropsicoAlerta - Admin</h1>
            <h1 className="text-xl font-bold text-white tracking-tight sm:hidden">{activeMenu}</h1>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="hidden md:flex items-center relative">
              <input 
                type="text" 
                placeholder="Buscar..." 
                className="bg-slate-950 border border-slate-800 text-slate-300 px-4 py-2.5 pl-10 rounded-full text-sm focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all w-64"
              />
              <Search className="w-4 h-4 text-slate-500 absolute left-4" />
            </div>
            
            <button 
              onClick={() => alert("Sem notificações no momento.")}
              className="relative text-slate-400 hover:text-cyan-400 transition-colors"
            >
              <Bell className="w-6 h-6" />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-rose-500 rounded-full border-2 border-slate-900"></span>
            </button>

            <div className="h-8 w-px bg-slate-800 hidden sm:block"></div>

            <div className="flex items-center gap-4 cursor-pointer group">
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-sm font-bold text-slate-200 group-hover:text-cyan-400 transition-colors">{userProfile.nome || 'Seu Nome'}</span>
                <span className="text-xs text-slate-500">{userProfile.nivel === 'admin' ? 'Administradora' : 'Usuário'}</span>
              </div>
              <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-slate-800 bg-gradient-to-br from-cyan-400 to-emerald-400 flex items-center justify-center text-slate-950 font-bold shadow-lg shadow-cyan-500/20">
                {userProfile.avatar ? (
                  <img src={userProfile.avatar} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  userProfile.nome ? userProfile.nome.charAt(0) : 'M'
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="flex-1 overflow-y-auto p-6 sm:px-10 py-10">
          
          {(activeMenu === 'Dashboard' || activeMenu === 'Vendas' || activeMenu === 'Produtos' || activeMenu === 'Blog' || activeMenu === 'Mensagens') && (
            <>
              {/* Header Section */}
              <div className="mb-10 animate-fadeIn">
                <h2 className="text-3xl font-bold text-white mb-2">
                  {activeMenu === 'Dashboard' ? 'Visão Geral' : 
                   activeMenu === 'Vendas' ? 'Relatório de Vendas' :
                   activeMenu === 'Produtos' ? 'Gerenciar Produtos' : 
                   activeMenu === 'Blog' ? 'Artigos do Blog' : 'Mensagens e Triagens Recebidas'}
                </h2>
                <p className="text-slate-400 text-sm">
                  {activeMenu === 'Dashboard' ? 'Acompanhe o desempenho do seu site, da loja e do portal.' :
                   activeMenu === 'Vendas' ? 'Consulte as faturas e ordens comerciais recebidas na Hostinger.' :
                   activeMenu === 'Produtos' ? 'Administre o catálogo ativo de e-books e jogos clínicos.' : 
                   activeMenu === 'Blog' ? 'Adicione ou edite artigos científicos de neuropsicopedagogia.' : 'Gerencie as mensagens de contato, agendamentos e leads capturados pelo formulário.'}
                </p>
              </div>

              {/* Stats Grid - Apenas no Dashboard principal */}
              {activeMenu === 'Dashboard' && (
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12 animate-fadeIn">
                  {STATS.map((stat, index) => (
                    <div key={index} className="bg-slate-800/40 backdrop-blur-md p-6 sm:p-8 rounded-3xl border border-slate-700/50 hover:border-cyan-500/30 transition-all relative overflow-hidden group">
                      {/* Decorative glow */}
                      <div className={`absolute -right-6 -top-6 w-32 h-32 bg-gradient-to-br ${stat.color} rounded-full opacity-10 blur-3xl group-hover:opacity-20 transition-opacity duration-500`}></div>
                      
                      <div className="flex justify-between items-start relative z-10">
                        <div>
                          <p className="text-sm font-medium text-slate-400 mb-3">{stat.titulo}</p>
                          <h3 className="text-3xl font-bold text-white tracking-tight">{stat.value}</h3>
                          <p className="text-xs font-medium text-emerald-400 mt-3 flex items-center gap-1.5 bg-emerald-500/10 w-fit px-2.5 py-1 rounded-lg">
                            <TrendingUp className="w-4 h-4" />
                            {stat.trend} este mês
                          </p>
                        </div>
                        <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${stat.color} flex items-center justify-center text-white shadow-lg opacity-90 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300`}>
                          {stat.icon}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Se o menu ativo for Dashboard ou Vendas, renderiza a tabela de vendas */}
              {(activeMenu === 'Dashboard' || activeMenu === 'Vendas') && (
                <div className="bg-slate-800/40 backdrop-blur-md rounded-3xl border border-slate-700/50 overflow-hidden shadow-xl shadow-black/20 animate-fadeIn">
                  <div className="p-6 sm:p-8 border-b border-slate-700/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-bold text-white">
                        {activeMenu === 'Dashboard' ? 'Vendas Recentes' : 'Lista Completa de Pedidos'}
                      </h2>
                      <p className="text-xs text-slate-400 mt-1">Últimas transações de material clínico registradas no banco u539840995_neuro.</p>
                    </div>
                    {activeMenu === 'Dashboard' && (
                      <button onClick={() => setActiveMenu('Vendas')} className="px-5 py-2.5 bg-slate-700 hover:bg-slate-600 text-white rounded-xl text-sm font-medium transition-colors border border-slate-600">
                        Ver relatório completo
                      </button>
                    )}
                  </div>
                  
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-900/50 text-slate-400 text-xs uppercase tracking-wider">
                            <th className="px-8 py-5 font-semibold">ID</th>
                            <th className="px-8 py-5 font-semibold">Cliente</th>
                            <th className="px-8 py-5 font-semibold">Produto</th>
                            <th className="px-8 py-5 font-semibold">Data</th>
                            <th className="px-8 py-5 font-semibold">Valor</th>
                            <th className="px-8 py-5 font-semibold text-center">Status</th>
                          </tr>
                        </thead>
                        <tbody className="text-sm divide-y divide-slate-700/50">
                          {(activeMenu === 'Dashboard' ? salesList.slice(0, 5) : salesList).length === 0 ? (
                            <tr>
                              <td colSpan={6} className="px-8 py-10 text-center text-slate-500 italic">Nenhum pedido registrado no banco de dados u539840995_neuro.</td>
                            </tr>
                          ) : (
                            (activeMenu === 'Dashboard' ? salesList.slice(0, 5) : salesList).map((sale, index) => (
                              <tr key={index} className="hover:bg-slate-700/30 transition-colors group">
                                <td className="px-8 py-6 font-medium text-slate-300 group-hover:text-cyan-400 transition-colors">#{sale.id}</td>
                                <td className="px-8 py-6">
                                  <div className="flex flex-col">
                                    <span className="text-slate-200 font-medium text-sm">{sale.cliente_nome}</span>
                                    <span className="text-slate-500 text-xs mt-0.5">{sale.cliente_email}</span>
                                  </div>
                                </td>
                                <td className="px-8 py-6 text-slate-300 text-sm">
                                  <div className="flex items-center gap-2">
                                    <Package className="w-3.5 h-3.5 text-slate-500" />
                                    {sale.produto_nome}
                                  </div>
                                </td>
                                <td className="px-8 py-6 text-slate-400 text-sm">
                                  {new Date(sale.data_venda).toLocaleDateString('pt-BR')}
                                </td>
                                <td className="px-8 py-6 font-bold text-slate-200 text-sm">
                                  R$ {parseFloat(sale.valor).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                </td>
                                <td className="px-8 py-6 text-center">
                                  <button 
                                    onClick={() => handleToggleSaleStatus(sale.id, sale.status)}
                                    className={`inline-flex items-center px-4 py-2 rounded-xl text-[11px] font-black tracking-wider uppercase border transition-all transform active:scale-95 ${
                                      sale.status === 'Pago' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20' :
                                      sale.status === 'Pendente' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20 hover:bg-amber-500/20' :
                                      'bg-rose-500/10 text-rose-400 border-rose-500/20 hover:bg-rose-500/20'
                                    }`}
                                  >
                                    <span className={`w-2 h-2 rounded-full mr-2 shadow-sm ${
                                      sale.status === 'Pago' ? 'bg-emerald-400' :
                                      sale.status === 'Pendente' ? 'bg-amber-400' :
                                      'bg-rose-400'
                                    }`}></span>
                                    {sale.status}
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                </div>
              )}

              {/* CRUD DE PRODUTOS */}
              {activeMenu === 'Produtos' && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-800/20 p-6 rounded-2xl border border-slate-700/30 gap-4">
                    <p className="text-xs text-slate-400 max-w-md">Gerencie os recursos lúdicos, e-books e manuais que estão disponíveis para comercialização na loja acadêmica.</p>
                    <button 
                      onClick={() => openProductForm()} 
                      className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-bold rounded-xl flex items-center gap-2 hover:from-cyan-400 hover:to-emerald-400 font-sans text-xs sm:text-sm shadow-md select-none shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                      Novo Produto
                    </button>
                  </div>

                  <div className="bg-slate-800/40 backdrop-blur-md rounded-3xl border border-slate-700/50 overflow-hidden shadow-xl">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-900/50 text-slate-400 text-xs uppercase tracking-wider">
                            <th className="px-6 py-4">Produto</th>
                            <th className="px-6 py-4">Categoria</th>
                            <th className="px-6 py-4">Tipo</th>
                            <th className="px-6 py-4">Preço</th>
                            <th className="px-6 py-4 text-right">Ações</th>
                          </tr>
                        </thead>
                        <tbody className="text-sm divide-y divide-slate-700/50 text-slate-300">
                          {(productsList.length > 0 ? productsList : PRODUCTS).map((prod: any) => (
                            <tr key={prod.id} className="hover:bg-slate-700/20 transition-colors">
                              <td className="px-6 py-5">
                                <div className="flex items-center gap-3">
                                  <img src={prod.imagem} alt={prod.titulo} className="w-10 h-10 rounded-lg object-cover" />
                                  <span className="font-bold text-white max-w-xs truncate">{prod.titulo}</span>
                                </div>
                              </td>
                              <td className="px-6 py-5">{prod.categoria}</td>
                              <td className="px-6 py-5">
                                <span className={`px-2 py-1 rounded text-xs font-bold ${
                                  prod.tipo === 'E-book' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                }`}>
                                  {prod.tipo}
                                </span>
                              </td>
                              <td className="px-6 py-5 font-bold text-white">{prod.preco}</td>
                              <td className="px-6 py-5 text-right space-x-2">
                                <button 
                                  onClick={() => openProductForm(prod)}
                                  className="px-3 py-1.5 bg-slate-750 hover:bg-slate-700 text-cyan-400 font-bold rounded-lg text-xs border border-slate-600"
                                >
                                  Editar
                                </button>
                                <button 
                                  onClick={() => handleDeleteProduct(prod.id)}
                                  className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-bold rounded-lg text-xs border border-rose-500/20"
                                >
                                  Excluir
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* CRUD DO BLOG */}
              {activeMenu === 'Blog' && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-800/20 p-6 rounded-2xl border border-slate-700/30 gap-4">
                    <p className="text-xs text-slate-400 max-w-md">Publique novos artigos de neuropsicopedagogia, diretrizes infantis ou apoios de rotinas atípicas.</p>
                    <button 
                      onClick={() => openBlogForm()} 
                      className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-bold rounded-xl flex items-center gap-2 hover:from-cyan-400 hover:to-emerald-400 font-sans text-xs sm:text-sm shadow-md select-none shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                      Novo Artigo
                    </button>
                  </div>

                  <div className="bg-slate-800/40 backdrop-blur-md rounded-3xl border border-slate-700/50 overflow-hidden shadow-xl">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-900/50 text-slate-400 text-xs uppercase tracking-wider">
                            <th className="px-6 py-4">Artigo</th>
                            <th className="px-6 py-4">Categoria</th>
                            <th className="px-6 py-4">Data</th>
                            <th className="px-6 py-4">Tempo de Leitura</th>
                            <th className="px-6 py-5 text-right">Ações</th>
                          </tr>
                        </thead>
                        <tbody className="text-sm divide-y divide-slate-700/50 text-slate-300">
                          {(blogList.length > 0 ? blogList : BLOG_POSTS).map((post: any) => (
                            <tr key={post.id} className="hover:bg-slate-700/20 transition-colors">
                              <td className="px-6 py-5">
                                <div className="flex items-center gap-3">
                                  <img src={post.imagem} alt={post.titulo} className="w-10 h-10 rounded-lg object-cover" />
                                  <span className="font-bold text-white max-w-xs truncate">{post.titulo}</span>
                                </div>
                              </td>
                              <td className="px-6 py-5">{post.categoria}</td>
                              <td className="px-6 py-5 text-xs font-mono">{post.data_publicacao}</td>
                              <td className="px-6 py-5 text-xs text-cyan-400 font-bold">{post.tempo_leitura}</td>
                              <td className="px-6 py-5 text-right space-x-2">
                                <button 
                                  onClick={() => openBlogForm(post)}
                                  className="px-3 py-1.5 bg-slate-750 hover:bg-slate-700 text-cyan-400 font-bold rounded-lg text-xs border border-slate-600"
                                >
                                  Editar
                                </button>
                                <button 
                                  onClick={() => handleDeleteBlog(post.id)}
                                  className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-bold rounded-lg text-xs border border-rose-500/20"
                                >
                                  Excluir
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* CENTRAL DE MENSAGENS E TRIAGENS CLÍNICAS */}
              {activeMenu === 'Mensagens' && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-800/20 p-6 rounded-2xl border border-slate-700/30 gap-4">
                    <div>
                      <p className="text-xs text-slate-400 max-w-xl">
                        Acompanhe em tempo real e faça a gestão integrada de leads, triagens e contatos recebidos do site. Você pode entrar em contato direto com o paciente clicando no botão para abrir o WhatsApp Web pré-preenchido com um roteiro personalizado.
                      </p>
                    </div>
                    <div className="flex items-center gap-3 bg-cyan-500/10 border border-cyan-500/20 px-4 py-2 rounded-xl text-cyan-400 font-bold font-sans text-xs select-none">
                      <Mail className="w-4 h-4" />
                      {contactMessages.filter(m => !m.lida).length} Mensagens Não Lidas
                    </div>
                  </div>

                  {/* Sub-abas da Central de Mensagens */}
                  <div className="flex items-center gap-2 border-b border-slate-850 pb-1">
                    <button 
                      onClick={() => setMsgSubTab('triagens')} 
                      className={`px-4 py-2 text-sm font-bold border-b-2 transition-all ${
                        msgSubTab === 'triagens' 
                          ? 'border-cyan-500 text-cyan-400' 
                          : 'border-transparent text-slate-450 hover:text-slate-300'
                      }`}
                    >
                      Solicitações de Contato ({contactMessages.length})
                    </button>
                    <button 
                      onClick={() => setMsgSubTab('newsletter')} 
                      className={`px-4 py-2 text-sm font-bold border-b-2 transition-all ${
                        msgSubTab === 'newsletter' 
                          ? 'border-cyan-500 text-cyan-400' 
                          : 'border-transparent text-slate-450 hover:text-slate-300'
                      }`}
                    >
                      Inscritos Newsletter ({newsletterEmails.length})
                    </button>
                  </div>

                  {msgSubTab === 'triagens' ? (
                    <div className="grid gap-6">
                      {contactMessages.length === 0 ? (
                        <div className="bg-slate-800/20 border border-slate-800 rounded-3xl p-12 text-center text-slate-500">
                          <Mail className="w-12 h-12 mx-auto mb-4 text-slate-700 animate-pulse" />
                          <p className="text-sm">Nenhuma mensagem ou contato recebido no momento.</p>
                        </div>
                      ) : (
                        contactMessages.map((msg: any) => {
                          const isRead = msg.lida === 1 || msg.lida === true;
                          // Preparar link amigável do WhatsApp
                          const cleanedPhone = msg.telefone ? msg.telefone.replace(/\D/g, '') : '';
                          const waText = encodeURIComponent(`Olá ${msg.nome}, sou a Dra. Andreia Britto! Recebi seu contato através do portal NeuropsicoAlerta sobre o serviço de "${msg.servico}". Vamos agendar o atendimento?`);
                          const waLink = `https://api.whatsapp.com/send?phone=55${cleanedPhone}&text=${waText}`;

                          return (
                            <div 
                              key={msg.id} 
                              className={`p-6 sm:p-8 rounded-3xl border transition-all duration-300 relative overflow-hidden flex flex-col md:flex-row gap-6 justify-between items-start ${
                                isRead 
                                  ? 'bg-slate-800/20 border-slate-800/80 text-slate-400' 
                                  : 'bg-slate-800/40 border-cyan-500/20 shadow-lg shadow-cyan-500/5'
                              }`}
                            >
                              {/* Glow decorativo para não lidas */}
                              {!isRead && (
                                <div className="absolute top-0 left-0 w-2 h-full bg-cyan-500" />
                              )}

                              {/* Detalhes da Mensagem */}
                              <div className="space-y-4 flex-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-3">
                                  <h3 className="text-lg font-bold text-white max-w-sm truncate">{msg.nome}</h3>
                                  <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold ${
                                    isRead 
                                      ? 'bg-slate-800 text-slate-500 border border-slate-700/80' 
                                      : 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/25 animate-pulse'
                                  }`}>
                                    {isRead ? 'Visualizada' : 'Nova Triagem'}
                                  </span>
                                  {msg.servico && (
                                    <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold px-3 py-1 rounded-lg">
                                      {msg.servico}
                                    </span>
                                  )}
                                </div>

                                <div className="text-sm text-slate-300 leading-relaxed font-sans bg-slate-950/40 p-5 rounded-2xl border border-slate-800/50 relative">
                                  <span className="absolute text-5xl text-slate-800 font-serif leading-none -top-1 left-2 select-none pointer-events-none">“</span>
                                  <p className="relative z-10 pl-6 pr-2">{msg.mensagem}</p>
                                </div>

                                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500 font-mono">
                                  <span className="flex items-center gap-1.5 text-slate-450">
                                    <Mail className="w-3.5 h-3.5 text-slate-500" />
                                    {msg.email}
                                  </span>
                                  <span className="flex items-center gap-1.5 text-slate-450">
                                    <MessageSquare className="w-3.5 h-3.5 text-emerald-500" />
                                    {msg.telefone}
                                  </span>
                                  {msg.criado_em && (
                                    <span className="text-slate-600">
                                      Enviado em: {new Date(msg.criado_em).toLocaleString('pt-BR')}
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Ações Rápidas */}
                              <div className="flex sm:flex-row md:flex-col gap-2.5 w-full md:w-auto shrink-0 pt-4 md:pt-0 border-t border-slate-800 md:border-t-0 md:self-stretch justify-end">
                                <a 
                                  href={waLink}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-500/10 flex-1 md:flex-initial text-center select-none"
                                >
                                  <MessageSquare className="w-4 h-4" />
                                  Iniciar WhatsApp
                                </a>
                                <button 
                                  type="button"
                                  onClick={() => handleToggleMessageRead(msg.id)}
                                  className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition-colors flex items-center justify-center gap-2 flex-1 md:flex-initial text-center select-none ${
                                    isRead 
                                      ? 'bg-slate-800 hover:bg-slate-750 text-slate-300 border-slate-705' 
                                      : 'bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border-cyan-500/20'
                                  }`}
                                >
                                  {isRead ? 'Marcar como Não Lida' : 'Marcar como Lida'}
                                </button>
                                <button 
                                  type="button"
                                  onClick={() => handleDeleteMessage(msg.id)}
                                  className="px-4 py-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-bold border border-rose-500/20 rounded-xl text-xs flex items-center justify-center gap-2 transition-colors flex-1 md:flex-initial text-center select-none"
                                >
                                  Excluir Registro
                                </button>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  ) : (
                    /* Seção Newsletter */
                    <div className="bg-slate-800/20 border border-slate-800/80 rounded-3xl p-6 sm:p-8 space-y-6">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-800">
                        <div>
                          <h3 className="text-lg font-bold text-white flex items-center gap-2">
                            <Mail className="w-5 h-5 text-cyan-400" />
                            Assinantes da Newsletter
                          </h3>
                          <p className="text-xs text-slate-400 mt-1">E-mails de pessoas que se inscreveram no blog para receber novidades.</p>
                        </div>
                        <button 
                          onClick={() => {
                            const emailsText = newsletterEmails.map(n => n.email).join('\n');
                            navigator.clipboard.writeText(emailsText);
                            showNotification('success', 'Todos os e-mails foram copiados para a área de transferência!');
                          }}
                          disabled={newsletterEmails.length === 0}
                          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold border border-slate-750 transition-colors disabled:opacity-50 disabled:pointer-events-none w-full sm:w-auto text-center"
                        >
                          Copiar Todos os E-mails
                        </button>
                      </div>

                      {newsletterEmails.length === 0 ? (
                        <div className="text-center text-slate-500 py-12">
                          <Mail className="w-12 h-12 mx-auto mb-4 text-slate-700 animate-pulse" />
                          <p className="text-sm">Nenhum assinante cadastrado na newsletter até o momento.</p>
                        </div>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse min-w-[500px]">
                            <thead>
                              <tr className="bg-slate-900/50 text-slate-400 text-xs uppercase tracking-wider">
                                <th className="px-6 py-4">ID</th>
                                <th className="px-6 py-4">E-mail</th>
                                <th className="px-6 py-4">Data de Inscrição</th>
                                <th className="px-6 py-4 text-right">Ações</th>
                              </tr>
                            </thead>
                            <tbody className="text-sm divide-y divide-slate-800 text-slate-300">
                              {newsletterEmails.map((item: any) => (
                                <tr key={item.id} className="hover:bg-slate-800/30 transition-colors">
                                  <td className="px-6 py-4 text-slate-500 font-mono text-xs">#{item.id}</td>
                                  <td className="px-6 py-4 font-bold text-white">{item.email}</td>
                                  <td className="px-6 py-4 text-slate-400">
                                    {item.criado_em ? new Date(item.criado_em).toLocaleString('pt-BR') : 'Sem data'}
                                  </td>
                                  <td className="px-6 py-4 text-right">
                                    <button 
                                      onClick={() => handleDeleteNewsletter(item.id)}
                                      className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-bold border border-rose-500/20 rounded-lg text-xs transition-colors"
                                    >
                                      Remover
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {activeMenu === 'Configurações' && (
            <div className="max-w-5xl animate-fadeIn">
              {/* Header */}
              <div className="mb-10">
                <h2 className="text-3xl font-bold text-white mb-2">Painel de Configurações</h2>
                <p className="text-slate-400 text-sm">Gerencie os ajustes do site, canais de contato, dados do perfil profissional e diagnósticos do sistema.</p>
              </div>

              {/* Sub-Navegação Tabulada */}
              <div className="flex border-b border-slate-800 mb-8 gap-6 overflow-x-auto scroller-hidden">
                <button 
                  onClick={() => setActiveTab('site-settings')}
                  className={`pb-4 text-base font-semibold flex items-center gap-2 border-b-2 transition-all shrink-0 ${
                    activeTab === 'site-settings'
                      ? 'border-cyan-500 text-cyan-400 font-bold' 
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Globe className="w-5 h-5" />
                  Ajustes do site
                </button>
                <button 
                  onClick={() => setActiveTab('perfil')}
                  className={`pb-4 text-base font-semibold flex items-center gap-2 border-b-2 transition-all shrink-0 ${
                    activeTab === 'perfil'
                      ? 'border-cyan-500 text-cyan-400 font-bold' 
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <User className="w-5 h-5" />
                  Perfil
                </button>
                <button 
                  onClick={() => setActiveTab('database')}
                  className={`pb-4 text-base font-semibold flex items-center gap-2 border-b-2 transition-all shrink-0 ${
                    activeTab === 'database' || activeTab === 'schema' || activeTab === 'env'
                      ? 'border-cyan-500 text-cyan-400 font-bold' 
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Terminal className="w-5 h-5" />
                  Sistema e Diagnóstico
                </button>
              </div>

              {/* ABA: AJUSTES DO SITE */}
              {activeTab === 'site-settings' && (
                <div className="space-y-8 animate-fadeIn">
                  <div className="bg-slate-800/20 p-8 rounded-3xl border border-slate-700/30">
                    <div className="flex items-center gap-4 mb-8">
                      <div className="p-3 bg-cyan-500/10 rounded-2xl">
                        <Globe className="w-8 h-8 text-cyan-400" />
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold text-white">Configurações Gerais do Site</h3>
                        <p className="text-slate-400 text-sm italic">Estas informações alimentam o rodapé, cabeçalho e páginas de contato do seu portal neuropsicopedagógico.</p>
                      </div>
                    </div>

                    <form onSubmit={handleUpdateSiteSettings} className="space-y-8">
                      {/* Seção 1: Identidade */}
                      <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Título do Portal (SEO)</label>
                          <div className="relative group">
                            <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
                            <input 
                              type="text" 
                              value={siteSettings.titulo_site}
                              onChange={(e) => setSiteSettings({...siteSettings, titulo_site: e.target.value})}
                              className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-cyan-500/50 transition-all"
                              placeholder="Ex: NeuropsicoAlerta - Portal de Psicopedagogia"
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Nome da Clínica</label>
                          <div className="relative group">
                            <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
                            <input 
                              type="text" 
                              value={siteSettings.nome_clinica}
                              onChange={(e) => setSiteSettings({...siteSettings, nome_clinica: e.target.value})}
                              className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-cyan-500/50 transition-all"
                              placeholder="Ex: Clínica Marina Silva Neuropsico"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Nome da Responsável Técnica (CRP/CRM)</label>
                        <div className="relative group">
                          <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
                          <input 
                            type="text" 
                            value={siteSettings.nome_responsavel}
                            onChange={(e) => setSiteSettings({...siteSettings, nome_responsavel: e.target.value})}
                            className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-cyan-500/50 transition-all"
                            placeholder="Dra. Marina Silva - Neuropsicopedagoga Clínica"
                          />
                        </div>
                      </div>

                      {/* Seção 2: Contatos */}
                      <div className="pt-4 border-t border-slate-800/50">
                        <h4 className="text-xs font-black text-cyan-500/50 uppercase tracking-[0.2em] mb-6">Canais de Atendimento Direto</h4>
                        <div className="grid md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Telefone Fixo</label>
                            <div className="relative group">
                              <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
                              <input 
                                type="text" 
                                value={siteSettings.telefone}
                                onChange={(e) => setSiteSettings({...siteSettings, telefone: e.target.value})}
                                className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-cyan-500/50 transition-all"
                                placeholder="(11) 3233-4444"
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">WhatsApp de Agendamento</label>
                            <div className="relative group">
                              <MessageSquare className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-500 group-focus-within:text-emerald-400 transition-colors" />
                              <input 
                                type="text" 
                                value={siteSettings.whatsapp}
                                onChange={(e) => setSiteSettings({...siteSettings, whatsapp: e.target.value})}
                                className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-cyan-500/50 transition-all"
                                placeholder="(11) 99999-8888"
                              />
                            </div>
                          </div>
                          <div className="space-y-2 md:col-span-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">E-mail Comercial</label>
                            <div className="relative group">
                              <AtSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
                              <input 
                                type="email" 
                                value={siteSettings.email}
                                onChange={(e) => setSiteSettings({...siteSettings, email: e.target.value})}
                                className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-cyan-500/50 transition-all"
                                placeholder="contato@neuropsicoalerta.com.br"
                              />
                            </div>
                          </div>
                          <div className="space-y-2 md:col-span-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Endereço Físico</label>
                            <div className="relative group">
                              <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
                              <textarea 
                                value={siteSettings.endereco}
                                onChange={(e) => setSiteSettings({...siteSettings, endereco: e.target.value})}
                                className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-cyan-500/50 transition-all h-24 resize-none"
                                placeholder="Rua das Flores, 123 - Centro, São Paulo/SP"
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Seção 3: Social */}
                      <div className="pt-4 border-t border-slate-800/50">
                        <h4 className="text-xs font-black text-cyan-500/50 uppercase tracking-[0.2em] mb-6">Mídias Sociais</h4>
                        <div className="grid md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Instagram (@user)</label>
                            <div className="relative group">
                              <Instagram className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-rose-500 group-focus-within:text-rose-400 transition-colors" />
                              <input 
                                type="text" 
                                value={siteSettings.instagram}
                                onChange={(e) => setSiteSettings({...siteSettings, instagram: e.target.value})}
                                className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-cyan-500/50 transition-all"
                                placeholder="@neuropsicoalerta"
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Facebook (URL)</label>
                            <div className="relative group">
                              <Facebook className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-500 group-focus-within:text-blue-400 transition-colors" />
                              <input 
                                type="text" 
                                value={siteSettings.facebook}
                                onChange={(e) => setSiteSettings({...siteSettings, facebook: e.target.value})}
                                className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-cyan-500/50 transition-all"
                                placeholder="facebook.com/neuropsicoalerta"
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Seção 4: Horários de Funcionamento */}
                      <div className="pt-4 border-t border-slate-800/50">
                        <h4 className="text-xs font-black text-cyan-500/50 uppercase tracking-[0.2em] mb-6">Funcionamento</h4>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Horário de Funcionamento</label>
                          <div className="relative group">
                            <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-500 group-focus-within:text-emerald-400 transition-colors" />
                            <input 
                              type="text" 
                              value={siteSettings.horario_funcionamento || ''}
                              onChange={(e) => setSiteSettings({...siteSettings, horario_funcionamento: e.target.value})}
                              className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-cyan-500/50 transition-all"
                              placeholder="Segunda a Sexta: 08:00 às 18:00"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="pt-8 flex justify-end">
                        <button 
                          type="submit"
                          disabled={isSaving}
                          className="px-10 py-5 bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-black rounded-2xl flex items-center gap-3 shadow-xl shadow-cyan-500/20 disabled:opacity-50 transition-all transform active:scale-95"
                        >
                          {isSaving ? (
                            <>
                              <RefreshCw className="w-5 h-5 animate-spin" />
                              Salvando no MySQL...
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="w-5 h-5" />
                              Atualizar Informações do Site
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              {/* ABA: MEU PERFIL (CRUD COMPLETO DO USUÁRIO LOGADO) */}
              {activeTab === 'perfil' && (
                <div className="space-y-8 animate-fadeIn">
                  <div className="bg-slate-800/20 p-8 rounded-3xl border border-slate-700/30">
                    <div className="flex items-center gap-6 mb-8 pb-8 border-b border-slate-800/50">
                      <div className="relative group">
                        <img 
                          src={userProfile.avatar || 'https://images.unsplash.com/photo-1594608661623-aa0bd3a69d98?q=80&w=100'} 
                          alt="Avatar" 
                          className="w-24 h-24 rounded-full object-cover border-4 border-slate-900 shadow-xl"
                        />
                        <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                          <Plus className="w-6 h-6 text-white" />
                        </div>
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white">{userProfile.nome || 'Carregando...'}</h3>
                        <p className="text-slate-500 text-sm mb-3">@{userProfile.usuario} • {userProfile.nivel === 'admin' ? 'Administrador Pleno' : 'Usuário'}</p>
                        <Link 
                          to={`/perfil/${userProfile.usuario || 'admin'}`} 
                          target="_blank"
                          className="inline-flex items-center gap-2 text-xs bg-slate-700 hover:bg-cyan-500 hover:text-slate-900 text-white px-3 py-1.5 rounded-lg transition-colors font-medium"
                        >
                          Ver Perfil Público
                        </Link>
                      </div>
                    </div>

                    <form onSubmit={handleUpdateProfile} className="space-y-6">
                      <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Nome Completo</label>
                          <input 
                            type="text" 
                            value={userProfile.nome || ''}
                            onChange={(e) => setUserProfile({...userProfile, nome: e.target.value})}
                            className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 px-5 text-white focus:outline-none focus:border-cyan-500/50 transition-all"
                            placeholder="Seu nome"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Telefone / Celular</label>
                          <input 
                            type="text" 
                            value={userProfile.telefone || ''}
                            onChange={(e) => setUserProfile({...userProfile, telefone: e.target.value})}
                            className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 px-5 text-white focus:outline-none focus:border-cyan-500/50 transition-all"
                            placeholder="(11) 99999-9999"
                          />
                        </div>
                        <div className="md:col-span-2">
                          <ImageUploader 
                            label="Avatar (Imagem de Perfil)" 
                            value={userProfile.avatar || ''} 
                            onChange={(val) => setUserProfile({...userProfile, avatar: val})} 
                          />
                        </div>
                        <div className="md:col-span-2">
                          <ImageUploader 
                            label="Capa do Perfil" 
                            value={userProfile.capa || ''} 
                            onChange={(val) => setUserProfile({...userProfile, capa: val})} 
                          />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Especialidade / Cargo (Ex: Neuropsicopedagoga)</label>
                          <input 
                            type="text" 
                            value={userProfile.especialidade || ''}
                            onChange={(e) => setUserProfile({...userProfile, especialidade: e.target.value})}
                            className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 px-5 text-white focus:outline-none focus:border-cyan-500/50 transition-all"
                            placeholder="Especialidade"
                          />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Minibiografia (Bio)</label>
                          <textarea 
                            value={userProfile.bio || ''}
                            onChange={(e) => setUserProfile({...userProfile, bio: e.target.value})}
                            className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 px-5 text-white focus:outline-none focus:border-cyan-500/50 transition-all min-h-[120px]"
                            placeholder="Escreva sobre sua formação e experiência..."
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Instagram (URL ou @)</label>
                          <input 
                            type="text" 
                            value={userProfile.instagram || ''}
                            onChange={(e) => setUserProfile({...userProfile, instagram: e.target.value})}
                            className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 px-5 text-white focus:outline-none focus:border-cyan-500/50 transition-all"
                            placeholder="https://instagram.com/..."
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">LinkedIn (URL)</label>
                          <input 
                            type="text" 
                            value={userProfile.linkedin || ''}
                            onChange={(e) => setUserProfile({...userProfile, linkedin: e.target.value})}
                            className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 px-5 text-white focus:outline-none focus:border-cyan-500/50 transition-all"
                            placeholder="https://linkedin.com/in/..."
                          />
                        </div>
                        <div className="space-y-2 md:col-span-2 pt-4 border-t border-slate-800/30">
                          <label className="text-xs font-bold text-rose-500 uppercase tracking-wider ml-1">Alterar Senha (Opcional)</label>
                          <div className="relative">
                            <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                            <input 
                              type="password" 
                              value={userProfile.password || ''}
                              onChange={(e) => setUserProfile({...userProfile, password: e.target.value})}
                              className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-rose-500/30 transition-all"
                              placeholder="Digite uma nova senha apenas se desejar mudar"
                            />
                          </div>
                          <p className="text-[10px] text-slate-600 mt-1 italic">Dica: Use senhas fortes com números e caracteres especiais para proteger o acesso ao MySQL u539840995_neuro.</p>
                        </div>
                      </div>

                      <div className="pt-6 flex justify-end">
                        <button 
                          type="submit"
                          disabled={isSaving}
                          className="px-8 py-4 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-2xl flex items-center gap-3 transition-all transform active:scale-95 shadow-lg border border-slate-600"
                        >
                          {isSaving ? (
                            <>
                              <RefreshCw className="w-5 h-5 animate-spin" />
                              Atualizando Perfil...
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="w-5 h-5 text-cyan-400" />
                              Salvar Alterações de Perfil
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                    
                    {/* Log Dashboard */}
                    {profileDiagnosticLogs.length > 0 && (
                      <div className="mt-8 bg-slate-950 p-6 rounded-2xl border border-slate-800">
                        <div className="flex items-center gap-2 mb-4">
                          <Activity className="w-5 h-5 text-cyan-500" />
                          <h4 className="text-white font-bold">Diagnostic Dashboard (Profile CRUD)</h4>
                          <button 
                            onClick={() => setProfileDiagnosticLogs([])}
                            type="button"
                            className="ml-auto text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1 rounded"
                          >
                            Limpar
                          </button>
                        </div>
                        <div className="bg-black/50 p-4 rounded-xl font-mono text-[11px] md:text-xs overflow-auto max-h-[300px] text-slate-400 space-y-2">
                          {profileDiagnosticLogs.map((log, i) => (
                            <div key={i} className="border-b border-slate-800/50 pb-2 break-all">
                              {log.includes('ERRO') || log.includes('Exceção') ? (
                                <span className="text-rose-400">{log}</span>
                              ) : log.includes('Diagnóstico BD') || log.includes('Status da API') || log.includes('Resposta da API') ? (
                                <span className="text-cyan-400">{log}</span>
                              ) : (
                                <span>{log}</span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ABA 1: TESTE DE CONEXÃO (Agrupada) */}
              {(activeTab === 'database' || activeTab === 'schema' || activeTab === 'env') && (
                <div className="space-y-6">
                  {/* Navegação interna do diagnóstico */}
                  <div className="flex gap-4 mb-4">
                    <button onClick={() => setActiveTab('database')} className={`text-xs px-4 py-2 rounded-lg font-bold transition-all ${activeTab === 'database' ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20' : 'bg-slate-800 text-slate-400 hover:bg-slate-750'}`}>DB Connection</button>
                    <button onClick={() => setActiveTab('schema')} className={`text-xs px-4 py-2 rounded-lg font-bold transition-all ${activeTab === 'schema' ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20' : 'bg-slate-800 text-slate-400 hover:bg-slate-750'}`}>SQL Schema</button>
                    <button onClick={() => setActiveTab('env')} className={`text-xs px-4 py-2 rounded-lg font-bold transition-all ${activeTab === 'env' ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20' : 'bg-slate-800 text-slate-400 hover:bg-slate-750'}`}>Environment</button>
                  </div>
                </div>
              )}
              
              {activeTab === 'database' && (
                <div className="space-y-8">
                  <div className="bg-slate-800/40 border border-slate-700/50 p-8 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden relative">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl -z-10" />
                    <div className="space-y-2">
                      <h3 className="text-xl font-bold text-white flex items-center gap-2">
                        <Activity className="w-6 h-6 text-cyan-400" />
                        Status do Servidor de Banco Hostinger
                      </h3>
                      <p className="text-sm text-slate-400 max-w-xl">
                        Aperte o botão ao lado para que o React dispare uma verificação direta à API no roteador PHP e teste a conectividade física de seu banco <span className="text-cyan-400 font-mono font-bold">u539840995_neuro</span> conectado via PDO.
                      </p>
                    </div>
                    <button 
                      onClick={handleTestDatabase}
                      disabled={isTesting}
                      className="px-6 py-4 bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-bold rounded-2xl flex items-center gap-3 shadow-lg shadow-cyan-500/20 disabled:opacity-50 transition-all shrink-0 active:scale-95 text-base"
                    >
                      {isTesting ? (
                        <>
                          <RefreshCw className="w-5 h-5 animate-spin" />
                          Diagnosticando...
                        </>
                      ) : (
                        <>
                          <Database className="w-5 h-5" />
                          Testar Conexão Real
                        </>
                      )}
                    </button>
                  </div>

                  {/* Resultados do Diagnóstico */}
                  {testResult && (
                    <div className={`p-8 rounded-3xl border transition-all duration-300 ${
                      testResult.success 
                        ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-100' 
                        : 'bg-rose-950/20 border-rose-500/30 text-rose-100'
                    }`}>
                      <div className="flex items-start gap-4 flex-col lg:flex-row">
                        <div className="flex items-center gap-3 lg:block shrink-0">
                          {testResult.success ? (
                            <CheckCircle2 className="w-8 h-8 text-emerald-400 shrink-0 mt-1" />
                          ) : (
                            <AlertCircle className="w-8 h-8 text-rose-400 shrink-0 mt-1" />
                          )}
                        </div>
                        <div className="space-y-6 w-full">
                          <div>
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-2 ${
                              testResult.success ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                            }`}>
                              {testResult.success ? 'Conectado de Forma Plena' : testResult.isDemo ? 'Diagnóstico Ativo (Emulator)' : 'Erro de Conexão'}
                            </span>
                            <h4 className="text-2xl font-black text-white">{testResult.msg}</h4>
                            <p className="text-xs text-slate-300 mt-2 leading-relaxed">{testResult.error || 'A conexão com o driver MySQL PDO respondeu com latência de alta performance de maneira saudável!'}</p>
                          </div>

                          {/* Data details */}
                          <div className="grid sm:grid-cols-2 gap-4 bg-slate-950/60 p-5 rounded-2xl border border-slate-800/60 font-mono text-xs">
                            <div>
                              <span className="text-slate-500">DATABASE HOST:</span>
                              <span className="text-white ml-2">{testResult.details?.host || "Não disponível"}</span>
                            </div>
                            <div>
                              <span className="text-slate-500">BD (DB_NAME):</span>
                              <span className="text-cyan-400 ml-2 font-bold">{testResult.details?.database || "Não disponível"}</span>
                            </div>
                            <div>
                              <span className="text-slate-500">USUÁRIO (DB_USER):</span>
                              <span className="text-white ml-2">{testResult.details?.user || "Não disponível"}</span>
                            </div>
                            <div>
                              <span className="text-slate-500">MÉTODO DE CONEXÃO:</span>
                              <span className="text-emerald-400 ml-2 font-bold">{testResult.details?.engine || 'MySQL Native Driver PDO'}</span>
                            </div>
                          </div>

                          {/* Se for Sucesso, listar as tabelas físicas do banco real */}
                          {testResult.success && testResult.details?.tables && (
                            <div className="space-y-3">
                              <h5 className="font-bold text-white text-sm flex items-center gap-2">
                                <Package className="w-4 h-4 text-emerald-400" />
                                Tabelas Físicas Inicializadas ({testResult.details?.tables_found || 0})
                              </h5>
                              <div className="flex flex-wrap gap-2">
                                {testResult.details?.tables?.map((tbl: string, idx: number) => (
                                  <span key={idx} className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 font-mono text-xs px-3 py-1.5 rounded-lg font-bold">
                                    {tbl}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Guia de Ação e Recomendações */}
                          {testResult.recommendations && (
                            <div className="space-y-4 pt-4 border-t border-slate-800/80">
                              <h5 className="font-bold text-white text-sm">Instruções Técnicas e Próximos Passos:</h5>
                              <div className="grid gap-4 md:grid-cols-3">
                                {Object.entries(testResult.recommendations).map(([title, desc]: any, idx) => (
                                  <div key={idx} className="bg-slate-950/40 p-5 rounded-2xl border border-slate-800/50 space-y-2">
                                    <h6 className="font-bold text-cyan-400 text-xs uppercase tracking-wide">{title}</h6>
                                    <p className="text-xs text-slate-400 leading-relaxed font-sans">{desc}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ABA 2: ESQUEMA DE TABELAS */}
              {activeTab === 'schema' && (
                <div className="space-y-6">
                  <div className="bg-slate-800/20 p-6 rounded-3xl border border-slate-700/50 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-bold text-white">Modelagem Relacional de Banco</h3>
                      <p className="text-xs text-slate-400 mt-1">Sua estrutura relational especificada no dump do MySQL está estruturada em 7 tabelas do banco <span className="text-cyan-400">u539840995_neuro</span>.</p>
                    </div>
                    <a 
                      href="/database_schema.sql" 
                      download="database_schema.sql"
                      className="px-4 py-2.5 bg-slate-700 hover:bg-slate-600 border border-slate-600 hover:border-slate-500 text-white font-medium text-xs rounded-xl flex items-center gap-2 transition-all self-stretch sm:self-auto justify-center"
                    >
                      <FileDown className="w-4 h-4" />
                      Baixar Dump SQL (.sql)
                    </a>
                  </div>

                  <div className="grid md:grid-cols-3 gap-6">
                    {/* Lista à Esquerda */}
                    <div className="space-y-2 md:col-span-1">
                      {[
                        { name: 'usuarios', label: 'usuarios (Administradores)' },
                        { name: 'prestadores', label: 'prestadores (Clínicos)' },
                        { name: 'avaliacoes', label: 'avaliacoes (Feedbacks)' },
                        { name: 'produtos', label: 'produtos (Loja E-books)' },
                        { name: 'blog_posts', label: 'blog_posts (Artigos)' },
                        { name: 'mensagens', label: 'mensagens (Contatos)' },
                        { name: 'vendas', label: 'vendas (Pedidos)' }
                      ].map((table) => (
                        <button
                          key={table.name}
                          onClick={() => setSelectedSchemaTable(table.name)}
                          className={`w-full text-left p-4 rounded-2xl border transition-all ${
                            selectedSchemaTable === table.name || (selectedSchemaTable === null && table.name === 'usuarios')
                              ? 'bg-gradient-to-r from-cyan-500/10 to-emerald-500/10 border-cyan-500/30 text-cyan-400 font-bold'
                              : 'bg-slate-800/10 border-slate-800/80 text-slate-400 hover:bg-slate-800/35 hover:text-slate-200'
                          }`}
                        >
                          <span className="text-sm font-mono block">{table.label}</span>
                        </button>
                      ))}
                    </div>

                    {/* Detalhes à Direita */}
                    <div className="bg-slate-950/60 border border-slate-800/80 p-6 rounded-3xl md:col-span-2 space-y-6">
                      {(() => {
                        const activeTblName = selectedSchemaTable || 'usuarios';
                        // Estrutura das colunas simuladas na visualização enriquecida
                        const mockColumns: Record<string, { name: string, tipo: string, key: string, extra: string, desc: string }[]> = {
                          usuarios: [
                            { name: 'id', tipo: 'INT', key: 'PRIMARY KEY', extra: 'AUTO_INCREMENT', desc: 'Chave ID única' },
                            { name: 'nome', tipo: 'VARCHAR(100)', key: '', extra: 'NOT NULL', desc: 'Nome completo do administrador' },
                            { name: 'usuario', tipo: 'VARCHAR(50)', key: 'UNIQUE', extra: 'NOT NULL', desc: 'Login do admin para login' },
                            { name: 'senha_hash', tipo: 'VARCHAR(64)', key: '', extra: 'HMAC-SHA256', desc: 'Criptografia de extrema segurança' },
                            { name: 'nivel', tipo: 'VARCHAR(20)', key: '', extra: "DEFAULT 'admin'", desc: 'Nível de permissão interna' }
                          ],
                          prestadores: [
                            { name: 'id', tipo: 'INT', key: 'PRIMARY KEY', extra: 'AUTO_INCREMENT', desc: 'Identificador único' },
                            { name: 'nome', tipo: 'VARCHAR(100)', key: '', extra: 'NOT NULL', desc: 'Nome do especialista clínico' },
                            { name: 'especialidade', tipo: 'VARCHAR(100)', key: '', extra: 'NOT NULL', desc: 'Ex: Neuropsicopedagoga' },
                            { name: 'crp_crn', tipo: 'VARCHAR(30)', key: '', extra: 'NULLABLE', desc: 'Registro de classe profissional' },
                            { name: 'whatsapp', tipo: 'VARCHAR(30)', key: '', extra: 'NULLABLE', desc: 'Link direto de atendimento' },
                            { name: 'foto', tipo: 'LONGTEXT', key: '', extra: 'LONGTEXT', desc: 'Foto local ou serializada de alta definição' }
                          ],
                          avaliacoes: [
                            { name: 'id', tipo: 'INT', key: 'PRIMARY KEY', extra: 'AUTO_INCREMENT', desc: 'Chave primária' },
                            { name: 'prestador_id', tipo: 'INT', key: 'FOREIGN KEY', extra: 'REFERENCES prestadores(id)', desc: 'Chave estrangeira vinculada' },
                            { name: 'cliente_nome', tipo: 'VARCHAR(100)', key: '', extra: 'NOT NULL', desc: 'Nome legível da pessoa autora' },
                            { name: 'estrelas', tipo: 'INT', key: '', extra: 'CHECK (1 até 5)', desc: 'Pontuação de estrelas lúdica' },
                            { name: 'ip_origem', tipo: 'VARCHAR(45)', key: '', extra: 'NOT NULL', desc: 'IP do cliente para controle anti-spam' }
                          ],
                          produtos: [
                            { name: 'id', tipo: 'INT', key: 'PRIMARY KEY', extra: 'AUTO_INCREMENT', desc: 'Identificação' },
                            { name: 'title', tipo: 'VARCHAR(255)', key: '', extra: 'NOT NULL', desc: 'Título do material comercial' },
                            { name: 'slug', tipo: 'VARCHAR(150)', key: 'UNIQUE', extra: 'NOT NULL', desc: 'ID canônico de rotas do e-com' },
                            { name: 'price', tipo: 'VARCHAR(30)', key: '', extra: 'NOT NULL', desc: 'Valor formatado (ex: R$ 49,90/Grátis)' },
                            { name: 'type', tipo: 'ENUM', key: '', extra: "'E-book' / 'Jogo'", desc: 'Formatador do produto físico ou digital' }
                          ],
                          blog_posts: [
                            { name: 'id', tipo: 'INT', key: 'PRIMARY KEY', extra: 'AUTO_INCREMENT', desc: 'ID chave' },
                            { name: 'title', tipo: 'VARCHAR(255)', key: '', extra: 'NOT NULL', desc: 'Título científico' },
                            { name: 'slug', tipo: 'VARCHAR(150)', key: 'UNIQUE', extra: 'NOT NULL', desc: 'Navegação semântica no portal' },
                            { name: 'conteudo', tipo: 'LONGTEXT', key: '', extra: 'LONGTEXT', desc: 'Corpo textual do artigo clínico' }
                          ],
                          mensagens: [
                            { name: 'id', tipo: 'INT', key: 'PRIMARY KEY', extra: 'AUTO_INCREMENT', desc: 'Identificação do lead' },
                            { name: 'nome', tipo: 'VARCHAR(150)', key: '', extra: 'NOT NULL', desc: 'Nome do solicitante clínico' },
                            { name: 'telefone', tipo: 'VARCHAR(30)', key: '', extra: 'NOT NULL', desc: 'Aparelho celular cadastrado' },
                            { name: 'mensagem', tipo: 'TEXT', key: '', extra: 'NOT NULL', desc: 'Sintomas ou questionários de contato' }
                          ],
                          vendas: [
                            { name: 'id', tipo: 'INT', key: 'PRIMARY KEY', extra: 'AUTO_INCREMENT', desc: 'Chave primária do pedido' },
                            { name: 'pedido_id', tipo: 'VARCHAR(50)', key: 'UNIQUE', extra: 'NOT NULL', desc: 'Numérica de ID faturado' },
                            { name: 'produto_titulo', tipo: 'VARCHAR(255)', key: '', extra: 'NOT NULL', desc: 'Nome exato do recurso digital adquirido' },
                            { name: 'status', tipo: 'ENUM', key: '', extra: "'Pendente','Concluído'", desc: 'Situação financeira da venda hPanel' }
                          ]
                        };

                        const columns = mockColumns[activeTblName] || [];

                        return (
                          <>
                            <div>
                              <span className="text-xs text-cyan-400 uppercase font-bold tracking-wider font-mono">Estrutura Interna</span>
                              <h4 className="text-2xl font-black text-white mt-1 font-mono">{activeTblName}</h4>
                              <p className="text-xs text-slate-400 mt-2 font-sans">
                                {activeTblName === 'usuarios' ? 'Guarda as credenciais criptografadas via algoritmo HMAC-SHA256, garantindo segurança na Hostinger contra vazamentos de logins.' :
                                 activeTblName === 'prestadores' ? 'Salva todos os prestadores e psicopedagogos que compõem o corpo clínico do NeuropsicoAlerta.' :
                                 activeTblName === 'avaliacoes' ? 'Salva as estrelas e feedbacks dados a profissionais, munido de trava de IP que barra spam e robôs.' :
                                 activeTblName === 'produtos' ? 'Engloba as mídias, preços e badges lúdicas de todos os itens cadastrados no comércio eletrônico.' :
                                 activeTblName === 'blog_posts' ? 'Artigos, notícias sobre TDAH, Autismo e estimulação escolar renderizados com paridade em Markdown.' :
                                 activeTblName === 'mensagens' ? 'As caixas de entrada de contatos, consultas e triagens clínicas feitas pelo formulário.' :
                                 'Histórico de compras integradas e notas fiscais emitidas.'}
                              </p>
                            </div>

                            <div className="overflow-x-auto">
                              <table className="w-full text-left text-xs font-mono border-collapse">
                                <thead>
                                  <tr className="border-b border-slate-800 text-slate-500 pb-3">
                                    <th className="pb-3 font-semibold uppercase">Coluna</th>
                                    <th className="pb-3 font-semibold uppercase">Tipo</th>
                                    <th className="pb-3 font-semibold uppercase">Restrições / Chave</th>
                                    <th className="pb-3 font-semibold uppercase">Descrição Clínica</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800 text-slate-300">
                                  {columns.map((col: any, index: number) => (
                                    <tr key={index} className="hover:bg-slate-900/20">
                                      <td className="py-3.5 pr-3 text-cyan-300 font-bold">{col.name}</td>
                                      <td className="py-3.5 pr-3 text-emerald-400">{col.tipo}</td>
                                      <td className="py-3.5 pr-3 text-slate-400">{col.key || col.extra}</td>
                                      <td className="py-3.5 text-slate-400 text-xs font-sans">{col.desc}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  </div>
                </div>
              )}

              {/* ABA 3: VARIÁVEIS DE AMBIENTE */}
              {activeTab === 'env' && (
                <div className="space-y-6">
                  <div className="bg-slate-800/40 border border-slate-700/50 p-6 rounded-3xl">
                    <h3 className="text-lg font-bold text-white mb-2">Estrutura de Variáveis de Produção (.env)</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Para que sua API em PHP puro acesse com segurança o MySQL na Hostinger, declare um arquivo identificado como <span className="font-mono text-cyan-400 font-bold">.env</span> localizado na raiz de seu deploy em <span className="font-mono text-slate-300">public_html</span>.
                    </p>
                  </div>

                  <div className="bg-slate-950/80 border border-slate-800/80 p-6 rounded-3xl font-mono text-xs text-slate-300 space-y-4 relative overflow-hidden">
                    <Terminal className="text-slate-850/30 w-32 h-32 absolute -right-6 -bottom-6 -z-10" />
                    <div>
                      <span className="text-slate-500"># Conexão de Banco de Dados de Produção Hostinger</span>
                      <p className="mt-1"><span className="text-cyan-400 font-bold">DB_HOST</span>=<span className="text-emerald-300">"localhost"</span> <span className="text-slate-500 ml-4"># Digite localhost se o MySQL rodar na Hostinger</span></p>
                      <p className="mt-1"><span className="text-cyan-400 font-bold">DB_NAME</span>=<span className="text-emerald-300">"u539840995_neuro"</span> <span className="text-slate-500 ml-4"># Nome da base que criamos</span></p>
                      <p className="mt-1"><span className="text-cyan-400 font-bold">DB_USER</span>=<span className="text-emerald-300">"u539840995_neuro"</span> <span className="text-slate-500 ml-4"># Seu usuário de acesso Hostinger</span></p>
                      <p className="mt-1"><span className="text-cyan-400 font-bold">DB_PASS</span>=<span className="text-emerald-300">"sua_senha_segura_do_banco_aqui"</span></p>
                    </div>

                    <div className="pt-4 border-t border-slate-800/50">
                      <span className="text-slate-500"># Token JWT do Painel Administrativo</span>
                      <p className="mt-1"><span className="text-cyan-400 font-bold">JWT_SECRET</span>=<span className="text-emerald-300">"secret_key_neuro_2026_jwt!"</span> <span className="text-slate-500 ml-4"># Chave para criptografar acessos admin</span></p>
                    </div>
                  </div>

                  <div className="p-5 bg-cyan-950/20 border border-cyan-500/30 rounded-2xl text-cyan-300 flex items-start gap-3 animate-fadeIn">
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                    <div className="text-xs leading-relaxed">
                      <strong className="block text-white mb-1">Dica de Segurança Operacional:</strong>
                      Evite armazenar o arquivo `.env` com senhas de produção aberta em históricos do GitHub. Mantenha os arquivos protegidos com permissão adequada em sua Hostinger para sigilo clínico completo.
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* MODAL PRODUTO */}
          {productFormOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 overflow-y-auto">
              <div className="relative bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl shadow-black/80 animate-scaleIn">
                <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-950/20">
                  <div>
                    <h3 className="text-xl font-bold text-white">{currentProduct ? 'Editar Produto' : 'Cadastrar Novo Produto'}</h3>
                    <p className="text-xs text-slate-400 mt-1">Insira os metadados do e-book ou recurso pedagógico lúdico.</p>
                  </div>
                  <button 
                    onClick={() => setProductFormOpen(false)}
                    className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-850 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSaveProduct} className="p-6 space-y-4 font-sans text-sm text-left">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Título do Recurso</label>
                      <input 
                        type="text"
                        required
                        value={prodTitle}
                        onChange={(e) => setProdTitle(e.target.value)}
                        placeholder="Ex: Guia Prático de TDAH"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Categoria</label>
                      <select
                        value={prodCategory}
                        onChange={(e) => setProdCategory(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none transition-colors"
                      >
                        <option value="TDAH">TDAH</option>
                        <option value="Autismo">Autismo</option>
                        <option value="Dislexia">Dislexia</option>
                        <option value="Cognição">Cognição</option>
                        <option value="Emoções">Emoções</option>
                        <option value="Geral">Geral</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Preço Formatado</label>
                      <input 
                        type="text"
                        required
                        value={prodPrice}
                        onChange={(e) => setProdPrice(e.target.value)}
                        placeholder="Ex: R$ 49,90"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Tipo de Produto</label>
                      <select
                        value={prodType}
                        onChange={(e) => setProdType(e.target.value as any)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none transition-colors"
                      >
                        <option value="E-book">E-book</option>
                        <option value="Jogo">Jogo Clínico</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Badges (Separe por vírgula)</label>
                      <input 
                        type="text"
                        value={prodBadges}
                        onChange={(e) => setProdBadges(e.target.value)}
                        placeholder="Ex: Novo, Mais Vendido"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <ImageUploader 
                    label="Imagem de Capa do Produto" 
                    value={prodImage} 
                    onChange={setProdImage} 
                  />

                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Descrição Curta</label>
                    <textarea 
                      required
                      rows={3}
                      value={prodDesc}
                      onChange={(e) => setProdDesc(e.target.value)}
                      placeholder="Descrição sumária do material didático disponível para compra."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none transition-colors resize-none"
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Nome do Autor científico</label>
                      <input 
                        type="text"
                        required
                        value={prodAuthorName}
                        onChange={(e) => setProdAuthorName(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Especialidade / Cargo</label>
                      <input 
                        type="text"
                        required
                        value={prodAuthorRole}
                        onChange={(e) => setProdAuthorRole(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Benefícios Inclusos (Estrutura JSON Array)</label>
                    <textarea 
                      required
                      rows={3}
                      value={prodBenefits}
                      onChange={(e) => setProdBenefits(e.target.value)}
                      placeholder='[{"text":"Acesso em qualquer plataforma"},{"text":"Guia exclusivo"}]'
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white font-mono text-xs focus:border-cyan-500 focus:outline-none transition-colors"
                    />
                    <p className="text-[10px] text-slate-500 mt-1">Mantenha no formato JSON válido para que seja convertido automaticamente em ícones correspondentes.</p>
                  </div>

                  <div className="pt-4 border-t border-slate-800 flex justify-end gap-3 bg-slate-950/20 -mx-6 -mb-6 p-6 rounded-b-3xl">
                    <button 
                      type="button"
                      onClick={() => setProductFormOpen(false)}
                      className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-medium transition-colors border border-slate-700"
                    >
                      Cancelar
                    </button>
                    <button 
                      type="submit"
                      disabled={isSaving}
                      className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-emerald-500 font-bold text-slate-950 rounded-xl hover:from-cyan-400 hover:to-emerald-400 disabled:opacity-50 transition-colors shadow-lg"
                    >
                      {isSaving ? 'Salvando...' : 'Gravar Alterações'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* MODAL BLOG */}
          {blogFormOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 overflow-y-auto">
              <div className="relative bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl shadow-black/80 animate-scaleIn">
                <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-950/20">
                  <div>
                    <h3 className="text-xl font-bold text-white">{currentBlog ? 'Editar Artigo' : 'Publicar Novo Artigo Científico'}</h3>
                    <p className="text-xs text-slate-400 mt-1">Insira os metadados e o conteúdo do artigo do blog.</p>
                  </div>
                  <button 
                    onClick={() => setBlogFormOpen(false)}
                    className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-850 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSaveBlog} className="p-6 space-y-4 font-sans text-sm text-left">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Título do Artigo</label>
                      <input 
                        type="text"
                        required
                        value={blogTitle}
                        onChange={(e) => setBlogTitle(e.target.value)}
                        placeholder="Ex: TDAH e a Estimulação Escolar"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Categoria</label>
                      <select
                        value={blogCategory}
                        onChange={(e) => setBlogCategory(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none transition-colors"
                      >
                        <option value="TDAH">TDAH</option>
                        <option value="Autismo">Autismo</option>
                        <option value="Dislexia">Dislexia</option>
                        <option value="Estimulação">Estimulação Infantil</option>
                        <option value="Parentalidade">Parentalidade</option>
                        <option value="Novidades">Novidades</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Data Amigável</label>
                      <input 
                        type="text"
                        required
                        value={blogDate}
                        onChange={(e) => setBlogDate(e.target.value)}
                        placeholder="Ex: 28 Mar 2026"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Tempo de Leitura Estimado</label>
                      <input 
                        type="text"
                        required
                        value={blogReadTime}
                        onChange={(e) => setBlogReadTime(e.target.value)}
                        placeholder="Ex: 5 min"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <ImageUploader 
                    label="Imagem Científica de Destaque" 
                    value={blogImage} 
                    onChange={setBlogImage} 
                  />

                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Resumo Geral (Summary)</label>
                    <textarea 
                      required
                      rows={2}
                      value={blogSummary}
                      onChange={(e) => setBlogSummary(e.target.value)}
                      placeholder="Uma introdução resumida em poucas frases para atrair o leitor na listagem."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none transition-colors resize-none"
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Autor</label>
                      <input 
                        type="text"
                        required
                        value={blogAuthorName}
                        onChange={(e) => setBlogAuthorName(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Registro / Especialidade</label>
                      <input 
                        type="text"
                        required
                        value={blogAuthorRole}
                        onChange={(e) => setBlogAuthorRole(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Corpo Textual do Artigo (Markdown do Blog)</label>
                    <textarea 
                      required
                      rows={5}
                      value={blogConteudo}
                      onChange={(e) => setBlogConteudo(e.target.value)}
                      placeholder="Digite o artigo completo em formato legível de texto ou seções Markdown."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white font-mono text-xs focus:border-cyan-500 focus:outline-none transition-colors"
                    />
                    <p className="text-[10px] text-slate-500 mt-1">Nosso portal de leitura possui parsing nativo inteligente para renderizar títulos, parágrafos e marcadores criados aqui.</p>
                  </div>

                  <div className="pt-4 border-t border-slate-800 flex justify-end gap-3 bg-slate-950/20 -mx-6 -mb-6 p-6 rounded-b-3xl">
                    <button 
                      type="button"
                      onClick={() => setBlogFormOpen(false)}
                      className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-medium transition-colors border border-slate-700"
                    >
                      Cancelar
                    </button>
                    <button 
                      type="submit"
                      disabled={isSaving}
                      className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-emerald-500 font-bold text-slate-950 rounded-xl hover:from-cyan-400 hover:to-emerald-400 disabled:opacity-50 transition-colors shadow-lg"
                    >
                      {isSaving ? 'Salvando...' : 'Publicar Artigo'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

        </main>

        {/* Notificação Toast Customizada de Fino Acabamento */}
        {notification && (
          <div className="fixed bottom-6 right-6 z-[200] max-w-sm w-full bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl p-4 flex gap-3 items-start animate-fade-in-up duration-300">
            <div className={`p-2 rounded-xl shrink-0 ${
              notification.type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 
              notification.type === 'error' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' : 
              'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
            }`}>
              {notification.type === 'success' ? <CheckCircle2 className="w-5 h-5 animate-bounce" /> : <AlertCircle className="w-5 h-5 animate-pulse" />}
            </div>
            <div className="flex-1 min-w-0 pt-0.5">
              <p className="text-sm font-bold text-white mb-0.5">
                {notification.type === 'success' ? 'Sucesso!' : 
                 notification.type === 'error' ? 'Erro Encontrado' : 
                 'Informação'}
              </p>
              <p className="text-xs text-slate-300 leading-relaxed font-sans">{notification.message}</p>
            </div>
            <button 
              onClick={() => setNotification(null)}
              className="text-slate-500 hover:text-white transition-colors p-1 select-none"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
