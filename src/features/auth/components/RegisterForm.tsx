"use client";
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import PhoneInput from 'react-phone-number-input';
import 'react-phone-number-input/style.css';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { RegisterCredentials, RegisterSchema } from '../schemas/authSchemas';
import { BillingInterval } from '@/types/enums';
import { useBillingPlans } from '@/features/billing/hooks/useBilling.hooks';
import { useAuth } from '../hooks/useAuth';
import { PasswordInput } from '@/components/shared/password-input';

export function RegisterForm() {
  const params = useSearchParams();
  const { register } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const { data: availablePlans, isLoading: isPlansLoading, isError: plansError } = useBillingPlans();

  const form = useForm<RegisterCredentials>({
    resolver: zodResolver(RegisterSchema),
    defaultValues: {
      email: '',
      password: '',
      firstName: '',
      lastName: '',
      phone: '',
      companyName: '',
      planSlug: params.get('plan') || 'basic',
      billingInterval: params.get('billingInterval') === BillingInterval.YEARLY ? BillingInterval.YEARLY : BillingInterval.MONTHLY,
      acceptLegalDocuments: false,
    },
  });

  useEffect(() => {
    form.setValue('planSlug', params.get('plan') || 'basic');
    form.setValue('billingInterval', params.get('billingInterval') === BillingInterval.YEARLY ? BillingInterval.YEARLY : BillingInterval.MONTHLY);
  }, [form, params]);

  const selectedPlanSlug = form.watch('planSlug');
  const selectedBillingInterval = form.watch('billingInterval');
  const selectedPlan = availablePlans?.find((plan) => plan.slug.toLowerCase() === selectedPlanSlug.toLowerCase());
  const selectedPlanPrice = selectedPlan?.prices?.find(
    (price) => price.active && price.interval === selectedBillingInterval && price.currency === 'XOF',
  );
  const canSubmitRegistration = Boolean(selectedPlanPrice) && !isPlansLoading && !plansError;

  function formatSelectedPrice(amount: number | string, currency: string) {
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount)) return 'Tarif indisponible';
    const formatted = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(numericAmount);
    return `${formatted} ${currency === 'XOF' ? 'F CFA' : currency}`;
  }

  async function onSubmit(data: RegisterCredentials) {
    setError(null);
    try {
      await register(data);
    } catch (e: any) {
      setError(
        e.response?.data?.message ||
        "Une erreur est survenue lors de l'inscription.",
      );
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center lg:text-left">
        <h1 className="text-2xl font-semibold">Créer votre compte</h1>
        <p className="text-sm text-muted-foreground">
          Démarrez votre gestion immobilière.
        </p>
      </div>
      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}
      {selectedPlan && (
        <div className="rounded-xl border border-primary/25 bg-primary/5 p-4" aria-live="polite">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Formule sélectionnée</p>
              <p className="mt-1 font-semibold text-foreground">{selectedPlan.name}</p>
              <p className="text-xs text-muted-foreground">Essai gratuit de 14 jours · {selectedBillingInterval === BillingInterval.YEARLY ? 'Facturation annuelle ensuite' : 'Facturation mensuelle ensuite'}</p>
            </div>
            <div className="text-right">
              <p className="font-semibold text-foreground">
                {selectedPlanPrice ? formatSelectedPrice(selectedPlanPrice.amount, selectedPlanPrice.currency) : 'Tarif indisponible'}
              </p>
              <p className="text-xs text-muted-foreground">/{selectedBillingInterval === BillingInterval.YEARLY ? 'an' : 'mois'} après l’essai</p>
            </div>
          </div>
        </div>
      )}
      {!isPlansLoading && (!selectedPlan || !selectedPlanPrice) && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive" role="alert">
          {plansError
            ? 'Impossible de vérifier les tarifs pour le moment. Actualisez la page avant de créer votre compte.'
            : 'La formule ou la périodicité sélectionnée n’est plus disponible. Retournez aux tarifs pour choisir une offre active.'}
        </p>
      )}
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-4"
        >
          <FormField
            control={form.control}
            name="companyName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Entreprise / Organisation</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="lastName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nom</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="firstName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Prénom</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Téléphone</FormLabel>
                <FormControl>
                  <div className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-within:outline-none focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                    <PhoneInput
                      defaultCountry="TG"
                      international
                      countryCallingCodeEditable={false}
                      value={field.value}
                      onChange={(value) => field.onChange(value || '')}
                      // Cette classe supprime les styles d'input par défaut du package
                      className="flex flex-1 items-center gap-2 custom-phone-input"
                    />
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input type="email" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Mot de passe</FormLabel>
                <FormControl>
                  <PasswordInput {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="acceptLegalDocuments"
            render={({ field }) => (
              <FormItem className="rounded-lg border border-border bg-secondary/30 p-3">
                <div className="flex items-start gap-3">
                  <FormControl>
                    <Checkbox
                      id="accept-legal-documents"
                      checked={field.value}
                      onCheckedChange={(checked) => field.onChange(checked === true)}
                      aria-invalid={Boolean(form.formState.errors.acceptLegalDocuments)}
                      aria-describedby="legal-documents-description"
                    />
                  </FormControl>
                  <div className="space-y-1">
                    <label htmlFor="accept-legal-documents" className="cursor-pointer text-sm font-medium leading-5 text-foreground">
                      J’accepte les conditions d’utilisation de Hofeti.
                    </label>
                    <p id="legal-documents-description" className="text-xs leading-5 text-muted-foreground">
                      Je reconnais avoir pris connaissance de la <Link href="/politique-de-confidentialite" target="_blank" rel="noreferrer" className="font-medium text-primary underline underline-offset-2">politique de confidentialité</Link> et de la <Link href="/politique-cookies" target="_blank" rel="noreferrer" className="font-medium text-primary underline underline-offset-2">politique de cookies</Link>.
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Consulter les <Link href="/conditions-utilisation" target="_blank" rel="noreferrer" className="font-medium text-primary underline underline-offset-2">conditions générales d’utilisation</Link>.
                    </p>
                  </div>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button
            type="submit"
            className="w-full"
            disabled={form.formState.isSubmitting || !canSubmitRegistration}
          >
            {form.formState.isSubmitting
              ? 'Inscription...'
              : "S'inscrire"}
          </Button>
        </form>
      </Form>
      <p className="text-sm text-muted-foreground">
        Déjà inscrit ?{' '}
        <Link href="/login" className="text-primary hover:underline">
          Se connecter
        </Link>
      </p>
    </div>
  );
}
