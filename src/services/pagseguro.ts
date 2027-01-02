export interface CustomerData {
  name: string;
  email: string;
  cpf?: string;
  phone?: string;
}

export interface OrderItemPayload {
  id: number | string;
  quantity: number;
}

export interface OrderRegistrationResult {
  success: boolean;
  orders?: Array<{
    pedido_id: string;
    produto_nome: string;
    valor: string;
    status: string;
    metodo_pagamento: string;
  }>;
  error?: string;
}

/**
 * Enquanto a integração oficial com o PagSeguro não estiver configurada no servidor,
 * o checkout registra apenas pedidos pendentes no banco de dados (com preço conferido no servidor).
 */
export const pagSeguroService = {
  isGatewayConfigured: false,

  async registerPendingOrder(
    customer: CustomerData,
    items: OrderItemPayload[],
    metodoPagamento: 'A combinar' | 'PIX' | 'Cartão' = 'A combinar'
  ): Promise<OrderRegistrationResult> {
    const res = await fetch('/api/sales', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        cliente_nome: customer.name,
        cliente_email: customer.email,
        produtos: items,
        metodo_pagamento: metodoPagamento,
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.success) {
      return {
        success: false,
        error: data?.error || `Erro ao registrar pedido (status ${res.status}).`,
      };
    }

    return {
      success: true,
      orders: Array.isArray(data.vendas) ? data.vendas : [],
    };
  },
};
