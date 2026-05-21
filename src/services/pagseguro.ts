import axios from 'axios';

export interface CustomerData {
  name: string;
  email: string;
  cpf: string;
  phone: string;
}

export interface PaymentResponse {
  success: boolean;
  checkoutUrl?: string;
  qrCodeUrl?: string;
  qrCodeText?: string;
  error?: string;
}

const API_BASE_URL = (import.meta as any).env?.VITE_API_URL || '';

export const pagSeguroService = {
  /**
   * Cria um checkout real no PagSeguro através do backend
   */
  async createCheckout(items: any[], customer: CustomerData): Promise<PaymentResponse> {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/checkout`, {
        items,
        customer
      });

      if (response.data.success) {
        return {
          success: true,
          checkoutUrl: response.data.checkoutUrl
        };
      } else {
        throw new Error(response.data.error || 'Erro desconhecido no checkout');
      }
    } catch (error: any) {
      console.error('Erro ao conectar com API de Checkout:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'Erro ao processar o pagamento. Tente novamente.'
      };
    }
  }
};
