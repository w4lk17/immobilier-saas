'use client';

import Link from 'next/link';
import { AlertCircle, ArrowLeft, CheckCircle2, Clock3, ExternalLink, Loader2, RefreshCw, XCircle } from 'lucide-react';
import { useMemo } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDateTime } from '@/lib/dateUtils';
import { formatCurrency } from '@/lib/utils';
import { PaymentProvider, PaymentTransactionStatus } from '@/types/enums';
import { invoiceStatusLabels, paymentMethodLabels, paymentProviderLabels, paymentStatusLabels } from '@/features/billing/lib/billingLabels';
import { getRentPeriodInfo } from '@/features/billing/lib/rentPeriod';
import { usePaymentTransaction, useVerifyPaymentTransaction } from '@/features/billing/hooks/useBilling.hooks';
import { useParams } from 'next/navigation';
import { useAuth } from '@/features/auth/hooks/useAuth';

function statusVariant(status: PaymentTransactionStatus) {
  if (status === PaymentTransactionStatus.SUCCESS) return 'success' as const;
  if ([PaymentTransactionStatus.FAILED, PaymentTransactionStatus.EXPIRED, PaymentTransactionStatus.CANCELLED].includes(status)) {
    return 'destructive' as const;
  }
  return 'warning' as const;
}

