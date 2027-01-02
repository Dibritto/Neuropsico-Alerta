import React, { useState, useEffect, useCallback, useMemo } from 'react';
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
  Brain,
  X,
  Search,
  Bell,
  Database,
  Activity,
  CheckCircle2,
  AlertCircle,
  Terminal,
  RefreshCw,
  Key,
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
  UploadCloud,
  Trash2,
  Palette,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useSiteSettings } from '../contexts/SiteSettingsContext';
import SiteCustomizerPanel from '../components/admin/SiteCustomizerPanel';

interface NotificationState {
  tipo: 'success' | 'error' | 'info';
  message: string;
}

interface ConfirmDialogState {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => Promise<void>;
}

interface SchemaColumn {
  name: string;
  type: string;
  nullable: boolean;
  key: string;
  defaultValue: string | null;
  extra: string;
}

interface SchemaTable {
  name: string;
  columns: SchemaColumn[];
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

function formatDbDate(raw?: string | null, withTime = false): string {
  if (!raw) return '—';
  // Normaliza timestamps MySQL ("YYYY-MM-DD HH:MM:SS") para ISO antes do parse
  const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(raw) ? raw.replace(' ', 'T') : raw;
  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) return String(raw);
  return withTime ? parsed.toLocaleString('pt-BR') : parsed.toLocaleDateString('pt-BR');
}

function parseJsonSafe(raw: string): any {
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

const ImageUploader = ({
  id,
  value,
  onChange,
  onError,
  label,
  maxSize = 1024,
}: {
  id: string;
  value: string;
  onChange: (val: string) => void;
  onError: (msg: string) => void;
  label: string;
  maxSize?: number;
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const inputId = `file-upload-${id}`;

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      onError('Por favor, selecione um arquivo de imagem válido (PNG, JPG, WEBP ou GIF).');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = maxSize;
        const MAX_HEIGHT = maxSize;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else if (height > MAX_HEIGHT) {
          width *= MAX_HEIGHT / height;
          height = MAX_HEIGHT;
        }

        canvas.width = Math.round(width);
        canvas.height = Math.round(height);
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
        let dataUrl = canvas.toDataURL('image/webp', 0.78);
        // Safari/alguns navegadores retornam PNG quando WebP não é suportado pelo canvas
        const mime = dataUrl.startsWith('data:image/webp') ? 'image/webp' : 'image/jpeg';
        if (mime === 'image/jpeg') {
          dataUrl = canvas.toDataURL('image/jpeg', 0.78);
        }
        const maxChars = 350000;
        if (dataUrl.length > maxChars) {
          dataUrl = canvas.toDataURL(mime, 0.62);
        }
        if (dataUrl.length > maxChars) {
          dataUrl = canvas.toDataURL(mime, 0.48);
        }
        onChange(dataUrl);
      };
      img.onerror = () => {
        onError('Não foi possível processar a imagem selecionada.');
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="mb-4">
      <div className="flex items-center justify-between mb-2">
        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">{label}</label>
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="text-[11px] text-rose-400 hover:text-rose-300 font-medium"
          >
            Remover imagem
          </button>
        )}
      </div>
      <div
        className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center transition-colors cursor-pointer relative overflow-hidden ${
          isDragging ? 'border-cyan-500 bg-cyan-500/10' : 'border-slate-800 bg-slate-950/50 hover:bg-slate-900'
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const file = e.dataTransfer.files[0];
          if (file) handleFile(file);
        }}
        onClick={() => document.getElementById(inputId)?.click()}
      >
        <input
          id={inputId}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
            e.target.value = '';
          }}
        />
        {value ? (
          <div className="relative w-full h-44 rounded-lg overflow-hidden group">
            <img src={value} alt="Pré-visualização" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
              <span className="text-white font-medium flex items-center gap-2 text-sm">
                <UploadCloud className="w-5 h-5" /> Trocar Imagem
              </span>
            </div>
          </div>
        ) : (
          <div className="text-center py-5">
            <UploadCloud className="w-9 h-9 text-slate-500 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-300">Arraste uma imagem ou clique para selecionar</p>
            <p className="text-xs text-slate-500 mt-1">PNG, JPG ou WEBP (otimizada automaticamente)</p>
          </div>
        )}
      </div>
      <div className="mt-3 flex items-center gap-3">
        <div className="h-px bg-slate-800 flex-grow" />
        <span className="text-[11px] font-bold text-slate-600 uppercase">Ou cole uma URL</span>
        <div className="h-px bg-slate-800 flex-grow" />
      </div>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="https://exemplo.com/imagem.jpg ou imagem enviada acima"
        className="mt-2.5 w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none transition-colors text-sm"
      />
    </div>
  );
};

