'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useMemo } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock3,
  ExternalLink,
  Loader2,
  LogIn,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/utils';
import { PaymentTransactionStatus, PaymentProvider } from '@/types/enums';
import {
  invoiceStatusLabels,
  paymentMethodLabels,
  paymentProviderLabels,
  paymentStatusLabels,
} from '@/features/billing/lib/billingLabels';
import {
  usePaymentTransaction,
  useSimulateMockPaymentSuccess,
  useVerifyPaymentTransaction,
} from '@/features/billing/hooks/useBilling.hooks';

function statusClass(status: PaymentTransactionStatus) {
  switch (status) {
    case PaymentTransactionStatus.SUCCESS:
      return 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300';
    case PaymentTransactionStatus.FAILED:
    case PaymentTransactionStatus.EXPIRED:
    case PaymentTransactionStatus.CANCELLED:
      return 'border-destructive/30 bg-destructive/5 text-destructive';
    case PaymentTransactionStatus.PROCESSING:
      return 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-300';
    default:
      return 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300';
  }
}

function formatDate(value?: string | null) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

export default function BillingPaymentStatusPage() {
  const params = useParams<{ transactionId: string }>();
  const router = useRouter();
  const { user, isLoading: isAuthLoading } = useAuth();
  const transactionId = useMemo(() => {
    const raw = params?.transactionId;
    const parsed = Number(Array.isArray(raw) ? raw[0] : raw);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
  }, [params?.transactionId]);

  const payment = usePaymentTransaction(transactionId);
  const verify = useVerifyPaymentTransaction();
  const mockSuccess = useSimulateMockPaymentSuccess();

  const transaction = payment.data;
  const defaultBackHref =
    user?.role === 'TENANT'
      ? '/tenant-portal/my-payments'
      : user?.role === 'OWNER'
        ? '/owner-portal/my-payments'
        : user?.role === 'MANAGER'
          ? '/manager/payments'
          : user?.role === 'ADMIN'
            ? '/admin/payments'
            : '/settings/billing';
  const isPending =
    transaction?.status === PaymentTransactionStatus.PENDING ||
    transaction?.status === PaymentTransactionStatus.PROCESSING;
  const isTerminal = Boolean(transaction && !isPending);


  if (transactionId === null) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <Card className="w-full max-w-lg">
          <CardHeader>
            <CardTitle>Transaction invalide</CardTitle>
            <CardDescription>La référence de paiement fournie n’est pas valide.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href={defaultBackHref}>Retour</Link>
            </Button>
          </CardContent>
        </Card>
      </main>
    );
  }

  if (payment.isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <Loader2 className="size-5 animate-spin" />
          Chargement du paiement…
        </div>
      </main>
    );
  }

  if (payment.isError || !transaction) {
    const sessionExpired = !isAuthLoading && !user;
    const returnTo = transactionId ? `/billing/payment/${transactionId}` : '/settings/billing';
    const loginHref = `/login?next=${encodeURIComponent(returnTo)}`;

    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <Card className="w-full max-w-lg">
          <CardHeader>
            <CardTitle>{sessionExpired ? 'Votre session a expiré' : 'Impossible de retrouver le paiement'}</CardTitle>
            <CardDescription>
              {sessionExpired
                ? 'Reconnectez-vous à Hofeti pour consulter cette transaction et reprendre le paiement. Vous serez ensuite redirigé vers cette page.'
                : payment.error?.message || 'La transaction demandée est introuvable.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {sessionExpired ? (
              <Button asChild>
                <Link href={loginHref}>
                  <LogIn className="size-4" />
                  Se reconnecter et reprendre le paiement
                </Link>
              </Button>
            ) : (
              <>
                <Button onClick={() => payment.refetch()}>
                  <RefreshCw className="size-4" />
                  Réessayer
                </Button>
                <Button asChild variant="outline">
                  <Link href={defaultBackHref}>Retour</Link>
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </main>
    );
  }

  const amount = Number(transaction.amount);
  const invoice = transaction.invoice;
  const status = transaction.status;
  const isSubscription = invoice.type === 'SUBSCRIPTION';
  const canSimulateMock = user?.role === 'ADMIN' || user?.role === 'OWNER' || user?.role === 'SUPER_ADMIN';
  const backHref = isSubscription ? '/settings/billing' : defaultBackHref;

  const verifyNow = async () => {
    await verify.mutateAsync(transaction.id);
    await payment.refetch();
  };

  const simulateMockSuccess = async () => {
    await mockSuccess.mutateAsync(transaction.id);
    await payment.refetch();
  };

  return (
    <main className="min-h-screen bg-muted/30 px-4 py-8 md:px-6">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
        <div className="flex items-center justify-between gap-3">
          <Button variant="ghost" asChild>
            <Link href={backHref}>
              <ArrowLeft className="size-4" />
              {isSubscription ? 'Facturation' : 'Paiements de loyer'}
            </Link>
          </Button>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="size-4" />
            Paiement sécurisé par Hofeti
          </div>
        </div>

        <Card>
          <CardHeader className="items-center text-center pb-3">
            <div
              className={`flex size-16 items-center justify-center rounded-full border ${statusClass(status)}`}
            >
              {status === PaymentTransactionStatus.SUCCESS && <CheckCircle2 className="size-8" />}
              {(status === PaymentTransactionStatus.FAILED ||
                status === PaymentTransactionStatus.EXPIRED ||
                status === PaymentTransactionStatus.CANCELLED) && <XCircle className="size-8" />}
              {isPending && <Clock3 className="size-8" />}
            </div>
            <CardTitle className="text-2xl">{paymentStatusLabels[status]}</CardTitle>
            <CardDescription>
              Transaction #{transaction.id} · {transaction.reference}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="rounded-xl border bg-background p-5">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="text-sm text-muted-foreground">Montant à payer</div>
                  <div className="mt-1 text-3xl font-bold">{formatCurrency(amount)}</div>
                </div>
                <div className="flex flex-wrap gap-2 sm:justify-end">
                  <Badge variant="outline">{paymentMethodLabels[transaction.method]}</Badge>
                  <Badge variant="outline">{paymentProviderLabels[transaction.provider]}</Badge>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border p-4">
                <div className="text-xs uppercase tracking-wide text-muted-foreground">Facture</div>
                <div className="mt-1 font-medium">{invoice.invoiceNumber}</div>
                <div className="mt-1 text-sm text-muted-foreground">
                  {formatCurrency(Number(invoice.amountDue))} · {invoiceStatusLabels[invoice.status] ?? invoice.status}
                </div>
              </div>
              <div className="rounded-lg border p-4">
                <div className="text-xs uppercase tracking-wide text-muted-foreground">Créé le</div>
                <div className="mt-1 font-medium">{formatDate(transaction.initiatedAt)}</div>
                <div className="mt-1 text-sm text-muted-foreground">
                  Mise à jour : {formatDate(transaction.updatedAt)}
                </div>
              </div>
            </div>

            {status === PaymentTransactionStatus.SUCCESS && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-200">
                <div className="font-semibold">Paiement confirmé</div>
                <div className="mt-1">
                  {isSubscription ? 'La facture est enregistrée comme payée et votre abonnement a été mis à jour.' : 'La facture de loyer est enregistrée comme payée.'}
                </div>
                {transaction.completedAt && (
                  <div className="mt-2 text-xs opacity-80">
                    Confirmé le {formatDate(transaction.completedAt)}
                  </div>
                )}
              </div>
            )}

            {isPending && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
                <div className="flex items-start gap-3">
                  <Loader2 className="mt-0.5 size-5 shrink-0 animate-spin" />
                  <div>
                    <div className="font-semibold">
                      {status === PaymentTransactionStatus.PROCESSING
                        ? 'Paiement en cours de traitement'
                        : 'Paiement en attente de confirmation'}
                    </div>
                    <div className="mt-1">
                      Cette page vérifie automatiquement l’état de la transaction.
                    </div>
                  </div>
                </div>
              </div>
            )}

            {(status === PaymentTransactionStatus.FAILED ||
              status === PaymentTransactionStatus.EXPIRED ||
              status === PaymentTransactionStatus.CANCELLED) && (
                <div className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
                  <AlertCircle className="mt-0.5 size-5 shrink-0" />
                  <div>
                    <div className="font-semibold">Le paiement n’a pas abouti</div>
                    <div className="mt-1">
                      {transaction.failureMessage || 'Vous pouvez revenir à la facturation et recommencer une nouvelle tentative.'}
                    </div>
                  </div>
                </div>
              )}

            {isPending && !user && !isAuthLoading && (
              <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-100">
                Votre session Hofeti a expiré. Reconnectez-vous pour reprendre ce paiement ; la transaction reste en attente.
              </div>
            )}

            <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
              {isPending && !user && !isAuthLoading && (
                <Button asChild variant="outline">
                  <Link href={`/login?next=${encodeURIComponent(`/billing/payment/${transaction.id}`)}`}>
                    <LogIn className="size-4" />
                    Se reconnecter pour continuer
                  </Link>
                </Button>
              )}

              {isPending && (
                <Button variant="outline" onClick={verifyNow} disabled={verify.isPending}>
                  {verify.isPending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <RefreshCw className="size-4" />
                  )}
                  Vérifier maintenant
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

              {isPending && transaction.provider === PaymentProvider.MOCK && canSimulateMock && (
                <Button onClick={simulateMockSuccess} disabled={mockSuccess.isPending}>
                  {mockSuccess.isPending && <Loader2 className="size-4 animate-spin" />}
                  Simuler le paiement réussi
                </Button>
              )}

              {isTerminal && status !== PaymentTransactionStatus.SUCCESS && (
                <Button asChild>
                  <Link href={backHref}>{isSubscription ? 'Revenir à l’abonnement' : 'Revenir aux paiements'}</Link>
                </Button>
              )}

              {status === PaymentTransactionStatus.SUCCESS && (
                <>
                  {isSubscription ? (
                    <>
                      <Button asChild variant="outline">
                        <Link href={`/settings/billing/transactions/${transaction.id}`}>
                          Voir le détail de la transaction
                        </Link>
                      </Button>
                      <Button onClick={() => router.push('/settings/billing')}>
                        Voir mon abonnement
                      </Button>
                    </>
                  ) : (
                    <Button onClick={() => router.push(backHref)}>
                      Retour aux paiements
                    </Button>
                  )}
                </>
              )}

              {isTerminal && status !== PaymentTransactionStatus.SUCCESS && (
                <Button asChild variant="outline">
                  <Link href={isSubscription ? '/settings/billing/transactions' : backHref}>
                    {isSubscription ? 'Historique des paiements' : 'Historique des paiements de loyer'}
                  </Link>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
