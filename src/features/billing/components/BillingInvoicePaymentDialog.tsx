'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, CreditCard, Loader2, Smartphone } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/utils';
import { InvoiceStatus, PaymentMethodType, PaymentProvider } from '@/types/enums';
import { invoiceStatusLabels, paymentMethodLabels, paymentProviderLabels } from '../lib/billingLabels';
import { BillingInvoice } from '../types/billing';
import { useCreateInvoicePayment } from '../hooks/useBilling.hooks';

const provider = (process.env.NEXT_PUBLIC_PAYMENT_PROVIDER || 'MOCK') as PaymentProvider;

function makeIdempotencyKey() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `invoice-${Date.now()}-${Math.random().toString(36).slice(2)}`;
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

function amount(value: number | string) {
  return typeof value === 'number' ? value : Number(value);
}

export function BillingInvoicePaymentDialog({
  open,
  onOpenChange,
  invoice,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invoice: BillingInvoice;
}) {
  const createPayment = useCreateInvoicePayment();
  const router = useRouter();
  const methods = useMemo(() => methodsForProvider(provider), []);
  const [method, setMethod] = useState<PaymentMethodType>(methods[0]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [message, setMessage] = useState('');

  const remaining = Math.max(amount(invoice.amountDue) - amount(invoice.paidAmount), 0);
  const canPay = invoice.status === InvoiceStatus.PENDING || invoice.status === InvoiceStatus.PARTIAL || invoice.status === InvoiceStatus.OVERDUE;

  useEffect(() => {
    if (open) {
      setMethod(methodsForProvider(provider)[0]);
      setIsProcessing(false);
      setMessage('');
    }
  }, [open, invoice.id]);

  const runPayment = async () => {
    if (!canPay || remaining <= 0) return;
    setMessage('');
    setIsProcessing(true);

    try {
      const response = await createPayment.mutateAsync({
        invoiceId: invoice.id,
        payload: { provider, method },
        idempotencyKey: makeIdempotencyKey(),
      });
      onOpenChange(false);
      router.push(`/billing/payment/${response.payment.id}`);
    } catch (error: any) {
      setMessage(
        error?.response?.data?.message || error?.message || 'Impossible de démarrer le paiement.',
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Payer la facture {invoice.invoiceNumber}</DialogTitle>
          <DialogDescription>
            Réglez le solde restant de votre facture d’abonnement Hofeti, puis suivez la transaction.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <div className="rounded-xl border bg-muted/20 p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="font-semibold">Montant restant</div>
                <div className="mt-1 text-sm text-muted-foreground">
                  {invoiceStatusLabels[invoice.status] ?? invoice.status}
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold">{formatCurrency(remaining)}</div>
                <div className="text-xs text-muted-foreground">XOF</div>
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
                const Icon = item === PaymentMethodType.CARD ? CreditCard : Smartphone;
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

          {provider === PaymentProvider.MOCK && (
            <div className="flex items-start gap-3 rounded-lg border border-dashed p-3 text-sm">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <div>
                <div className="font-medium">Mode développement</div>
                <div className="text-muted-foreground">
                  Le paiement sera créé en mode MOCK et pourra être confirmé depuis la page de suivi.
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
          <Button onClick={runPayment} disabled={isProcessing || !canPay || remaining <= 0}>
            {isProcessing && <Loader2 className="size-4 animate-spin" />}
            {isProcessing ? 'Initialisation…' : `Payer ${formatCurrency(remaining)}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
