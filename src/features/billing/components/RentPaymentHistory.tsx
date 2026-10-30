'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, History, Search, Wallet } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDateTime } from '@/lib/dateUtils';
import { formatCurrency } from '@/lib/utils';
import { InvoiceStatus, PaymentTransactionStatus } from '@/types/enums';
import type { InvoiceWithRelations } from '@/types';
import type { BillingInvoice } from '../types/billing';
import { BillingInvoicePaymentDialog } from './BillingInvoicePaymentDialog';
import { getRentPeriodInfo } from '../lib/rentPeriod';
import { invoiceStatusLabels, paymentMethodLabels, paymentStatusLabels } from '../lib/billingLabels';

const transactionVariant: Record<PaymentTransactionStatus, 'outline' | 'success' | 'warning' | 'destructive'> = {
  [PaymentTransactionStatus.PENDING]: 'warning',
  [PaymentTransactionStatus.PROCESSING]: 'warning',
  [PaymentTransactionStatus.SUCCESS]: 'success',
  [PaymentTransactionStatus.FAILED]: 'destructive',
  [PaymentTransactionStatus.CANCELLED]: 'destructive',
  [PaymentTransactionStatus.EXPIRED]: 'destructive',
  [PaymentTransactionStatus.REFUNDED]: 'outline',
  [PaymentTransactionStatus.PARTIALLY_REFUNDED]: 'outline',
};

function money(value: number | string) {
  return Number(value) || 0;
}

function toBillingInvoice(invoice: InvoiceWithRelations): BillingInvoice {
  return {
    id: invoice.id,
    invoiceNumber: invoice.invoiceNumber,
    contractId: invoice.contractId,
    tenantId: invoice.tenantId,
    subscriptionId: invoice.subscriptionId,
    amountDue: invoice.amountDue,
    paidAmount: invoice.paidAmount,
    type: invoice.type,
    status: invoice.status,
    dueDate: String(invoice.dueDate),
    paidDate: invoice.paidDate ? String(invoice.paidDate) : null,
    organizationId: invoice.organizationId,
    createdAt: String(invoice.createdAt),
    updatedAt: String(invoice.updatedAt),
    lines: invoice.lines?.map((line) => ({
      id: line.id,
      description: line.description,
      periodStart: line.periodStart ? String(line.periodStart) : null,
      periodEnd: line.periodEnd ? String(line.periodEnd) : null,
    })),
  };
}

