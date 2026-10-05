import api from '@/lib/api';
import {
  PaymentMethodType,
  PaymentProvider,
} from '@/types/enums';
import {
  Invoice,
  PaymentTransaction,
  Plan,
  Subscription,
} from '@/types';

export interface CreateInvoicePaymentPayload {
  provider: PaymentProvider;
  method: PaymentMethodType;
  operator?: import('@/types/enums').PaymentOperator;
  payerAlias?: string;
}

export interface SubscriptionPaymentPayload {
  planPriceId: number;
  provider: PaymentProvider;
  method: PaymentMethodType;
  payerAlias?: string;
}

export interface SubscriptionActionResponse {
  subscriptionId: number;
  invoice: Invoice;
  payment: PaymentTransaction;
}

const billingService = {
  async getPlans(): Promise<Plan[]> {
    const response = await api.get<Plan[]>('/billing/plans');
    return response.data;
  },

  async getSubscription(): Promise<Subscription | null> {
    const response = await api.get<Subscription | null>('/billing/subscription');
    return response.data;
  },

  async createSubscriptionCheckout(
    payload: SubscriptionPaymentPayload,
    idempotencyKey: string,
  ): Promise<SubscriptionActionResponse> {
    const response = await api.post<SubscriptionActionResponse>(
      '/billing/subscription/checkout',
      payload,
      {
        headers: {
          'Idempotency-Key': idempotencyKey,
        },
      },
    );
    return response.data;
  },

  async upgradeSubscription(
    payload: SubscriptionPaymentPayload,
    idempotencyKey: string,
  ): Promise<SubscriptionActionResponse> {
    const response = await api.post<SubscriptionActionResponse>(
      '/billing/subscription/upgrade',
      payload,
      {
        headers: {
          'Idempotency-Key': idempotencyKey,
        },
      },
    );
    return response.data;
  },

  async getPaymentTransaction(id: number): Promise<PaymentTransaction> {
    const response = await api.get<PaymentTransaction>(
      `/billing/payments/${id}`,
    );
    return response.data;
  },

  async verifyPaymentTransaction(id: number): Promise<PaymentTransaction> {
    const response = await api.get<PaymentTransaction>(
      `/billing/payments/${id}/status`,
    );
    return response.data;
  },

  async createInvoicePayment(
    invoiceId: number,
    payload: CreateInvoicePaymentPayload,
    idempotencyKey: string,
  ): Promise<PaymentTransaction> {
    const response = await api.post<PaymentTransaction>(
      `/billing/payments/invoice/${invoiceId}`,
      payload,
      {
        headers: {
          'Idempotency-Key': idempotencyKey,
        },
      },
    );
    return response.data;
  },
};

export default billingService;
