'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { ArrowLeft, CalendarClock, CheckCircle2, Clock3, Download, ExternalLink, FileText, Loader2, ReceiptText, WalletCards } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';
import { formatDate, formatDateTime } from '@/lib/dateUtils';
import { InvoiceStatus, PaymentTransactionStatus } from '@/types/enums';
import { useCurrentSubscription } from '@/features/billing/hooks/useBilling.hooks';
import { BillingInvoicePaymentDialog } from '@/features/billing/components/BillingInvoicePaymentDialog';
import { BillingInvoice, BillingPaymentTransaction } from '@/features/billing/types/billing';
import {
  invoiceStatusLabels,
  invoiceTypeLabels,
  paymentMethodLabels,
  paymentProviderLabels,
  paymentStatusLabels,
} from '@/features/billing/lib/billingLabels';
import { useMemo, useState } from 'react';

const invoiceStatusVariant = {
  PENDING: 'warning',
  PAID: 'success',
  PARTIAL: 'outline',
  OVERDUE: 'destructive',
} as const;

const paymentStatusVariant = {
  PENDING: 'warning',
  PROCESSING: 'warning',
  SUCCESS: 'success',
  FAILED: 'destructive',
  CANCELLED: 'outline',
  EXPIRED: 'destructive',
  REFUNDED: 'outline',
  PARTIALLY_REFUNDED: 'outline',
} as const;

function amount(value: number | string) {
  return typeof value === 'number' ? value : Number(value);
}