export function RentPaymentHistory({
  invoices,
  title,
  description,
  canPay = false,
  emptyMessage = 'Aucun paiement à afficher.',
  showRentPeriod = false,
}: {
  invoices: InvoiceWithRelations[];
  title: string;
  description: string;
  canPay?: boolean;
  emptyMessage?: string;
  showRentPeriod?: boolean;
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | PaymentTransactionStatus>('ALL');
  const [paymentInvoice, setPaymentInvoice] = useState<InvoiceWithRelations | null>(null);

  const rentInvoices = useMemo(
    () => invoices.filter((invoice) => invoice.type === 'RENT'),
    [invoices],
  );

  const unpaidInvoices = useMemo(
    () => rentInvoices.filter(
      (invoice) => invoice.status !== InvoiceStatus.PAID && money(invoice.amountDue) > money(invoice.paidAmount),
    ),
    [rentInvoices],
  );

  const transactions = useMemo(() => {
    const rows = rentInvoices.flatMap((invoice) =>
      (invoice.transactions ?? []).map((transaction) => ({ invoice, transaction })),
    );

    const query = search.trim().toLowerCase();
    return rows
      .filter(({ invoice, transaction }) => {
        if (statusFilter !== 'ALL' && transaction.status !== statusFilter) return false;
        if (!query) return true;
        return [
          invoice.invoiceNumber,
          transaction.reference,
          transaction.provider,
          transaction.method,
        ].some((value) => String(value).toLowerCase().includes(query));
      })
      .sort((a, b) => {
        const aTime = new Date(a.transaction.completedAt ?? a.transaction.initiatedAt).getTime();
        const bTime = new Date(b.transaction.completedAt ?? b.transaction.initiatedAt).getTime();
        return bTime - aTime;
      });
  }, [rentInvoices, search, statusFilter]);

  return (
    <div className="min-w-0 space-y-6">
      {canPay && unpaidInvoices.length > 0 && (
        <Card className="min-w-0 overflow-hidden border-primary/20 bg-primary/5">
          <CardContent className="p-4 sm:p-5">
            <div className="flex min-w-0 flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0">
                <p className="font-medium">
                  {unpaidInvoices.length === 1
                    ? 'Une facture de loyer reste à régler'
                    : `${unpaidInvoices.length} factures de loyer restent à régler`}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Sélectionnez la facture concernée pour démarrer le paiement sécurisé.
                </p>
              </div>
              <div className="grid min-w-0 gap-2 sm:grid-cols-2 xl:grid-cols-3 lg:shrink-0 lg:max-w-[min(100%,48rem)]">
                {unpaidInvoices.slice(0, 3).map((invoice) => {
                  const period = getRentPeriodInfo(toBillingInvoice(invoice));
                  const remainingAmount = Math.max(money(invoice.amountDue) - money(invoice.paidAmount), 0);
                  return (
                    <div key={invoice.id} className="flex min-w-0 flex-col justify-between gap-3 rounded-lg border bg-background/90 p-3">
                      <div className="min-w-0 space-y-1">
                        <p className="break-words text-sm font-semibold">
                          Loyer de {period?.label ?? 'période non renseignée'}
                        </p>
                        {period?.inferred && (
                          <p className="text-xs text-muted-foreground">Mois estimé d’après l’échéance</p>
                        )}
                        <p className="text-sm text-muted-foreground">
                          Reste à payer : <span className="font-medium text-foreground">{formatCurrency(remainingAmount)}</span>
                        </p>
                      </div>
                      <Button size="sm" className="w-full" onClick={() => setPaymentInvoice(invoice)}>
                        <Wallet className="size-4" />
                        Payer cette facture
                      </Button>
                    </div>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="min-w-0 overflow-hidden">
        <CardHeader className="gap-4 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            <CardTitle>{title}</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          </div>
        </CardHeader>

        <CardContent className="min-w-0 space-y-4">
          <div className="grid min-w-0 gap-2 md:grid-cols-[minmax(0,1fr)_12rem]">
            <div className="relative min-w-0">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Rechercher une référence, facture…"
                className="pl-9"
              />
            </div>
            <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as 'ALL' | PaymentTransactionStatus)}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Tous les statuts" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tous les statuts</SelectItem>
                {Object.values(PaymentTransactionStatus).map((status) => (
                  <SelectItem key={status} value={status}>
                    {paymentStatusLabels[status] ?? status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {transactions.length === 0 ? (
            <div className="rounded-xl border border-dashed p-8 text-center sm:p-10">
              <History className="mx-auto size-8 text-muted-foreground" />
              <p className="mt-3 font-medium">{emptyMessage}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Les transactions de loyer apparaîtront ici après leur création.
              </p>
            </div>
          ) : (
            <>
              <div className="hidden min-w-0 overflow-x-auto rounded-xl border lg:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Référence</TableHead>
                      {showRentPeriod && <TableHead>Mois du loyer</TableHead>}
                      <TableHead>Facture</TableHead>
                      <TableHead>Moyen</TableHead>
                      <TableHead>Montant</TableHead>
                      <TableHead>Date de paiement</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead className="w-28" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transactions.map(({ invoice, transaction }) => {
                      const rentPeriod = showRentPeriod ? getRentPeriodInfo(toBillingInvoice(invoice)) : null;
                      return (
                        <TableRow key={transaction.id}>
                          <TableCell className="max-w-56 break-all font-medium">{transaction.reference}</TableCell>
                          {showRentPeriod && (
                            <TableCell className="min-w-36">
                              <div className="font-medium">{rentPeriod?.label ?? 'Période non renseignée'}</div>
                              {rentPeriod?.inferred && (
                                <span className="text-xs text-muted-foreground">Mois estimé d’après l’échéance</span>
                              )}
                            </TableCell>
                          )}
                          <TableCell className="max-w-52 break-all">{invoice.invoiceNumber}</TableCell>
                          <TableCell className="whitespace-nowrap">{paymentMethodLabels[transaction.method] ?? transaction.method}</TableCell>
                          <TableCell className="whitespace-nowrap font-medium">{formatCurrency(money(transaction.amount))}</TableCell>
                          <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                            {formatDateTime(transaction.completedAt ?? transaction.initiatedAt)}
                          </TableCell>
                          <TableCell>
                            <Badge variant={transactionVariant[transaction.status]}>
                              {paymentStatusLabels[transaction.status] ?? transaction.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex justify-end">
                              <Button variant="outline" size="sm" asChild>
                                <Link href={`/billing/payment/${transaction.id}`}>
                                  <ArrowUpRight className="size-4" />
                                  Détails
                                </Link>
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              <div className="grid gap-3 lg:hidden">
                {transactions.map(({ invoice, transaction }) => {
                  const rentPeriod = showRentPeriod ? getRentPeriodInfo(toBillingInvoice(invoice)) : null;
                  return (
                    <div key={transaction.id} className="min-w-0 rounded-xl border p-4">
                      <div className="flex min-w-0 items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="break-all font-medium">{transaction.reference}</p>
                          {showRentPeriod && (
                            <p className="mt-1 text-sm font-medium">
                              Loyer de {rentPeriod?.label ?? 'période non renseignée'}
                              {rentPeriod?.inferred && (
                                <span className="ml-1 text-xs font-normal text-muted-foreground">(estimé)</span>
                              )}
                            </p>
                          )}
                          <p className="mt-1 break-all text-sm text-muted-foreground">Facture {invoice.invoiceNumber}</p>
                        </div>
                        <Badge className="shrink-0" variant={transactionVariant[transaction.status]}>
                          {paymentStatusLabels[transaction.status] ?? transaction.status}
                        </Badge>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                        <div className="min-w-0">
                          <p className="text-xs text-muted-foreground">Montant</p>
                          <p className="mt-1 font-semibold">{formatCurrency(money(transaction.amount))}</p>
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs text-muted-foreground">Moyen</p>
                          <p className="mt-1 truncate">{paymentMethodLabels[transaction.method] ?? transaction.method}</p>
                        </div>
                        <div className="col-span-2 min-w-0">
                          <p className="text-xs text-muted-foreground">Date de paiement</p>
                          <p className="mt-1 text-sm text-muted-foreground">
                            {formatDateTime(transaction.completedAt ?? transaction.initiatedAt)}
                          </p>
                        </div>
                      </div>

                      <Button variant="outline" size="sm" className="mt-4 w-full" asChild>
                        <Link href={`/billing/payment/${transaction.id}`}>
                          <ArrowUpRight className="size-4" />
                          Voir les détails
                        </Link>
                      </Button>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {paymentInvoice && (
        <BillingInvoicePaymentDialog
          open={Boolean(paymentInvoice)}
          onOpenChange={(open) => !open && setPaymentInvoice(null)}
          invoice={toBillingInvoice(paymentInvoice)}
        />
      )}
    </div>
  );
}
