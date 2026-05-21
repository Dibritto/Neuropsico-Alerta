import { Navigate } from 'react-router-dom';

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem('admin_token');
  
  let isAuthenticated = false;
  
  if (token) {
    try {
      // Validação básica de expiração no frontend
      const payload = JSON.parse(atob(token.split('.')[1]));
      const now = Math.floor(Date.now() / 1000);
      
      if (payload.exp && payload.exp > now) {
        isAuthenticated = true;
      } else {
        localStorage.removeItem('admin_token'); // Limpa se expirado
      }
    } catch (e) {
      localStorage.removeItem('admin_token');
    }
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  return <>{children}</>;
}
