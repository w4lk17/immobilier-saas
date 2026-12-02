import { PaymentMethodType, PaymentTransactionStatus } from '@/types/enums';
import { BillingPaymentTransactionRow } from '../types/billing';
import type {
  TransactionMethodFilter,
  TransactionStatusFilter,
} from '../components/BillingTransactionFilters';

export function filterBillingTransactions(
  transactions: BillingPaymentTransactionRow[],
  filters: {
    search: string;
    status: TransactionStatusFilter;
    method: TransactionMethodFilter;
  },
) {
  const search = filters.search.trim().toLowerCase();

  return transactions.filter((transaction) => {
    const matchesSearch =
      !search ||
      transaction.reference.toLowerCase().includes(search) ||
      transaction.invoiceNumber.toLowerCase().includes(search) ||
      String(transaction.id).includes(search) ||
      String(transaction.invoiceId).includes(search);

    const matchesStatus =
      filters.status === 'ALL' || transaction.status === (filters.status as PaymentTransactionStatus);

    const matchesMethod =
      filters.method === 'ALL' || transaction.method === (filters.method as PaymentMethodType);

    return matchesSearch && matchesStatus && matchesMethod;
  });
}

export function paginateTransactions<T>(items: T[], page: number, pageSize: number) {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(page, 1), totalPages);
  const start = (safePage - 1) * pageSize;

  return {
    page: safePage,
    total,
    totalPages,
    items: items.slice(start, start + pageSize),
  };
}
