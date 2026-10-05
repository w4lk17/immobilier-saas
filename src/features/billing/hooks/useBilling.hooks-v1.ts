import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import billingService, {
  CreateInvoicePaymentPayload,
  SubscriptionActionResponse,
  SubscriptionPaymentPayload,
} from '../services/billingApi-v1';
import { PaymentTransaction, Plan, Subscription } from '@/types';

export const BILLING_QUERY_KEYS = {
  plans: ['billing', 'plans'] as const,
  subscription: ['billing', 'subscription'] as const,
  payment: (id: number) => ['billing', 'payment', id] as const,
};

export function useBillingPlans() {
  return useQuery<Plan[], Error>({
    queryKey: BILLING_QUERY_KEYS.plans,
    queryFn: billingService.getPlans,
    staleTime: 1000 * 60 * 10,
  });
}

export function useBillingSubscription(enabled = true) {
  return useQuery<Subscription | null, Error>({
    queryKey: BILLING_QUERY_KEYS.subscription,
    queryFn: billingService.getSubscription,
    enabled,
    staleTime: 1000 * 60 * 2,
  });
}

export function useCreateSubscriptionCheckout() {
  const queryClient = useQueryClient();

  return useMutation<
    SubscriptionActionResponse,
    Error,
    {
      payload: SubscriptionPaymentPayload;
      idempotencyKey: string;
    }
  >({
    mutationFn: ({ payload, idempotencyKey }) =>
      billingService.createSubscriptionCheckout(payload, idempotencyKey),
    onSuccess: (result) => {
      queryClient.setQueryData(
        BILLING_QUERY_KEYS.payment(result.payment.id),
        result.payment,
      );
      queryClient.invalidateQueries({ queryKey: BILLING_QUERY_KEYS.subscription });
      queryClient.invalidateQueries({ queryKey: BILLING_QUERY_KEYS.plans });
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      toast.success('Souscription créée. Paiement en attente.');
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message ||
        'Impossible de créer la souscription.',
      );
    },
  });
}

export function useUpgradeSubscription() {
  const queryClient = useQueryClient();

  return useMutation<
    SubscriptionActionResponse,
    Error,
    {
      payload: SubscriptionPaymentPayload;
      idempotencyKey: string;
    }
  >({
    mutationFn: ({ payload, idempotencyKey }) =>
      billingService.upgradeSubscription(payload, idempotencyKey),
    onSuccess: (result) => {
      queryClient.setQueryData(
        BILLING_QUERY_KEYS.payment(result.payment.id),
        result.payment,
      );
      queryClient.invalidateQueries({ queryKey: BILLING_QUERY_KEYS.subscription });
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      toast.success('Upgrade créé. Paiement en attente.');
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message ||
        'Impossible de créer l’upgrade.',
      );
    },
  });
}

export function usePaymentTransaction(
  transactionId: number | null | undefined,
) {
  return useQuery<PaymentTransaction, Error>({
    queryKey: transactionId
      ? BILLING_QUERY_KEYS.payment(transactionId)
      : ['billing', 'payment', 'disabled'],
    queryFn: () => {
      if (!transactionId) {
        throw new Error('ID de transaction invalide');
      }
      return billingService.getPaymentTransaction(transactionId);
    },
    enabled: !!transactionId,
    staleTime: 1000 * 15,
  });
}

export function useVerifyPaymentTransaction() {
  const queryClient = useQueryClient();

  return useMutation<PaymentTransaction, Error, number>({
    mutationFn: (transactionId) =>
      billingService.verifyPaymentTransaction(transactionId),
    onSuccess: (transaction) => {
      queryClient.setQueryData(
        BILLING_QUERY_KEYS.payment(transaction.id),
        transaction,
      );
      queryClient.invalidateQueries({
        queryKey: BILLING_QUERY_KEYS.subscription,
      });
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message ||
        'Impossible de vérifier le paiement.',
      );
    },
  });
}

export function useCreateInvoicePayment() {
  const queryClient = useQueryClient();

  return useMutation<
    PaymentTransaction,
    Error,
    {
      invoiceId: number;
      payload: CreateInvoicePaymentPayload;
      idempotencyKey: string;
    }
  >({
    mutationFn: ({ invoiceId, payload, idempotencyKey }) =>
      billingService.createInvoicePayment(
        invoiceId,
        payload,
        idempotencyKey,
      ),
    onSuccess: (transaction) => {
      queryClient.setQueryData(
        BILLING_QUERY_KEYS.payment(transaction.id),
        transaction,
      );
      queryClient.invalidateQueries({
        queryKey: ['invoices'],
      });
      toast.success('Paiement initié avec succès.');
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message ||
        'Impossible d’initier le paiement.',
      );
    },
  });
}
