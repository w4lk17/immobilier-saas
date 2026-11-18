'use client';

import { useMemo, useState } from 'react';
import {
  BadgeCheck,
  CalendarDays,
  Check,
  CreditCard,
  Loader2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { formatCurrency } from '@/lib/utils';
import {
  BillingInterval,
  PaymentMethodType,
  PaymentProvider,
  SubscriptionStatus,
} from '@/types/enums';
import {
  useBillingPlans,
  useCurrentSubscription,
  useCreateSubscriptionCheckout,
  useUpgradeSubscription,
} from '../hooks/useBilling.hooks';
import { BillingPlan, BillingPlanPrice, BillingSubscription } from '../types/billing';

type PaymentTarget = {
  plan: BillingPlan;
  price: BillingPlanPrice;
  mode: 'checkout' | 'upgrade';
};

const PLAN_ORDER: Record<string, number> = {
  basic: 1,
  standard: 2,
  pro: 3,
};

const PROVIDER_METHODS: Record<
  PaymentProvider,
  PaymentMethodType[]
> = {
  [PaymentProvider.MOCK]: [
    PaymentMethodType.MOBILE_MONEY,
    PaymentMethodType.CARD,
    PaymentMethodType.PI_SPI,
  ],
  [PaymentProvider.CINETPAY]: [
    PaymentMethodType.MOBILE_MONEY,
    PaymentMethodType.CARD,
  ],
  [PaymentProvider.PI_SPI]: [PaymentMethodType.PI_SPI],
};

function money(value: number | string) {
  return formatCurrency(Number(value));
}

const FEATURE_LABELS: Record<string, string> = {
  PROPERTY_LIMIT: 'Biens immobiliers',
  CONTRACT_LIMIT: 'Contrats',
  USER_LIMIT: 'Utilisateurs',
  TENANT_LIMIT: 'Locataires',
  AUTO_INVOICE: 'Facturation automatique',
  SMS: 'Notifications SMS',
  ADVANCED_REPORTS: 'Rapports avancés',
  API_ACCESS: 'Accès API',
};

function getFeatureValue(plan: BillingPlan, code: string) {
  return plan.features?.find((feature) => feature.code === code)?.value ?? null;
}

function formatLimit(value: unknown) {
  if (value === -1 || value === '-1') return 'illimité';
  if (typeof value === 'number' || typeof value === 'string') return value;
  return null;
}

function featureLabel(code: string, value: unknown) {
  const label = FEATURE_LABELS[code] ?? code.replace(/_/g, ' ');

  if (value === true) return label;
  if (value === false) return null;
  if (value === -1 || value === '-1') return `${label} : illimité`;
  if (typeof value === 'number' || typeof value === 'string') {
    return `${label} : ${value}`;
  }
  return label;
}

function getPrice(plan: BillingPlan, interval: BillingInterval) {
  return plan.prices?.find((price) => price.interval === interval && price.active) ?? null;
}

function planOrder(plan?: BillingPlan | null) {
  if (!plan) return 0;
  return PLAN_ORDER[plan.slug.toLowerCase()] ?? 0;
}

function currentPlan(subscription: BillingSubscription | null) {
  return subscription?.planPrice?.plan ?? null;
}

function subscriptionStatusLabel(status: SubscriptionStatus) {
  const labels: Record<SubscriptionStatus, string> = {
    TRIAL: 'Essai',
    ACTIVE: 'Actif',
    PAST_DUE: 'En attente de paiement',
    PAUSED: 'En pause',
    CANCELED: 'Annulé',
    EXPIRED: 'Expiré',
  };
  return labels[status];
}

function formatDate(value?: string | Date | null) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'medium',
  }).format(new Date(value));
}

