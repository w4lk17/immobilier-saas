'use client';

import { useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Check, CheckCircle2, Infinity } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/utils';
import { BillingInterval } from '@/types/enums';
import { BillingPlan, BillingPlanPrice } from '../types/billing';
import { getPlanFeatureLabel, formatPlanFeatureValue, intervalLabels } from '../lib/billingLabels';

function amount(value: number | string) {
  return typeof value === 'number' ? value : Number(value);
}

function getPrice(plan: BillingPlan, interval: BillingInterval) {
  return plan.prices.find((price) => price.interval === interval && price.active);
}

function planOrder(slug: string) {
  switch (slug.toLowerCase()) {
    case 'basic': return 1;
    case 'standard': return 2;
    case 'pro': return 3;
    default: return 999;
  }
}

export function BillingPlanCard({
  plan,
  interval,
  isCurrent,
  currentPlanSlug,
  currentPlanPriceId,
  hasSubscription,
  subscriptionStatus,
  cancelAtPeriodEnd,
  scheduledPlanPriceId,
  allowPendingRenewalChange,
  onSelect,
  onDowngrade,
  isBusy,
}: {
  plan: BillingPlan;
  interval: BillingInterval;
  isCurrent?: boolean;
  currentPlanSlug?: string;
  currentPlanPriceId?: number;
  hasSubscription?: boolean;
  subscriptionStatus?: string;
  cancelAtPeriodEnd?: boolean;
  scheduledPlanPriceId?: number | null;
  allowPendingRenewalChange?: boolean;
  onSelect?: (plan: BillingPlan, priceId: number) => void;
  onDowngrade?: (plan: BillingPlan, price: BillingPlanPrice) => void;
  isBusy?: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  const price = getPrice(plan, interval);
  const features = (plan.features ?? []).slice(0, 8);
  const currentInterval = isCurrent && currentPlanPriceId
    ? plan.prices.find((item) => item.id === currentPlanPriceId)?.interval
    : undefined;

  const isTrialCheckout = Boolean(hasSubscription && subscriptionStatus === 'TRIAL');
  const currentOrder = currentPlanSlug ? planOrder(currentPlanSlug) : null;
  const targetOrder = planOrder(plan.slug);
  const canUpgrade = Boolean(
    hasSubscription &&
    subscriptionStatus === 'ACTIVE' &&
    !cancelAtPeriodEnd &&
    currentPlanSlug &&
    currentOrder !== null &&
    targetOrder > currentOrder,
  );
  const canDowngrade = Boolean(
    hasSubscription &&
    subscriptionStatus === 'ACTIVE' &&
    !cancelAtPeriodEnd &&
    currentPlanSlug &&
    currentOrder !== null &&
    targetOrder < currentOrder &&
    price,
  );
  const isScheduledTarget = Boolean(price && scheduledPlanPriceId === price.id);
  const isSamePlanDifferentInterval = Boolean(
    isCurrent && currentInterval && currentInterval !== interval,
  );

  let actionLabel = 'Choisir ce plan';
  let actionVariant: 'default' | 'outline' = 'outline';
  let disabled = !price || Boolean(isBusy);
  let icon = null;
  let action: (() => void) | undefined;

  if (isTrialCheckout) {
    // Un abonnement TRIAL doit pouvoir choisir son premier plan payant.
    // Cela inclut le plan d'essai actuel et une autre périodicité.
    actionLabel = isCurrent ? 'Souscrire à ce plan' : `Choisir ${plan.name}`;
    actionVariant = 'default';
    action = () => price && onSelect?.(plan, price.id);
  } else if (allowPendingRenewalChange) {
    // En régularisation, le propriétaire peut choisir n'importe quelle formule.
    // Le backend réutilise l'invoice si le prix est identique, sinon il la remplace.
    actionLabel = isCurrent && !isSamePlanDifferentInterval
      ? 'Choisir cette formule'
      : `Choisir ${plan.name}`;
    actionVariant = 'default';
    action = () => price && onSelect?.(plan, price.id);
  } else if (isCurrent && !isSamePlanDifferentInterval) {
    actionLabel = 'Plan actuel';
    disabled = true;
    actionVariant = 'outline';
  } else if (isSamePlanDifferentInterval) {
    actionLabel = 'Changer de périodicité';
    disabled = true;
  } else if (isScheduledTarget) {
    actionLabel = 'Changement programmé';
    disabled = true;
    actionVariant = 'outline';
  } else if (subscriptionStatus === 'PAST_DUE') {
    actionLabel = 'Paiement requis';
    disabled = true;
  } else if (canUpgrade) {
    actionLabel = `Passer à ${plan.name}`;
    actionVariant = 'default';
    icon = <ArrowUpRight className="size-4" />;
    action = () => price && onSelect?.(plan, price.id);
  } else if (canDowngrade) {
    actionLabel = `Passer à ${plan.name}`;
    icon = <ArrowDownRight className="size-4" />;
    action = () => price && onDowngrade?.(plan, price);
  } else if (hasSubscription) {
    actionLabel = cancelAtPeriodEnd ? 'Résiliation programmée' : 'Indisponible actuellement';
    disabled = true;
  } else {
    action = () => price && onSelect?.(plan, price.id);
  }

  return (
    <Card
      className={`flex h-full flex-col transition-shadow ${isCurrent ? 'border-primary/60 shadow-sm' : ''}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle>{plan.name}</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              {plan.maxUsers === -1
                ? 'Utilisateurs illimités'
                : `${plan.maxUsers} utilisateur${plan.maxUsers > 1 ? 's' : ''}`}
            </p>
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            {isCurrent && (
              <Badge variant="default">
                {isTrialCheckout
                  ? 'Essai en cours'
                  : isSamePlanDifferentInterval && currentInterval
                    ? `Plan actuel · ${currentInterval === BillingInterval.YEARLY ? 'annuel' : 'mensuel'}`
                    : 'Plan actuel'}
              </Badge>
            )}
            {isScheduledTarget && <Badge variant="secondary">Programmé</Badge>}
            {plan.slug.toLowerCase() === 'pro' && !isCurrent && !isScheduledTarget && <Badge variant="outline">Complet</Badge>}
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-5">
        <div className="rounded-xl border bg-muted/20 p-4">
          {price ? (
            <>
              <div className="text-xs uppercase tracking-wide text-muted-foreground">{intervalLabels[interval]}</div>
              <div className="mt-1 flex items-end gap-2">
                <span className="text-3xl font-bold">{formatCurrency(amount(price.amount))}</span>
              </div>
            </>
          ) : (
            <span className="text-sm text-muted-foreground">Tarif non disponible</span>
          )}
        </div>

        <div className="flex-1 space-y-3">
          {features.map((feature) => (
            <div key={feature.id} className="flex items-start gap-2 text-sm">
              {feature.value === -1 ? (
                <Infinity className="mt-0.5 size-4 shrink-0" />
              ) : (
                <Check className="mt-0.5 size-4 shrink-0" />
              )}
              <span>
                {getPlanFeatureLabel(feature.code)} : {formatPlanFeatureValue(feature.code, feature.value)}
              </span>
            </div>
          ))}
        </div>

        {isSamePlanDifferentInterval && !isTrialCheckout && (
          <div className="rounded-lg border border-dashed p-3 text-xs text-muted-foreground">
            Le changement mensuel ↔ annuel sera activé avec le parcours dédié de périodicité.
          </div>
        )}

        {isScheduledTarget && (
          <div className="rounded-lg border border-dashed p-3 text-xs text-muted-foreground">
            Ce plan sera appliqué à la fin de votre période actuelle.
          </div>
        )}

        <Button
          className="w-full"
          variant={actionVariant}
          disabled={disabled}
          onClick={action}
          aria-label={`${actionLabel}${hovered ? ` — ${plan.name}` : ''}`}
        >
          {isCurrent && !isSamePlanDifferentInterval ? (
            <CheckCircle2 className="size-4" />
          ) : icon}
          {actionLabel}
        </Button>
      </CardContent>
    </Card>
  );
}
