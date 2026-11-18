'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  CreditCard,
  LockKeyhole,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useSubscriptionStatusSummary } from '@/features/billing/hooks/useBilling.hooks';
import { SubscriptionStatus, UserRole } from '@/types/enums';

interface SubscriptionAccessGateProps {
  children: ReactNode;
}

function formatDate(value?: string | null) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(date);
}

function ExpiredAccessState({
  role,
  planName,
  currentPeriodEnd,
}: {
  role: UserRole;
  planName?: string;
  currentPeriodEnd?: string;
}) {
  const canManageBilling = role === UserRole.ADMIN || role === UserRole.OWNER;
  const endedAt = formatDate(currentPeriodEnd);

  return (
    <section className="flex min-h-[52vh] w-full items-center justify-center p-4 md:p-8" aria-labelledby="subscription-access-title">
      <Card className="w-full max-w-2xl overflow-hidden border-destructive/20 shadow-sm">
        <div className="h-1.5 w-full bg-destructive/70" />
        <CardHeader className="items-center px-6 pt-8 text-center sm:px-10">
          <div className="mb-2 flex size-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive ring-1 ring-destructive/15">
            <LockKeyhole className="size-8" aria-hidden="true" />
          </div>
          <Badge variant="destructive" className="mb-2 gap-1.5">
            <AlertTriangle className="size-3.5" />
            Abonnement expiré
          </Badge>
          <CardTitle id="subscription-access-title" className="text-2xl tracking-tight sm:text-3xl">
            Votre espace de gestion est suspendu
          </CardTitle>
          <CardDescription className="max-w-xl text-sm leading-relaxed sm:text-base">
            {canManageBilling
              ? 'Le délai de grâce est terminé. Régularisez la facture de renouvellement pour rétablir les fonctionnalités de votre organisation.'
              : 'Le délai de grâce de votre organisation est terminé. Contactez le propriétaire ou l’administrateur pour qu’il régularise l’abonnement.'}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4 px-6 sm:px-10">
          <div className="grid gap-3 rounded-xl border bg-muted/30 p-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Formule</p>
              <p className="mt-1 font-semibold">{planName || 'Abonnement Hofeti'}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Fin de la période précédente</p>
              <p className="mt-1 font-semibold">{endedAt || 'Échéance dépassée'}</p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-lg bg-emerald-500/5 p-3 text-sm text-muted-foreground ring-1 ring-emerald-500/15">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden="true" />
            <p>
              Votre compte, votre organisation et vos données sont conservés. L’accès sera rétabli automatiquement après confirmation du paiement.
            </p>
          </div>
        </CardContent>

        <CardFooter className="flex flex-col gap-2 border-t bg-muted/20 px-6 py-5 sm:flex-row sm:justify-center sm:px-10">
          {canManageBilling ? (
            <Button asChild className="w-full sm:w-auto">
              <Link href="/settings/billing">
                <CreditCard className="size-4" />
                Régulariser mon abonnement
              </Link>
            </Button>
          ) : (
            <Button asChild variant="outline" className="w-full sm:w-auto">
              <Link href="/notifications">
                <Bell className="size-4" />
                Consulter les notifications
              </Link>
            </Button>
          )}
        </CardFooter>
      </Card>
    </section>
  );
}

/**
 * Blocks role workspaces only after the subscription is EXPIRED.
 * PAST_DUE remains accessible during the five-day grace period.
 * Billing, notifications and profile pages live outside these role layouts.
 */
export function SubscriptionAccessGate({ children }: SubscriptionAccessGateProps) {
  const pathname = usePathname() ?? '';
  const normalizedPathname = pathname.replace(/\/+$/, '') || '/';
  const isWorkspaceDashboard =
    normalizedPathname === '/admin' ||
    normalizedPathname === '/manager' ||
    normalizedPathname === '/owner-portal';

  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const role = user?.role;
  const appliesToRole =
    role === UserRole.ADMIN || role === UserRole.OWNER || role === UserRole.MANAGER;
  const enabled = Boolean(isAuthenticated && appliesToRole && user?.organizationId);

  const subscriptionQuery = useSubscriptionStatusSummary(
    user?.organizationId,
    enabled && !isWorkspaceDashboard,
  );

  // Keep the dashboards exactly as they are: the global expiration banner remains
  // visible in the layout, while KPI cards and read-only dashboard sections stay rendered.
  // Management subpages are still replaced by a clear suspension state when EXPIRED.
  if (isWorkspaceDashboard) return <>{children}</>;

  if (!enabled || isAuthLoading) return <>{children}</>;

  if (subscriptionQuery.isLoading && !subscriptionQuery.data) {
    return (
      <div className="flex min-h-[52vh] flex-col items-center justify-center gap-3 p-8 text-center">
        <LoadingSpinner size={28} />
        <p className="text-sm text-muted-foreground">Vérification de votre abonnement…</p>
      </div>
    );
  }

  if (subscriptionQuery.data?.status === SubscriptionStatus.EXPIRED && role) {
    return (
      <ExpiredAccessState
        role={role}
        planName={subscriptionQuery.data.planName}
        currentPeriodEnd={subscriptionQuery.data.currentPeriodEnd}
      />
    );
  }

  return <>{children}</>;
}
