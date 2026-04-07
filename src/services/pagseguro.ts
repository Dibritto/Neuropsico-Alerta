export interface CustomerData {
  name: string;
  email: string;
  cpf: string;
  phone: string;
}

export interface PaymentResponse {
  success: boolean;
  paymentId?: string;
  qrCodeUrl?: string;
  qrCodeText?: string;
  checkoutUrl?: string;
  error?: string;
}

export const pagSeguroService = {
  /**
   * Simula a criação de um pagamento via PIX na API do PagSeguro
   */
  async createPixPayment(total: number, customer: CustomerData): Promise<PaymentResponse> {
    // Simula delay de rede para comunicação com a API
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    return {
      success: true,
      paymentId: `PIX-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      // QR Code genérico para simulação visual
      qrCodeUrl: "https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=00020126360014BR.GOV.BCB.PIX0114+5511999999999520400005303986540510.005802BR5916NeuropsicoAlerta6009SaoPaulo62070503***6304A1B2",
      qrCodeText: "00020126360014BR.GOV.BCB.PIX0114+5511999999999520400005303986540510.005802BR5916NeuropsicoAlerta6009SaoPaulo62070503***6304A1B2"
    };
  },

  /**
   * Simula a inicialização do Checkout Transparente do PagSeguro para Cartão de Crédito
   */
  async createCardCheckout(total: number, customer: CustomerData, items: any[]): Promise<PaymentResponse> {
    // Simula delay de rede para criação da sessão de checkout
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    return {
      success: true,
      paymentId: `CC-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      checkoutUrl: "#" // Em um cenário real, retornaria a URL do lightbox ou token de sessão
    };
  }
};
