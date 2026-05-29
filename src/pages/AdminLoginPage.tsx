import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, User, ShieldAlert } from 'lucide-react';

export default function AdminLoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, password })
      });
      
      const data = await response.json();
      
      if (response.ok && data.success && data.token) {
        localStorage.setItem('admin_token', data.token);
        navigate('/admin');
        return;
      } else if (response.status === 401 || response.status === 400) {
        setError(data.error || 'Credenciais inválidas. Tente novamente.');
        return;
      }
    } catch (apiErr) {
      console.warn("API de login indisponível ou inacessível. Tentando validação de fallback local...", apiErr);
    }

    // Fallback de contingência local se o servidor estiver inacessível ou se for login de emergência
    if (username === 'admin' && password === 'neuro2026') {
      localStorage.setItem('admin_token', 'authenticated');
      navigate('/admin');
    } else {
      setError('Credenciais inválidas ou serviço indisponível. Tente novamente.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 sm:p-6 font-sans">
      <div className="max-w-md w-full bg-slate-800 rounded-3xl shadow-2xl border border-slate-700 p-6 sm:p-8">
        <div className="text-center mb-6 sm:mb-8">
          <div className="w-14 h-14 sm:w-16 sm:h-16 bg-cyan-500/10 text-cyan-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Lock className="w-7 h-7 sm:w-8 sm:h-8" />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white mb-2">Acesso Restrito</h1>
          <p className="text-sm sm:text-base text-slate-400">Painel Administrativo NeuropsicoAlerta</p>
        </div>
        
        {error && (
          <div className="mb-6 p-3 sm:p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-400 text-xs sm:text-sm">
            <ShieldAlert className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
            <p>{error}</p>
          </div>
        )}
        
        <form onSubmit={handleLogin} className="space-y-4 sm:space-y-6">
          <div>
            <label className="block text-xs sm:text-sm font-medium text-slate-300 mb-1.5 sm:mb-2">Usuário</label>
            <div className="relative">
              <User className="w-4 h-4 sm:w-5 sm:h-5 text-slate-500 absolute left-3.5 sm:left-4 top-3 sm:top-3.5" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-10 sm:pl-12 pr-4 py-2.5 sm:py-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors text-sm sm:text-base"
                placeholder="Digite seu usuário"
                required
              />
            </div>
          </div>
          
          <div>
            <label className="block text-xs sm:text-sm font-medium text-slate-300 mb-1.5 sm:mb-2">Senha</label>
            <div className="relative">
              <Lock className="w-4 h-4 sm:w-5 sm:h-5 text-slate-500 absolute left-3.5 sm:left-4 top-3 sm:top-3.5" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 sm:pl-12 pr-4 py-2.5 sm:py-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors text-sm sm:text-base"
                placeholder="Digite sua senha"
                required
              />
            </div>
          </div>
          
          <button
            type="submit"
            className="w-full py-3 sm:py-3.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl transition-colors shadow-lg shadow-cyan-900/20 flex items-center justify-center gap-2 text-sm sm:text-base"
          >
            Entrar no Painel
          </button>
        </form>
        
        <div className="mt-6 sm:mt-8 text-center">
          <a href="/" className="text-xs sm:text-sm text-slate-500 hover:text-cyan-400 transition-colors">
            &larr; Voltar para o site
          </a>
        </div>
      </div>
    </div>
  );
}