export default function BillingPlans() {
  const { data: plans, isLoading: plansLoading } = useBillingPlans();
  const { data: subscription, isLoading: subscriptionLoading } = useCurrentSubscription();

  const checkoutMutation = useCreateSubscriptionCheckout();
  const upgradeMutation = useUpgradeSubscription();

  const [interval, setInterval] = useState<BillingInterval>(BillingInterval.MONTHLY);
  const [paymentTarget, setPaymentTarget] = useState<PaymentTarget | null>(null);
  const [provider, setProvider] = useState<PaymentProvider>(PaymentProvider.MOCK);
  const [method, setMethod] = useState<PaymentMethodType>(PaymentMethodType.MOBILE_MONEY);
  const [payerAlias, setPayerAlias] = useState('');

  const loading = plansLoading || subscriptionLoading;
  const endedByScheduledCancellation =
    subscription?.status === SubscriptionStatus.EXPIRED && Boolean(subscription.canceledAt);
  const current = endedByScheduledCancellation ? null : currentPlan(subscription ?? null);
  const currentPriceId = endedByScheduledCancellation ? null : subscription?.planPriceId;
  const canSelectPlan =
    !subscription ||
    endedByScheduledCancellation ||
    ([SubscriptionStatus.TRIAL, SubscriptionStatus.ACTIVE].includes(subscription.status) &&
      !subscription.cancelAtPeriodEnd);

  const paymentMethods = PROVIDER_METHODS[provider];

  const sortedPlans = useMemo(
    () => [...(plans ?? [])].sort((a, b) => a.id - b.id),
    [plans],
  );

  function openPlanAction(plan: BillingPlan, price: BillingPlanPrice) {
    if (!canSelectPlan) return;
    if (current && current.slug.toLowerCase() === plan.slug.toLowerCase()) return;

    const mode = current ? 'upgrade' : 'checkout';

    if (current && planOrder(plan) <= planOrder(current)) return;

    setPaymentTarget({ plan, price, mode });
    setProvider(PaymentProvider.MOCK);
    setMethod(PaymentMethodType.MOBILE_MONEY);
    setPayerAlias('');
  }

  function closeDialog() {
    if (checkoutMutation.isPending || upgradeMutation.isPending) return;
    setPaymentTarget(null);
  }

  function submitPayment() {
    if (!paymentTarget) return;

    const payload = {
      planPriceId: paymentTarget.price.id,
      provider,
      method,
      ...(provider === PaymentProvider.PI_SPI && payerAlias.trim()
        ? { payerAlias: payerAlias.trim() }
        : {}),
    };

    const idempotencyKey = crypto.randomUUID();

    if (paymentTarget.mode === 'checkout') {
      checkoutMutation.mutate(
        { payload, idempotencyKey },
        { onSuccess: () => setPaymentTarget(null) },
      );
    } else {
      upgradeMutation.mutate(
        { payload, idempotencyKey },
        { onSuccess: () => setPaymentTarget(null) },
      );
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[420px] items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <Loader2 className="size-7 animate-spin" />
          <p className="text-sm">Chargement de votre abonnement…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 p-6 lg:p-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Sparkles className="size-5 text-primary" />
            <Badge variant="outline">Hofeti Billing</Badge>
            {current && (
              <Badge variant="secondary">
                Plan : {current.name}
              </Badge>
            )}
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Abonnement & facturation</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Gérez votre formule Hofeti et choisissez la période de facturation adaptée à votre activité.
          </p>
        </div>

        <div className="inline-flex w-fit rounded-lg border p-1">
          <Button
            size="sm"
            variant={interval === BillingInterval.MONTHLY ? 'default' : 'ghost'}
            onClick={() => setInterval(BillingInterval.MONTHLY)}
          >
            Mensuel
          </Button>
          <Button
            size="sm"
            variant={interval === BillingInterval.YEARLY ? 'default' : 'ghost'}
            onClick={() => setInterval(BillingInterval.YEARLY)}
          >
            Annuel
          </Button>
        </div>
      </div>

      {subscription && (
        <Card className="border-primary/20 bg-primary/[0.03]">
          <CardHeader>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <CardDescription>
                  {endedByScheduledCancellation ? 'Votre dernier abonnement' : 'Votre abonnement actuel'}
                </CardDescription>
                <CardTitle className="mt-1 text-xl">
                  {subscription.planPrice?.plan?.name ?? 'Plan actuel'}
                </CardTitle>
              </div>
              <Badge variant="outline" className="w-fit">
                {subscriptionStatusLabel(subscription.status)}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-lg border bg-background/70 p-4">
              <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
                <CreditCard className="size-4" /> Tarif
              </div>
              <p className="font-semibold">
                {subscription.planPrice ? money(subscription.planPrice.amount) : '—'}
              </p>
            </div>
            <div className="rounded-lg border bg-background/70 p-4">
              <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
                <CalendarDays className="size-4" /> Période
              </div>
              <p className="font-medium">
                {formatDate(subscription.currentPeriodStart)} → {formatDate(subscription.currentPeriodEnd)}
              </p>
            </div>
            <div className="rounded-lg border bg-background/70 p-4">
              <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
                <ShieldCheck className="size-4" /> Renouvellement
              </div>
              <p className="font-medium">
                {subscription.status === SubscriptionStatus.EXPIRED || subscription.status === SubscriptionStatus.CANCELED
                  ? 'Abonnement terminé'
                  : subscription.cancelAtPeriodEnd
                    ? 'Annulation en fin de période'
                    : 'Renouvellement manuel'}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        {sortedPlans.map((plan) => {
          const price = getPrice(plan, interval);
          const isCurrent = !!current && current.slug.toLowerCase() === plan.slug.toLowerCase();
          const canUpgrade = canSelectPlan && (!current || planOrder(plan) > planOrder(current));
          const featureValues = (plan.features ?? [])
            .map((feature) => featureLabel(feature.code, feature.value))
            .filter(Boolean)
            .slice(0, 8) as string[];

          // Use the feature limits as the display source of truth.
          // This prevents legacy plan.maxContracts values (for example 1 000 000)
          // from conflicting with CONTRACT_LIMIT = -1 (unlimited).
          const contractLimit =
            getFeatureValue(plan, 'CONTRACT_LIMIT') ?? plan.maxContracts;
          const contractLimitLabel = formatLimit(contractLimit);

          return (
            <Card
              key={plan.id}
              className={isCurrent ? 'border-primary shadow-sm' : 'shadow-sm'}
            >
              <CardHeader>
                <div className="flex items-center justify-between gap-3">
                  <CardTitle>{plan.name}</CardTitle>
                  {isCurrent ? (
                    <Badge>Votre plan</Badge>
                  ) : plan.slug.toLowerCase() === 'pro' ? (
                    <Badge variant="secondary">Entreprise</Badge>
                  ) : null}
                </div>
                <CardDescription>
                  {contractLimitLabel === 'illimité'
                    ? 'Contrats illimités'
                    : contractLimitLabel != null
                      ? `${contractLimitLabel} contrats max.`
                      : 'Limite de contrats selon votre formule'}
                </CardDescription>
                <div className="pt-2">
                  <span className="text-3xl font-semibold">
                    {price ? money(price.amount) : '—'}
                  </span>
                  <span className="ml-2 text-sm text-muted-foreground">
                    / {interval === BillingInterval.MONTHLY ? 'mois' : 'an'}
                  </span>
                </div>
              </CardHeader>

              <CardContent>
                <div className="space-y-3">
                  {featureValues.map((feature) => (
                    <div key={feature} className="flex items-start gap-2 text-sm">
                      <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                      <span>{feature}</span>
                    </div>
                  ))}

                  {!featureValues.length && (
                    <div className="text-sm text-muted-foreground">
                      Fonctionnalités incluses selon votre formule.
                    </div>
                  )}
                </div>
              </CardContent>

              <CardFooter>
                <Button
                  className="w-full"
                  variant={isCurrent ? 'outline' : 'default'}
                  disabled={!price || isCurrent || !canUpgrade || currentPriceId === price?.id}
                  onClick={() => price && openPlanAction(plan, price)}
                >
                  {isCurrent
                    ? 'Plan actuel'
                    : !canUpgrade
                      ? 'Changement vers ce plan non disponible ici'
                      : current
                        ? `Passer à ${plan.name}`
                        : `Choisir ${plan.name}`}
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>

      <div className="rounded-lg border border-dashed bg-muted/20 p-4 text-sm text-muted-foreground">
        <div className="flex items-start gap-3">
          <BadgeCheck className="mt-0.5 size-4 shrink-0" />
          <p>
            Les tarifs et fonctionnalités affichés proviennent directement du backend Hofeti. Les changements de formule ne sont appliqués qu'après validation du paiement.
          </p>
        </div>
      </div>

      <Dialog open={!!paymentTarget} onOpenChange={(open) => !open && closeDialog()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {paymentTarget?.mode === 'upgrade' ? 'Confirmer l’upgrade' : 'Souscrire à Hofeti'}
            </DialogTitle>
            <DialogDescription>
              {paymentTarget?.plan.name} — {paymentTarget?.price && money(paymentTarget.price.amount)} / {interval === BillingInterval.MONTHLY ? 'mois' : 'an'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">Provider</label>
              <select
                value={provider}
                onChange={(event) => {
                  const nextProvider = event.target.value as PaymentProvider;
                  setProvider(nextProvider);
                  setMethod(PROVIDER_METHODS[nextProvider][0]);
                  setPayerAlias('');
                }}
                className="border-input bg-background flex h-10 w-full rounded-md border px-3 text-sm"
              >
                <option value={PaymentProvider.MOCK}>Mock (développement)</option>
                <option value={PaymentProvider.CINETPAY}>CinetPay</option>
                <option value={PaymentProvider.PI_SPI}>PI-SPI</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Méthode</label>
              <select
                value={method}
                onChange={(event) => setMethod(event.target.value as PaymentMethodType)}
                className="border-input bg-background flex h-10 w-full rounded-md border px-3 text-sm"
              >
                {paymentMethods.map((item) => (
                  <option key={item} value={item}>
                    {item === PaymentMethodType.MOBILE_MONEY
                      ? 'Mobile Money'
                      : item === PaymentMethodType.CARD
                        ? 'Carte bancaire'
                        : 'PI-SPI'}
                  </option>
                ))}
              </select>
            </div>

            {provider === PaymentProvider.PI_SPI && (
              <div className="space-y-2">
                <label className="text-sm font-medium">Alias PI-SPI</label>
                <Input
                  value={payerAlias}
                  onChange={(event) => setPayerAlias(event.target.value)}
                  placeholder="Votre alias PI-SPI"
                />
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={closeDialog} disabled={checkoutMutation.isPending || upgradeMutation.isPending}>
              Annuler
            </Button>
            <Button
              onClick={submitPayment}
              disabled={
                checkoutMutation.isPending ||
                upgradeMutation.isPending ||
                (provider === PaymentProvider.PI_SPI && !payerAlias.trim())
              }
            >
              {(checkoutMutation.isPending || upgradeMutation.isPending) && (
                <Loader2 className="mr-2 size-4 animate-spin" />
              )}
              Continuer le paiement
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