export default function BillingInvoiceDetailPage() {
  const params = useParams<{ invoiceId: string }>();
  const router = useRouter();
  const [paymentOpen, setPaymentOpen] = useState(false);
  const parsedId = Number(params?.invoiceId);

  const subscriptionQuery = useCurrentSubscription();
  const invoice = useMemo<BillingInvoice | null>(() => {
    if (!Number.isInteger(parsedId) || parsedId <= 0) return null;
    return subscriptionQuery.data?.invoices?.find((item) => item.id === parsedId) ?? null;
  }, [parsedId, subscriptionQuery.data]);

  if (!Number.isInteger(parsedId) || parsedId <= 0) {
    return <InvoiceErrorCard message="La référence de facture est invalide." />;
  }

  if (subscriptionQuery.isLoading) {
    return (
      <main className="flex min-h-[420px] items-center justify-center p-6">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-5 animate-spin" />
          Chargement de la facture…
        </div>
      </main>
    );
  }

  if (subscriptionQuery.isError) {
    return <InvoiceErrorCard message={subscriptionQuery.error.message} />;
  }

  if (!invoice || invoice.type !== 'SUBSCRIPTION') {
    return <InvoiceErrorCard message="Cette facture d’abonnement est introuvable dans l’historique disponible." />;
  }

  const due = amount(invoice.amountDue);
  const paid = amount(invoice.paidAmount);
  const remaining = Math.max(due - paid, 0);
  const canPay = remaining > 0 && [InvoiceStatus.PENDING, InvoiceStatus.PARTIAL, InvoiceStatus.OVERDUE].includes(invoice.status);

  const printInvoice = () => {
    if (typeof window !== 'undefined') window.print();
  };

  return (
    <main className="min-h-screen bg-muted/20 px-4 py-8 md:px-6">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
          <Button variant="ghost" asChild>
            <Link href="/settings/billing">
              <ArrowLeft className="size-4" />
              Facturation
            </Link>
          </Button>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={printInvoice}>
              <Download className="size-4" />
              Imprimer / PDF
            </Button>
            {canPay && (
              <Button onClick={() => setPaymentOpen(true)}>
                <WalletCards className="size-4" />
                Payer le solde
              </Button>
            )}
          </div>
        </div>

        <Card>
          <CardHeader className="border-b">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <ReceiptText className="size-4" />
                  Facture d’abonnement Hofeti
                </div>
                <CardTitle className="mt-2 text-2xl">{invoice.invoiceNumber}</CardTitle>
                <CardDescription className="mt-1">
                  Émise le {formatDate(invoice.createdAt, 'dd/MM/yyyy')} · Échéance le {formatDate(invoice.dueDate, 'dd/MM/yyyy')}
                </CardDescription>
              </div>
              <Badge variant={invoiceStatusVariant[invoice.status] ?? 'outline'}>
                {invoiceStatusLabels[invoice.status] ?? invoice.status}
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="space-y-6 pt-6">
            <div className="grid gap-4 md:grid-cols-3">
              <SummaryTile label="Montant facturé" value={formatCurrency(due)} icon={<FileText className="size-4" />} />
              <SummaryTile label="Déjà payé" value={formatCurrency(paid)} icon={<CheckCircle2 className="size-4" />} />
              <SummaryTile label="Solde restant" value={formatCurrency(remaining)} icon={<WalletCards className="size-4" />} emphasis />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Card className="shadow-none">
                <CardHeader>
                  <CardTitle className="text-base">Informations de facturation</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <InfoRow label="Type" value={invoiceTypeLabels[invoice.type] ?? invoice.type} />
                  <InfoRow label="Créée le" value={formatDateTime(invoice.createdAt)} />
                  <InfoRow label="Échéance" value={formatDateTime(invoice.dueDate)} />
                  <InfoRow label="Payée le" value={invoice.paidDate ? formatDateTime(invoice.paidDate) : '—'} />
                </CardContent>
              </Card>

              <Card className="shadow-none">
                <CardHeader>
                  <CardTitle className="text-base">Abonnement rattaché</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-start gap-3 rounded-lg border p-4 text-sm">
                    <CalendarClock className="mt-0.5 size-5 text-muted-foreground" />
                    <div className="min-w-0">
                      <div className="font-medium">
                        {subscriptionQuery.data?.planPrice?.plan?.name ?? 'Abonnement Hofeti'}
                      </div>
                      <div className="mt-1 text-muted-foreground">
                        Période actuelle : {formatDate(subscriptionQuery.data?.currentPeriodStart, 'dd/MM/yyyy')} → {formatDate(subscriptionQuery.data?.currentPeriodEnd, 'dd/MM/yyyy')}
                      </div>
                      <div className="mt-1 text-xs text-muted-foreground">
                        La période affichée correspond à l’abonnement actuellement rattaché à votre organisation.
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <section className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-semibold">Transactions de paiement</h2>
                  <p className="text-sm text-muted-foreground">Toutes les tentatives enregistrées pour cette facture.</p>
                </div>
              </div>

              {(invoice.transactions ?? []).length === 0 ? (
                <div className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">
                  Aucune transaction n’est encore associée à cette facture.
                </div>
              ) : (
                <div className="space-y-3">
                  {(invoice.transactions ?? []).map((transaction) => (
                    <TransactionRow key={transaction.id} transaction={transaction} onOpen={() => router.push(`/settings/billing/transactions/${transaction.id}`)} />
                  ))}
                </div>
              )}
            </section>

            {canPay && (
              <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
                <Clock3 className="mt-0.5 size-5 shrink-0" />
                <div>
                  <div className="font-semibold">Cette facture présente encore un solde</div>
                  <div className="mt-1">Vous pouvez lancer une nouvelle tentative de paiement du montant restant.</div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {paymentOpen && (
          <BillingInvoicePaymentDialog
            open={paymentOpen}
            onOpenChange={setPaymentOpen}
            invoice={invoice}
          />
        )}
      </div>
    </main>
  );
}

function SummaryTile({ label, value, icon, emphasis = false }: { label: string; value: string; icon: ReactNode; emphasis?: boolean }) {
  return (
    <div className={`rounded-xl border p-4 ${emphasis ? 'bg-primary/5' : 'bg-background'}`}>
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        {icon}
        {label}
      </div>
      <div className="mt-2 text-2xl font-bold">{value}</div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b pb-2 last:border-0 last:pb-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right font-medium">{value}</span>
    </div>
  );
}

function TransactionRow({ transaction, onOpen }: { transaction: BillingPaymentTransaction; onOpen: () => void }) {
  return (
    <div className="flex flex-col gap-4 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium">Transaction #{transaction.id}</span>
          <Badge variant={paymentStatusVariant[transaction.status] ?? 'outline'}>
            {paymentStatusLabels[transaction.status] ?? transaction.status}
          </Badge>
        </div>
        <div className="mt-1 truncate text-sm text-muted-foreground">{transaction.reference}</div>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span>{formatCurrency(amount(transaction.amount))}</span>
          <span>{paymentMethodLabels[transaction.method] ?? transaction.method}</span>
          <span>{paymentProviderLabels[transaction.provider] ?? transaction.provider}</span>
          {transaction.initiatedAt && <span>{formatDateTime(transaction.initiatedAt)}</span>}
        </div>
      </div>
      <Button variant="outline" size="sm" onClick={onOpen}>
        <ExternalLink className="size-4" />
        Voir la transaction
      </Button>
    </div>
  );
}

function InvoiceErrorCard({ message }: { message: string }) {
  return (
    <main className="flex min-h-[420px] items-center justify-center p-6">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>Facture introuvable</CardTitle>
          <CardDescription>{message}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild>
            <Link href="/settings/billing">
              <ArrowLeft className="size-4" />
              Retour à la facturation
            </Link>
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
