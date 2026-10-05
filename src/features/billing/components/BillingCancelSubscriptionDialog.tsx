'use client';

import { useState } from 'react';
import { AlertTriangle, Loader2 } from 'lucide-react';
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
import type { BillingSubscription } from '../types/billing';
import { useCancelSubscription } from '../hooks/useBilling.hooks';

export function BillingCancelSubscriptionDialog({
  open,
  onOpenChange,
  subscription,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subscription: BillingSubscription;
}) {
  const cancelSubscription = useCancelSubscription();
  const [error, setError] = useState('');

  const confirmCancellation = async () => {
    setError('');

    try {
      await cancelSubscription.mutateAsync();
      onOpenChange(false);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          'Impossible de programmer la résiliation de l’abonnement.',
      );
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="mb-2 flex size-10 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <AlertTriangle className="size-5" />
          </div>
          <AlertDialogTitle>Résilier l’abonnement ?</AlertDialogTitle>
          <AlertDialogDescription>
            Votre abonnement <strong>{subscription.planPrice.plan?.name}</strong> restera actif jusqu’au{' '}
            <strong>{new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' }).format(new Date(subscription.currentPeriodEnd))}</strong>.
            Aucune nouvelle période ne sera démarrée après cette date.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {error && (
          <div className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
            {error}
          </div>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={cancelSubscription.isPending}>
            Conserver l’abonnement
          </AlertDialogCancel>
          <AlertDialogAction
            disabled={cancelSubscription.isPending}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            onClick={(event) => {
              event.preventDefault();
              void confirmCancellation();
            }}
          >
            {cancelSubscription.isPending && <Loader2 className="size-4 animate-spin" />}
            {cancelSubscription.isPending ? 'Résiliation…' : 'Résilier à la fin de la période'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