export default function BillingTransactionDetailPage() {
  const params = useParams<{ transactionId: string }>();
  const { user } = useAuth();
  const transactionId = useMemo(() => {
    const raw = params?.transactionId;
    const value = Number(Array.isArray(raw) ? raw[0] : raw);
    return Number.isInteger(value) && value > 0 ? value : null;
  }, [params?.transactionId]);

  const query = usePaymentTransaction(transactionId);
  const verify = useVerifyPaymentTransaction();
  const transaction = query.data;

  // Le détail peut être ouvert depuis les historiques de loyer ou de SaaS.
  // Le lien de retour doit respecter à la fois le type de facture et le rôle.
  const rentPaymentsHref =
    user?.role === 'ADMIN' ? '/admin/payments'
      : user?.role === 'OWNER' ? '/owner-portal/my-payments'
        : user?.role === 'MANAGER' ? '/manager/payments'
          : user?.role === 'TENANT' ? '/tenant-portal/my-payments'
            : '/settings/billing/transactions';
  const fallbackHistoryHref = user?.role === 'OWNER'
    ? '/owner-portal/my-payments'
    : user?.role === 'ADMIN'
      ? '/admin/payments'
      : '/settings/billing/transactions';
  const historyHref = transaction?.invoice?.type === 'RENT'
    ? rentPaymentsHref
    : '/settings/billing/transactions';

  if (transactionId === null) {
    return (
      <div className="flex min-h-[420px] items-center justify-center p-6">
        <Card className="w-full max-w-lg">
          <CardHeader>
            <CardTitle>Transaction invalide</CardTitle>
            <CardDescription>La référence fournie n’est pas valide.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href={fallbackHistoryHref}>Retour à l’historique</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (query.isLoading) {
    return (
      <div className="flex min-h-[420px] items-center justify-center">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-5 animate-spin" />
          Chargement de la transaction…
        </div>
      </div>
    );
  }

  if (query.isError || !transaction) {
    return (
      <div className="w-full min-w-0 max-w-full space-y-6 overflow-x-clip p-4 md:p-6">
        <Button variant="ghost" asChild className="-ml-3">
          <Link href={fallbackHistoryHref}>
            <ArrowLeft className="size-4" />
            Historique des paiements
          </Link>
        </Button>
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertTitle>Transaction introuvable</AlertTitle>
          <AlertDescription>{query.error?.message || 'La transaction demandée est introuvable.'}</AlertDescription>
        </Alert>
      </div>
    );
  }

  const rentPeriod = getRentPeriodInfo(transaction.invoice);
  const isPending = transaction.status === PaymentTransactionStatus.PENDING || transaction.status === PaymentTransactionStatus.PROCESSING;
  const isTerminal = !isPending;

  const verifyNow = async () => {
    await verify.mutateAsync(transaction.id);
    await query.refetch();
  };

  return (
    <div className="w-full min-w-0 max-w-full space-y-6 overflow-x-clip p-4 md:p-6">
      <Button variant="ghost" asChild className="-ml-3">
        <Link href={historyHref}>
          <ArrowLeft className="size-4" />
          {transaction?.invoice?.type === 'RENT' ? 'Historique des paiements de loyer' : 'Historique des paiements'}
        </Link>
      </Button>

      <PageHeader
        title="Détail de la transaction"
        description={<><span className="break-all">{transaction.reference}</span> · transaction #{transaction.id}</>}
      />

      <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)]">
        <Card className="min-w-0">
          <CardHeader>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <CardTitle className="text-2xl">{formatCurrency(Number(transaction.amount))}</CardTitle>
                <CardDescription className="mt-1">Montant exprimé en francs CFA.</CardDescription>
              </div>
              <Badge variant={statusVariant(transaction.status)}>
                {paymentStatusLabels[transaction.status] ?? transaction.status}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="min-w-0 space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <Info label="Facture" value={transaction.invoice.invoiceNumber} />
              {transaction.invoice.receiptNumber && (
                <Info label="Référence quittance" value={transaction.invoice.receiptNumber} />
              )}
              <Info label="Montant facture" value={formatCurrency(Number(transaction.invoice.amountDue))} />
              <Info label="Moyen de paiement" value={paymentMethodLabels[transaction.method] ?? transaction.method} />
              <Info label="Provider" value={paymentProviderLabels[transaction.provider] ?? transaction.provider} />
              <Info label="Initiée le" value={formatDateTime(transaction.initiatedAt)} />
              <Info label="Mise à jour" value={formatDateTime(transaction.updatedAt)} />
              <Info label="Référence provider" value={transaction.providerRef || '—'} />
              <Info label="Code d’échec" value={transaction.failureCode || '—'} />
            </div>

            {transaction.failureMessage && (
              <Alert variant="destructive">
                <XCircle className="size-4" />
                <AlertTitle>Motif</AlertTitle>
                <AlertDescription>{transaction.failureMessage}</AlertDescription>
              </Alert>
            )}

            {transaction.status === PaymentTransactionStatus.SUCCESS && (
              <div className="flex gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-200">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0" />
                <div>
                  <div className="font-semibold">Paiement confirmé</div>
                  <div className="mt-1">La transaction a été enregistrée comme réussie.</div>
                  {transaction.completedAt && <div className="mt-2 text-xs opacity-80">Confirmé le {formatDateTime(transaction.completedAt)}</div>}
                </div>
              </div>
            )}

            {isPending && (
              <div className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
                <Clock3 className="mt-0.5 size-5 shrink-0" />
                <div>
                  <div className="font-semibold">Paiement en cours</div>
                  <div className="mt-1">La transaction peut encore évoluer vers un statut final.</div>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              {isPending && (
                <Button variant="outline" onClick={verifyNow} disabled={verify.isPending}>
                  {verify.isPending ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}
                  Vérifier le statut
                </Button>
              )}
              {isPending && transaction.checkoutUrl && transaction.provider !== PaymentProvider.MOCK && (
                <Button asChild variant="outline">
                  <a href={transaction.checkoutUrl} target="_blank" rel="noreferrer">
                    <ExternalLink className="size-4" />
                    Ouvrir le paiement
                  </a>
                </Button>
              )}
              {isTerminal && (
                <Button asChild variant="outline">
                  <Link href={historyHref}>Retour à l’historique</Link>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Facture associée</CardTitle>
            <CardDescription>Relation entre la facture et cette transaction.</CardDescription>
          </CardHeader>
          <CardContent className="min-w-0 space-y-4">
            {transaction.invoice.type === 'RENT' && (
              <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
                <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Mois du loyer</div>
                <div className="mt-1 break-words text-lg font-semibold">{rentPeriod?.label ?? 'Non renseigné'}</div>
                {rentPeriod?.inferred && (
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    Mois déduit de la date d’échéance, car cette facture ne contient pas de période de loyer enregistrée explicitement.
                  </p>
                )}
              </div>
            )}
            <Info label="Numéro" value={transaction.invoice.invoiceNumber} />
            <Info label="Statut facture" value={invoiceStatusLabels[transaction.invoice.status] ?? transaction.invoice.status} />
            <Info label="Montant dû" value={formatCurrency(Number(transaction.invoice.amountDue))} />
            <Info label="Déjà payé" value={formatCurrency(Number(transaction.invoice.paidAmount))} />
            <Info label="Date d’échéance" value={formatDateTime(transaction.invoice.dueDate)} />
            <Button asChild variant="outline" className="w-full">
              <Link href={`/settings/billing/invoices/${transaction.invoiceId}`}>
                Voir la facture
              </Link>
            </Button>
            {transaction.destinationAccount && (
              <div className="rounded-lg border p-4">
                <div className="text-xs uppercase tracking-wide text-muted-foreground">Compte de destination</div>
                <div className="mt-1 font-medium">{transaction.destinationAccount.accountName || transaction.destinationAccount.bankName || transaction.destinationAccount.type}</div>
                {transaction.destinationAccount.phoneNumber && <div className="mt-1 text-sm text-muted-foreground">{transaction.destinationAccount.phoneNumber}</div>}
                {transaction.destinationAccount.accountNumber && <div className="mt-1 text-sm text-muted-foreground">{transaction.destinationAccount.accountNumber}</div>}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border p-4">
      <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="mt-1 break-words font-medium">{value}</div>
    </div>
  );
}

