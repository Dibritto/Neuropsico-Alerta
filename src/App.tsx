/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import { HelmetProvider } from 'react-helmet-async';
import LandingPage from './pages/LandingPage';
import ProtectedRoute from './components/auth/ProtectedRoute';
import { CartProvider } from './contexts/CartContext';
import { SiteSettingsProvider } from './contexts/SiteSettingsContext';
import { SiteContentProvider } from './contexts/SiteContentContext';
import CartDrawer from './components/cart/CartDrawer';
import ScrollToTop from './components/layout/ScrollToTop';

// Lazy load pages to reduce initial bundle size
const StorePage = lazy(() => import('./pages/StorePage'));
const BlogPage = lazy(() => import('./pages/BlogPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));
const AdminLoginPage = lazy(() => import('./pages/AdminLoginPage'));
const ProductDetailsPage = lazy(() => import('./pages/ProductDetailsPage'));
const BlogPostPage = lazy(() => import('./pages/BlogPostPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const LegalPage = lazy(() => import('./pages/LegalPage'));
const PublicProfilePage = lazy(() => import('./pages/PublicProfilePage'));

// Loading fallback for Suspense
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-brand-page">
    <div
      className="w-10 h-10 border-4 rounded-full animate-spin"
      style={{
        borderColor: 'color-mix(in srgb, var(--brand-primary) 25%, transparent)',
        borderTopColor: 'var(--brand-primary)',
      }}
    ></div>
  </div>
);

export default function App() {
  return (
    <HelmetProvider>
      <SiteSettingsProvider>
        <SiteContentProvider>
          <CartProvider>
            <Router>
              <ScrollToTop />
              <CartDrawer />
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/loja" element={<StorePage />} />
                  <Route path="/loja/:id" element={<ProductDetailsPage />} />
                  <Route path="/carrinho" element={<CheckoutPage />} />
                  <Route path="/blog" element={<BlogPage />} />
                  <Route path="/blog/:slug" element={<BlogPostPage />} />
                  <Route path="/perfil" element={<PublicProfilePage />} />
                  <Route path="/perfil/:username" element={<PublicProfilePage />} />
                  <Route path="/privacidade" element={<LegalPage />} />
                  <Route path="/termos" element={<LegalPage />} />
                  <Route path="/admin/login" element={<AdminLoginPage />} />
                  <Route 
                    path="/admin" 
                    element={
                      <ProtectedRoute>
                        <AdminPage />
                      </ProtectedRoute>
                    } 
                  />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </Suspense>
            </Router>
          </CartProvider>
        </SiteContentProvider>
      </SiteSettingsProvider>
    </HelmetProvider>
  );
}

