'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  Clock3,
  CreditCard,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';
import { SubscriptionStatus } from '@/types/enums';
import type { BillingSubscription } from '../types/billing';
import { intervalLabels } from '../lib/billingLabels';
import { BillingCancelSubscriptionDialog } from './BillingCancelSubscriptionDialog';

function formatDate(value: string | null | undefined) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' }).format(new Date(value));
}

function daysUntil(value: string | null | undefined) {
  if (!value) return null;
  const target = new Date(value).getTime();
  const now = Date.now();
  return Math.max(0, Math.ceil((target - now) / 86_400_000));
}

const subscriptionStatusLabels: Record<SubscriptionStatus, string> = {
  [SubscriptionStatus.TRIAL]: 'Essai',
  [SubscriptionStatus.ACTIVE]: 'Actif',
  [SubscriptionStatus.PAST_DUE]: 'Paiement requis',
  [SubscriptionStatus.PAUSED]: 'En pause',
  [SubscriptionStatus.CANCELED]: 'Annulé',
  [SubscriptionStatus.EXPIRED]: 'Expiré',
};

function statusTone(status: SubscriptionStatus) {
  switch (status) {
    case SubscriptionStatus.ACTIVE:
      return 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300';
    case SubscriptionStatus.TRIAL:
      return 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-300';
    case SubscriptionStatus.PAST_DUE:
      return 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300';
    case SubscriptionStatus.PAUSED:
    case SubscriptionStatus.CANCELED:
    case SubscriptionStatus.EXPIRED:
    default:
      return 'border-destructive/30 bg-destructive/5 text-destructive';
  }
}

export function SubscriptionLifecycleCard({
  subscription,
}: {
  subscription: BillingSubscription;
}) {
  const [cancelOpen, setCancelOpen] = useState(false);
  const price = Number(subscription.planPrice.amount);
  const trialDays = daysUntil(subscription.trialEndsAt);
  const currentInvoice = subscription.invoices?.find((invoice) => invoice.status !== 'PAID');
  const pendingTransaction = currentInvoice?.transactions?.find(
    (transaction) => transaction.status === 'PENDING' || transaction.status === 'PROCESSING',
  );
  const scheduled = subscription.scheduledPlanPrice;

  const status = subscription.status;
  const statusIcon = useMemo(() => {
    switch (status) {
      case SubscriptionStatus.ACTIVE:
        return <CheckCircle2 className="size-4" />;
      case SubscriptionStatus.TRIAL:
        return <Clock3 className="size-4" />;
      case SubscriptionStatus.PAST_DUE:
        return <ShieldAlert className="size-4" />;
      case SubscriptionStatus.CANCELED:
      case SubscriptionStatus.EXPIRED:
        return <XCircle className="size-4" />;
      default:
        return <AlertCircle className="size-4" />;
    }
  }, [status]);

  return (
    <div className="space-y-4">
      {subscription.status === SubscriptionStatus.TRIAL && trialDays !== null && (
        <Alert>
          <Clock3 className="size-4" />
          <AlertTitle>Votre période d’essai est en cours</AlertTitle>
          <AlertDescription>
            {trialDays === 0
              ? 'Votre essai arrive à échéance aujourd’hui.'
              : `${trialDays} jour${trialDays > 1 ? 's' : ''} restant${trialDays > 1 ? 's' : ''}.`}
            {' '}Elle se termine le {formatDate(subscription.trialEndsAt)}.
          </AlertDescription>
        </Alert>
      )}

      {subscription.status === SubscriptionStatus.PAST_DUE && (
        <Alert variant="destructive">
          <ShieldAlert className="size-4" />
          <AlertTitle>Paiement requis</AlertTitle>
          <AlertDescription className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span>
              Votre abonnement est en attente d’un paiement confirmé. Réglez la facture en cours pour réactiver le service.
            </span>
            {pendingTransaction && (
              <Button size="sm" asChild variant="outline">
                <Link href={`/billing/payment/${pendingTransaction.id}`}>
                  <CreditCard className="size-4" />
                  Poursuivre le paiement
                </Link>
              </Button>
            )}
          </AlertDescription>
        </Alert>
      )}

      {subscription.cancelAtPeriodEnd && (
        <Alert>
          <CalendarClock className="size-4" />
          <AlertTitle>Résiliation programmée</AlertTitle>
          <AlertDescription>
            Votre abonnement reste actif jusqu’au {formatDate(subscription.currentPeriodEnd)}. Il ne sera pas renouvelé ensuite.
          </AlertDescription>
        </Alert>
      )}

      {scheduled && subscription.scheduledChangeAt && !subscription.cancelAtPeriodEnd && (
        <Alert>
          <CalendarClock className="size-4" />
          <AlertTitle>Changement de plan programmé</AlertTitle>
          <AlertDescription>
            Le plan <strong>{scheduled.plan?.name}</strong> sera appliqué le {formatDate(subscription.scheduledChangeAt)}.
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <CardTitle className="text-xl">Votre abonnement</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                Suivez votre plan actuel, votre période et les éventuels changements programmés.
              </p>
            </div>
            <Badge className={`w-fit gap-1.5 border ${statusTone(status)}`} variant="outline">
              {statusIcon}
              {subscriptionStatusLabels[status]}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="grid gap-4 md:grid-cols-4">
            <div className="rounded-xl border bg-muted/20 p-4">
              <div className="text-xs uppercase tracking-wide text-muted-foreground">Plan</div>
              <div className="mt-1 text-lg font-semibold">{subscription.planPrice.plan?.name ?? '—'}</div>
            </div>
            <div className="rounded-xl border bg-muted/20 p-4">
              <div className="text-xs uppercase tracking-wide text-muted-foreground">Tarif</div>
              <div className="mt-1 text-lg font-semibold">{formatCurrency(price)} XOF</div>
              <div className="text-xs text-muted-foreground">
                / {subscription.planPrice.interval === 'MONTHLY' ? 'mois' : 'an'}
              </div>
            </div>
            <div className="rounded-xl border bg-muted/20 p-4">
              <div className="text-xs uppercase tracking-wide text-muted-foreground">Début de période</div>
              <div className="mt-1 font-medium">{formatDate(subscription.currentPeriodStart)}</div>
            </div>
            <div className="rounded-xl border bg-muted/20 p-4">
              <div className="text-xs uppercase tracking-wide text-muted-foreground">Prochaine échéance</div>
              <div className="mt-1 font-medium">{formatDate(subscription.currentPeriodEnd)}</div>
              <div className="text-xs text-muted-foreground">
                {intervalLabels[subscription.planPrice.interval]}
              </div>
            </div>
          </div>

          {!subscription.cancelAtPeriodEnd && status === SubscriptionStatus.ACTIVE && (
            <div className="flex justify-end">
              <Button variant="outline" onClick={() => setCancelOpen(true)}>
                Résilier l’abonnement
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <BillingCancelSubscriptionDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        subscription={subscription}
      />
    </div>
  );
}
