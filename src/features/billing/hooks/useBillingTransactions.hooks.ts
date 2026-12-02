'use client';

import { useMemo } from 'react';
import { useCurrentSubscription } from './useBilling.hooks';
import { BillingPaymentTransactionRow } from '../types/billing';

export function useBillingTransactions() {
  const subscriptionQuery = useCurrentSubscription();

  const transactions = useMemo<BillingPaymentTransactionRow[]>(() => {
    const invoices = subscriptionQuery.data?.invoices ?? [];
    const flattened = invoices.flatMap((invoice) =>
      (invoice.transactions ?? []).map((transaction) => ({
        ...transaction,
        invoiceNumber: invoice.invoiceNumber,
      })),
    );

    return [...flattened].sort((a, b) => {
      const aDate = a.initiatedAt ? new Date(a.initiatedAt).getTime() : 0;
      const bDate = b.initiatedAt ? new Date(b.initiatedAt).getTime() : 0;
      return bDate - aDate;
    });
  }, [subscriptionQuery.data?.invoices]);

  return {
    ...subscriptionQuery,
    transactions,
  };
}
