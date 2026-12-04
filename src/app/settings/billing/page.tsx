'use client';

import { useEffect, useState } from 'react';
import { AlertCircle, ChevronLeft, ChevronRight, CreditCard, Loader2, ReceiptText } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/shared/PageHeader';
import { BillingInterval } from '@/types/enums';
import {
  useBillingPlans,
  useCurrentSubscription,
  useSubscriptionInvoices,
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
  const [invoicePage, setInvoicePage] = useState(1);
  const invoicePageSize = 10;
  const [selected, setSelected] = useState<{ plan: BillingPlan; priceId: number; replacePendingRenewal: boolean } | null>(null);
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

  const {
    data: invoiceHistory,
    isLoading: isInvoiceHistoryLoading,
    isError: isInvoiceHistoryError,
    error: invoiceHistoryError,
    isFetching: isInvoiceHistoryFetching,
  } = useSubscriptionInvoices(invoicePage, invoicePageSize);

  const isLoading = isSubscriptionLoading || isPlansLoading;
  const invoiceTotalPages = invoiceHistory?.totalPages ?? 1;

  // Default to the exact billing interval attached to the current subscription.
  // An explicit choice from the public pricing cards takes precedence.
  useEffect(() => {
    if (isSubscriptionLoading) return;

    const requestedInterval = typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('billingInterval')
      : null;
    const isValidInterval = (value: string | null | undefined): value is BillingInterval =>
      value === BillingInterval.MONTHLY || value === BillingInterval.YEARLY;

    if (isValidInterval(requestedInterval)) {
      setInterval(requestedInterval);
      return;
    }

    const currentInterval = subscription?.planPrice?.interval;
    if (isValidInterval(currentInterval)) {
      setInterval(currentInterval);
      return;
    }

    setInterval(BillingInterval.MONTHLY);
  }, [isSubscriptionLoading, subscription?.planPrice?.interval]);

  useEffect(() => {
    if (invoiceHistory && invoicePage > invoiceHistory.totalPages) {
      setInvoicePage(invoiceHistory.totalPages);
    }
  }, [invoiceHistory, invoicePage]);

  // A subscription expired after its scheduled end-of-period cancellation is
  // retained for history, but must no longer block a fresh plan selection.
  // The backend createCheckout() explicitly allows this EXPIRED + canceledAt case.
  const endedByScheduledCancellation = Boolean(
    subscription?.status === 'EXPIRED' && subscription.canceledAt != null,
  );
  const subscriptionForPlanSelection = endedByScheduledCancellation ? null : subscription;
  const currentPlanForSelection = subscriptionForPlanSelection?.planPrice?.plan;
  const hasSubscriptionForPlanSelection = Boolean(subscriptionForPlanSelection);
  const hasUnpaidSubscriptionInvoice = Boolean(subscription?.invoices?.some((invoice) =>
    invoice.type === 'SUBSCRIPTION' &&
    (invoice.status === 'PENDING' || invoice.status === 'OVERDUE') &&
    Number(invoice.paidAmount) <= 0,
  ));
  const allowPendingRenewalChange = Boolean(
    subscriptionForPlanSelection &&
    !subscriptionForPlanSelection.cancelAtPeriodEnd &&
    hasUnpaidSubscriptionInvoice &&
    (subscriptionForPlanSelection.status === 'PAST_DUE' ||
      (subscriptionForPlanSelection.status === 'EXPIRED' && !subscriptionForPlanSelection.canceledAt)),
  );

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

      <section id="plans" className="scroll-mt-24 space-y-5">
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
              isCurrent={subscriptionForPlanSelection?.planPrice.planId === plan.id}
              currentPlanSlug={currentPlanForSelection?.slug}
              currentPlanPriceId={subscriptionForPlanSelection?.planPriceId}
              hasSubscription={hasSubscriptionForPlanSelection}
              subscriptionStatus={subscriptionForPlanSelection?.status}
              cancelAtPeriodEnd={subscriptionForPlanSelection?.cancelAtPeriodEnd}
              scheduledPlanPriceId={subscriptionForPlanSelection?.scheduledPlanPriceId}
              allowPendingRenewalChange={allowPendingRenewalChange}
              onSelect={(selectedPlan, priceId) => setSelected({
                plan: selectedPlan,
                priceId,
                replacePendingRenewal: allowPendingRenewalChange,
              })}
              onDowngrade={(selectedPlan, price) => setDowngrade({ plan: selectedPlan, price })}
            />
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold">Historique des factures</h2>
          <p className="text-sm text-muted-foreground">
            Toutes les factures d’abonnement de votre organisation, y compris celles de vos abonnements précédents.
          </p>
        </div>

        {isInvoiceHistoryError ? (
          <Alert variant="destructive">
            <AlertCircle className="size-4" />
            <AlertTitle>Impossible de charger l’historique des factures</AlertTitle>
            <AlertDescription>
              {invoiceHistoryError?.message || 'Une erreur est survenue lors du chargement des factures.'}
            </AlertDescription>
          </Alert>
        ) : isInvoiceHistoryLoading && !invoiceHistory ? (
          <div className="flex min-h-28 items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            Chargement de l’historique des factures…
          </div>
        ) : invoiceHistory?.items.length ? (
          <>
            <div className={isInvoiceHistoryFetching ? 'opacity-70 transition-opacity' : undefined}>
              <BillingInvoicesTable invoices={invoiceHistory.items} />
            </div>
            <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted-foreground">
                {invoiceHistory.total} facture(s) d’abonnement · Page {invoiceHistory.page} sur {invoiceTotalPages}
              </p>
              {invoiceTotalPages > 1 && (
                <div className="flex w-full gap-2 sm:w-auto">
                  <Button
                    type="button"
                    variant="outline"
                    className="min-w-0 flex-1 sm:flex-none"
                    onClick={() => setInvoicePage((page) => Math.max(1, page - 1))}
                    disabled={invoiceHistory.page <= 1 || isInvoiceHistoryFetching}
                  >
                    <ChevronLeft className="size-4" />
                    Précédent
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="min-w-0 flex-1 sm:flex-none"
                    onClick={() => setInvoicePage((page) => Math.min(invoiceTotalPages, page + 1))}
                    disabled={invoiceHistory.page >= invoiceTotalPages || isInvoiceHistoryFetching}
                  >
                    Suivant
                    <ChevronRight className="size-4" />
                  </Button>
                </div>
              )}
            </div>
          </>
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
          replacePendingRenewal={selected.replacePendingRenewal}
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
