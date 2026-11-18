'use client';

import Link from 'next/link';
import { AlertTriangle, CreditCard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useSubscriptionStatusSummary } from '@/features/billing/hooks/useBilling.hooks';
import { SubscriptionStatus, UserRole } from '@/types/enums';

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(date);
}

export function SubscriptionExpiredBanner() {
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const role = user?.role;
  const canViewSubscriptionStatus =
    isAuthenticated &&
    (role === UserRole.ADMIN || role === UserRole.OWNER || role === UserRole.MANAGER);

  const { data: subscription, isLoading } = useSubscriptionStatusSummary(
    user?.organizationId,
    Boolean(canViewSubscriptionStatus),
  );

  if (
    isAuthLoading ||
    !canViewSubscriptionStatus ||
    isLoading ||
    subscription?.status !== SubscriptionStatus.EXPIRED
  ) {
    return null;
  }

  const isManager = role === UserRole.MANAGER;
  const gracePeriodEnd = formatDate(subscription.currentPeriodEnd);
  // An EXPIRED subscription is no longer merely scheduled for cancellation.
  const hasScheduledCancellation = subscription.status !== SubscriptionStatus.EXPIRED && subscription.cancelAtPeriodEnd;

  return (
    <div className="px-4 pt-4" role="region" aria-label="État de l’abonnement">
      <div
        role="alert"
        className="flex flex-col gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-destructive sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex min-w-0 items-start gap-3">
          <AlertTriangle className="mt-0.5 size-5 shrink-0" />
          <div className="min-w-0 space-y-1">
            <div className="font-semibold">
              {hasScheduledCancellation
                ? 'Votre abonnement Hofeti a pris fin'
                : 'Votre abonnement Hofeti a expiré'}
            </div>
            <p className="text-sm leading-relaxed">
              {isManager
                ? 'Les fonctionnalités de gestion sont suspendues. La régularisation de l’abonnement est réservée au propriétaire ou à l’administrateur de votre organisation. Veuillez les contacter.'
                : hasScheduledCancellation
                  ? 'La résiliation programmée est arrivée à échéance. Consultez la facturation pour connaître les possibilités de réactivation.'
                  : 'Les fonctionnalités de gestion sont suspendues, mais votre compte reste connecté. Réglez la facture de renouvellement pour réactiver votre accès sans recréer votre organisation.'}
            </p>
            {gracePeriodEnd && !hasScheduledCancellation && (
              <p className="text-xs opacity-80">
                Période précédente terminée le {gracePeriodEnd}.
              </p>
            )}
          </div>
        </div>

        {!isManager && (
          <Button asChild size="sm" variant="outline" className="shrink-0">
            <Link href="/settings/billing">
              <CreditCard className="size-4" />
              Voir ma facturation
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
}
