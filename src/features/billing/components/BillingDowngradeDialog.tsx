'use client';

import { useState } from 'react';
import { ArrowDownRight, Loader2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { formatCurrency } from '@/lib/utils';
import { BillingInterval } from '@/types/enums';
import type { BillingPlan, BillingPlanPrice, BillingSubscription } from '../types/billing';
import { intervalLabels } from '../lib/billingLabels';
import { useDowngradeSubscription } from '../hooks/useBilling.hooks';

export function BillingDowngradeDialog({
  open,
  onOpenChange,
  plan,
  price,
  subscription,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  plan: BillingPlan;
  price: BillingPlanPrice;
  subscription: BillingSubscription;
}) {
  const downgrade = useDowngradeSubscription();
  const [error, setError] = useState('');
  const amount = Number(price.amount);

  const confirmDowngrade = async () => {
    setError('');

    try {
      await downgrade.mutateAsync({ planPriceId: price.id });
      onOpenChange(false);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          'Impossible de planifier le changement de plan.',
      );
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="mb-2 flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <ArrowDownRight className="size-5" />
          </div>
          <AlertDialogTitle>Passer au plan {plan.name} à la fin de votre période ?</AlertDialogTitle>
          <AlertDialogDescription>
            Votre plan actuel <strong>{subscription.planPrice.plan?.name}</strong> reste actif jusqu’au{' '}
            <strong>{new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' }).format(new Date(subscription.currentPeriodEnd))}</strong>.
            Le plan <strong>{plan.name}</strong> sera appliqué à cette date, sans créer de facture maintenant.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="rounded-xl border bg-muted/20 p-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="font-semibold">{plan.name}</div>
              <div className="text-sm text-muted-foreground">
                Facturation {intervalLabels[price.interval as BillingInterval]}
              </div>
            </div>
            <div className="text-right">
              <div className="text-lg font-bold">{formatCurrency(amount)} XOF</div>
              <div className="text-xs text-muted-foreground">
                / {price.interval === BillingInterval.MONTHLY ? 'mois' : 'an'}
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
            {error}
          </div>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={downgrade.isPending}>Annuler</AlertDialogCancel>
          <AlertDialogAction
            disabled={downgrade.isPending}
            onClick={(event) => {
              event.preventDefault();
              void confirmDowngrade();
            }}
          >
            {downgrade.isPending && <Loader2 className="size-4 animate-spin" />}
            {downgrade.isPending ? 'Planification…' : `Passer à ${plan.name}`}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
