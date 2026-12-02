'use client';

import Link from 'next/link';
import {
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  Clock3,
  CreditCard,
  FileText,
  Hash,
  ReceiptText,
  WalletCards,
  XCircle,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/dateUtils';
import { formatCurrency } from '@/lib/utils';
import {
  invoiceStatusLabels,
  invoiceTypeLabels,
  paymentMethodLabels,
  paymentStatusLabels,
} from '../lib/billingLabels';
import {
  BillingInvoice,
  BillingPaymentTransaction,
} from '../types/billing';

function amount(value: number | string) {
  return typeof value === 'number' ? value : Number(value);
}

const invoiceStatusVariant = {
  PENDING: 'warning',
  PAID: 'success',
  PARTIAL: 'outline',
  OVERDUE: 'destructive',
  CANCELLED: 'secondary',
} as const;

function transactionStatusIcon(status: BillingPaymentTransaction['status']) {
  switch (status) {
    case 'SUCCESS':
      return <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" />;
    case 'FAILED':
    case 'CANCELLED':
    case 'EXPIRED':
      return <XCircle className="size-4 text-destructive" />;
    case 'PROCESSING':
      return <Clock3 className="size-4 text-blue-600 dark:text-blue-400" />;
    default:
      return <Clock3 className="size-4 text-amber-600 dark:text-amber-400" />;
  }
}

function formatTransactionDate(value?: string | null) {
  if (!value) return '—';
  return formatDate(value, 'dd/MM/yyyy HH:mm');
}

export function BillingInvoiceDetail({ invoice }: { invoice: BillingInvoice }) {
  const dueAmount = amount(invoice.amountDue);
  const paidAmount = amount(invoice.paidAmount);
  const remainingAmount = Math.max(0, dueAmount - paidAmount);
  const isSubscriptionInvoice = invoice.type === 'SUBSCRIPTION';
  const transactions = invoice.transactions ?? [];

  return (
    <div className="space-y-6">
      <div className={`grid gap-4 ${isSubscriptionInvoice ? 'md:max-w-sm md:grid-cols-1' : 'md:grid-cols-3'}`}>
        <Card>
          <CardContent className="flex items-center gap-3 p-5">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <ReceiptText className="size-5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs uppercase tracking-wide text-muted-foreground">
                {isSubscriptionInvoice ? 'Montant de l’abonnement' : 'Total'}
              </div>
              <div className="truncate text-lg font-semibold">{formatCurrency(dueAmount)}</div>
            </div>
          </CardContent>
        </Card>

        {!isSubscriptionInvoice && (
          <>
            <Card>
              <CardContent className="flex items-center gap-3 p-5">
                <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <WalletCards className="size-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs uppercase tracking-wide text-muted-foreground">Déjà réglé</div>
                  <div className="truncate text-lg font-semibold">{formatCurrency(paidAmount)}</div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center gap-3 p-5">
                <div className="flex size-10 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
                  <CreditCard className="size-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs uppercase tracking-wide text-muted-foreground">Reste à payer</div>
                  <div className="truncate text-lg font-semibold">{formatCurrency(remainingAmount)}</div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <Card>
        <CardHeader className="gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-xl">
              <FileText className="size-5" />
              {invoice.invoiceNumber}
            </CardTitle>
            <CardDescription className="mt-1">
              {invoiceTypeLabels[invoice.type] ?? invoice.type}
            </CardDescription>
          </div>
          <Badge variant={invoiceStatusVariant[invoice.status] ?? 'outline'}>
            {invoiceStatusLabels[invoice.status] ?? invoice.status}
          </Badge>
        </CardHeader>

        <CardContent>
          <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-muted-foreground">
                <Hash className="size-3.5" />
                Référence
              </div>
              <div className="mt-1 font-medium">{invoice.invoiceNumber}</div>
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-muted-foreground">
                <CalendarClock className="size-3.5" />
                Émise le
              </div>
              <div className="mt-1 font-medium">{formatDate(invoice.createdAt, 'dd/MM/yyyy')}</div>
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-muted-foreground">
                <CalendarClock className="size-3.5" />
                Échéance
              </div>
              <div className="mt-1 font-medium">{formatDate(invoice.dueDate, 'dd/MM/yyyy')}</div>
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-muted-foreground">
                <CheckCircle2 className="size-3.5" />
                Payée le
              </div>
              <div className="mt-1 font-medium">
                {invoice.paidDate ? formatDate(invoice.paidDate, 'dd/MM/yyyy HH:mm') : '—'}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Transactions de paiement</CardTitle>
          <CardDescription>
            Les paiements enregistrés pour cette facture d’abonnement.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
              Aucune transaction de paiement n’est encore associée à cette facture.
            </div>
          ) : (
            <div className="space-y-3">
              {transactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex flex-col gap-4 rounded-xl border p-4 md:flex-row md:items-center md:justify-between"
                >
                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="flex items-center gap-2 font-medium">
                        {transactionStatusIcon(transaction.status)}
                        {transaction.reference}
                      </div>
                      <Badge variant="outline">
                        {paymentStatusLabels[transaction.status] ?? transaction.status}
                      </Badge>
                    </div>
                    <div className="grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
                      <span>{formatCurrency(amount(transaction.amount))}</span>
                      <span>{paymentMethodLabels[transaction.method] ?? transaction.method}</span>
                    </div>
                    <div className="break-all text-xs text-muted-foreground">
                      {formatTransactionDate(transaction.initiatedAt)}
                    </div>
                  </div>

                  <Button variant="outline" asChild className="shrink-0">
                    <Link href={`/billing/payment/${transaction.id}`}>
                      Voir le paiement
                      <ArrowUpRight className="size-4" />
                    </Link>
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
