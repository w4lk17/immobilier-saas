import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import billingService from '../services/billingApi';
import {
  CreateSubscriptionPaymentPayload,
  BillingPlan,
  BillingSubscription,
  BillingInvoice,
  BillingInvoiceListResponse,
  SubscriptionPaymentResponse,
  BillingPaymentTransaction,
  BillingPaymentTransactionDetail,
  CreateInvoicePaymentPayload,
  InvoicePaymentResponse,
  SubscriptionStatusSummary,
} from '../types/billing';

export const BILLING_QUERY_KEY = ['billing'];
export const BILLING_PLANS_QUERY_KEY = [...BILLING_QUERY_KEY, 'plans'];
export const BILLING_SUBSCRIPTION_QUERY_KEY = [...BILLING_QUERY_KEY, 'subscription'];

export function useBillingPlans() {
  return useQuery<BillingPlan[], Error>({
    queryKey: BILLING_PLANS_QUERY_KEY,
    queryFn: billingService.getPlans,
    staleTime: 1000 * 60 * 15,
  });
}

export function useCurrentSubscription(enabled = true) {
  return useQuery<BillingSubscription | null, Error>({
    queryKey: BILLING_SUBSCRIPTION_QUERY_KEY,
    queryFn: billingService.getCurrentSubscription,
    staleTime: 1000 * 60 * 2,
    enabled,
  });
}

export function useSubscriptionInvoices(page = 1, pageSize = 10) {
  return useQuery<BillingInvoiceListResponse, Error>({
    queryKey: [...BILLING_SUBSCRIPTION_QUERY_KEY, 'invoices', page, pageSize],
    queryFn: () => billingService.getSubscriptionInvoices({ page, pageSize }),
    staleTime: 1000 * 30,
    placeholderData: (previousData) => previousData,
  });
}

export function useSubscriptionInvoice(invoiceId: number, enabled = true) {
  return useQuery<BillingInvoice, Error>({
    queryKey: [...BILLING_SUBSCRIPTION_QUERY_KEY, 'invoice', invoiceId],
    queryFn: () => billingService.getSubscriptionInvoice(invoiceId),
    enabled: enabled && Number.isInteger(invoiceId) && invoiceId > 0,
    staleTime: 1000 * 30,
  });
}

export function useSubscriptionStatusSummary(organizationId?: number, enabled = true) {
  return useQuery<SubscriptionStatusSummary | null, Error>({
    queryKey: [...BILLING_QUERY_KEY, 'subscription-status-summary', organizationId ?? 'none'],
    queryFn: billingService.getSubscriptionStatusSummary,
    staleTime: 1000 * 30,
    refetchInterval: enabled ? 1000 * 60 : false,
    refetchOnWindowFocus: true,
    enabled: enabled && Number.isInteger(organizationId) && (organizationId as number) > 0,
  });
}

export function useCreateSubscriptionCheckout() {
  const queryClient = useQueryClient();

  return useMutation<SubscriptionPaymentResponse, Error, { payload: CreateSubscriptionPaymentPayload; idempotencyKey?: string }>({
    mutationFn: ({ payload, idempotencyKey }) => billingService.createCheckout(payload, idempotencyKey),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BILLING_QUERY_KEY });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Impossible de démarrer le paiement.');
    },
  });
}

export function useReplacePastDueRenewal() {
  const queryClient = useQueryClient();

  return useMutation<SubscriptionPaymentResponse, Error, { payload: CreateSubscriptionPaymentPayload; idempotencyKey?: string }>({
    mutationFn: ({ payload, idempotencyKey }) =>
      billingService.replacePastDueRenewal(payload, idempotencyKey),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BILLING_QUERY_KEY });
      toast.success('La formule de renouvellement a été prise en compte.');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Impossible de remplacer la facture de renouvellement.');
    },
  });
}

export function useUpgradeSubscription() {
  const queryClient = useQueryClient();

  return useMutation<SubscriptionPaymentResponse, Error, { payload: CreateSubscriptionPaymentPayload; idempotencyKey?: string }>({
    mutationFn: ({ payload, idempotencyKey }) => billingService.upgrade(payload, idempotencyKey),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BILLING_QUERY_KEY });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Impossible de changer de plan.');
    },
  });
}

export function useCreateInvoicePayment() {
  const queryClient = useQueryClient();

  return useMutation<
    InvoicePaymentResponse,
    Error,
    { invoiceId: number; payload: CreateInvoicePaymentPayload; idempotencyKey?: string }
  >({
    mutationFn: ({ invoiceId, payload, idempotencyKey }) =>
      billingService.createInvoicePayment(invoiceId, payload, idempotencyKey),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BILLING_QUERY_KEY });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Impossible de démarrer le paiement de la facture.');
    },
  });
}

export function usePaymentTransaction(transactionId: number | null) {
  return useQuery<BillingPaymentTransactionDetail, Error>({
    queryKey: [...BILLING_QUERY_KEY, 'payment', transactionId],
    queryFn: () => billingService.getPaymentTransaction(transactionId as number),
    enabled: Number.isInteger(transactionId) && (transactionId as number) > 0,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status === 'PENDING' || status === 'PROCESSING' ? 4000 : false;
    },
    staleTime: 1000,
  });
}

export function useVerifyPaymentTransaction() {
  const queryClient = useQueryClient();

  return useMutation<BillingPaymentTransactionDetail, Error, number>({
    mutationFn: billingService.verifyPaymentTransaction,
    onSuccess: (transaction) => {
      queryClient.setQueryData(
        [...BILLING_QUERY_KEY, 'payment', transaction.id],
        transaction,
      );
      queryClient.invalidateQueries({ queryKey: BILLING_SUBSCRIPTION_QUERY_KEY });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Impossible de vérifier le paiement.');
    },
  });
}

export function useSimulateMockPaymentSuccess() {
  const queryClient = useQueryClient();

  return useMutation<BillingPaymentTransaction, Error, number>({
    mutationFn: billingService.simulateMockSuccess,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BILLING_QUERY_KEY });
      toast.success('Paiement MOCK confirmé.');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'La simulation du paiement a échoué.');
    },
  });
}

export function useCancelSubscription() {
  const queryClient = useQueryClient();

  return useMutation<BillingSubscription, Error, void>({
    mutationFn: billingService.cancel,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BILLING_QUERY_KEY });
      toast.success('La résiliation en fin de période a été demandée.');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Impossible de résilier l’abonnement.');
    },
  });
}

export function useResumeSubscription() {
  const queryClient = useQueryClient();

  return useMutation<BillingSubscription, Error, void>({
    mutationFn: billingService.resume,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BILLING_QUERY_KEY });
      toast.success('La résiliation programmée a été annulée.');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Impossible d’annuler la résiliation.');
    },
  });
}

export function useDowngradeSubscription() {
  const queryClient = useQueryClient();

  return useMutation<BillingSubscription, Error, { planPriceId: number }>({
    mutationFn: ({ planPriceId }) => billingService.downgrade(planPriceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BILLING_QUERY_KEY });
      toast.success('Le passage au nouveau plan est programmé pour la fin de la période.');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Impossible de planifier le changement de plan.');
    },
  });
}
