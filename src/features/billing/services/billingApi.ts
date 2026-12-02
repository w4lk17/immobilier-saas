import api from '@/lib/api';
import {
  BillingPlan,
  BillingInvoice,
  BillingInvoiceListResponse,
  BillingSubscription,
  CreateSubscriptionPaymentPayload,
  SubscriptionPaymentResponse,
  BillingPaymentTransaction,
  BillingPaymentTransactionDetail,
  CreateInvoicePaymentPayload,
  InvoicePaymentResponse,
  RentPaymentTransactionListResponse,
  SubscriptionStatusSummary,
} from '../types/billing';

const billingService = {
  async getPlans(): Promise<BillingPlan[]> {
    const response = await api.get<BillingPlan[]>('/billing/plans');
    return response.data;
  },

  async getCurrentSubscription(): Promise<BillingSubscription | null> {
    const response = await api.get<BillingSubscription | null>('/billing/subscription');
    return response.data;
  },

  async getSubscriptionInvoices(params: { page?: number; pageSize?: number } = {}): Promise<BillingInvoiceListResponse> {
    const response = await api.get<BillingInvoiceListResponse>('/billing/subscription/invoices', {
      params: {
        page: params.page ?? 1,
        pageSize: params.pageSize ?? 10,
      },
    });
    return response.data;
  },

  async getSubscriptionInvoice(invoiceId: number): Promise<BillingInvoice> {
    const response = await api.get<BillingInvoice>(`/billing/subscription/invoices/${invoiceId}`);
    return response.data;
  },

  async getSubscriptionStatusSummary(): Promise<SubscriptionStatusSummary | null> {
    const response = await api.get<SubscriptionStatusSummary | null>('/billing/subscription/status');
    return response.data;
  },

  async createCheckout(
    payload: CreateSubscriptionPaymentPayload,
    idempotencyKey?: string,
  ): Promise<SubscriptionPaymentResponse> {
    const response = await api.post<SubscriptionPaymentResponse>(
      '/billing/subscription/checkout',
      payload,
      idempotencyKey ? { headers: { 'Idempotency-Key': idempotencyKey } } : undefined,
    );
    return response.data;
  },

  async replacePastDueRenewal(
    payload: CreateSubscriptionPaymentPayload,
    idempotencyKey?: string,
  ): Promise<SubscriptionPaymentResponse> {
    const response = await api.post<SubscriptionPaymentResponse>(
      '/billing/subscription/replace-renewal',
      payload,
      idempotencyKey ? { headers: { 'Idempotency-Key': idempotencyKey } } : undefined,
    );
    return response.data;
  },

  async upgrade(
    payload: CreateSubscriptionPaymentPayload,
    idempotencyKey?: string,
  ): Promise<SubscriptionPaymentResponse> {
    const response = await api.post<SubscriptionPaymentResponse>(
      '/billing/subscription/upgrade',
      payload,
      idempotencyKey ? { headers: { 'Idempotency-Key': idempotencyKey } } : undefined,
    );
    return response.data;
  },

  async createInvoicePayment(
    invoiceId: number,
    payload: CreateInvoicePaymentPayload,
    idempotencyKey?: string,
  ): Promise<InvoicePaymentResponse> {
    // The backend returns the created PaymentTransaction directly.
    const response = await api.post<InvoicePaymentResponse>(
      `/billing/payments/invoice/${invoiceId}`,
      payload,
      idempotencyKey ? { headers: { 'Idempotency-Key': idempotencyKey } } : undefined,
    );
    return response.data;
  },

  async getRentPayments(params: {
    page?: number;
    pageSize?: number;
    search?: string;
    status?: string;
    method?: string;
  } = {}): Promise<RentPaymentTransactionListResponse> {
    const response = await api.get<RentPaymentTransactionListResponse>('/billing/payments', {
      params: {
        page: params.page ?? 1,
        pageSize: params.pageSize ?? 10,
        ...(params.search?.trim() ? { search: params.search.trim() } : {}),
        ...(params.status && params.status !== 'ALL' ? { status: params.status } : {}),
        ...(params.method && params.method !== 'ALL' ? { method: params.method } : {}),
      },
    });
    return response.data;
  },

  async getPaymentTransaction(id: number): Promise<BillingPaymentTransactionDetail> {
    const response = await api.get<BillingPaymentTransactionDetail>(`/billing/payments/${id}`);
    return response.data;
  },

  async verifyPaymentTransaction(id: number): Promise<BillingPaymentTransactionDetail> {
    const response = await api.get<BillingPaymentTransactionDetail>(`/billing/payments/${id}/status`);
    return response.data;
  },

  async simulateMockSuccess(transactionId: number): Promise<BillingPaymentTransaction> {
    const response = await api.post<BillingPaymentTransaction>(
      `/billing/mock/payments/${transactionId}/succeed`,
    );
    return response.data;
  },

  async cancel(): Promise<BillingSubscription> {
    const response = await api.delete<BillingSubscription>('/billing/subscription');
    return response.data;
  },

  async resume(): Promise<BillingSubscription> {
    const response = await api.post<BillingSubscription>('/billing/subscription/resume');
    return response.data;
  },

  async downgrade(planPriceId: number): Promise<BillingSubscription> {
    const response = await api.post<BillingSubscription>('/billing/subscription/downgrade', {
      planPriceId,
    });
    return response.data;
  },
};

export default billingService;