export default function AdminPage() {
  const { refreshSettings } = useSiteSettings();
  const navigate = useNavigate();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState('Dashboard');
  const [activeTab, setActiveTab] = useState<'site-settings' | 'perfil' | 'database' | 'schema' | 'env'>('site-settings');
  const [searchQuery, setSearchQuery] = useState('');

  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);

  const [schemaTables, setSchemaTables] = useState<SchemaTable[]>([]);
  const [schemaLoading, setSchemaLoading] = useState(false);
  const [schemaError, setSchemaError] = useState<string | null>(null);
  const [selectedSchemaTable, setSelectedSchemaTable] = useState<string | null>(null);

  // Dados exclusivos do banco de dados (zero mocks / zero fallbacks estáticos)
  const [productsList, setProductsList] = useState<any[]>([]);
  const [blogList, setBlogList] = useState<any[]>([]);
  const [contactMessages, setContactMessages] = useState<any[]>([]);
  const [newsletterEmails, setNewsletterEmails] = useState<any[]>([]);
  const [salesList, setSalesList] = useState<any[]>([]);
  const [salesStats, setSalesStats] = useState<{ total_pago: number; quantidade: number }>({
    total_pago: 0,
    quantidade: 0,
  });

  const [siteSettings, setSiteSettings] = useState<any>({
    titulo_site: '',
    nome_clinica: '',
    nome_responsavel: '',
    telefone: '',
    whatsapp: '',
    email: '',
    endereco: '',
    instagram: '',
    facebook: '',
    horario_funcionamento: '',
  });

  const [userProfile, setUserProfile] = useState<any>({
    nome: '',
    usuario: '',
    avatar: '',
    capa: '',
    telefone: '',
    nivel: 'admin',
    bio: '',
    especialidade: '',
    instagram: '',
    linkedin: '',
    password: '',
  });
  const [savedProfileMedia, setSavedProfileMedia] = useState<{ avatar: string; capa: string }>({
    avatar: '',
    capa: '',
  });

  const [loadErrors, setLoadErrors] = useState<Record<string, string>>({});
  const [isLoadingMain, setIsLoadingMain] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [msgSubTab, setMsgSubTab] = useState<'triagens' | 'newsletter'>('triagens');
  const [profileDiagnosticLogs, setProfileDiagnosticLogs] = useState<string[]>([]);

  const [notification, setNotification] = useState<NotificationState | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);

  const [productFormOpen, setProductFormOpen] = useState(false);
  const [blogFormOpen, setBlogFormOpen] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<any | null>(null);
  const [currentBlog, setCurrentBlog] = useState<any | null>(null);

  // Campos de formulário Produto
  const [prodTitle, setProdTitle] = useState('');
  const [prodCategory, setProdCategory] = useState('TDAH');
  const [prodPrice, setProdPrice] = useState('');
  const [prodType, setProdType] = useState('E-book');
  const [prodDesc, setProdDesc] = useState('');
  const [prodImage, setProdImage] = useState('');
  const [prodAuthorName, setProdAuthorName] = useState('');
  const [prodAuthorRole, setProdAuthorRole] = useState('');
  const [prodBadges, setProdBadges] = useState('');
  const [prodBenefits, setProdBenefits] = useState('[]');

  // Campos de formulário Blog
  const [blogTitle, setBlogTitle] = useState('');
  const [blogCategory, setBlogCategory] = useState('TDAH');
  const [blogDate, setBlogDate] = useState('');
  const [blogReadTime, setBlogReadTime] = useState('');
  const [blogImage, setBlogImage] = useState('');
  const [blogSummary, setBlogSummary] = useState('');
  const [blogAuthorName, setBlogAuthorName] = useState('');
  const [blogAuthorRole, setBlogAuthorRole] = useState('');
  const [blogConteudo, setBlogConteudo] = useState('');

  const getToken = () => localStorage.getItem('admin_token') || '';

  const showNotification = useCallback((tipo: NotificationState['tipo'], message: string) => {
    setNotification({ tipo, message });
    setTimeout(() => {
      setNotification((prev) => (prev?.message === message ? null : prev));
    }, 4500);
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('admin_token');
    navigate('/admin/login');
  }, [navigate]);

  const handleUnauthorized = useCallback(() => {
    localStorage.removeItem('admin_token');
    showNotification('error', 'Sua sessão expirou. Faça login novamente.');
    navigate('/admin/login');
  }, [navigate, showNotification]);

  const loadData = useCallback(async () => {
    const token = getToken();
    const authHeaders = { Authorization: `Bearer ${token}` };
    const nextErrors: Record<string, string> = {};
    let unauthorized = false;

    setIsLoadingMain(true);

    const safeFetchJson = async (url: string, init?: RequestInit) => {
      const res = await fetch(url, { cache: 'no-store', ...init });
      if (res.status === 401) {
        unauthorized = true;
      }
      const text = await res.text();
      const data = text ? parseJsonSafe(text) : {};
      if (!res.ok) {
        throw new Error(data?.error || data?.msg || `HTTP ${res.status}`);
      }
      return data;
    };

    const [prodRes, blogRes, msgRes, newsRes, siteRes, profileRes, salesRes] = await Promise.allSettled([
      safeFetchJson('/api/products'),
      safeFetchJson('/api/blog'),
      safeFetchJson('/api/admin/contact-requests', { headers: authHeaders }),
      safeFetchJson('/api/admin/newsletter', { headers: authHeaders }),
      safeFetchJson('/api/admin/site-settings', { headers: authHeaders }),
      safeFetchJson('/api/admin/profile', { headers: authHeaders }),
      safeFetchJson('/api/admin/sales', { headers: authHeaders }),
    ]);

    if (unauthorized) {
      setIsLoadingMain(false);
      handleUnauthorized();
      return;
    }

    if (prodRes.status === 'fulfilled' && Array.isArray(prodRes.value)) {
      setProductsList(prodRes.value);
    } else {
      setProductsList([]);
      nextErrors.produtos =
        prodRes.status === 'rejected' ? prodRes.reason?.message || 'Erro ao carregar produtos.' : 'Resposta inválida da API de produtos.';
    }

    if (blogRes.status === 'fulfilled' && Array.isArray(blogRes.value)) {
      setBlogList(blogRes.value);
    } else {
      setBlogList([]);
      nextErrors.blog =
        blogRes.status === 'rejected' ? blogRes.reason?.message || 'Erro ao carregar artigos.' : 'Resposta inválida da API de blog.';
    }

    if (msgRes.status === 'fulfilled' && Array.isArray(msgRes.value)) {
      setContactMessages(msgRes.value);
    } else {
      setContactMessages([]);
      nextErrors.mensagens =
        msgRes.status === 'rejected' ? msgRes.reason?.message || 'Erro ao carregar mensagens.' : 'Resposta inválida da API de mensagens.';
    }

    if (newsRes.status === 'fulfilled' && Array.isArray(newsRes.value)) {
      setNewsletterEmails(newsRes.value);
    } else {
      setNewsletterEmails([]);
      nextErrors.newsletter =
        newsRes.status === 'rejected' ? newsRes.reason?.message || 'Erro ao carregar newsletter.' : 'Resposta inválida da API de newsletter.';
    }

    if (siteRes.status === 'fulfilled' && siteRes.value && typeof siteRes.value === 'object') {
      const data = siteRes.value;
      setSiteSettings({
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
        horario_funcionamento: data.horario_funcionamento || '',
      });
    } else {
      nextErrors.site =
        siteRes.status === 'rejected'
          ? siteRes.reason?.message || 'Erro ao carregar configurações do site.'
          : 'Resposta inválida da API de configurações.';
    }

    if (profileRes.status === 'fulfilled' && profileRes.value && typeof profileRes.value === 'object') {
      setUserProfile({
        ...profileRes.value,
        password: '',
      });
      setSavedProfileMedia({
        avatar: profileRes.value.avatar || '',
        capa: profileRes.value.capa || '',
      });
    } else {
      nextErrors.perfil =
        profileRes.status === 'rejected' ? profileRes.reason?.message || 'Erro ao carregar perfil.' : 'Resposta inválida da API de perfil.';
    }

    if (salesRes.status === 'fulfilled' && salesRes.value && typeof salesRes.value === 'object') {
      setSalesList(Array.isArray(salesRes.value.vendas) ? salesRes.value.vendas : []);
      setSalesStats(salesRes.value.stats || { total_pago: 0, quantidade: 0 });
    } else {
      setSalesList([]);
      setSalesStats({ total_pago: 0, quantidade: 0 });
      nextErrors.vendas =
        salesRes.status === 'rejected' ? salesRes.reason?.message || 'Erro ao carregar vendas.' : 'Resposta inválida da API de vendas.';
    }

    setLoadErrors(nextErrors);
    setIsLoadingMain(false);
  }, [handleUnauthorized]);

  const loadSchema = useCallback(async () => {
    setSchemaLoading(true);
    setSchemaError(null);
    try {
      const res = await fetch('/api/admin/schema', {
        cache: 'no-store',
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !Array.isArray(data?.tables)) {
        setSchemaTables([]);
        setSchemaError(data?.error || `Falha ao consultar estrutura do banco (HTTP ${res.status}).`);
        return;
      }
      setSchemaTables(data.tables);
      if (data.tables.length > 0) {
        setSelectedSchemaTable((prev) =>
          prev && data.tables.some((t: SchemaTable) => t.name === prev) ? prev : data.tables[0].name
        );
      }
    } catch {
      setSchemaTables([]);
      setSchemaError('Erro de comunicação ao consultar a estrutura real do banco de dados.');
    } finally {
      setSchemaLoading(false);
    }
  }, [handleUnauthorized]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (activeMenu === 'Configurações' && activeTab === 'schema') {
      loadSchema();
    }
  }, [activeMenu, activeTab, loadSchema]);

  useEffect(() => {
    if (activeMenu === 'Configurações') {
      setActiveTab('site-settings');
    }
    setSearchQuery('');
  }, [activeMenu]);

  const handleTestDatabase = async () => {
    setIsTesting(true);
    setTestResult(null);
    try {
      const response = await fetch('/api/db-test', {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (response.status === 401) {
        handleUnauthorized();
        return;
      }
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setTestResult({
          success: false,
          msg: data?.msg || data?.error || `Falha ao testar conexão (HTTP ${response.status}).`,
          error: data?.code ? `Código: ${data.code}` : data?.error || 'Verifique a configuração do banco no servidor.',
        });
        return;
      }
      setTestResult(data);
    } catch (error) {
      setTestResult({
        success: false,
        msg: 'Não foi possível comunicar com o servidor da API.',
        error: error instanceof Error ? error.message : 'Erro de rede ao consultar /api/db-test.',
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
      setProdPrice(product.preco || '');
      setProdType(product.tipo || 'E-book');
      setProdDesc(product.descricao || '');
      setProdImage(product.imagem || '');

      let authorNS: any = {};
      if (product.autor) {
        authorNS = typeof product.autor === 'string' ? parseJsonSafe(product.autor) : product.autor;
      }
      setProdAuthorName(product.autor_nome || authorNS?.name || userProfile.nome || '');
      setProdAuthorRole(product.autor_cargo || authorNS?.role || userProfile.especialidade || '');

      setProdBadges(Array.isArray(product.tags) ? product.tags.join(', ') : product.tags || '');

      let cleanedBenefits: Array<{ text: string }> = [];
      if (Array.isArray(product.beneficios)) {
        cleanedBenefits = product.beneficios.map((b: any) => ({ text: String(b?.text || '') })).filter((b) => b.text);
      } else if (typeof product.beneficios === 'string' && product.beneficios.trim()) {
        const parsed = parseJsonSafe(product.beneficios);
        if (Array.isArray(parsed)) {
          cleanedBenefits = parsed.map((b: any) => ({ text: String(b?.text || '') })).filter((b) => b.text);
        }
      }
      setProdBenefits(JSON.stringify(cleanedBenefits, null, 2));
    } else {
      setProdTitle('');
      setProdCategory('TDAH');
      setProdPrice('');
      setProdType('E-book');
      setProdDesc('');
      setProdImage('');
      setProdAuthorName(userProfile.nome || '');
      setProdAuthorRole(userProfile.especialidade || '');
      setProdBadges('');
      setProdBenefits('[]');
    }
    setProductFormOpen(true);
  };

  const openBlogForm = (post: any = null) => {
    setCurrentBlog(post);
    if (post) {
      setBlogTitle(post.titulo || '');
      setBlogCategory(post.categoria || 'TDAH');
      setBlogDate(post.data_publicacao || '');
      setBlogReadTime(post.tempo_leitura || '');
      setBlogImage(post.imagem || '');
      setBlogSummary(post.resumo || '');
      setBlogAuthorName(post.autor_nome || userProfile.nome || '');
      setBlogAuthorRole(post.autor_cargo || userProfile.especialidade || '');
      setBlogConteudo(post.conteudo || '');
    } else {
      const today = new Date();
      const formattedDate = `${String(today.getDate()).padStart(2, '0')} ${today
        .toLocaleString('pt-BR', { month: 'short' })
        .replace('.', '')} ${today.getFullYear()}`;
      setBlogTitle('');
      setBlogCategory('TDAH');
      setBlogDate(formattedDate);
      setBlogReadTime('5 min');
      setBlogImage('');
      setBlogSummary('');
      setBlogAuthorName(userProfile.nome || '');
      setBlogAuthorRole(userProfile.especialidade || '');
      setBlogConteudo('');
    }
    setBlogFormOpen(true);
  };

  const requestConfirm = (state: ConfirmDialogState) => {
    setConfirmDialog(state);
  };

  const handleConfirmAction = async () => {
    if (!confirmDialog) return;
    setIsConfirming(true);
    try {
      await confirmDialog.onConfirm();
    } finally {
      setIsConfirming(false);
      setConfirmDialog(null);
    }
  };

  const handleDeleteProduct = (id: any, titulo?: string) => {
    requestConfirm({
      title: 'Excluir produto',
      message: `Tem certeza de que deseja excluir "${titulo || `#${id}`}" definitivamente do banco de dados?`,
      confirmLabel: 'Excluir Produto',
      onConfirm: async () => {
        try {
          const res = await fetch(`/api/products/${id}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${getToken()}` },
          });
          if (res.status === 401) return handleUnauthorized();
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            showNotification('error', data?.error || `Falha ao excluir produto (HTTP ${res.status}).`);
            return;
          }
          showNotification('success', 'Produto excluído do banco de dados!');
          await loadData();
        } catch {
          showNotification('error', 'Erro de conexão ao excluir produto.');
        }
      },
    });
  };

  const handleDeleteBlog = (id: any, titulo?: string) => {
    requestConfirm({
      title: 'Excluir artigo',
      message: `Tem certeza de que deseja excluir "${titulo || `#${id}`}" definitivamente do blog?`,
      confirmLabel: 'Excluir Artigo',
      onConfirm: async () => {
        try {
          const res = await fetch(`/api/blog/${id}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${getToken()}` },
          });
          if (res.status === 401) return handleUnauthorized();
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            showNotification('error', data?.error || `Falha ao excluir artigo (HTTP ${res.status}).`);
            return;
          }
          showNotification('success', 'Artigo excluído do banco de dados!');
          await loadData();
        } catch {
          showNotification('error', 'Erro de conexão ao excluir artigo.');
        }
      },
    });
  };

  const handleToggleMessageRead = async (msgId: any) => {
    try {
      const res = await fetch(`/api/admin/contact-requests/${msgId}/toggle-read`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (res.status === 401) return handleUnauthorized();
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showNotification('error', data?.error || `Falha ao atualizar status da mensagem (HTTP ${res.status}).`);
        return;
      }
      showNotification('success', data?.msg || 'Status da mensagem atualizado!');
      await loadData();
    } catch {
      showNotification('error', 'Erro de conexão ao atualizar status da mensagem.');
    }
  };

  const handleDeleteMessage = (msgId: any, nome?: string) => {
    requestConfirm({
      title: 'Excluir mensagem',
      message: `Tem certeza de que deseja excluir permanentemente a solicitação de contato de "${nome || `#${msgId}`}"?`,
      confirmLabel: 'Excluir Mensagem',
      onConfirm: async () => {
        try {
          const res = await fetch(`/api/admin/contact-requests/${msgId}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${getToken()}` },
          });
          if (res.status === 401) return handleUnauthorized();
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            showNotification('error', data?.error || `Falha ao excluir mensagem (HTTP ${res.status}).`);
            return;
          }
          showNotification('success', 'Mensagem excluída do banco de dados.');
          await loadData();
        } catch {
          showNotification('error', 'Erro de conexão ao excluir mensagem.');
        }
      },
    });
  };

  const handleDeleteNewsletter = (id: any, email?: string) => {
    requestConfirm({
      title: 'Remover assinante',
      message: `Tem certeza de que deseja remover "${email || `#${id}`}" da lista da newsletter?`,
      confirmLabel: 'Remover Assinante',
      onConfirm: async () => {
        try {
          const res = await fetch(`/api/admin/newsletter/${id}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${getToken()}` },
          });
          if (res.status === 401) return handleUnauthorized();
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            showNotification('error', data?.error || `Falha ao remover assinante (HTTP ${res.status}).`);
            return;
          }
          showNotification('success', 'Assinante removido da newsletter.');
          await loadData();
        } catch {
          showNotification('error', 'Erro de conexão ao remover assinante.');
        }
      },
    });
  };

  const handleUpdateSiteSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loadErrors.site) {
      showNotification('error', 'Recarregue as configurações do banco antes de salvar para evitar sobrescrever dados.');
      return;
    }
    setIsSaving(true);
    try {
      const res = await fetch('/api/admin/site-settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify(siteSettings),
      });
      if (res.status === 401) return handleUnauthorized();
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showNotification('error', data?.error || `Falha ao salvar configurações (HTTP ${res.status}).`);
        return;
      }
      showNotification('success', 'Informações do site atualizadas no banco de dados!');
      await loadData();
      try {
        await refreshSettings();
      } catch {}
    } catch {
      showNotification('error', 'Erro de conexão ao salvar informações do site.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loadErrors.perfil || !userProfile.id) {
      showNotification('error', 'Perfil não foi carregado do banco de dados. Clique em "Tentar novamente" antes de salvar.');
      return;
    }
    const trimmedName = String(userProfile.nome || '').trim();
    if (!trimmedName) {
      showNotification('error', 'O nome completo é obrigatório.');
      return;
    }
    if (userProfile.password && String(userProfile.password).length < 6) {
      showNotification('error', 'A nova senha deve ter pelo menos 6 caracteres.');
      return;
    }

    const newLogs: string[] = [];
    const addLog = (msg: string) => {
      newLogs.push(`[${new Date().toLocaleTimeString('pt-BR')}] ${msg}`);
      setProfileDiagnosticLogs([...newLogs]);
    };

    const currentAvatar = userProfile.avatar || '';
    const currentCapa = userProfile.capa || '';
    const payload: Record<string, any> = {
      nome: trimmedName,
      telefone: userProfile.telefone || '',
      especialidade: userProfile.especialidade || '',
      bio: userProfile.bio || '',
      instagram: userProfile.instagram || '',
      linkedin: userProfile.linkedin || '',
    };
    if (currentAvatar !== savedProfileMedia.avatar) {
      payload.avatar = currentAvatar;
    }
    if (currentCapa !== savedProfileMedia.capa) {
      payload.capa = currentCapa;
    }
    if (userProfile.password) {
      payload.password = userProfile.password;
    }

    const redactedPayload = {
      ...payload,
      ...(Object.prototype.hasOwnProperty.call(payload, 'avatar')
        ? { avatar: payload.avatar ? `[imagem ${payload.avatar.length} chars]` : '(removida)' }
        : {}),
      ...(Object.prototype.hasOwnProperty.call(payload, 'capa')
        ? { capa: payload.capa ? `[imagem ${payload.capa.length} chars]` : '(removida)' }
        : {}),
      ...(payload.password ? { password: '***' } : {}),
    };

    addLog('Iniciando atualização de perfil...');
    addLog(`Campos enviados: ${JSON.stringify(redactedPayload)}`);

    setIsSaving(true);
    try {
      const res = await fetch('/api/admin/profile', {
        method: 'POST',
        cache: 'no-store',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify(payload),
      });
      if (res.status === 401) return handleUnauthorized();
      const rawText = await res.text();
      const responseData = rawText ? parseJsonSafe(rawText) : {};
      const isJsonResponse = rawText.trim().startsWith('{') || rawText.trim().startsWith('[');
      addLog(`Status da API: ${res.status}`);
      addLog(
        `Resposta da API: ${
          rawText
            ? isJsonResponse
              ? JSON.stringify(responseData)
              : rawText.slice(0, 300)
            : '(resposta vazia)'
        }`
      );

      if (!res.ok) {
        let fallbackMsg = `Falha ao atualizar perfil (HTTP ${res.status}).`;
        if (res.status === 413) {
          fallbackMsg = 'Imagens muito grandes para o servidor. Reduza o tamanho da imagem ou use uma URL externa.';
        } else if (res.status === 403 && !isJsonResponse) {
          fallbackMsg = 'Requisição bloqueada pelo firewall/servidor (HTTP 403). Tente usar uma URL externa para imagens.';
        } else if (res.status >= 500 && !isJsonResponse) {
          fallbackMsg = 'Erro interno no servidor PHP/banco de dados (HTTP ' + res.status + '). Verifique o log da atualização abaixo.';
        }
        showNotification('error', responseData?.error || fallbackMsg);
        return;
      }

      if (!isJsonResponse || !responseData?.success) {
        showNotification('error', responseData?.error || 'Resposta inesperada da API ao salvar o perfil.');
        return;
      }

      if (responseData?.profile && typeof responseData.profile === 'object') {
        setUserProfile({ ...responseData.profile, password: '' });
        setSavedProfileMedia({
          avatar: responseData.profile.avatar || '',
          capa: responseData.profile.capa || '',
        });
      } else {
        setUserProfile((prev: any) => ({ ...prev, password: '' }));
        setSavedProfileMedia({
          avatar: currentAvatar,
          capa: currentCapa,
        });
      }
      showNotification('success', 'Perfil atualizado com sucesso no banco de dados!');
      await loadData();
    } catch (err: any) {
      addLog(`Exceção detectada: ${err?.message || 'erro desconhecido'}`);
      showNotification('error', 'Erro de conexão ao atualizar dados do perfil.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleSaleStatus = async (saleId: number, currentStatus: string) => {
    let nextStatus = 'Pago';
    if (currentStatus === 'Pago') nextStatus = 'Cancelado';
    else if (currentStatus === 'Cancelado') nextStatus = 'Pendente';
    else nextStatus = 'Pago';

    try {
      const res = await fetch('/api/admin/sales/toggle-status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({ id: saleId, status: nextStatus }),
      });
      if (res.status === 401) return handleUnauthorized();
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showNotification('error', data?.error || `Falha ao atualizar status do pedido (HTTP ${res.status}).`);
        return;
      }
      showNotification('success', `Status do pedido #${saleId} alterado para ${nextStatus}.`);
      await loadData();
    } catch {
      showNotification('error', 'Erro de conexão ao atualizar status do pedido.');
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();

    let benefitsArray: any[] = [];
    if (prodBenefits.trim()) {
      try {
        const parsed = JSON.parse(prodBenefits);
        if (!Array.isArray(parsed)) throw new Error('must be array');
        benefitsArray = parsed;
      } catch {
        showNotification('error', 'Benefícios inválidos. Use um array JSON válido, ex: [{"text":"Benefício X"}].');
        return;
      }
    }

    const slug = currentProduct?.slug || slugify(prodTitle);
    if (!slug) {
      showNotification('error', 'Informe um título válido para gerar o identificador do produto.');
      return;
    }

    const payload = {
      titulo: prodTitle.trim(),
      slug,
      categoria: prodCategory,
      preco: prodPrice.trim(),
      tipo: prodType,
      descricao: prodDesc.trim(),
      imagem: prodImage.trim(),
      autor_nome: prodAuthorName.trim(),
      autor_cargo: prodAuthorRole.trim(),
      tags: prodBadges.trim(),
      beneficios: benefitsArray,
    };

    setIsSaving(true);
    try {
      const url = currentProduct ? `/api/products/${currentProduct.id}` : '/api/products';
      const method = currentProduct ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify(payload),
      });
      if (res.status === 401) return handleUnauthorized();
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showNotification('error', data?.error || `Falha ao salvar produto no banco (HTTP ${res.status}).`);
        return;
      }
      showNotification(
        'success',
        currentProduct ? 'Produto atualizado no banco de dados!' : 'Produto cadastrado no banco de dados!'
      );
      setProductFormOpen(false);
      await loadData();
    } catch {
      showNotification('error', 'Erro de conexão ao salvar produto no servidor.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    const slug = currentBlog?.slug || slugify(blogTitle);
    if (!slug) {
      showNotification('error', 'Informe um título válido para gerar o endereço do artigo.');
      return;
    }

    const payload = {
      titulo: blogTitle.trim(),
      slug,
      categoria: blogCategory,
      data_publicacao: blogDate.trim(),
      tempo_leitura: blogReadTime.trim(),
      imagem: blogImage.trim(),
      resumo: blogSummary.trim(),
      autor_nome: blogAuthorName.trim(),
      autor_cargo: blogAuthorRole.trim(),
      conteudo: blogConteudo,
    };

    setIsSaving(true);
    try {
      const url = currentBlog ? `/api/blog/${currentBlog.id}` : '/api/blog';
      const method = currentBlog ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify(payload),
      });
      if (res.status === 401) return handleUnauthorized();
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showNotification('error', data?.error || `Falha ao salvar artigo no banco (HTTP ${res.status}).`);
        return;
      }
      showNotification(
        'success',
        currentBlog ? 'Artigo atualizado no banco de dados!' : 'Artigo publicado no banco de dados!'
      );
      setBlogFormOpen(false);
      await loadData();
    } catch {
      showNotification('error', 'Erro de conexão ao salvar artigo no servidor.');
    } finally {
      setIsSaving(false);
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredProducts = useMemo(() => {
    if (!normalizedQuery) return productsList;
    return productsList.filter((p) =>
      [p.titulo, p.categoria, p.tipo, p.preco, p.slug].some((v) => String(v || '').toLowerCase().includes(normalizedQuery))
    );
  }, [productsList, normalizedQuery]);

  const filteredBlog = useMemo(() => {
    if (!normalizedQuery) return blogList;
    return blogList.filter((b) =>
      [b.titulo, b.categoria, b.resumo, b.autor_nome, b.slug].some((v) =>
        String(v || '').toLowerCase().includes(normalizedQuery)
      )
    );
  }, [blogList, normalizedQuery]);

  const filteredSales = useMemo(() => {
    if (!normalizedQuery) return salesList;
    return salesList.filter((s) =>
      [s.pedido_id, s.id, s.cliente_nome, s.cliente_email, s.produto_nome, s.produto_titulo, s.status].some((v) =>
        String(v || '').toLowerCase().includes(normalizedQuery)
      )
    );
  }, [salesList, normalizedQuery]);

  const filteredMessages = useMemo(() => {
    if (!normalizedQuery) return contactMessages;
    return contactMessages.filter((m) =>
      [m.nome, m.email, m.telefone, m.servico, m.mensagem].some((v) =>
        String(v || '').toLowerCase().includes(normalizedQuery)
      )
    );
  }, [contactMessages, normalizedQuery]);

  const filteredNewsletter = useMemo(() => {
    if (!normalizedQuery) return newsletterEmails;
    return newsletterEmails.filter((n) => String(n.email || '').toLowerCase().includes(normalizedQuery));
  }, [newsletterEmails, normalizedQuery]);

  const unreadCount = useMemo(
    () => contactMessages.filter((m: any) => !(m.lida === 1 || m.lida === true)).length,
    [contactMessages]
  );

  const activeErrorMessage = useMemo(() => {
    if (activeMenu === 'Produtos') return loadErrors.produtos;
    if (activeMenu === 'Blog') return loadErrors.blog;
    if (activeMenu === 'Vendas') return loadErrors.vendas;
    if (activeMenu === 'Mensagens') return msgSubTab === 'triagens' ? loadErrors.mensagens : loadErrors.newsletter;
    if (activeMenu === 'Configurações' && activeTab === 'site-settings') return loadErrors.site;
    if (activeMenu === 'Configurações' && activeTab === 'perfil') return loadErrors.perfil;
    return null;
  }, [activeMenu, activeTab, msgSubTab, loadErrors]);

  const STATS = [
    {
      titulo: 'Receita Paga',
      value: `R$ ${Number(salesStats.total_pago || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
      icon: <DollarSign className="w-7 h-7" />,
      trend: `${salesStats.quantidade || 0} pedido(s)`,
      color: 'from-cyan-500 to-blue-500',
    },
    {
      titulo: 'Produtos Cadastrados',
      value: loadErrors.produtos ? '—' : String(productsList.length),
      icon: <Package className="w-7 h-7" />,
      trend: loadErrors.produtos ? 'Erro ao ler DB' : 'No banco de dados',
      color: 'from-emerald-400 to-cyan-500',
    },
    {
      titulo: 'Artigos Publicados',
      value: loadErrors.blog ? '—' : String(blogList.length),
      icon: <FileEdit className="w-7 h-7" />,
      trend: loadErrors.blog ? 'Erro ao ler DB' : 'No banco de dados',
      color: 'from-blue-500 to-indigo-500',
    },
    {
      titulo: 'Triagens Não Lidas',
      value: loadErrors.mensagens ? '—' : String(unreadCount),
      icon: <Mail className="w-7 h-7" />,
      trend: loadErrors.mensagens ? 'Erro ao ler DB' : unreadCount > 0 ? 'Atenção pendente' : 'Tudo lido',
      color: 'from-amber-400 to-orange-500',
    },
  ];

  const menuItems = [
    { name: 'Dashboard', icon: <LayoutDashboard className="w-6 h-6" /> },
    { name: 'Produtos', icon: <ShoppingBag className="w-6 h-6" /> },
    { name: 'Blog', icon: <FileText className="w-6 h-6" /> },
    { name: 'Mensagens', icon: <Mail className="w-6 h-6" />, badge: unreadCount },
    { name: 'Vendas', icon: <DollarSign className="w-6 h-6" /> },
    { name: 'Personalizar Site', icon: <Palette className="w-6 h-6" /> },
    { name: 'Configurações', icon: <Settings className="w-6 h-6" /> },
  ];

  const activeSchemaTable = useMemo(
    () => schemaTables.find((t) => t.name === selectedSchemaTable) || schemaTables[0] || null,
    [schemaTables, selectedSchemaTable]
  );

  const hasAnyError = Object.keys(loadErrors).length > 0;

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
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-72 bg-slate-950 border-r border-slate-800/50 flex flex-col transition-transform duration-300 ease-in-out shadow-2xl shadow-black/50 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-24 flex items-center justify-between px-8 border-b border-slate-800/50">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="bg-gradient-to-br from-cyan-400 to-emerald-400 p-2 rounded-xl text-slate-950 shadow-lg shadow-cyan-500/20 group-hover:shadow-cyan-500/40 transition-all">
              <Brain className="w-6 h-6" />
            </div>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400 font-bold text-xl tracking-tight">
              Admin
            </span>
          </Link>
          <button
            className="lg:hidden text-slate-500 hover:text-white transition-colors"
            onClick={() => setIsSidebarOpen(false)}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <nav className="flex-grow py-8 px-4 space-y-2 overflow-y-auto">
          {menuItems.map((item) => (
            <button
              key={item.name}
              onClick={() => {
                setActiveMenu(item.name);
                setIsSidebarOpen(false);
              }}
              className={`w-full flex items-center justify-between px-5 py-4 rounded-2xl transition-all duration-200 ${
                activeMenu === item.name
                  ? 'bg-gradient-to-r from-cyan-500/10 to-emerald-500/10 text-cyan-400 font-semibold border border-cyan-500/20 shadow-inner'
                  : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-100'
              }`}
            >
              <div className="flex items-center gap-4">
                <div className={activeMenu === item.name ? 'text-cyan-400' : 'text-slate-500'}>{item.icon}</div>
                <span className="text-base">{item.name}</span>
              </div>
              {item.badge ? (
                <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-cyan-500/20 text-cyan-300">
                  {item.badge}
                </span>
              ) : null}
            </button>
          ))}
        </nav>

        <div className="p-6 border-t border-slate-800/50">
          <button
            onClick={handleLogout}
            className="flex items-center gap-4 px-5 py-4 rounded-2xl text-slate-400 hover:bg-slate-800/50 hover:text-rose-400 transition-colors w-full group"
          >
            <LogOut className="w-6 h-6 text-slate-500 group-hover:text-rose-400 transition-colors" />
            <span className="font-medium">Sair do Painel</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <header className="h-24 bg-slate-900/80 backdrop-blur-xl border-b border-slate-800/50 flex items-center justify-between px-6 sm:px-10 z-10 sticky top-0 gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <button
              className="lg:hidden text-slate-400 hover:text-white transition-colors"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu className="w-7 h-7" />
            </button>
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight truncate hidden sm:block">
              NeuropsicoAlerta - Admin
            </h1>
            <h1 className="text-xl font-bold text-white tracking-tight sm:hidden">{activeMenu}</h1>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            {(activeMenu === 'Produtos' ||
              activeMenu === 'Blog' ||
              activeMenu === 'Vendas' ||
              activeMenu === 'Mensagens') && (
              <div className="hidden md:flex items-center relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Filtrar ${activeMenu.toLowerCase()}...`}
                  className="bg-slate-950 border border-slate-800 text-slate-300 px-4 py-2.5 pl-10 rounded-full text-sm focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all w-56 lg:w-64"
                />
                <Search className="w-4 h-4 text-slate-500 absolute left-4" />
              </div>
            )}

            <button
              type="button"
              onClick={loadData}
              disabled={isLoadingMain}
              title="Recarregar dados do banco"
              className="p-2.5 rounded-xl bg-slate-800/60 hover:bg-slate-800 text-slate-300 hover:text-cyan-400 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-5 h-5 ${isLoadingMain ? 'animate-spin' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveMenu('Mensagens');
                setMsgSubTab('triagens');
              }}
              title={unreadCount > 0 ? `${unreadCount} mensagem(ns) não lida(s)` : 'Sem mensagens pendentes'}
              className="relative text-slate-400 hover:text-cyan-400 transition-colors p-1"
            >
              <Bell className="w-6 h-6" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            <div className="h-8 w-px bg-slate-800 hidden sm:block" />

            <button
              type="button"
              onClick={() => {
                setActiveMenu('Configurações');
                setActiveTab('perfil');
              }}
              className="flex items-center gap-3 cursor-pointer group text-left"
            >
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-sm font-bold text-slate-200 group-hover:text-cyan-400 transition-colors">
                  {userProfile.nome || userProfile.usuario || 'Admin'}
                </span>
                <span className="text-xs text-slate-500">
                  {userProfile.nivel === 'admin' ? 'Administrador' : 'Usuário'}
                </span>
              </div>
              <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-slate-800 bg-gradient-to-br from-cyan-400 to-emerald-400 flex items-center justify-center text-slate-950 font-bold shadow-lg shadow-cyan-500/20">
                {userProfile.avatar ? (
                  <img src={userProfile.avatar} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  (userProfile.nome || userProfile.usuario || 'A').charAt(0).toUpperCase()
                )}
              </div>
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6 sm:px-10 py-10">
          {/* Erro de conexão/carregamento da seção atual */}
          {activeErrorMessage && (
            <div className="mb-8 p-4 sm:p-5 bg-rose-950/30 border border-rose-500/30 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-rose-200">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-bold text-rose-300">Falha ao consultar o banco de dados</p>
                  <p className="text-xs text-rose-200/80 mt-0.5">{activeErrorMessage}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={loadData}
                className="px-4 py-2 bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/30 text-rose-200 rounded-xl text-xs font-bold shrink-0"
              >
                Tentar novamente
              </button>
            </div>
          )}

          {activeMenu === 'Dashboard' && hasAnyError && (
            <div className="mb-8 p-4 sm:p-5 bg-rose-950/30 border border-rose-500/30 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-rose-200">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-bold text-rose-300">Algumas seções não puderam carregar do banco de dados</p>
                  <p className="text-xs text-rose-200/80 mt-0.5">
                    {Object.entries(loadErrors)
                      .map(([k, v]) => `${k}: ${v}`)
                      .join(' • ')}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={loadData}
                className="px-4 py-2 bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/30 text-rose-200 rounded-xl text-xs font-bold shrink-0"
              >
                Recarregar
              </button>
            </div>
          )}

          {(activeMenu === 'Dashboard' ||
            activeMenu === 'Vendas' ||
            activeMenu === 'Produtos' ||
            activeMenu === 'Blog' ||
            activeMenu === 'Mensagens') && (
            <>
              <div className="mb-10 animate-fadeIn">
                <h2 className="text-3xl font-bold text-white mb-2">
                  {activeMenu === 'Dashboard'
                    ? 'Visão Geral'
                    : activeMenu === 'Vendas'
                    ? 'Relatório de Pedidos e Vendas'
                    : activeMenu === 'Produtos'
                    ? 'Gerenciar Produtos'
                    : activeMenu === 'Blog'
                    ? 'Artigos do Blog'
                    : 'Mensagens e Newsletter'}
                </h2>
                <p className="text-slate-400 text-sm">
                  {activeMenu === 'Dashboard'
                    ? 'Dados em tempo real carregados exclusivamente do banco de dados.'
                    : activeMenu === 'Vendas'
                    ? 'Consulte e altere o status dos pedidos registrados no banco.'
                    : activeMenu === 'Produtos'
                    ? 'Administre o catálogo ativo de e-books e jogos no banco de dados.'
                    : activeMenu === 'Blog'
                    ? 'Publique, edite ou remova artigos diretamente no banco de dados.'
                    : 'Gerencie contatos recebidos e inscritos na newsletter.'}
                </p>
              </div>

              {activeMenu === 'Dashboard' && (
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12 animate-fadeIn">
                  {STATS.map((stat, index) => (
                    <div
                      key={index}
                      className="bg-slate-800/40 backdrop-blur-md p-6 sm:p-8 rounded-3xl border border-slate-700/50 hover:border-cyan-500/30 transition-all relative overflow-hidden group"
                    >
                      <div
                        className={`absolute -right-6 -top-6 w-32 h-32 bg-gradient-to-br ${stat.color} rounded-full opacity-10 blur-3xl group-hover:opacity-20 transition-opacity duration-500`}
                      />
                      <div className="flex justify-between items-start relative z-10 gap-3">
                        <div>
                          <p className="text-sm font-medium text-slate-400 mb-3">{stat.titulo}</p>
                          <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">{stat.value}</h3>
                          <p className="text-xs font-medium text-emerald-400 mt-3 flex items-center gap-1.5 bg-emerald-500/10 w-fit px-2.5 py-1 rounded-lg">
                            <TrendingUp className="w-3.5 h-3.5" />
                            {stat.trend}
                          </p>
                        </div>
                        <div
                          className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br ${stat.color} flex items-center justify-center text-white shadow-lg opacity-90 shrink-0`}
                        >
                          {stat.icon}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {(activeMenu === 'Dashboard' || activeMenu === 'Vendas') && (
                <div className="bg-slate-800/40 backdrop-blur-md rounded-3xl border border-slate-700/50 overflow-hidden shadow-xl shadow-black/20 animate-fadeIn">
                  <div className="p-6 sm:p-8 border-b border-slate-700/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-bold text-white">
                        {activeMenu === 'Dashboard' ? 'Pedidos Recentes' : 'Lista Completa de Pedidos'}
                      </h2>
                      <p className="text-xs text-slate-400 mt-1">
                        Transações registradas diretamente na tabela <span className="font-mono text-cyan-400">vendas</span>.
                      </p>
                    </div>
                    {activeMenu === 'Dashboard' && (
                      <button
                        onClick={() => setActiveMenu('Vendas')}
                        className="px-5 py-2.5 bg-slate-700 hover:bg-slate-600 text-white rounded-xl text-sm font-medium transition-colors border border-slate-600"
                      >
                        Ver relatório completo
                      </button>
                    )}
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-900/50 text-slate-400 text-xs uppercase tracking-wider">
                          <th className="px-6 py-4 font-semibold">Pedido</th>
                          <th className="px-6 py-4 font-semibold">Cliente</th>
                          <th className="px-6 py-4 font-semibold">Produto</th>
                          <th className="px-6 py-4 font-semibold">Data</th>
                          <th className="px-6 py-4 font-semibold">Valor</th>
                          <th className="px-6 py-4 font-semibold text-center">Status (clique p/ alterar)</th>
                        </tr>
                      </thead>
                      <tbody className="text-sm divide-y divide-slate-700/50">
                        {(activeMenu === 'Dashboard' ? filteredSales.slice(0, 5) : filteredSales).length === 0 ? (
                          <tr>
                            <td colSpan={6} className="px-6 py-10 text-center text-slate-500 italic">
                              {isLoadingMain
                                ? 'Carregando pedidos do banco de dados...'
                                : loadErrors.vendas
                                ? 'Não foi possível carregar os pedidos.'
                                : 'Nenhum pedido registrado no banco de dados.'}
                            </td>
                          </tr>
                        ) : (
                          (activeMenu === 'Dashboard' ? filteredSales.slice(0, 5) : filteredSales).map((sale) => {
                            const isPaid = sale.status === 'Pago';
                            const isPending = sale.status === 'Pendente';
                            return (
                              <tr key={sale.id} className="hover:bg-slate-700/30 transition-colors group">
                                <td className="px-6 py-5 font-medium text-slate-300 group-hover:text-cyan-400 font-mono text-xs">
                                  {sale.pedido_id || `#${sale.id}`}
                                </td>
                                <td className="px-6 py-5">
                                  <div className="flex flex-col">
                                    <span className="text-slate-200 font-medium text-sm">{sale.cliente_nome}</span>
                                    <span className="text-slate-500 text-xs mt-0.5">{sale.cliente_email}</span>
                                  </div>
                                </td>
                                <td className="px-6 py-5 text-slate-300 text-sm">
                                  <div className="flex items-center gap-2">
                                    <Package className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                                    <span className="truncate max-w-xs">{sale.produto_nome || sale.produto_titulo}</span>
                                  </div>
                                </td>
                                <td className="px-6 py-5 text-slate-400 text-xs font-mono">
                                  {formatDbDate(sale.data_venda || sale.criado_em)}
                                </td>
                                <td className="px-6 py-5 font-bold text-slate-200 text-sm whitespace-nowrap">
                                  R$ {Number(sale.valor || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                </td>
                                <td className="px-6 py-5 text-center">
                                  <button
                                    type="button"
                                    onClick={() => handleToggleSaleStatus(sale.id, sale.status)}
                                    className={`inline-flex items-center px-3.5 py-1.5 rounded-xl text-[11px] font-black tracking-wider uppercase border transition-all active:scale-95 ${
                                      isPaid
                                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20'
                                        : isPending
                                        ? 'bg-amber-500/10 text-amber-400 border-amber-500/20 hover:bg-amber-500/20'
                                        : 'bg-rose-500/10 text-rose-400 border-rose-500/20 hover:bg-rose-500/20'
                                    }`}
                                  >
                                    <span
                                      className={`w-2 h-2 rounded-full mr-2 ${
                                        isPaid ? 'bg-emerald-400' : isPending ? 'bg-amber-400' : 'bg-rose-400'
                                      }`}
                                    />
                                    {sale.status}
                                  </button>
                                </td>
                              </tr>
                            );
                          })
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
                    <p className="text-xs text-slate-400 max-w-md">
                      Gerencie os e-books e jogos armazenados diretamente na tabela <span className="font-mono text-cyan-400">produtos</span>.
                    </p>
                    <button
                      onClick={() => openProductForm()}
                      className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-bold rounded-xl flex items-center gap-2 hover:from-cyan-400 hover:to-emerald-400 text-xs sm:text-sm shadow-md shrink-0"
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
                          {filteredProducts.length === 0 ? (
                            <tr>
                              <td colSpan={5} className="px-6 py-12 text-center text-slate-500 italic">
                                {isLoadingMain
                                  ? 'Carregando produtos do banco de dados...'
                                  : loadErrors.produtos
                                  ? 'Não foi possível carregar os produtos.'
                                  : normalizedQuery
                                  ? 'Nenhum produto encontrado para a busca.'
                                  : 'Nenhum produto cadastrado no banco de dados ainda.'}
                              </td>
                            </tr>
                          ) : (
                            filteredProducts.map((prod: any) => (
                              <tr key={prod.id} className="hover:bg-slate-700/20 transition-colors">
                                <td className="px-6 py-5">
                                  <div className="flex items-center gap-3">
                                    {prod.imagem ? (
                                      <img
                                        src={prod.imagem}
                                        alt={prod.titulo}
                                        className="w-10 h-10 rounded-lg object-cover bg-slate-900 shrink-0"
                                      />
                                    ) : (
                                      <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center text-slate-500 shrink-0">
                                        <Package className="w-5 h-5" />
                                      </div>
                                    )}
                                    <span className="font-bold text-white max-w-xs truncate">{prod.titulo}</span>
                                  </div>
                                </td>
                                <td className="px-6 py-5">{prod.categoria}</td>
                                <td className="px-6 py-5">
                                  <span
                                    className={`px-2 py-1 rounded text-xs font-bold ${
                                      prod.tipo === 'E-book'
                                        ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                                        : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                    }`}
                                  >
                                    {prod.tipo}
                                  </span>
                                </td>
                                <td className="px-6 py-5 font-bold text-white whitespace-nowrap">{prod.preco}</td>
                                <td className="px-6 py-5 text-right space-x-2 whitespace-nowrap">
                                  <button
                                    type="button"
                                    onClick={() => openProductForm(prod)}
                                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-400 font-bold rounded-lg text-xs border border-slate-600"
                                  >
                                    Editar
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteProduct(prod.id, prod.titulo)}
                                    className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-bold rounded-lg text-xs border border-rose-500/20"
                                  >
                                    Excluir
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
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
                    <p className="text-xs text-slate-400 max-w-md">
                      Publique e edite artigos armazenados diretamente na tabela <span className="font-mono text-cyan-400">blog_posts</span>.
                    </p>
                    <button
                      onClick={() => openBlogForm()}
                      className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-bold rounded-xl flex items-center gap-2 hover:from-cyan-400 hover:to-emerald-400 text-xs sm:text-sm shadow-md shrink-0"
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
                            <th className="px-6 py-4 text-right">Ações</th>
                          </tr>
                        </thead>
                        <tbody className="text-sm divide-y divide-slate-700/50 text-slate-300">
                          {filteredBlog.length === 0 ? (
                            <tr>
                              <td colSpan={5} className="px-6 py-12 text-center text-slate-500 italic">
                                {isLoadingMain
                                  ? 'Carregando artigos do banco de dados...'
                                  : loadErrors.blog
                                  ? 'Não foi possível carregar os artigos.'
                                  : normalizedQuery
                                  ? 'Nenhum artigo encontrado para a busca.'
                                  : 'Nenhum artigo publicado no banco de dados ainda.'}
                              </td>
                            </tr>
                          ) : (
                            filteredBlog.map((post: any) => (
                              <tr key={post.id} className="hover:bg-slate-700/20 transition-colors">
                                <td className="px-6 py-5">
                                  <div className="flex items-center gap-3">
                                    {post.imagem ? (
                                      <img
                                        src={post.imagem}
                                        alt={post.titulo}
                                        className="w-10 h-10 rounded-lg object-cover bg-slate-900 shrink-0"
                                      />
                                    ) : (
                                      <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center text-slate-500 shrink-0">
                                        <FileText className="w-5 h-5" />
                                      </div>
                                    )}
                                    <span className="font-bold text-white max-w-xs truncate">{post.titulo}</span>
                                  </div>
                                </td>
                                <td className="px-6 py-5">{post.categoria}</td>
                                <td className="px-6 py-5 text-xs font-mono">{post.data_publicacao}</td>
                                <td className="px-6 py-5 text-xs text-cyan-400 font-bold">{post.tempo_leitura}</td>
                                <td className="px-6 py-5 text-right space-x-2 whitespace-nowrap">
                                  <button
                                    type="button"
                                    onClick={() => openBlogForm(post)}
                                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-400 font-bold rounded-lg text-xs border border-slate-600"
                                  >
                                    Editar
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteBlog(post.id, post.titulo)}
                                    className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-bold rounded-lg text-xs border border-rose-500/20"
                                  >
                                    Excluir
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* CENTRAL DE MENSAGENS E NEWSLETTER */}
              {activeMenu === 'Mensagens' && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-800/20 p-6 rounded-2xl border border-slate-700/30 gap-4">
                    <p className="text-xs text-slate-400 max-w-xl">
                      Contatos recebidos pelo formulário público e inscritos da newsletter carregados diretamente do MySQL.
                    </p>
                    <div className="flex items-center gap-3 bg-cyan-500/10 border border-cyan-500/20 px-4 py-2 rounded-xl text-cyan-400 font-bold text-xs">
                      <Mail className="w-4 h-4" />
                      {unreadCount} Não Lida(s)
                    </div>
                  </div>

                  <div className="flex items-center gap-2 border-b border-slate-800 pb-1">
                    <button
                      onClick={() => setMsgSubTab('triagens')}
                      className={`px-4 py-2 text-sm font-bold border-b-2 transition-all ${
                        msgSubTab === 'triagens'
                          ? 'border-cyan-500 text-cyan-400'
                          : 'border-transparent text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Solicitações de Contato ({contactMessages.length})
                    </button>
                    <button
                      onClick={() => setMsgSubTab('newsletter')}
                      className={`px-4 py-2 text-sm font-bold border-b-2 transition-all ${
                        msgSubTab === 'newsletter'
                          ? 'border-cyan-500 text-cyan-400'
                          : 'border-transparent text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Inscritos Newsletter ({newsletterEmails.length})
                    </button>
                  </div>

                  {msgSubTab === 'triagens' ? (
                    <div className="grid gap-6">
                      {filteredMessages.length === 0 ? (
                        <div className="bg-slate-800/20 border border-slate-800 rounded-3xl p-12 text-center text-slate-500">
                          <Mail className="w-12 h-12 mx-auto mb-4 text-slate-700" />
                          <p className="text-sm">
                            {loadErrors.mensagens
                              ? 'Não foi possível carregar as mensagens do banco.'
                              : normalizedQuery
                              ? 'Nenhuma mensagem encontrada para a busca.'
                              : 'Nenhuma mensagem recebida no banco de dados.'}
                          </p>
                        </div>
                      ) : (
                        filteredMessages.map((msg: any) => {
                          const isRead = msg.lida === 1 || msg.lida === true;
                          const cleanedPhone = String(msg.telefone || '').replace(/\D/g, '');
                          const senderLabel = userProfile.nome || siteSettings.nome_clinica || 'nossa equipe';
                          const waText = encodeURIComponent(
                            `Olá ${msg.nome}, aqui é ${senderLabel}! Recebemos seu contato sobre "${msg.servico || 'atendimento'}". Como podemos ajudar?`
                          );
                          const waLink = `https://api.whatsapp.com/send?phone=55${cleanedPhone}&text=${waText}`;

                          return (
                            <div
                              key={msg.id}
                              className={`p-6 sm:p-8 rounded-3xl border transition-all relative overflow-hidden flex flex-col md:flex-row gap-6 justify-between items-start ${
                                isRead
                                  ? 'bg-slate-800/20 border-slate-800/80 text-slate-400'
                                  : 'bg-slate-800/40 border-cyan-500/20 shadow-lg shadow-cyan-500/5'
                              }`}
                            >
                              {!isRead && <div className="absolute top-0 left-0 w-2 h-full bg-cyan-500" />}

                              <div className="space-y-4 flex-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-3">
                                  <h3 className="text-lg font-bold text-white max-w-sm truncate">{msg.nome}</h3>
                                  <span
                                    className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold ${
                                      isRead
                                        ? 'bg-slate-800 text-slate-500 border border-slate-700/80'
                                        : 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/25'
                                    }`}
                                  >
                                    {isRead ? 'Visualizada' : 'Nova Triagem'}
                                  </span>
                                  {msg.servico && (
                                    <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold px-3 py-1 rounded-lg">
                                      {msg.servico}
                                    </span>
                                  )}
                                </div>

                                <div className="text-sm text-slate-300 leading-relaxed bg-slate-950/40 p-5 rounded-2xl border border-slate-800/50">
                                  <p>{msg.mensagem}</p>
                                </div>

                                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-400 font-mono">
                                  <span className="flex items-center gap-1.5">
                                    <Mail className="w-3.5 h-3.5 text-slate-500" />
                                    {msg.email}
                                  </span>
                                  <span className="flex items-center gap-1.5">
                                    <MessageSquare className="w-3.5 h-3.5 text-emerald-500" />
                                    {msg.telefone}
                                  </span>
                                  {msg.criado_em && (
                                    <span className="text-slate-500">
                                      Enviado em: {formatDbDate(msg.criado_em, true)}
                                    </span>
                                  )}
                                </div>
                              </div>

                              <div className="flex sm:flex-row md:flex-col gap-2.5 w-full md:w-auto shrink-0 pt-4 md:pt-0 border-t border-slate-800 md:border-t-0 justify-end">
                                {cleanedPhone && (
                                  <a
                                    href={waLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all"
                                  >
                                    <MessageSquare className="w-4 h-4" />
                                    Abrir WhatsApp
                                  </a>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleToggleMessageRead(msg.id)}
                                  className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition-colors ${
                                    isRead
                                      ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                                      : 'bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border-cyan-500/20'
                                  }`}
                                >
                                  {isRead ? 'Marcar Não Lida' : 'Marcar Lida'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteMessage(msg.id, msg.nome)}
                                  className="px-4 py-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-bold border border-rose-500/20 rounded-xl text-xs"
                                >
                                  Excluir
                                </button>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  ) : (
                    <div className="bg-slate-800/20 border border-slate-800/80 rounded-3xl p-6 sm:p-8 space-y-6">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-800">
                        <div>
                          <h3 className="text-lg font-bold text-white flex items-center gap-2">
                            <Mail className="w-5 h-5 text-cyan-400" />
                            Assinantes da Newsletter
                          </h3>
                          <p className="text-xs text-slate-400 mt-1">
                            Registros carregados da tabela <span className="font-mono text-cyan-400">newsletter</span>.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(filteredNewsletter.map((n) => n.email).join('\n'));
                              showNotification('success', 'E-mails copiados para a área de transferência!');
                            } catch {
                              showNotification('error', 'Não foi possível copiar os e-mails.');
                            }
                          }}
                          disabled={filteredNewsletter.length === 0}
                          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold border border-slate-700 transition-colors disabled:opacity-50"
                        >
                          Copiar E-mails
                        </button>
                      </div>

                      {filteredNewsletter.length === 0 ? (
                        <div className="text-center text-slate-500 py-12">
                          <Mail className="w-12 h-12 mx-auto mb-4 text-slate-700" />
                          <p className="text-sm">
                            {loadErrors.newsletter
                              ? 'Não foi possível carregar os assinantes do banco.'
                              : 'Nenhum assinante cadastrado na newsletter até o momento.'}
                          </p>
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
                              {filteredNewsletter.map((item: any) => (
                                <tr key={item.id} className="hover:bg-slate-800/30 transition-colors">
                                  <td className="px-6 py-4 text-slate-500 font-mono text-xs">#{item.id}</td>
                                  <td className="px-6 py-4 font-bold text-white">{item.email}</td>
                                  <td className="px-6 py-4 text-slate-400 text-xs font-mono">
                                    {formatDbDate(item.criado_em, true)}
                                  </td>
                                  <td className="px-6 py-4 text-right">
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteNewsletter(item.id, item.email)}
                                      className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-bold border border-rose-500/20 rounded-lg text-xs"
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

          {activeMenu === 'Personalizar Site' && (
            <SiteCustomizerPanel
              getToken={getToken}
              onUnauthorized={handleUnauthorized}
              showNotification={showNotification}
            />
          )}

          {activeMenu === 'Configurações' && (
            <div className="max-w-5xl animate-fadeIn">
              <div className="mb-10">
                <h2 className="text-3xl font-bold text-white mb-2">Painel de Configurações</h2>
                <p className="text-slate-400 text-sm">
                  Gerencie os dados do site, o perfil profissional e o diagnóstico real do banco de dados.
                </p>
              </div>

              <div className="flex border-b border-slate-800 mb-8 gap-6 overflow-x-auto">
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
                <div className="bg-slate-800/20 p-6 sm:p-8 rounded-3xl border border-slate-700/30">
                  <div className="flex items-center gap-4 mb-8">
                    <div className="p-3 bg-cyan-500/10 rounded-2xl">
                      <Globe className="w-8 h-8 text-cyan-400" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-white">Configurações Gerais do Site</h3>
                      <p className="text-slate-400 text-sm">
                        Dados gravados na tabela <span className="font-mono text-cyan-400">site_settings</span>.
                      </p>
                    </div>
                  </div>

                  <form onSubmit={handleUpdateSiteSettings} className="space-y-8">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">
                          Título do Portal (SEO)
                        </label>
                        <div className="relative">
                          <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                          <input
                            type="text"
                            value={siteSettings.titulo_site}
                            onChange={(e) => setSiteSettings({ ...siteSettings, titulo_site: e.target.value })}
                            className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-cyan-500/50"
                            placeholder="Título do site"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">
                          Nome da Clínica
                        </label>
                        <div className="relative">
                          <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                          <input
                            type="text"
                            value={siteSettings.nome_clinica}
                            onChange={(e) => setSiteSettings({ ...siteSettings, nome_clinica: e.target.value })}
                            className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-cyan-500/50"
                            placeholder="Nome da clínica"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">
                        Responsável Técnico
                      </label>
                      <div className="relative">
                        <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                        <input
                          type="text"
                          value={siteSettings.nome_responsavel}
                          onChange={(e) => setSiteSettings({ ...siteSettings, nome_responsavel: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-cyan-500/50"
                          placeholder="Nome do responsável"
                        />
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-800/50">
                      <h4 className="text-xs font-black text-cyan-500/60 uppercase tracking-[0.2em] mb-6">
                        Canais de Atendimento
                      </h4>
                      <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">
                            Telefone Fixo
                          </label>
                          <div className="relative">
                            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                            <input
                              type="text"
                              value={siteSettings.telefone}
                              onChange={(e) => setSiteSettings({ ...siteSettings, telefone: e.target.value })}
                              className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-cyan-500/50"
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">
                            WhatsApp
                          </label>
                          <div className="relative">
                            <MessageSquare className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-500" />
                            <input
                              type="text"
                              value={siteSettings.whatsapp}
                              onChange={(e) => setSiteSettings({ ...siteSettings, whatsapp: e.target.value })}
                              className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-cyan-500/50"
                            />
                          </div>
                        </div>
                        <div className="space-y-2 md:col-span-2">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">
                            E-mail Comercial
                          </label>
                          <div className="relative">
                            <AtSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                            <input
                              type="email"
                              value={siteSettings.email}
                              onChange={(e) => setSiteSettings({ ...siteSettings, email: e.target.value })}
                              className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-cyan-500/50"
                            />
                          </div>
                        </div>
                        <div className="space-y-2 md:col-span-2">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">
                            Endereço
                          </label>
                          <div className="relative">
                            <MapPin className="absolute left-4 top-5 w-4 h-4 text-slate-500" />
                            <textarea
                              value={siteSettings.endereco}
                              onChange={(e) => setSiteSettings({ ...siteSettings, endereco: e.target.value })}
                              className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-cyan-500/50 h-24 resize-none"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-800/50">
                      <h4 className="text-xs font-black text-cyan-500/60 uppercase tracking-[0.2em] mb-6">
                        Mídias Sociais
                      </h4>
                      <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">
                            Instagram
                          </label>
                          <div className="relative">
                            <Instagram className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-rose-500" />
                            <input
                              type="text"
                              value={siteSettings.instagram}
                              onChange={(e) => setSiteSettings({ ...siteSettings, instagram: e.target.value })}
                              className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-cyan-500/50"
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">
                            Facebook
                          </label>
                          <div className="relative">
                            <Facebook className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-500" />
                            <input
                              type="text"
                              value={siteSettings.facebook}
                              onChange={(e) => setSiteSettings({ ...siteSettings, facebook: e.target.value })}
                              className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-cyan-500/50"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-800/50">
                      <h4 className="text-xs font-black text-cyan-500/60 uppercase tracking-[0.2em] mb-6">
                        Funcionamento
                      </h4>
                      <div className="relative">
                        <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-500" />
                        <input
                          type="text"
                          value={siteSettings.horario_funcionamento || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, horario_funcionamento: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-cyan-500/50"
                          placeholder="Horário de atendimento"
                        />
                      </div>
                    </div>

                    <div className="pt-6 flex justify-end">
                      <button
                        type="submit"
                        disabled={isSaving || Boolean(loadErrors.site)}
                        className="px-10 py-4 bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-black rounded-2xl flex items-center gap-3 shadow-xl shadow-cyan-500/20 disabled:opacity-50"
                      >
                        {isSaving ? (
                          <>
                            <RefreshCw className="w-5 h-5 animate-spin" />
                            Salvando...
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
              )}

              {/* ABA: PERFIL */}
              {activeTab === 'perfil' && (
                <div className="bg-slate-800/20 p-6 sm:p-8 rounded-3xl border border-slate-700/30">
                  <div className="flex items-center gap-6 mb-8 pb-8 border-b border-slate-800/50">
                    <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-slate-900 shadow-xl bg-slate-800 flex items-center justify-center text-slate-400 shrink-0">
                      {userProfile.avatar ? (
                        <img src={userProfile.avatar} alt="Avatar" className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-10 h-10" />
                      )}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">
                        {userProfile.nome || (isLoadingMain ? 'Carregando...' : 'Perfil não carregado')}
                      </h3>
                      <p className="text-slate-500 text-sm mb-3">
                        {userProfile.usuario ? `@${userProfile.usuario} • ` : ''}
                        {userProfile.nivel === 'admin' ? 'Administrador' : 'Usuário'}
                      </p>
                      <Link
                        to="/perfil/admin"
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
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">
                          Nome Completo
                        </label>
                        <input
                          type="text"
                          value={userProfile.nome || ''}
                          onChange={(e) => setUserProfile({ ...userProfile, nome: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 px-5 text-white focus:outline-none focus:border-cyan-500/50"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">
                          Telefone / Celular
                        </label>
                        <input
                          type="text"
                          value={userProfile.telefone || ''}
                          onChange={(e) => setUserProfile({ ...userProfile, telefone: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 px-5 text-white focus:outline-none focus:border-cyan-500/50"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <ImageUploader
                          id="profile-avatar"
                          label="Avatar (Imagem de Perfil)"
                          value={userProfile.avatar || ''}
                          onChange={(val) => setUserProfile({ ...userProfile, avatar: val })}
                          onError={(msg) => showNotification('error', msg)}
                          maxSize={512}
                        />
                      </div>
                      <div className="md:col-span-2">
                        <ImageUploader
                          id="profile-cover"
                          label="Capa do Perfil"
                          value={userProfile.capa || ''}
                          onChange={(val) => setUserProfile({ ...userProfile, capa: val })}
                          onError={(msg) => showNotification('error', msg)}
                          maxSize={1024}
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">
                          Especialidade / Cargo
                        </label>
                        <input
                          type="text"
                          value={userProfile.especialidade || ''}
                          onChange={(e) => setUserProfile({ ...userProfile, especialidade: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 px-5 text-white focus:outline-none focus:border-cyan-500/50"
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">
                          Minibiografia (Bio)
                        </label>
                        <textarea
                          value={userProfile.bio || ''}
                          onChange={(e) => setUserProfile({ ...userProfile, bio: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 px-5 text-white focus:outline-none focus:border-cyan-500/50 min-h-[120px]"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">
                          Instagram (URL ou @)
                        </label>
                        <input
                          type="text"
                          value={userProfile.instagram || ''}
                          onChange={(e) => setUserProfile({ ...userProfile, instagram: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 px-5 text-white focus:outline-none focus:border-cyan-500/50"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">
                          LinkedIn (URL)
                        </label>
                        <input
                          type="text"
                          value={userProfile.linkedin || ''}
                          onChange={(e) => setUserProfile({ ...userProfile, linkedin: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 px-5 text-white focus:outline-none focus:border-cyan-500/50"
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2 pt-4 border-t border-slate-800/30">
                        <label className="text-xs font-bold text-rose-400 uppercase tracking-wider ml-1">
                          Alterar Senha (Opcional)
                        </label>
                        <div className="relative">
                          <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                          <input
                            type="password"
                            autoComplete="new-password"
                            value={userProfile.password || ''}
                            onChange={(e) => setUserProfile({ ...userProfile, password: e.target.value })}
                            className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-rose-500/30"
                            placeholder="Digite uma nova senha apenas se desejar alterar"
                          />
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1">
                          A nova senha é gravada com bcrypt no banco de dados e nunca é exibida nos logs.
                        </p>
                      </div>
                    </div>

                    <div className="pt-6 flex justify-end">
                      <button
                        type="submit"
                        disabled={isSaving || Boolean(loadErrors.perfil) || !userProfile.id}
                        className="px-8 py-4 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-2xl flex items-center gap-3 shadow-lg border border-slate-600 disabled:opacity-50"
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

                  {profileDiagnosticLogs.length > 0 && (
                    <div className="mt-8 bg-slate-950 p-6 rounded-2xl border border-slate-800">
                      <div className="flex items-center gap-2 mb-4">
                        <Activity className="w-5 h-5 text-cyan-500" />
                        <h4 className="text-white font-bold text-sm">Log da última atualização</h4>
                        <button
                          onClick={() => setProfileDiagnosticLogs([])}
                          type="button"
                          className="ml-auto text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1 rounded"
                        >
                          Limpar
                        </button>
                      </div>
                      <div className="bg-black/50 p-4 rounded-xl font-mono text-[11px] overflow-auto max-h-[260px] text-slate-400 space-y-2">
                        {profileDiagnosticLogs.map((log, i) => (
                          <div key={i} className="border-b border-slate-800/50 pb-2 break-all">
                            {log}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* SUB-NAVEGAÇÃO DE DIAGNÓSTICO */}
              {(activeTab === 'database' || activeTab === 'schema' || activeTab === 'env') && (
                <div className="flex flex-wrap gap-3 mb-6">
                  <button
                    onClick={() => setActiveTab('database')}
                    className={`text-xs px-4 py-2 rounded-lg font-bold transition-all ${
                      activeTab === 'database'
                        ? 'bg-cyan-500 text-slate-950'
                        : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    Conexão DB
                  </button>
                  <button
                    onClick={() => setActiveTab('schema')}
                    className={`text-xs px-4 py-2 rounded-lg font-bold transition-all ${
                      activeTab === 'schema'
                        ? 'bg-cyan-500 text-slate-950'
                        : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    Estrutura Real (SQL)
                  </button>
                  <button
                    onClick={() => setActiveTab('env')}
                    className={`text-xs px-4 py-2 rounded-lg font-bold transition-all ${
                      activeTab === 'env' ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    Variáveis de Ambiente
                  </button>
                </div>
              )}

              {activeTab === 'database' && (
                <div className="space-y-6">
                  <div className="bg-slate-800/40 border border-slate-700/50 p-8 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="space-y-2">
                      <h3 className="text-xl font-bold text-white flex items-center gap-2">
                        <Activity className="w-6 h-6 text-cyan-400" />
                        Teste de Conexão com o Banco
                      </h3>
                      <p className="text-sm text-slate-400 max-w-xl">
                        Executa uma consulta autenticada em <span className="font-mono text-cyan-400">/api/db-test</span> para verificar a conectividade real com o MySQL configurado no servidor.
                      </p>
                    </div>
                    <button
                      onClick={handleTestDatabase}
                      disabled={isTesting}
                      className="px-6 py-4 bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-bold rounded-2xl flex items-center gap-3 disabled:opacity-50 shrink-0"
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

                  {testResult && (
                    <div
                      className={`p-8 rounded-3xl border ${
                        testResult.success
                          ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-100'
                          : 'bg-rose-950/20 border-rose-500/30 text-rose-100'
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        {testResult.success ? (
                          <CheckCircle2 className="w-8 h-8 text-emerald-400 shrink-0 mt-1" />
                        ) : (
                          <AlertCircle className="w-8 h-8 text-rose-400 shrink-0 mt-1" />
                        )}
                        <div className="space-y-4 w-full">
                          <div>
                            <span
                              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-2 ${
                                testResult.success ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                              }`}
                            >
                              {testResult.success ? 'Conectado' : 'Erro de Conexão'}
                            </span>
                            <h4 className="text-xl font-black text-white">{testResult.msg}</h4>
                            {testResult.error && <p className="text-xs text-slate-300 mt-2">{testResult.error}</p>}
                          </div>

                          <div className="grid sm:grid-cols-3 gap-4 bg-slate-950/60 p-5 rounded-2xl border border-slate-800/60 font-mono text-xs">
                            <div>
                              <span className="text-slate-500">STATUS:</span>
                              <span className="text-white ml-2">
                                {testResult.details?.status || (testResult.success ? 'Conectado' : 'Falha')}
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-500">TABELAS:</span>
                              <span className="text-cyan-400 ml-2 font-bold">
                                {testResult.details?.tables_found ?? '—'}
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-500">DRIVER:</span>
                              <span className="text-emerald-400 ml-2 font-bold">
                                {testResult.details?.engine || 'MySQL'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'schema' && (
                <div className="space-y-6">
                  <div className="bg-slate-800/20 p-6 rounded-3xl border border-slate-700/50 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-bold text-white">Estrutura Real do Banco de Dados</h3>
                      <p className="text-xs text-slate-400 mt-1">
                        Tabelas e colunas lidas diretamente do MySQL via <span className="font-mono text-cyan-400">SHOW TABLES</span> e <span className="font-mono text-cyan-400">SHOW COLUMNS</span>.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={loadSchema}
                      disabled={schemaLoading}
                      className="px-4 py-2.5 bg-slate-700 hover:bg-slate-600 text-white font-medium text-xs rounded-xl flex items-center gap-2 disabled:opacity-50"
                    >
                      <RefreshCw className={`w-4 h-4 ${schemaLoading ? 'animate-spin' : ''}`} />
                      Atualizar Estrutura
                    </button>
                  </div>

                  {schemaError ? (
                    <div className="p-6 bg-rose-950/30 border border-rose-500/30 rounded-2xl text-rose-200 text-sm flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                      <span>{schemaError}</span>
                    </div>
                  ) : schemaLoading ? (
                    <div className="p-10 text-center text-slate-400 text-sm">Lendo tabelas do banco de dados...</div>
                  ) : schemaTables.length === 0 ? (
                    <div className="p-10 text-center text-slate-500 text-sm">Nenhuma tabela encontrada no banco de dados.</div>
                  ) : (
                    <div className="grid md:grid-cols-3 gap-6">
                      <div className="space-y-2 md:col-span-1">
                        {schemaTables.map((table) => (
                          <button
                            key={table.name}
                            onClick={() => setSelectedSchemaTable(table.name)}
                            className={`w-full text-left p-4 rounded-2xl border transition-all ${
                              activeSchemaTable?.name === table.name
                                ? 'bg-gradient-to-r from-cyan-500/10 to-emerald-500/10 border-cyan-500/30 text-cyan-400 font-bold'
                                : 'bg-slate-800/10 border-slate-800/80 text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
                            }`}
                          >
                            <span className="text-sm font-mono block">{table.name}</span>
                            <span className="text-[11px] text-slate-500">{table.columns.length} coluna(s)</span>
                          </button>
                        ))}
                      </div>

                      {activeSchemaTable && (
                        <div className="bg-slate-950/60 border border-slate-800/80 p-6 rounded-3xl md:col-span-2 space-y-6">
                          <div>
                            <span className="text-xs text-cyan-400 uppercase font-bold tracking-wider font-mono">
                              Tabela Real
                            </span>
                            <h4 className="text-2xl font-black text-white mt-1 font-mono">{activeSchemaTable.name}</h4>
                          </div>

                          <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs font-mono border-collapse">
                              <thead>
                                <tr className="border-b border-slate-800 text-slate-500">
                                  <th className="pb-3 font-semibold uppercase">Coluna</th>
                                  <th className="pb-3 font-semibold uppercase">Tipo</th>
                                  <th className="pb-3 font-semibold uppercase">Nulo</th>
                                  <th className="pb-3 font-semibold uppercase">Chave / Extra</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-800 text-slate-300">
                                {activeSchemaTable.columns.map((col) => (
                                  <tr key={col.name}>
                                    <td className="py-3 pr-3 text-cyan-300 font-bold">{col.name}</td>
                                    <td className="py-3 pr-3 text-emerald-400">{col.type}</td>
                                    <td className="py-3 pr-3 text-slate-400">{col.nullable ? 'SIM' : 'NÃO'}</td>
                                    <td className="py-3 text-slate-400">
                                      {[col.key, col.extra].filter(Boolean).join(' ') || '—'}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'env' && (
                <div className="space-y-6">
                  <div className="bg-slate-800/40 border border-slate-700/50 p-6 rounded-3xl">
                    <h3 className="text-lg font-bold text-white mb-2">Variáveis de Ambiente Necessárias</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Configure estas variáveis no ambiente do servidor (ou em um arquivo <span className="font-mono text-cyan-400">.env</span> fora da pasta pública / protegido pelo <span className="font-mono text-slate-300">.htaccess</span>).
                    </p>
                  </div>

                  <div className="bg-slate-950/80 border border-slate-800/80 p-6 rounded-3xl font-mono text-xs text-slate-300 space-y-3">
                    <p><span className="text-cyan-400 font-bold">DB_HOST</span>=<span className="text-emerald-300">"localhost"</span></p>
                    <p><span className="text-cyan-400 font-bold">DB_NAME</span>=<span className="text-emerald-300">"seu_banco_mysql"</span></p>
                    <p><span className="text-cyan-400 font-bold">DB_USER</span>=<span className="text-emerald-300">"seu_usuario_mysql"</span></p>
                    <p><span className="text-cyan-400 font-bold">DB_PASS</span>=<span className="text-emerald-300">"sua_senha_segura"</span></p>
                    <p className="pt-3 border-t border-slate-800"><span className="text-cyan-400 font-bold">JWT_SECRET</span>=<span className="text-emerald-300">"chave_aleatoria_forte_64_caracteres"</span></p>
                    <p><span className="text-cyan-400 font-bold">ADMIN_USER</span>=<span className="text-emerald-300">"usuario_admin_inicial"</span></p>
                    <p><span className="text-cyan-400 font-bold">ADMIN_PASSWORD</span>=<span className="text-emerald-300">"senha_admin_inicial"</span></p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* MODAL PRODUTO */}
          {productFormOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 overflow-y-auto">
              <div className="relative bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl shadow-black/80">
                <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-950/20">
                  <div>
                    <h3 className="text-xl font-bold text-white">
                      {currentProduct ? 'Editar Produto' : 'Cadastrar Novo Produto'}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">Salvo diretamente na tabela produtos.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setProductFormOpen(false)}
                    className="p-2 text-slate-400 hover:text-white rounded-lg"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSaveProduct} className="p-6 space-y-4 text-sm text-left">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Título</label>
                      <input
                        type="text"
                        required
                        value={prodTitle}
                        onChange={(e) => setProdTitle(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Categoria</label>
                      <select
                        value={prodCategory}
                        onChange={(e) => setProdCategory(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none"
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
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Preço</label>
                      <input
                        type="text"
                        required
                        value={prodPrice}
                        onChange={(e) => setProdPrice(e.target.value)}
                        placeholder="Ex: R$ 49,90"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Tipo</label>
                      <select
                        value={prodType}
                        onChange={(e) => setProdType(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none"
                      >
                        <option value="E-book">E-book</option>
                        <option value="Jogo">Jogo</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                        Tags (vírgula)
                      </label>
                      <input
                        type="text"
                        value={prodBadges}
                        onChange={(e) => setProdBadges(e.target.value)}
                        placeholder="Novo, Para Pais"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <ImageUploader
                    id="product-image"
                    label="Imagem de Capa do Produto"
                    value={prodImage}
                    onChange={setProdImage}
                    onError={(msg) => showNotification('error', msg)}
                  />

                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Descrição</label>
                    <textarea
                      required
                      rows={3}
                      value={prodDesc}
                      onChange={(e) => setProdDesc(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none resize-none"
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Autor</label>
                      <input
                        type="text"
                        required
                        value={prodAuthorName}
                        onChange={(e) => setProdAuthorName(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                        Especialidade / Cargo
                      </label>
                      <input
                        type="text"
                        required
                        value={prodAuthorRole}
                        onChange={(e) => setProdAuthorRole(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                      Benefícios (JSON Array)
                    </label>
                    <textarea
                      rows={3}
                      value={prodBenefits}
                      onChange={(e) => setProdBenefits(e.target.value)}
                      placeholder='[{"text":"Benefício 1"}]'
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white font-mono text-xs focus:border-cyan-500 focus:outline-none"
                    />
                  </div>

                  <div className="pt-4 border-t border-slate-800 flex justify-end gap-3 -mx-6 -mb-6 p-6 rounded-b-3xl bg-slate-950/20">
                    <button
                      type="button"
                      onClick={() => setProductFormOpen(false)}
                      className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-medium border border-slate-700"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-emerald-500 font-bold text-slate-950 rounded-xl hover:from-cyan-400 hover:to-emerald-400 disabled:opacity-50"
                    >
                      {isSaving ? 'Salvando...' : 'Salvar Produto'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* MODAL BLOG */}
          {blogFormOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 overflow-y-auto">
              <div className="relative bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl shadow-black/80">
                <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-950/20">
                  <div>
                    <h3 className="text-xl font-bold text-white">
                      {currentBlog ? 'Editar Artigo' : 'Publicar Novo Artigo'}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">Salvo diretamente na tabela blog_posts.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setBlogFormOpen(false)}
                    className="p-2 text-slate-400 hover:text-white rounded-lg"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSaveBlog} className="p-6 space-y-4 text-sm text-left">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Título</label>
                      <input
                        type="text"
                        required
                        value={blogTitle}
                        onChange={(e) => setBlogTitle(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Categoria</label>
                      <select
                        value={blogCategory}
                        onChange={(e) => setBlogCategory(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none"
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
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                        Data de Publicação
                      </label>
                      <input
                        type="text"
                        required
                        value={blogDate}
                        onChange={(e) => setBlogDate(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                        Tempo de Leitura
                      </label>
                      <input
                        type="text"
                        required
                        value={blogReadTime}
                        onChange={(e) => setBlogReadTime(e.target.value)}
                        placeholder="Ex: 5 min"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <ImageUploader
                    id="blog-image"
                    label="Imagem de Destaque"
                    value={blogImage}
                    onChange={setBlogImage}
                    onError={(msg) => showNotification('error', msg)}
                  />

                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Resumo</label>
                    <textarea
                      required
                      rows={2}
                      value={blogSummary}
                      onChange={(e) => setBlogSummary(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none resize-none"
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
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                        Especialidade / Cargo
                      </label>
                      <input
                        type="text"
                        required
                        value={blogAuthorRole}
                        onChange={(e) => setBlogAuthorRole(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                      Conteúdo (Markdown)
                    </label>
                    <textarea
                      required
                      rows={5}
                      value={blogConteudo}
                      onChange={(e) => setBlogConteudo(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white font-mono text-xs focus:border-cyan-500 focus:outline-none"
                    />
                  </div>

                  <div className="pt-4 border-t border-slate-800 flex justify-end gap-3 -mx-6 -mb-6 p-6 rounded-b-3xl bg-slate-950/20">
                    <button
                      type="button"
                      onClick={() => setBlogFormOpen(false)}
                      className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-medium border border-slate-700"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-emerald-500 font-bold text-slate-950 rounded-xl hover:from-cyan-400 hover:to-emerald-400 disabled:opacity-50"
                    >
                      {isSaving ? 'Salvando...' : currentBlog ? 'Salvar Alterações' : 'Publicar Artigo'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </main>

        {/* Modal de Confirmação (substitui window.confirm bloqueado em iframes) */}
        {confirmDialog && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
            <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20 shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">{confirmDialog.title}</h3>
                  <p className="text-sm text-slate-400 mt-1">{confirmDialog.message}</p>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  disabled={isConfirming}
                  onClick={() => setConfirmDialog(null)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm font-medium border border-slate-700 disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={isConfirming}
                  onClick={handleConfirmAction}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-sm font-bold disabled:opacity-50"
                >
                  {isConfirming ? 'Processando...' : confirmDialog.confirmLabel}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Toast Notification (corrigido: notification.tipo) */}
        {notification && (
          <div className="fixed bottom-6 right-6 z-[200] max-w-sm w-full bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl p-4 flex gap-3 items-start">
            <div
              className={`p-2 rounded-xl shrink-0 ${
                notification.tipo === 'success'
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                  : notification.tipo === 'error'
                  ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                  : 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
              }`}
            >
              {notification.tipo === 'success' ? (
                <CheckCircle2 className="w-5 h-5" />
              ) : (
                <AlertCircle className="w-5 h-5" />
              )}
            </div>
            <div className="flex-1 min-w-0 pt-0.5">
              <p className="text-sm font-bold text-white mb-0.5">
                {notification.tipo === 'success'
                  ? 'Sucesso!'
                  : notification.tipo === 'error'
                  ? 'Erro'
                  : 'Informação'}
              </p>
              <p className="text-xs text-slate-300 leading-relaxed">{notification.message}</p>
            </div>
            <button
              onClick={() => setNotification(null)}
              className="text-slate-500 hover:text-white transition-colors p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
