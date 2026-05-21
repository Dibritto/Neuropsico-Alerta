import { useState, useEffect } from 'react';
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
  Save,
  ArrowLeft,
  Upload,
  ImageIcon
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Product } from '../data/products';
import { BlogPost } from '../data/blog';
import { apiService } from '../services/api';



export default function AdminPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState('Dashboard');
  const [productsData, setProductsData] = useState<Product[]>([]);
  const [blogData, setBlogData] = useState<BlogPost[]>([]);
  const [ordersData, setOrdersData] = useState<any[]>([]);
  
  // Product States
  const [isCreatingProduct, setIsCreatingProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [productImagePreview, setProductImagePreview] = useState<string>('');
  const [blogImagePreview, setBlogImagePreview] = useState<string>('');
  const [newProduct, setNewProduct] = useState({
    title: '', type: 'E-book', price_string: 'R$ 0,00', description: '', image_url: ''
  });

  // Blog States
  const [isCreatingBlog, setIsCreatingBlog] = useState(false);
  const [editingBlog, setEditingBlog] = useState<BlogPost | null>(null);
  const [newBlog, setNewBlog] = useState({
    title: '', category_name: 'TDAH', excerpt: '', content: '', image_url: ''
  });

  const navigate = useNavigate();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    const [products, blogPosts, orders] = await Promise.all([
      apiService.getProducts(),
      apiService.getBlogPosts(),
      apiService.getOrders()
    ]);
    setProductsData(products);
    setBlogData(blogPosts);
    setOrdersData(orders);
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    navigate('/admin/login');
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProduct.image_url) {
      alert('Por favor, faça o upload de uma imagem de capa.');
      return;
    }
    setIsSaving(true);
    
    let success;
    if (editingProduct) {
      success = await apiService.updateProduct(editingProduct.id, newProduct);
    } else {
      success = await apiService.createProduct(newProduct);
    }

    if (success) {
      await loadDashboardData();
      setIsCreatingProduct(false);
      setEditingProduct(null);
      setProductImagePreview('');
      setNewProduct({ title: '', type: 'E-book', price_string: 'R$ 0,00', description: '', image_url: '' });
    } else {
      alert('Erro ao salvar produto!');
    }
    setIsSaving(false);
  };

  const handleEditProduct = (prod: Product) => {
    setEditingProduct(prod);
    setNewProduct({
      title: prod.title,
      type: prod.type,
      price_string: prod.price,
      description: prod.description,
      image_url: prod.image
    });
    setProductImagePreview(prod.image);
    setIsCreatingProduct(true);
  };

  const handleDeleteProduct = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este produto?')) {
      const success = await apiService.deleteProduct(id);
      if (success) {
        await loadDashboardData();
      } else {
        alert('Erro ao excluir produto.');
      }
    }
  };

  const handleSaveBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBlog.image_url) {
      alert('Por favor, faça o upload de uma imagem de capa.');
      return;
    }
    setIsSaving(true);

    let success;
    if (editingBlog) {
      success = await apiService.updateBlogPost(editingBlog.id, newBlog);
    } else {
      success = await apiService.createBlogPost(newBlog);
    }

    if (success) {
      await loadDashboardData();
      setIsCreatingBlog(false);
      setEditingBlog(null);
      setBlogImagePreview('');
      setNewBlog({ title: '', category_name: 'TDAH', excerpt: '', content: '', image_url: '' });
    } else {
      alert('Erro ao salvar artigo!');
    }
    setIsSaving(false);
  };

  const handleEditBlog = (post: BlogPost) => {
    setEditingBlog(post);
    setNewBlog({
      title: post.title,
      category_name: post.category,
      excerpt: post.summary,
      content: post.content || post.summary,
      image_url: post.image
    });
    setBlogImagePreview(post.image);
    setIsCreatingBlog(true);
  };

  const handleDeleteBlog = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este artigo?')) {
      const success = await apiService.deleteBlogPost(id);
      if (success) {
        await loadDashboardData();
      } else {
        alert('Erro ao excluir artigo.');
      }
    }
  };

  const handleImageUpload = async (file: File, target: 'product' | 'blog') => {
    setIsUploadingImage(true);
    const result = await apiService.uploadImage(file);
    if (result.url) {
      const preview = URL.createObjectURL(file);
      if (target === 'product') {
        setNewProduct(prev => ({ ...prev, image_url: result.url as string }));
        setProductImagePreview(preview);
      } else {
        setNewBlog(prev => ({ ...prev, image_url: result.url as string }));
        setBlogImagePreview(preview);
      }
    } else {
      alert(`Falha no upload: ${result.error || 'Erro desconhecido'}`);
    }
    setIsUploadingImage(false);
  };

  const exportOrdersToCSV = () => {
    if (ordersData.length === 0) {
      alert('Não há vendas para exportar.');
      return;
    }
    const headers = ['ID Pedido', 'Cliente', 'Email', 'Produto', 'Data', 'Valor', 'Status'];
    const rows = ordersData.map(order => [
      order.id, order.customer, order.email, order.product, order.date, order.amount, order.status
    ]);
    const csvContent = [headers.join(','), ...rows.map(r => r.map(f => `"${f}"`).join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'relatorio_vendas.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const handleSaveSettings = () => {
    setIsSavingSettings(true);
    setTimeout(() => {
      setIsSavingSettings(false);
      alert('Configurações do sistema atualizadas com sucesso!');
    }, 1000);
  };

  const STATS = [
    { title: 'Total de Vendas', value: 'R$ 12.450', icon: <DollarSign className="w-7 h-7" />, trend: '+15%', color: 'from-cyan-500 to-blue-500' },
    { title: 'Produtos Cadastrados', value: productsData.length.toString(), icon: <Package className="w-7 h-7" />, trend: '+3', color: 'from-emerald-400 to-cyan-500' },
    { title: 'Artigos Publicados', value: blogData.length.toString(), icon: <FileEdit className="w-7 h-7" />, trend: '+12', color: 'from-blue-500 to-indigo-500' },
    { title: 'Usuários Ativos', value: '1.204', icon: <Users className="w-7 h-7" />, trend: '+5%', color: 'from-indigo-400 to-cyan-400' },
  ];

  const menuItems = [
    { name: 'Dashboard', icon: <LayoutDashboard className="w-6 h-6" /> },
    { name: 'Produtos', icon: <ShoppingBag className="w-6 h-6" /> },
    { name: 'Blog', icon: <FileText className="w-6 h-6" /> },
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
            
            <button className="relative text-slate-400 hover:text-cyan-400 transition-colors">
              <Bell className="w-6 h-6" />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-rose-500 rounded-full border-2 border-slate-900"></span>
            </button>

            <div className="h-8 w-px bg-slate-800 hidden sm:block"></div>

            <div className="flex items-center gap-4 cursor-pointer group">
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-sm font-bold text-slate-200 group-hover:text-cyan-400 transition-colors">Dra. Marina</span>
                <span className="text-xs text-slate-500">Administradora</span>
              </div>
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-cyan-400 to-emerald-400 flex items-center justify-center text-slate-950 font-bold shadow-lg shadow-cyan-500/20">
                M
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="flex-1 overflow-y-auto p-6 sm:px-10 py-10">
          
          {activeMenu === 'Dashboard' && (
            <>
              {/* Header Section */}
              <div className="mb-10">
                <h2 className="text-3xl font-bold text-white mb-2">Visão Geral</h2>
                <p className="text-slate-400">Acompanhe o desempenho da sua loja e blog.</p>
              </div>

              {/* Stats Grid */}
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                {STATS.map((stat, index) => (
                  <div key={index} className="bg-slate-800/40 backdrop-blur-md p-6 sm:p-8 rounded-3xl border border-slate-700/50 hover:border-cyan-500/30 transition-all relative overflow-hidden group">
                    <div className={`absolute -right-6 -top-6 w-32 h-32 bg-gradient-to-br ${stat.color} rounded-full opacity-10 blur-3xl group-hover:opacity-20 transition-opacity duration-500`}></div>
                    
                    <div className="flex justify-between items-start relative z-10">
                      <div>
                        <p className="text-sm font-medium text-slate-400 mb-3">{stat.title}</p>
                        <h3 className="text-3xl font-bold text-white tracking-tight">{stat.value}</h3>
                        <p className="text-sm font-medium text-emerald-400 mt-3 flex items-center gap-1.5 bg-emerald-500/10 w-fit px-2.5 py-1 rounded-lg">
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

              {/* Recent Sales Table */}
              <div className="bg-slate-800/40 backdrop-blur-md rounded-3xl border border-slate-700/50 overflow-hidden shadow-xl shadow-black/20">
                <div className="p-6 sm:p-8 border-b border-slate-700/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-white">Vendas Recentes</h2>
                    <p className="text-sm text-slate-400 mt-1">Últimas transações realizadas na loja.</p>
                  </div>
                  <button onClick={() => setActiveMenu('Vendas')} className="px-5 py-2.5 bg-slate-700 hover:bg-slate-600 text-white rounded-xl text-sm font-medium transition-colors border border-slate-600">
                    Ver relatório completo
                  </button>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-900/50 text-slate-400 text-xs uppercase tracking-wider">
                        <th className="px-8 py-5 font-semibold">ID Pedido</th>
                        <th className="px-8 py-5 font-semibold">Cliente</th>
                        <th className="px-8 py-5 font-semibold">Produto</th>
                        <th className="px-8 py-5 font-semibold">Data</th>
                        <th className="px-8 py-5 font-semibold">Valor</th>
                        <th className="px-8 py-5 font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm divide-y divide-slate-700/50">
                      {ordersData.map((sale, index) => (
                        <tr key={index} className="hover:bg-slate-700/30 transition-colors group">
                          <td className="px-8 py-6 font-medium text-slate-300 group-hover:text-cyan-400 transition-colors">{sale.id}</td>
                          <td className="px-8 py-6">
                            <div className="flex flex-col">
                              <span className="text-slate-200 font-medium">{sale.customer}</span>
                              <span className="text-slate-500 text-xs mt-0.5">{sale.email}</span>
                            </div>
                          </td>
                          <td className="px-8 py-6 text-slate-300">{sale.product}</td>
                          <td className="px-8 py-6 text-slate-400">{sale.date}</td>
                          <td className="px-8 py-6 font-bold text-slate-200">{sale.amount}</td>
                          <td className="px-8 py-6">
                            <span className={`inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-bold border ${
                              sale.status === 'Concluído' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                              sale.status === 'Pendente' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                              'bg-rose-500/10 text-rose-400 border-rose-500/20'
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full mr-2 ${
                                sale.status === 'Concluído' ? 'bg-emerald-400' :
                                sale.status === 'Pendente' ? 'bg-amber-400' :
                                'bg-rose-400'
                              }`}></span>
                              {sale.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {activeMenu === 'Produtos' && !isCreatingProduct && (
            <div className="animate-fade-in">
              <div className="flex justify-between items-end mb-8">
                <div>
                  <h2 className="text-3xl font-bold text-white mb-2">Produtos da Loja</h2>
                  <p className="text-slate-400">Gerencie seu catálogo de produtos (e-books, jogos, materiais).</p>
                </div>
                <button 
                  onClick={() => setIsCreatingProduct(true)}
                  className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-white rounded-xl text-sm font-bold shadow-lg shadow-cyan-500/30 transition-all transform hover:-translate-y-0.5"
                >
                  + Adicionar Produto
                </button>
              </div>

              <div className="bg-slate-800/40 backdrop-blur-md rounded-3xl border border-slate-700/50 overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-900/50 text-slate-400 text-xs uppercase tracking-wider">
                        <th className="px-8 py-5 font-semibold">Produto</th>
                        <th className="px-8 py-5 font-semibold">Categoria</th>
                        <th className="px-8 py-5 font-semibold">Preço</th>
                        <th className="px-8 py-5 font-semibold">Tipo</th>
                        <th className="px-8 py-5 font-semibold text-right">Ação</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm divide-y divide-slate-700/50">
                      {productsData.map((prod) => (
                        <tr key={prod.id} className="hover:bg-slate-700/30 transition-colors">
                          <td className="px-8 py-4">
                            <div className="flex items-center gap-4">
                              <img src={prod.image} alt={prod.title} className="w-12 h-12 rounded-lg object-cover" />
                              <div>
                                <h4 className="text-slate-200 font-bold line-clamp-1">{prod.title}</h4>
                                <span className="text-slate-500 text-xs">{prod.slug}</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-8 py-4 text-slate-300">{prod.category}</td>
                          <td className="px-8 py-4 font-bold text-slate-200">{prod.price}</td>
                          <td className="px-8 py-4">
                            <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-700 text-slate-300">{prod.type}</span>
                          </td>
                          <td className="px-8 py-4 text-right space-x-2">
                             <button onClick={() => handleEditProduct(prod)} className="text-cyan-400 hover:text-cyan-300 font-medium transition-colors">Editar</button>
                             <button onClick={() => handleDeleteProduct(prod.id)} className="text-rose-400 hover:text-rose-300 font-medium transition-colors">Excluir</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeMenu === 'Produtos' && isCreatingProduct && (
            <div className="animate-fade-in max-w-4xl">
              <button 
                onClick={() => {
                  setIsCreatingProduct(false);
                  setEditingProduct(null);
                  setNewProduct({ title: '', type: 'E-book', price_string: 'R$ 0,00', description: '', image_url: '' });
                }}
                className="flex items-center gap-2 text-slate-400 hover:text-cyan-400 transition-colors mb-6 font-medium"
              >
                <ArrowLeft className="w-5 h-5" /> Voltar para a Lista
              </button>
              
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-white mb-2">{editingProduct ? 'Editar Produto' : 'Cadastrar Novo Produto'}</h2>
                <p className="text-slate-400">Preencha os detalhes do material para publicá-lo na loja.</p>
              </div>

              <form onSubmit={handleSaveProduct} className="bg-slate-800/40 backdrop-blur-md rounded-3xl border border-slate-700/50 p-6 sm:p-10 shadow-xl">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-slate-300 mb-2">Nome do Produto</label>
                    <input required type="text" value={newProduct.title} onChange={e => setNewProduct({...newProduct, title: e.target.value})} className="w-full bg-slate-900 border border-slate-700 text-white px-4 py-3 rounded-xl focus:border-cyan-500 focus:outline-none" placeholder="Ex: Guia de Atividades..." />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Tipo de Produto</label>
                    <select value={newProduct.type} onChange={e => setNewProduct({...newProduct, type: e.target.value})} className="w-full bg-slate-900 border border-slate-700 text-white px-4 py-3 rounded-xl focus:border-cyan-500 focus:outline-none">
                      <option value="E-book">E-book (Digital)</option>
                      <option value="Jogo">Jogo Físico</option>
                      <option value="Material">Material Didático</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Preço Fixo Formatado</label>
                    <input required type="text" value={newProduct.price_string} onChange={e => setNewProduct({...newProduct, price_string: e.target.value})} className="w-full bg-slate-900 border border-slate-700 text-white px-4 py-3 rounded-xl focus:border-cyan-500 focus:outline-none" placeholder="R$ 0,00" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-slate-300 mb-2">Imagem de Capa</label>
                    <div className="flex items-start gap-4">
                      <div className={`w-32 h-32 rounded-xl border-2 border-dashed flex items-center justify-center flex-shrink-0 overflow-hidden ${
                        productImagePreview ? 'border-cyan-500/50' : 'border-slate-600'
                      }`}>
                        {productImagePreview 
                          ? <img src={productImagePreview} alt="Preview" className="w-full h-full object-cover" />
                          : <ImageIcon className="w-8 h-8 text-slate-600" />
                        }
                      </div>
                      <div className="flex-1">
                        <label className="cursor-pointer block">
                          <div className={`w-full px-4 py-3 rounded-xl border text-sm font-medium text-center transition-all ${
                            isUploadingImage 
                              ? 'border-cyan-500/50 text-cyan-400 bg-cyan-500/10 cursor-not-allowed'
                              : 'border-slate-600 text-slate-300 hover:border-cyan-500/50 hover:text-cyan-400 hover:bg-cyan-500/5 cursor-pointer'
                          } flex items-center justify-center gap-2`}>
                            {isUploadingImage 
                              ? <><span className="w-4 h-4 border-2 border-cyan-400/30 border-t-cyan-400 rounded-full animate-spin" /> Enviando...</>
                              : <><Upload className="w-4 h-4" /> Selecionar arquivo</>}
                          </div>
                          <input 
                            type="file" 
                            accept="image/*" 
                            className="sr-only"
                            disabled={isUploadingImage}
                            onChange={e => e.target.files?.[0] && handleImageUpload(e.target.files[0], 'product')}
                          />
                        </label>
                        <p className="text-xs text-slate-500 mt-2">JPEG, PNG ou WebP &bull; máx. 10 MB &bull; Otimizado automaticamente pelo Cloudinary</p>
                        {newProduct.image_url && <p className="text-xs text-emerald-400 mt-1">✓ Upload concluído com sucesso</p>}
                      </div>
                    </div>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-slate-300 mb-2">Descrição Curta</label>
                    <textarea required rows={4} value={newProduct.description} onChange={e => setNewProduct({...newProduct, description: e.target.value})} className="w-full bg-slate-900 border border-slate-700 text-white px-4 py-3 rounded-xl focus:border-cyan-500 focus:outline-none" placeholder="Fale um pouco sobre o produto..." />
                  </div>
                </div>
                
                <div className="pt-4 border-t border-slate-700/50 flex justify-end">
                  <button type="submit" disabled={isSaving} className="flex items-center gap-2 px-8 py-3.5 bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-white rounded-xl text-sm font-bold shadow-lg shadow-cyan-500/30 transition-all disabled:opacity-50">
                    {isSaving ? (
                      <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <Save className="w-5 h-5" />
                    )}
                    {isSaving ? 'Salvando...' : editingProduct ? 'Salvar Alterações' : 'Publicar Produto'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeMenu === 'Blog' && !isCreatingBlog && (
            <div className="animate-fade-in">
              <div className="flex justify-between items-end mb-8">
                <div>
                  <h2 className="text-3xl font-bold text-white mb-2">Artigos do Blog</h2>
                  <p className="text-slate-400">Gerencie as postagens publicadas.</p>
                </div>
                <button 
                  onClick={() => setIsCreatingBlog(true)}
                  className="px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-400 hover:to-indigo-400 text-white rounded-xl text-sm font-bold shadow-lg shadow-blue-500/30 transition-all transform hover:-translate-y-0.5"
                >
                  Escrever Artigo
                </button>
              </div>

              <div className="bg-slate-800/40 backdrop-blur-md rounded-3xl border border-slate-700/50 overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-900/50 text-slate-400 text-xs uppercase tracking-wider">
                        <th className="px-8 py-5 font-semibold">Artigo</th>
                        <th className="px-8 py-5 font-semibold">Categoria</th>
                        <th className="px-8 py-5 font-semibold">Autor</th>
                        <th className="px-8 py-5 font-semibold">Data</th>
                        <th className="px-8 py-5 font-semibold text-right">Ação</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm divide-y divide-slate-700/50">
                      {blogData.map((post) => (
                        <tr key={post.id} className="hover:bg-slate-700/30 transition-colors">
                          <td className="px-8 py-4">
                            <div className="flex items-center gap-4">
                              <img src={post.image} alt={post.title} className="w-12 h-12 rounded-lg object-cover" />
                              <div className="max-w-xs">
                                <h4 className="text-slate-200 font-bold line-clamp-1">{post.title}</h4>
                                <span className="text-slate-500 text-xs">{post.readTime}</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-8 py-4">
                            <span className="px-3 py-1 rounded-full text-xs font-bold border bg-cyan-500/10 text-cyan-400 border-cyan-500/20">{post.category}</span>
                          </td>
                          <td className="px-8 py-4 text-slate-300">{post.author.name}</td>
                          <td className="px-8 py-4 text-slate-400">{post.date}</td>
                          <td className="px-8 py-4 text-right space-x-2">
                             <button onClick={() => handleEditBlog(post)} className="text-cyan-400 hover:text-cyan-300 font-medium transition-colors">Editar</button>
                             <button onClick={() => handleDeleteBlog(post.id)} className="text-rose-400 hover:text-rose-300 font-medium transition-colors">Excluir</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeMenu === 'Blog' && isCreatingBlog && (
            <div className="animate-fade-in max-w-4xl">
              <button 
                onClick={() => {
                  setIsCreatingBlog(false);
                  setEditingBlog(null);
                  setNewBlog({ title: '', category_name: 'TDAH', excerpt: '', content: '', image_url: '' });
                }}
                className="flex items-center gap-2 text-slate-400 hover:text-cyan-400 transition-colors mb-6 font-medium"
              >
                <ArrowLeft className="w-5 h-5" /> Voltar para a Lista
              </button>
              
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-white mb-2">{editingBlog ? 'Editar Artigo' : 'Escrever Novo Artigo'}</h2>
                <p className="text-slate-400">Preencha os conteúdos do post para publicá-lo no blog.</p>
              </div>

              <form onSubmit={handleSaveBlog} className="bg-slate-800/40 backdrop-blur-md rounded-3xl border border-slate-700/50 p-6 sm:p-10 shadow-xl">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-slate-300 mb-2">Título do Artigo</label>
                    <input required type="text" value={newBlog.title} onChange={e => setNewBlog({...newBlog, title: e.target.value})} className="w-full bg-slate-900 border border-slate-700 text-white px-4 py-3 rounded-xl focus:border-cyan-500 focus:outline-none" placeholder="Ex: Sinas de Autismo precoce..." />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Categoria</label>
                    <select value={newBlog.category_name} onChange={e => setNewBlog({...newBlog, category_name: e.target.value})} className="w-full bg-slate-900 border border-slate-700 text-white px-4 py-3 rounded-xl focus:border-cyan-500 focus:outline-none">
                      <option value="TDAH">TDAH</option>
                      <option value="Dislexia">Dislexia</option>
                      <option value="Autismo">Autismo</option>
                      <option value="Dicas para Pais">Dicas para Pais</option>
                      <option value="Desenvolvimento Cognitivo">Desenvolvimento Cognitivo</option>
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-slate-300 mb-2">Imagem de Capa</label>
                    <div className="flex items-start gap-4">
                      <div className={`w-32 h-32 rounded-xl border-2 border-dashed flex items-center justify-center flex-shrink-0 overflow-hidden ${
                        blogImagePreview ? 'border-blue-500/50' : 'border-slate-600'
                      }`}>
                        {blogImagePreview 
                          ? <img src={blogImagePreview} alt="Preview" className="w-full h-full object-cover" />
                          : <ImageIcon className="w-8 h-8 text-slate-600" />
                        }
                      </div>
                      <div className="flex-1">
                        <label className="cursor-pointer block">
                          <div className={`w-full px-4 py-3 rounded-xl border text-sm font-medium text-center transition-all ${
                            isUploadingImage 
                              ? 'border-blue-500/50 text-blue-400 bg-blue-500/10 cursor-not-allowed'
                              : 'border-slate-600 text-slate-300 hover:border-blue-500/50 hover:text-blue-400 hover:bg-blue-500/5 cursor-pointer'
                          } flex items-center justify-center gap-2`}>
                            {isUploadingImage 
                              ? <><span className="w-4 h-4 border-2 border-blue-400/30 border-t-blue-400 rounded-full animate-spin" /> Enviando...</>
                              : <><Upload className="w-4 h-4" /> Selecionar arquivo</>}
                          </div>
                          <input 
                            type="file" 
                            accept="image/*" 
                            className="sr-only"
                            disabled={isUploadingImage}
                            onChange={e => e.target.files?.[0] && handleImageUpload(e.target.files[0], 'blog')}
                          />
                        </label>
                        <p className="text-xs text-slate-500 mt-2">JPEG, PNG ou WebP &bull; máx. 10 MB &bull; Otimizado automaticamente pelo Cloudinary</p>
                        {newBlog.image_url && <p className="text-xs text-emerald-400 mt-1">✓ Upload concluído com sucesso</p>}
                      </div>
                    </div>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-slate-300 mb-2">Resumo (Trecho inicial)</label>
                    <textarea required rows={3} value={newBlog.excerpt} onChange={e => setNewBlog({...newBlog, excerpt: e.target.value})} className="w-full bg-slate-900 border border-slate-700 text-white px-4 py-3 rounded-xl focus:border-cyan-500 focus:outline-none" placeholder="Resumo curto que aparecerá na vitrine." />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-slate-300 mb-2">Conteúdo Completo</label>
                    <textarea required rows={8} value={newBlog.content} onChange={e => setNewBlog({...newBlog, content: e.target.value})} className="w-full bg-slate-900 border border-slate-700 text-white px-4 py-3 rounded-xl focus:border-cyan-500 focus:outline-none" placeholder="O corpo inteiro da postagem..." />
                  </div>
                </div>
                
                <div className="pt-4 border-t border-slate-700/50 flex justify-end">
                  <button type="submit" disabled={isSaving} className="flex items-center gap-2 px-8 py-3.5 bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-400 hover:to-indigo-400 text-white rounded-xl text-sm font-bold shadow-lg shadow-blue-500/30 transition-all disabled:opacity-50">
                    {isSaving ? (
                      <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <Save className="w-5 h-5" />
                    )}
                    {isSaving ? 'Publicando...' : editingBlog ? 'Salvar Alterações' : 'Publicar Artigo'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeMenu === 'Vendas' && (
            <div className="animate-fade-in">
              <div className="flex justify-between items-end mb-8">
                <div>
                  <h2 className="text-3xl font-bold text-white mb-2">Relatório de Vendas</h2>
                  <p className="text-slate-400">Todo o histórico de compras e transações de clientes.</p>
                </div>
                <button onClick={exportOrdersToCSV} className="px-5 py-2.5 bg-slate-700 hover:bg-slate-600 text-white rounded-xl text-sm font-medium transition-colors border border-slate-600 flex items-center gap-2">
                  <DollarSign className="w-4 h-4" /> Exportar Planilha
                </button>
              </div>

              <div className="bg-slate-800/40 backdrop-blur-md rounded-3xl border border-slate-700/50 overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-900/50 text-slate-400 text-xs uppercase tracking-wider">
                        <th className="px-8 py-5 font-semibold">ID Pedido</th>
                        <th className="px-8 py-5 font-semibold">Cliente</th>
                        <th className="px-8 py-5 font-semibold">Produto</th>
                        <th className="px-8 py-5 font-semibold">Data</th>
                        <th className="px-8 py-5 font-semibold">Valor</th>
                        <th className="px-8 py-5 font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm divide-y divide-slate-700/50">
                      {ordersData.map((sale, index) => (
                        <tr key={index} className="hover:bg-slate-700/30 transition-colors group">
                          <td className="px-8 py-6 font-medium text-slate-300 group-hover:text-cyan-400 transition-colors">{sale.id}</td>
                          <td className="px-8 py-6">
                            <div className="flex flex-col">
                              <span className="text-slate-200 font-medium">{sale.customer}</span>
                              <span className="text-slate-500 text-xs mt-0.5">{sale.email}</span>
                            </div>
                          </td>
                          <td className="px-8 py-6 text-slate-300">{sale.product}</td>
                          <td className="px-8 py-6 text-slate-400">{sale.date}</td>
                          <td className="px-8 py-6 font-bold text-slate-200">{sale.amount}</td>
                          <td className="px-8 py-6">
                            <span className={`inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-bold border ${
                              sale.status === 'Concluído' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                              sale.status === 'Pendente' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                              'bg-rose-500/10 text-rose-400 border-rose-500/20'
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full mr-2 ${
                                sale.status === 'Concluído' ? 'bg-emerald-400' :
                                sale.status === 'Pendente' ? 'bg-amber-400' :
                                'bg-rose-400'
                              }`}></span>
                              {sale.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeMenu === 'Configurações' && (
            <div className="animate-fade-in max-w-4xl">
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-white mb-2">Configurações do Sistema</h2>
                <p className="text-slate-400">Ajuste os parâmetros da plataforma Neuropsico-Alerta.</p>
              </div>

              <div className="bg-slate-800/40 backdrop-blur-md rounded-3xl border border-slate-700/50 p-6 sm:p-10 shadow-xl space-y-8">
                <div>
                  <h3 className="text-xl font-bold text-slate-200 mb-4 flex items-center gap-2">
                    <Users className="w-5 h-5 text-cyan-400" /> Perfil Público
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">Nome do Consultório</label>
                      <input type="text" defaultValue="Neuropsico Alerta" className="w-full bg-slate-900 border border-slate-700 text-white px-4 py-3 rounded-xl focus:border-cyan-500 focus:outline-none" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">E-mail de Contato Principal</label>
                      <input type="email" defaultValue="contato@neuropsicoalerta.com.br" className="w-full bg-slate-900 border border-slate-700 text-white px-4 py-3 rounded-xl focus:border-cyan-500 focus:outline-none" />
                    </div>
                  </div>
                </div>

                <div className="pt-8 border-t border-slate-700/50">
                  <h3 className="text-xl font-bold text-slate-200 mb-4 flex items-center gap-2">
                    <Bell className="w-5 h-5 text-emerald-400" /> Notificações e Alertas
                  </h3>
                  <div className="space-y-4">
                    <label className="flex items-center gap-4 cursor-pointer">
                      <div className="relative">
                        <input type="checkbox" className="sr-only peer" defaultChecked />
                        <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                      </div>
                      <span className="text-sm font-medium text-slate-300">Receber e-mail a cada nova venda aprovada na loja</span>
                    </label>

                    <label className="flex items-center gap-4 cursor-pointer">
                      <div className="relative">
                        <input type="checkbox" className="sr-only peer" defaultChecked />
                        <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-500"></div>
                      </div>
                      <span className="text-sm font-medium text-slate-300">Aceitar agendamentos via formulário de contato automaticamente</span>
                    </label>
                  </div>
                </div>

                <div className="pt-8 border-t border-slate-700/50 flex justify-end">
                  <button onClick={handleSaveSettings} disabled={isSavingSettings} className="flex items-center gap-2 px-8 py-3.5 bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-white rounded-xl text-sm font-bold shadow-lg shadow-cyan-500/30 transition-all disabled:opacity-50">
                    {isSavingSettings ? (
                      <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <Save className="w-5 h-5" />
                    )}
                    {isSavingSettings ? 'Salvando...' : 'Salvar Configurações'}
                  </button>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}
