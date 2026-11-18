'use client';

import { CalendarDays, CheckCircle2, CreditCard, ShieldCheck } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/utils';
import { formatDate } from '@/lib/dateUtils';
import { BillingSubscription } from '../types/billing';
import { BillingStatusBadge } from './BillingStatusBadge';
import { SubscriptionStatus } from '@/types/enums';
import { intervalLabels, getPlanFeatureLabel, formatPlanFeatureValue } from '../lib/billingLabels';

function amountAsNumber(value: number | string) {
  return typeof value === 'number' ? value : Number(value);
}

export function CurrentSubscriptionCard({ subscription }: { subscription: BillingSubscription }) {
  const plan = subscription.planPrice?.plan;
  const featureList = (plan?.features ?? []).slice(0, 6);
  const interval = subscription.planPrice?.interval;

  return (
    <Card className="overflow-hidden">
      <CardHeader className="border-b bg-muted/30">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="text-2xl">{plan?.name ?? 'Abonnement'}</CardTitle>
              <BillingStatusBadge status={subscription.status} />
            </div>
            <CardDescription>
              Votre abonnement SaaS Hofeti et sa période de facturation actuelle.
            </CardDescription>
          </div>
          <div className="text-left md:text-right">
            <div className="text-2xl font-bold">
              {formatCurrency(amountAsNumber(subscription.planPrice.amount))}
            </div>
            <div className="text-sm text-muted-foreground">/{intervalLabels[interval]}</div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="grid gap-6 p-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border p-4">
              <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
                <CalendarDays className="size-4" />
                Période actuelle
              </div>
              <div className="font-medium">
                {formatDate(subscription.currentPeriodStart, 'dd MMM yyyy')} →{' '}
                {formatDate(subscription.currentPeriodEnd, 'dd MMM yyyy')}
              </div>
            </div>

            <div className="rounded-lg border p-4">
              <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
                <CreditCard className="size-4" />
                Facturation
              </div>
              <div className="font-medium capitalize">Tarification {intervalLabels[interval]}</div>
            </div>
          </div>

          {subscription.trialEndsAt && subscription.status === 'TRIAL' && (
            <div className="flex items-start gap-3 rounded-lg border bg-muted/20 p-4 text-sm">
              <ShieldCheck className="mt-0.5 size-5 shrink-0" />
              <div>
                <div className="font-medium">Fin de l’essai</div>
                <div className="text-muted-foreground">
                  Votre période d’essai se termine le {formatDate(subscription.trialEndsAt, 'dd MMMM yyyy')}.
                </div>
              </div>
            </div>
          )}

          {subscription.cancelAtPeriodEnd && subscription.status !== SubscriptionStatus.EXPIRED && (
            <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm">
              <div className="font-medium">Résiliation programmée</div>
              <div className="text-muted-foreground">
                L’abonnement restera actif jusqu’à la fin de la période en cours.
              </div>
            </div>
          )}

          {subscription.scheduledPlanPrice && (
            <div className="rounded-lg border bg-primary/5 p-4 text-sm">
              <div className="font-medium">Changement de plan programmé</div>
              <div className="text-muted-foreground">
                Passage vers {subscription.scheduledPlanPrice.plan?.name ?? 'un nouveau plan'} le{' '}
                {formatDate(subscription.scheduledChangeAt, 'dd MMMM yyyy')}.
              </div>
            </div>
          )}
        </div>

        <div className="rounded-xl border p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <div className="font-semibold">Fonctionnalités du plan</div>
              <div className="text-sm text-muted-foreground">Ce qui est inclus dans votre abonnement.</div>
            </div>
            <Badge variant="outline">{plan?.slug?.toUpperCase()}</Badge>
          </div>

          <div className="space-y-3">
            {featureList.length ? (
              featureList.map((feature) => (
                <div key={feature.id} className="flex items-center justify-between gap-4 border-b pb-3 last:border-b-0 last:pb-0">
                  <div className="flex min-w-0 items-center gap-2">
                    <CheckCircle2 className="size-4 shrink-0" />
                    <span className="truncate text-sm">{getPlanFeatureLabel(feature.code)}</span>
                  </div>
                  <span className="shrink-0 text-sm font-medium">
                    {formatPlanFeatureValue(feature.code, feature.value)}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">Aucune fonctionnalité détaillée.</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
