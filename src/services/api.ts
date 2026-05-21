import { Product } from '../data/products';
import { BlogPost } from '../data/blog';

const API_BASE_URL = '/api';

// Função para obter os headers com o Token
const getAuthHeaders = () => {
  const token = localStorage.getItem('admin_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
};

// Auto-logout: limpa token e redireciona ao receber 401 ou 403
const handleAuthError = (status: number) => {
  if (status === 401 || status === 403) {
    localStorage.removeItem('admin_token');
    window.location.href = '/admin/login';
  }
};

export const apiService = {
  async getProducts(page = 1, limit = 100): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/produtos?page=${page}&limit=${limit}`);
      if (!response.ok) throw new Error('Falha na resposta do servidor');
      return await response.json();
    } catch (error) {
      console.error('Erro de conexão com o Banco de Dados:', error);
      return { data: [], pagination: { total: 0, page: 1, limit: 100, totalPages: 0 } };
    }
  },

  async createProduct(productData: any): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/produtos`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(productData)
      });
      return response.ok;
    } catch (error) {
      console.error('Erro ao adicionar produto:', error);
      return false;
    }
  },

  async getBlogPosts(page = 1, limit = 100): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/blog?page=${page}&limit=${limit}`);
      if (!response.ok) throw new Error('Falha na resposta do servidor');
      return await response.json();
    } catch (error) {
      console.error('Erro de conexão com o Banco de Dados:', error);
      return { data: [], pagination: { total: 0, page: 1, limit: 100, totalPages: 0 } };
    }
  },

  async createBlogPost(blogData: any): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/blog`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(blogData)
      });
      return response.ok;
    } catch (error) {
      console.error('Erro ao adicionar artigo do blog:', error);
      return false;
    }
  },

  async getOrders(): Promise<any[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/vendas`, {
        headers: getAuthHeaders()
      });
      if (!response.ok) {
        handleAuthError(response.status);
        throw new Error('Falha na resposta do servidor');
      }
      return await response.json();
    } catch (error) {
      console.error('Erro de conexão com o banco de Dados:', error);
      return [];
    }
  },

  async loginAdmin(username: string, password: string): Promise<string | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        return data.token;
      }
      return null;
    } catch (error) {
      console.error('Erro de conexão no login:', error);
      return null;
    }
  },

  async uploadImage(file: File): Promise<{url: string | null, error?: string}> {
    try {
      const token = localStorage.getItem('admin_token');
      const formData = new FormData();
      formData.append('image', file);
      
      const response = await fetch(`${API_BASE_URL}/upload`, {
        method: 'POST',
        headers: {
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: formData
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok && data.url) return { url: data.url };
      
      return { url: null, error: data.error || `Status ${response.status}` };
    } catch (error: any) {
      console.error('Erro no upload de imagem:', error);
      return { url: null, error: error.message };
    }
  },

  async updateProduct(id: string, productData: any): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/produtos/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(productData)
      });
      return response.ok;
    } catch (error) {
      console.error('Erro ao editar produto:', error);
      return false;
    }
  },

  async deleteProduct(id: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/produtos/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      return response.ok;
    } catch (error) {
      console.error('Erro ao excluir produto:', error);
      return false;
    }
  },

  async updateBlogPost(id: string, blogData: any): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/blog/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(blogData)
      });
      return response.ok;
    } catch (error) {
      console.error('Erro ao editar artigo do blog:', error);
      return false;
    }
  },

  async deleteBlogPost(id: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/blog/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      return response.ok;
    } catch (error) {
      console.error('Erro ao excluir artigo do blog:', error);
      return false;
    }
  }
};
