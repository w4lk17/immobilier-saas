'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, Loader2, Smartphone, WalletCards } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatCurrency } from '@/lib/utils';
import { BillingInterval, PaymentMethodType, PaymentProvider } from '@/types/enums';
import { intervalLabels, paymentMethodLabels, paymentProviderLabels } from '../lib/billingLabels';
import { BillingPlan, BillingPlanPrice, BillingSubscription } from '../types/billing';
import { useCreateSubscriptionCheckout, useReplacePastDueRenewal, useUpgradeSubscription } from '../hooks/useBilling.hooks';

const provider = (process.env.NEXT_PUBLIC_PAYMENT_PROVIDER || 'MOCK') as PaymentProvider;

function makeIdempotencyKey() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `billing-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function formatAmount(price: BillingPlanPrice) {
  const amount = typeof price.amount === 'number' ? price.amount : Number(price.amount);
  return formatCurrency(amount);
}

function methodsForProvider(currentProvider: PaymentProvider): PaymentMethodType[] {
  switch (currentProvider) {
    case PaymentProvider.PI_SPI:
      return [PaymentMethodType.PI_SPI];
    case PaymentProvider.CINETPAY:
      return [PaymentMethodType.MOBILE_MONEY, PaymentMethodType.CARD];
    default:
      return [PaymentMethodType.MOBILE_MONEY, PaymentMethodType.CARD, PaymentMethodType.PI_SPI];
  }
}

export function BillingCheckoutDialog({
  open,
  onOpenChange,
  plan,
  price,
  subscription,
  replacePendingRenewal = false,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  plan: BillingPlan;
  price: BillingPlanPrice;
  subscription: BillingSubscription | null;
  replacePendingRenewal?: boolean;
}) {
  const checkout = useCreateSubscriptionCheckout();
  const upgrade = useUpgradeSubscription();
  const replaceRenewal = useReplacePastDueRenewal();
  const router = useRouter();
  const methods = useMemo(() => methodsForProvider(provider), []);
  const [method, setMethod] = useState<PaymentMethodType>(methods[0]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [message, setMessage] = useState('');
  const [payerAlias, setPayerAlias] = useState('');
  const isUpgrade = Boolean(subscription && subscription.status === 'ACTIVE');

  useEffect(() => {
    if (open) {
      setMethod(methodsForProvider(provider)[0]);
      setIsProcessing(false);
      setMessage('');
      setPayerAlias('');
    }
  }, [open, price.id]);

  const runPayment = async () => {
    setMessage('');
    if (provider === PaymentProvider.PI_SPI && !payerAlias.trim()) {
      setMessage('Veuillez renseigner votre identifiant PI-SPI (alias ou numéro associé).');
      return;
    }
    setIsProcessing(true);

    try {
      const payload = {
        planPriceId: price.id,
        provider,
        method,
        ...(provider === PaymentProvider.PI_SPI ? { payerAlias: payerAlias.trim() } : {}),
      };

      const idempotencyKey = makeIdempotencyKey();
      const response = isUpgrade
        ? await upgrade.mutateAsync({ payload, idempotencyKey })
        : replacePendingRenewal
          ? await replaceRenewal.mutateAsync({ payload, idempotencyKey })
          : await checkout.mutateAsync({ payload, idempotencyKey });

      onOpenChange(false);
      router.push(`/billing/payment/${response.payment.id}`);
    } catch (error: any) {
      const activeTransactionId = error?.response?.data?.transactionId;
      if (activeTransactionId) {
        onOpenChange(false);
        router.push(`/billing/payment/${activeTransactionId}`);
        return;
      }
      setMessage(
        error?.response?.data?.message ||
        error?.message ||
        'Impossible de démarrer le paiement.',
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isUpgrade
              ? `Passer au plan ${plan.name}`
              : replacePendingRenewal
                ? `Choisir la formule ${plan.name}`
                : `Souscrire au plan ${plan.name}`}
          </DialogTitle>
          <DialogDescription>
            {replacePendingRenewal
              ? 'Votre facture de renouvellement sera conservée si elle correspond déjà à cette formule ; sinon elle sera annulée et remplacée. Votre accès sera réactivé après confirmation du paiement.'
              : 'Confirmez votre offre, choisissez le moyen de paiement, puis poursuivez vers le suivi de la transaction.'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <div className="rounded-xl border bg-muted/20 p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="font-semibold">{plan.name}</div>
                <div className="text-sm text-muted-foreground">
                  Facturation {intervalLabels[price.interval as BillingInterval]}
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold">{formatAmount(price)}</div>
                <div className="text-xs text-muted-foreground">
                  / {price.interval === BillingInterval.MONTHLY ? 'mois' : 'an'}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <div className="font-medium">Moyen de paiement</div>
              <div className="text-sm text-muted-foreground">
                Fournisseur : {paymentProviderLabels[provider]}
              </div>
            </div>

            <div className="grid gap-2 sm:grid-cols-3">
              {methods.map((item) => {
                const selected = method === item;
                const Icon = item === PaymentMethodType.CARD ? WalletCards : Smartphone;
                return (
                  <button
                    key={item}
                    type="button"
                    disabled={isProcessing}
                    onClick={() => setMethod(item)}
                    className={`flex min-h-20 flex-col items-center justify-center gap-2 rounded-lg border px-3 py-3 text-center text-sm transition-colors ${selected ? 'border-primary bg-primary/5 text-foreground' : 'hover:bg-muted/50'}`}
                  >
                    <Icon className="size-5" />
                    {paymentMethodLabels[item]}
                  </button>
                );
              })}
            </div>
          </div>

          {provider === PaymentProvider.PI_SPI && (
            <div className="space-y-2">
              <label htmlFor="subscription-pi-spi-alias" className="text-sm font-medium">Identifiant PI-SPI (alias ou numéro)</label>
              <Input
                id="subscription-pi-spi-alias"
                value={payerAlias}
                onChange={(event) => setPayerAlias(event.target.value)}
                placeholder="Ex. alias ou numéro associé à PI-SPI"
                disabled={isProcessing}
                autoComplete="off"
              />
            </div>
          )}

          {provider === PaymentProvider.MOCK && (
            <div className="flex items-start gap-3 rounded-lg border border-dashed p-3 text-sm">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <div>
                <div className="font-medium">Mode développement</div>
                <div className="text-muted-foreground">
                  La transaction sera créée en mode MOCK. Vous pourrez ensuite tester sa confirmation depuis la page de suivi.
                </div>
              </div>
            </div>
          )}

          {message && (
            <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
              {message}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isProcessing}>
            Annuler
          </Button>
          <Button onClick={runPayment} disabled={isProcessing || (provider === PaymentProvider.PI_SPI && !payerAlias.trim())}>
            {isProcessing && <Loader2 className="size-4 animate-spin" />}
            {isProcessing ? 'Initialisation…' : isUpgrade ? 'Continuer vers le paiement' : replacePendingRenewal ? 'Confirmer la formule et payer' : 'Souscrire et payer'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
