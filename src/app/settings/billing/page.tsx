'use client';

import { useState } from 'react';
import { AlertCircle, CreditCard, Loader2, ReceiptText } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/shared/PageHeader';
import { BillingInterval } from '@/types/enums';
import {
  useBillingPlans,
  useCurrentSubscription,
} from '@/features/billing/hooks/useBilling.hooks';
import { BillingPlanCard } from '@/features/billing/components/BillingPlanCard';
import { BillingInvoicesTable } from '@/features/billing/components/BillingInvoicesTable';
import { BillingIntervalToggle } from '@/features/billing/components/BillingIntervalToggle';
import { BillingCheckoutDialog } from '@/features/billing/components/BillingCheckoutDialog';
import { BillingDowngradeDialog } from '@/features/billing/components/BillingDowngradeDialog';
import { SubscriptionLifecycleCard } from '@/features/billing/components/SubscriptionLifecycleCard';
import { BillingPlan, BillingPlanPrice } from '@/features/billing/types/billing';
import Link from 'next/link';

export default function BillingSettingsPage() {
  const [interval, setInterval] = useState<BillingInterval>(BillingInterval.MONTHLY);
  const [selected, setSelected] = useState<{ plan: BillingPlan; priceId: number } | null>(null);
  const [downgrade, setDowngrade] = useState<{ plan: BillingPlan; price: BillingPlanPrice } | null>(null);

  const {
    data: subscription,
    isLoading: isSubscriptionLoading,
    isError: isSubscriptionError,
    error: subscriptionError,
  } = useCurrentSubscription();

  const {
    data: plans,
    isLoading: isPlansLoading,
    isError: isPlansError,
    error: plansError,
  } = useBillingPlans();

  const isLoading = isSubscriptionLoading || isPlansLoading;
  const currentPlan = subscription?.planPrice?.plan;
  const hasSubscription = Boolean(subscription);

  if (isLoading) {
    return (
      <div className="flex min-h-[420px] items-center justify-center">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-5 animate-spin" />
          Chargement de votre abonnement…
        </div>
      </div>
    );
  }

  if (isSubscriptionError || isPlansError) {
    return (
      <div className="space-y-6 p-4 md:p-6">
        <PageHeader
          title="Abonnement & facturation"
          description="Consultez votre abonnement SaaS Hofeti et votre historique de facturation."
        />
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertTitle>Impossible de charger les données de facturation</AlertTitle>
          <AlertDescription>
            {subscriptionError?.message || plansError?.message || 'Une erreur est survenue.'}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-8 p-4 md:p-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <PageHeader
          title="Abonnement & facturation"
          description="Gérez votre offre Hofeti, consultez vos factures et contrôlez le cycle de votre abonnement."
        />
        <Button asChild variant="outline" className="shrink-0">
          <Link href="/settings/billing/transactions">
            <CreditCard className="size-4" />
            Historique des paiements
          </Link>
        </Button>
      </div>

      {subscription ? (
        <SubscriptionLifecycleCard subscription={subscription} />
      ) : (
        <Alert>
          <AlertCircle className="size-4" />
          <AlertTitle>Aucun abonnement</AlertTitle>
          <AlertDescription>
            Choisissez une offre ci-dessous pour démarrer votre abonnement Hofeti.
          </AlertDescription>
        </Alert>
      )}

      <section className="space-y-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-xl font-semibold">Plans & tarifs</h2>
            <p className="text-sm text-muted-foreground">
              Les upgrades sont immédiats après paiement. Les downgrades sont programmés à la fin de la période actuelle.
            </p>
          </div>
          <BillingIntervalToggle value={interval} onChange={setInterval} />
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {(plans ?? []).map((plan) => (
            <BillingPlanCard
              key={plan.id}
              plan={plan}
              interval={interval}
              isCurrent={subscription?.planPrice.planId === plan.id}
              currentPlanSlug={currentPlan?.slug}
              currentPlanPriceId={subscription?.planPriceId}
              hasSubscription={hasSubscription}
              subscriptionStatus={subscription?.status}
              cancelAtPeriodEnd={subscription?.cancelAtPeriodEnd}
              scheduledPlanPriceId={subscription?.scheduledPlanPriceId}
              onSelect={(selectedPlan, priceId) => setSelected({ plan: selectedPlan, priceId })}
              onDowngrade={(selectedPlan, price) => setDowngrade({ plan: selectedPlan, price })}
            />
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold">Historique des factures</h2>
          <p className="text-sm text-muted-foreground">
            Les dernières factures d’abonnement remontées par le backend Billing.
          </p>
        </div>

        {subscription?.invoices?.length ? (
          <BillingInvoicesTable invoices={subscription.invoices} />
        ) : (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ReceiptText className="size-5" />
                Aucune facture
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Aucune facture d’abonnement n’est encore disponible.
            </CardContent>
          </Card>
        )}
      </section>

      {selected && (
        <BillingCheckoutDialog
          open={Boolean(selected)}
          onOpenChange={(open) => !open && setSelected(null)}
          plan={selected.plan}
          price={selected.plan.prices.find((item) => item.id === selected.priceId)!}
          subscription={subscription ?? null}
        />
      )}

      {downgrade && subscription && (
        <BillingDowngradeDialog
          open={Boolean(downgrade)}
          onOpenChange={(open) => !open && setDowngrade(null)}
          plan={downgrade.plan}
          price={downgrade.price}
          subscription={subscription}
        />
      )}
    </div>
  );
}
