import React from 'react';
import { Navigate } from 'react-router-dom';

// Controle apenas de navegação; a autorização real é feita pela API.
function hasValidSession(token: string | null) {
  try {
    const payload = token!.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(payload)).exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  if (!hasValidSession(localStorage.getItem('admin_token'))) {
    localStorage.removeItem('admin_token');
    return <Navigate to="/admin/login" replace />;
  }

  return <>{children}</>;
}
