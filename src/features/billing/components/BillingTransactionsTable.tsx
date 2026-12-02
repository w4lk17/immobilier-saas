'use client';

import Link from 'next/link';
import { ArrowUpRight, ReceiptText } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatDateTime } from '@/lib/dateUtils';
import { formatCurrency } from '@/lib/utils';
import { PaymentTransactionStatus } from '@/types/enums';
import {
  paymentMethodLabels,
  paymentStatusLabels,
} from '../lib/billingLabels';
import { BillingPaymentTransactionRow } from '../types/billing';

const variantByStatus: Record<PaymentTransactionStatus, 'outline' | 'success' | 'warning' | 'destructive'> = {
  PENDING: 'warning',
  PROCESSING: 'warning',
  SUCCESS: 'success',
  FAILED: 'destructive',
  CANCELLED: 'destructive',
  EXPIRED: 'destructive',
  REFUNDED: 'outline',
  PARTIALLY_REFUNDED: 'outline',
};

function toAmount(value: number | string) {
  return Number(value) || 0;
}

export function BillingTransactionsTable({
  transactions,
}: {
  transactions: BillingPaymentTransactionRow[];
}) {
  if (!transactions.length) {
    return (
      <div className="rounded-xl border border-dashed p-8 text-center">
        <ReceiptText className="mx-auto size-8 text-muted-foreground" />
        <div className="mt-3 font-medium">Aucune transaction</div>
        <div className="mt-1 text-sm text-muted-foreground">
          Aucun paiement correspondant aux filtres sélectionnés.
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Référence</TableHead>
            <TableHead>Facture</TableHead>
            <TableHead>Moyen de paiement</TableHead>
            <TableHead>Montant</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Statut</TableHead>
            <TableHead className="w-10" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {transactions.map((transaction) => (
            <TableRow key={transaction.id}>
              <TableCell className="font-medium">
                <div className="max-w-[220px] truncate">{transaction.reference}</div>
              </TableCell>
              <TableCell className="font-medium">
                <Link
                  href={`/settings/billing/invoices/${transaction.invoiceId}`}
                  className="underline-offset-4 hover:underline"
                >
                  {transaction.invoiceNumber}
                </Link>
              </TableCell>
              <TableCell>{paymentMethodLabels[transaction.method] ?? transaction.method}</TableCell>
              <TableCell className="font-medium">
                {formatCurrency(toAmount(transaction.amount))}
              </TableCell>
              <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                {formatDateTime(transaction.initiatedAt)}
              </TableCell>
              <TableCell>
                <Badge variant={variantByStatus[transaction.status] ?? 'outline'}>
                  {paymentStatusLabels[transaction.status] ?? transaction.status}
                </Badge>
              </TableCell>
              <TableCell>
                <Link
                  href={`/settings/billing/transactions/${transaction.id}`}
                  aria-label={`Voir la transaction ${transaction.reference}`}
                  className="inline-flex size-8 items-center justify-center rounded-md hover:bg-muted"
                >
                  <ArrowUpRight className="size-4" />
                </Link>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
