import { useState } from 'react';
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
  Bell
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { PRODUCTS } from '../data/products';
import { BLOG_POSTS } from '../data/blog';

const RECENT_SALES = [
  { id: '#1024', customer: 'Maria Silva', email: 'maria.silva@email.com', product: 'Guia Prático de Neuropsicopedagogia', date: '06 Abr 2026', amount: 'R$ 49,90', status: 'Concluído' },
  { id: '#1023', customer: 'João Santos', email: 'joao.santos@email.com', product: 'Jogo da Memória Cognitiva', date: '06 Abr 2026', amount: 'R$ 89,90', status: 'Pendente' },
  { id: '#1022', customer: 'Ana Oliveira', email: 'ana.oli@email.com', product: 'Atividades para TDAH', date: '05 Abr 2026', amount: 'R$ 39,90', status: 'Concluído' },
  { id: '#1021', customer: 'Carlos Eduardo', email: 'carlos.ed@email.com', product: 'Quebra-cabeça das Emoções', date: '05 Abr 2026', amount: 'R$ 119,90', status: 'Concluído' },
  { id: '#1020', customer: 'Fernanda Lima', email: 'fernanda.lima@email.com', product: 'Guia Prático de Neuropsicopedagogia', date: '04 Abr 2026', amount: 'R$ 49,90', status: 'Cancelado' },
];

export default function AdminPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState('Dashboard');
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    navigate('/admin/login');
  };

  const STATS = [
    { title: 'Total de Vendas', value: 'R$ 12.450', icon: <DollarSign className="w-7 h-7" />, trend: '+15%', color: 'from-cyan-500 to-blue-500' },
    { title: 'Produtos Cadastrados', value: PRODUCTS.length.toString(), icon: <Package className="w-7 h-7" />, trend: '+3', color: 'from-emerald-400 to-cyan-500' },
    { title: 'Artigos Publicados', value: BLOG_POSTS.length.toString(), icon: <FileEdit className="w-7 h-7" />, trend: '+12', color: 'from-blue-500 to-indigo-500' },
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
          
          {/* Header Section */}
          <div className="mb-10">
            <h2 className="text-3xl font-bold text-white mb-2">Visão Geral</h2>
            <p className="text-slate-400">Acompanhe o desempenho da sua loja e blog.</p>
          </div>

          {/* Stats Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {STATS.map((stat, index) => (
              <div key={index} className="bg-slate-800/40 backdrop-blur-md p-6 sm:p-8 rounded-3xl border border-slate-700/50 hover:border-cyan-500/30 transition-all relative overflow-hidden group">
                {/* Decorative glow */}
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
              <button className="px-5 py-2.5 bg-slate-700 hover:bg-slate-600 text-white rounded-xl text-sm font-medium transition-colors border border-slate-600">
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
                  {RECENT_SALES.map((sale, index) => (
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
                          {/* Dot indicator */}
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

        </main>
      </div>
    </div>
  );
}
