'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  BellRing,
  Building2,
  CalendarDays,
  Check,
  ChevronRight,
  ClipboardList,
  FileText,
  Home,
  KeyRound,
  Receipt,
  ShieldCheck,
  Users,
  Wallet,
  X,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { useBillingPlans } from '@/features/billing/hooks/useBilling.hooks';
import type { BillingPlan, BillingPlanFeature, BillingPlanPrice } from '@/features/billing/types/billing';
import { BillingInterval, UserRole } from '@/types/enums';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { getRoleRedirectPath } from '@/lib/authUtils';

const supportEmail = process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim();

function formatAmount(value: number | string, currency = 'XOF') {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return 'Tarif indisponible';
  const formatted = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(amount);
  return `${formatted} ${currency === 'XOF' ? 'F CFA' : currency}`;
}

function findFeature(plan: BillingPlan, code: string): BillingPlanFeature | undefined {
  return plan.features?.find((feature) => feature.code === code);
}

function readNumericFeature(plan: BillingPlan, code: string, fallback: number | null = null): number | null {
  const value = findFeature(plan, code)?.value;
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

function formatLimit(value: number) {
  return value < 0 || value >= 1000000 ? 'Illimité' : new Intl.NumberFormat('fr-FR').format(value);
}

function readBooleanFeature(plan: BillingPlan, code: string, fallback: boolean) {
  const value = findFeature(plan, code)?.value;
  return typeof value === 'boolean' ? value : fallback;
}

function getPlanDescription(slug: string) {
  switch (slug.toLowerCase()) {
    case 'basic':
      return 'Pour les propriétaires qui souhaitent structurer leur gestion locative.';
    case 'standard':
      return 'Pour les gestionnaires et les portefeuilles qui se développent.';
    case 'pro':
      return 'Pour les portefeuilles importants et les équipes de gestion.';
    default:
      return 'Une formule adaptée à votre activité de gestion locative.';
  }
}

function getPlanFeatures(plan: BillingPlan) {
  const propertyLimit = readNumericFeature(plan, 'PROPERTY_LIMIT');
  const contractLimit = readNumericFeature(plan, 'CONTRACT_LIMIT', plan.maxContracts);
  const tenantLimit = readNumericFeature(plan, 'TENANT_LIMIT');
  const userLimit = readNumericFeature(plan, 'USER_LIMIT', plan.maxUsers);

  return [
    ...(propertyLimit !== null ? [{ label: `${formatLimit(propertyLimit)} biens immobiliers`, included: true }] : []),
    ...(contractLimit !== null ? [{ label: `${formatLimit(contractLimit)} contrats`, included: true }] : []),
    ...(tenantLimit !== null ? [{ label: `${formatLimit(tenantLimit)} locataires`, included: true }] : []),
    ...(userLimit !== null ? [{ label: `${formatLimit(userLimit)} utilisateur${userLimit > 1 ? 's' : ''}`, included: true }] : []),
    { label: 'Facturation des loyers', included: readBooleanFeature(plan, 'AUTO_INVOICE', plan.hasAutoInvoice) },
    { label: 'Notifications SMS', included: readBooleanFeature(plan, 'SMS', plan.hasSms) },
    { label: 'Rapports avancés', included: readBooleanFeature(plan, 'ADVANCED_REPORTS', false) },
    { label: 'Accès API', included: readBooleanFeature(plan, 'API_ACCESS', false) },
  ];
}

function findActivePrice(plan: BillingPlan, interval: BillingInterval): BillingPlanPrice | null {
  // Registration currently creates subscriptions in XOF; the public price must match that exact price row.
  return plan.prices?.find((price) => price.active && price.interval === interval && price.currency === 'XOF') ?? null;
}

function PricingCard({ plan, interval, popular, isAuthenticated, isAuthLoading, canManageBilling, dashboardHref }: {
  plan: BillingPlan;
  interval: BillingInterval;
  popular: boolean;
  isAuthenticated: boolean;
  isAuthLoading: boolean;
  canManageBilling: boolean;
  dashboardHref: string;
}) {
  const isContactOnly = plan.slug.toLowerCase() === 'premium';
  const price = isContactOnly ? null : findActivePrice(plan, interval);
  const monthlyPrice = findActivePrice(plan, BillingInterval.MONTHLY);
  const features = getPlanFeatures(plan);
  const canRegister = Boolean(price) && !isContactOnly;
  const publicRegistrationHref = `/register?plan=${encodeURIComponent(plan.slug)}&billingInterval=${interval}`;
  const actionHref = !isAuthenticated
    ? publicRegistrationHref
    : canManageBilling
      ? `/settings/billing?billingInterval=${interval}#plans`
      : dashboardHref;
  const actionLabel = !isAuthenticated
    ? 'Essayer cette formule'
    : canManageBilling
      ? 'Gérer mon abonnement'
      : 'Accéder à mon espace';
  const annualSaving = interval === BillingInterval.YEARLY && price && monthlyPrice
    ? Math.max(0, Number(monthlyPrice.amount) * 12 - Number(price.amount))
    : 0;

  return (
    <article className={`relative flex h-full flex-col rounded-2xl border bg-card p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg ${popular ? 'border-primary ring-1 ring-primary/30' : 'border-border'}`}>
      {popular && (
        <span className="absolute -top-3 left-6 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
          Équilibre recommandé
        </span>
      )}
      <div className="mb-5">
        <h3 className="text-xl font-bold">{plan.name}</h3>
        <p className="mt-2 min-h-12 text-sm leading-6 text-muted-foreground">{getPlanDescription(plan.slug)}</p>
      </div>

      <div className="mb-6 rounded-xl bg-secondary/60 p-4">
        {isContactOnly ? (
          <p className="text-2xl font-bold">Sur demande</p>
        ) : price ? (
          <>
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="text-3xl font-bold tracking-tight">{formatAmount(price.amount, price.currency)}</span>
              <span className="text-sm text-muted-foreground">/ {interval === BillingInterval.MONTHLY ? 'mois' : 'an'}</span>
            </div>
            {interval === BillingInterval.YEARLY && (
              <p className="mt-2 text-xs text-muted-foreground">
                Soit {formatAmount(Number(price.amount) / 12, price.currency)} par mois, avec facturation annuelle.
              </p>
            )}
            {annualSaving > 0 && (
              <p className="mt-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Économie de {formatAmount(annualSaving, price.currency)} par rapport à 12 mensualités.
              </p>
            )}
          </>
        ) : (
          <p className="text-sm font-medium text-muted-foreground">Tarif non disponible pour cette périodicité.</p>
        )}
      </div>

      <ul className="mb-7 flex-1 space-y-3">
        {features.map((feature) => (
          <li key={feature.label} className="flex items-start gap-2.5 text-sm">
            {feature.included ? (
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            ) : (
              <X className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/60" aria-hidden="true" />
            )}
            <span className={feature.included ? 'text-foreground' : 'text-muted-foreground'}>{feature.label}</span>
          </li>
        ))}
      </ul>

      {isContactOnly ? (
        <Button asChild className="w-full" variant="outline">
          <Link href={supportEmail ? `mailto:${supportEmail}` : '#a-propos'}>Nous contacter <ArrowRight className="ml-2 h-4 w-4" /></Link>
        </Button>
      ) : !canRegister ? (
        <Button className="w-full" disabled variant={popular ? 'default' : 'outline'}>
          Tarif indisponible
        </Button>
      ) : isAuthLoading ? (
        <Button className="w-full" disabled variant={popular ? 'default' : 'outline'}>
          Vérification de la session…
        </Button>
      ) : (
        <Button asChild className="w-full" variant={popular ? 'default' : 'outline'}>
          <Link href={actionHref}>
            {actionLabel} <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      )}
    </article>
  );
}

function ProductPreview() {
  return (
    <div className="relative mx-auto w-full max-w-xl">
      <div className="absolute -inset-5 rounded-[2rem] bg-primary/10 blur-3xl" />
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground"><Building2 className="h-4 w-4" /></span>
            <div>
              <p className="text-sm font-semibold">Hofeti</p>
              <p className="text-[11px] text-muted-foreground">Aperçu de l'espace de gestion</p>
            </div>
          </div>
          <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">Vue d'ensemble</span>
        </div>
        <div className="grid grid-cols-2 gap-3 p-4 sm:p-5">
          <div className="rounded-xl border border-border p-4">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary"><Home className="h-4 w-4" /></div>
            <p className="text-sm font-semibold">Biens & locaux</p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">Regroupez les biens et les unités locatives.</p>
          </div>
          <div className="rounded-xl border border-border p-4">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary"><FileText className="h-4 w-4" /></div>
            <p className="text-sm font-semibold">Contrats</p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">Retrouvez les baux, dates et conditions.</p>
          </div>
          <div className="rounded-xl border border-border p-4">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary"><Receipt className="h-4 w-4" /></div>
            <p className="text-sm font-semibold">Factures</p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">Suivez les échéances et les factures de loyer.</p>
          </div>
          <div className="rounded-xl border border-border p-4">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary"><Wallet className="h-4 w-4" /></div>
            <p className="text-sm font-semibold">Paiements</p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">Consultez les règlements et leur historique.</p>
          </div>
        </div>
        <div className="mx-4 mb-4 rounded-xl bg-secondary/60 p-4 sm:mx-5 sm:mb-5">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold"><CalendarDays className="h-4 w-4 text-primary" /> Échéances à suivre</div>
          <div className="space-y-2.5">
            <div className="flex items-center justify-between rounded-lg bg-card px-3 py-2.5 text-xs"><span className="text-muted-foreground">Factures à vérifier</span><span className="font-medium">Suivi centralisé</span></div>
            <div className="flex items-center justify-between rounded-lg bg-card px-3 py-2.5 text-xs"><span className="text-muted-foreground">Contrats et échéances</span><span className="font-medium">Vue organisée</span></div>
          </div>
        </div>
        <p className="px-5 pb-4 text-[10px] text-muted-foreground">Illustration de présentation — l'interface et les données réelles dépendent de votre compte.</p>
      </div>
    </div>
  );
}

export default function LandingHomePage() {
  const [interval, setInterval] = useState<BillingInterval>(BillingInterval.MONTHLY);
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const { data: plans, isLoading, isError, refetch, isFetching } = useBillingPlans();
  const canManageBilling = Boolean(
    isAuthenticated && (user?.role === UserRole.ADMIN || user?.role === UserRole.OWNER),
  );
  const dashboardHref = getRoleRedirectPath(user);
  const mainActionHref = isAuthenticated ? dashboardHref : '/register';
  const mainActionLabel = isAuthenticated ? 'Accéder à mon espace' : 'Essayer gratuitement 14 jours';

  const visiblePlans = useMemo(() => {
    return [...(plans ?? [])]
      .filter((plan) => plan.prices?.some((price) => price.active && price.currency === 'XOF'))
      .sort((a, b) => a.id - b.id);
  }, [plans]);

  const activePricePlans = useMemo(
    () => visiblePlans.filter((plan) => findActivePrice(plan, interval)),
    [visiblePlans, interval],
  );

  return (
    <div className="overflow-hidden">
      <section className="relative isolate border-b border-border bg-gradient-to-b from-primary/5 via-background to-background py-16 sm:py-20 lg:py-28">
        <div className="absolute -right-24 top-0 -z-10 h-80 w-80 rounded-full bg-primary/10 blur-3xl" />
        <div className="container mx-auto grid items-center gap-12 px-4 md:px-6 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10">
          <div className="max-w-2xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/5 px-3 py-1.5 text-xs font-semibold text-foreground">
              <span className="h-2 w-2 rounded-full bg-primary" /> Gestion locative, simplement organisée
            </div>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl lg:leading-[1.08]">
              Vos biens, vos loyers et vos contrats <span className="text-primary">au même endroit.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
              Hofeti aide les propriétaires et les gestionnaires à organiser leur parc locatif, suivre les échéances, gérer les locataires et garder une vue claire sur les factures et les paiements.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              {isAuthLoading ? (
                <Button size="lg" className="h-12 px-6 text-base" disabled>Vérification de la session…</Button>
              ) : (
                <Button asChild size="lg" className="h-12 px-6 text-base">
                  <Link href={mainActionHref}>{mainActionLabel} <ArrowRight className="ml-2 h-4 w-4" /></Link>
                </Button>
              )}
              <Button asChild size="lg" variant="outline" className="h-12 px-6 text-base">
                <Link href="#fonctionnalites">Découvrir les fonctionnalités</Link>
              </Button>
            </div>
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-primary" /> Essai gratuit de 14 jours</span>
              <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-primary" /> Sans carte bancaire à l'inscription</span>
              <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-primary" /> Renouvellement manuel</span>
            </div>
          </div>
          <ProductPreview />
        </div>
      </section>

      <section className="border-b border-border bg-card py-7">
        <div className="container mx-auto grid gap-5 px-4 text-sm text-muted-foreground sm:grid-cols-3 sm:px-6">
          <div className="flex items-center gap-3"><Building2 className="h-5 w-5 shrink-0 text-primary" /><span>Biens, bâtiments et locaux</span></div>
          <div className="flex items-center gap-3"><Users className="h-5 w-5 shrink-0 text-primary" /><span>Propriétaires, gestionnaires et locataires</span></div>
          <div className="flex items-center gap-3"><Receipt className="h-5 w-5 shrink-0 text-primary" /><span>Factures, échéances et paiements</span></div>
        </div>
      </section>

      <section className="py-20 sm:py-24">
        <div className="container mx-auto px-4 md:px-6">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Pourquoi Hofeti ?</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Moins de suivi dispersé. Plus de visibilité sur votre gestion.</h2>
            <p className="mt-4 text-muted-foreground">Quand les informations sont réparties entre cahiers, messages et fichiers, il devient difficile de garder le fil. Hofeti rassemble les éléments essentiels de votre activité locative dans un seul espace.</p>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {[
              { icon: ClipboardList, title: 'Des informations éparpillées', text: 'Retrouvez les biens, les occupants, les contrats et les échéances dans un espace organisé.' },
              { icon: CalendarDays, title: 'Des échéances difficiles à suivre', text: 'Consultez les périodes de location, les factures à émettre et les paiements à vérifier.' },
              { icon: Wallet, title: 'Un suivi financier peu lisible', text: 'Repérez les factures réglées, en attente ou en retard et consultez l’historique des opérations.' },
            ].map((item) => (
              <article key={item.title} className="rounded-2xl border border-border bg-card p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><item.icon className="h-5 w-5" /></span>
                <h3 className="mt-5 text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="fonctionnalites" className="scroll-mt-20 bg-secondary/35 py-20 sm:py-24">
        <div className="container mx-auto px-4 md:px-6">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Fonctionnalités</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Les outils essentiels pour suivre votre activité locative</h2>
            <p className="mt-4 text-muted-foreground">Une vue structurée de votre portefeuille, des contrats et des opérations courantes, avec des fonctionnalités qui varient selon la formule choisie.</p>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Building2, title: 'Biens et locaux', text: 'Organisez vos propriétés, immeubles, appartements et unités locatives.' },
              { icon: FileText, title: 'Contrats de location', text: 'Centralisez les informations des baux, les parties et les périodes contractuelles.' },
              { icon: Receipt, title: 'Factures de loyer', text: 'Préparez et suivez les factures liées aux périodes de location.' },
              { icon: Wallet, title: 'Suivi des paiements', text: 'Consultez les règlements enregistrés et identifiez les factures restant à traiter.' },
              { icon: Users, title: 'Espace locataire', text: 'Donnez aux locataires un accès à leurs informations, documents et paiements.' },
              { icon: BellRing, title: 'Notifications', text: 'Suivez les notifications et, selon la formule et la configuration, les alertes SMS.' },
              { icon: BarChart3, title: 'Rapports', text: 'Consultez les indicateurs et rapports disponibles dans votre formule.' },
              { icon: ShieldCheck, title: 'Accès par rôle', text: 'Les espaces et les actions disponibles dépendent du rôle de chaque utilisateur.' },
            ].map((feature) => (
              <article key={feature.title} className="rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/40">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><feature.icon className="h-5 w-5" /></span>
                <h3 className="mt-4 font-semibold">{feature.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{feature.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-card py-16 sm:py-20">
        <div className="container mx-auto grid gap-10 px-4 md:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <div className="max-w-xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Une gestion mieux organisée</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Les bonnes informations, au bon endroit, pour les bonnes personnes.</h2>
            <p className="mt-4 leading-7 text-muted-foreground">La gestion locative implique des informations qui doivent rester organisées et accessibles aux personnes autorisées. Hofeti structure les espaces et les actions selon l’organisation et le rôle de chaque utilisateur.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <article className="rounded-2xl border border-border bg-background p-5">
              <Building2 className="h-5 w-5 text-primary" />
              <h3 className="mt-3 font-semibold">Un espace par organisation</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">Retrouvez les biens, contrats et opérations rattachés à votre organisation.</p>
            </article>
            <article className="rounded-2xl border border-border bg-background p-5">
              <ShieldCheck className="h-5 w-5 text-primary" />
              <h3 className="mt-3 font-semibold">Des accès par rôle</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">Les espaces et les actions proposés dépendent du rôle attribué à chaque utilisateur.</p>
            </article>
            <article className="rounded-2xl border border-border bg-background p-5 sm:col-span-2">
              <ClipboardList className="h-5 w-5 text-primary" />
              <h3 className="mt-3 font-semibold">Un suivi plus lisible</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">Consultez les factures, paiements, échéances et informations de vos contrats depuis des espaces dédiés.</p>
            </article>
          </div>
        </div>
      </section>

      <section id="comment-ca-marche" className="scroll-mt-20 py-20 sm:py-24">
        <div className="container mx-auto px-4 md:px-6">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Démarrage</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Mettez votre gestion en place étape par étape</h2>
            <p className="mt-4 text-muted-foreground">Vous pouvez commencer avec votre organisation et enrichir votre espace au fur et à mesure.</p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { number: '01', icon: KeyRound, title: 'Créez votre compte', text: 'Renseignez les informations de votre organisation et démarrez votre essai.' },
              { number: '02', icon: Home, title: 'Ajoutez vos biens', text: 'Enregistrez vos propriétés et les locaux ou unités que vous mettez en location.' },
              { number: '03', icon: FileText, title: 'Enregistrez vos contrats', text: 'Ajoutez les locataires, les loyers, les charges et les dates importantes du bail.' },
              { number: '04', icon: CalendarDays, title: 'Suivez votre activité', text: 'Consultez les factures, les règlements, les échéances et les notifications.' },
            ].map((step) => (
              <div key={step.number} className="relative rounded-2xl border border-border bg-card p-6">
                <div className="flex items-center justify-between"><span className="text-sm font-bold tracking-widest text-primary">{step.number}</span><step.icon className="h-5 w-5 text-muted-foreground" /></div>
                <h3 className="mt-6 text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="tarifs" className="scroll-mt-20 bg-secondary/35 py-20 sm:py-24">
        <div className="container mx-auto px-4 md:px-6">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Tarifs</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Choisissez la formule adaptée à votre portefeuille</h2>
            <p className="mt-4 text-muted-foreground">Les tarifs et les limites ci-dessous sont chargés depuis les offres actives de Hofeti. Vous pouvez comparer les périodicités avant de créer votre compte.</p>
          </div>

          <div className="mt-8 flex justify-center">
            <div className="inline-flex rounded-xl border border-border bg-card p-1" role="group" aria-label="Périodicité de facturation">
              <button type="button" onClick={() => setInterval(BillingInterval.MONTHLY)} aria-pressed={interval === BillingInterval.MONTHLY} className={`rounded-lg px-5 py-2.5 text-sm font-medium transition-colors ${interval === BillingInterval.MONTHLY ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>
                Mensuel
              </button>
              <button type="button" onClick={() => setInterval(BillingInterval.YEARLY)} aria-pressed={interval === BillingInterval.YEARLY} className={`rounded-lg px-5 py-2.5 text-sm font-medium transition-colors ${interval === BillingInterval.YEARLY ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>
                Annuel
              </button>
            </div>
          </div>

          {isLoading ? (
            <div className="mt-10 grid gap-5 md:grid-cols-3" aria-live="polite">
              {[0, 1, 2].map((item) => <div key={item} className="h-[28rem] animate-pulse rounded-2xl border border-border bg-card" />)}
            </div>
          ) : isError ? (
            <div className="mx-auto mt-10 max-w-xl rounded-2xl border border-destructive/30 bg-card p-6 text-center" role="alert">
              <p className="font-semibold">Les tarifs ne peuvent pas être chargés pour le moment.</p>
              <p className="mt-2 text-sm text-muted-foreground">Réessayez dans un instant. Les prix ne sont pas affichés lorsqu'ils ne peuvent pas être vérifiés auprès du service de facturation.</p>
              <Button className="mt-4" variant="outline" onClick={() => refetch()} disabled={isFetching}>Réessayer</Button>
            </div>
          ) : activePricePlans.length ? (
            <div className="mx-auto mt-10 grid max-w-6xl items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
              {activePricePlans.map((plan) => (
                <PricingCard
                  key={plan.id}
                  plan={plan}
                  interval={interval}
                  popular={plan.slug.toLowerCase() === 'standard'}
                  isAuthenticated={isAuthenticated}
                  isAuthLoading={isAuthLoading}
                  canManageBilling={canManageBilling}
                  dashboardHref={dashboardHref}
                />
              ))}
            </div>
          ) : (
            <div className="mx-auto mt-10 max-w-xl rounded-2xl border border-border bg-card p-6 text-center">
              <p className="font-semibold">Aucun tarif actif pour cette périodicité.</p>
              <p className="mt-2 text-sm text-muted-foreground">Choisissez une autre périodicité ou contactez Hofeti pour obtenir des informations.</p>
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-center text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-primary" /> Essai de 14 jours</span>
            <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-primary" /> Pas de paiement à l'inscription</span>
            <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-primary" /> Renouvellement manuel</span>
          </div>
        </div>
      </section>

      <section id="faq" className="scroll-mt-20 py-20 sm:py-24">
        <div className="container mx-auto grid gap-10 px-4 md:px-6 lg:grid-cols-[0.75fr_1.25fr]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Questions fréquentes</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Les réponses avant de commencer</h2>
            <p className="mt-4 text-muted-foreground">Une question sur votre formule ou le fonctionnement de la plateforme ? Consultez les informations ci-dessous ou contactez-nous.</p>
            {supportEmail ? <a href={`mailto:${supportEmail}`} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">Contacter Hofeti <ArrowRight className="h-4 w-4" /></a> : <p className="mt-6 text-sm text-muted-foreground">Coordonnées de contact à compléter avant publication.</p>}
          </div>
          <div className="space-y-3">
            {[
              { q: 'Combien de temps dure l’essai gratuit ?', a: 'Chaque nouvelle organisation commence par un essai de 14 jours. Les fonctionnalités disponibles dépendent de la formule choisie.' },
              { q: 'Dois-je renseigner une carte bancaire pour commencer ?', a: 'Non. Le formulaire de création de compte ne demande pas de moyen de paiement. Le règlement intervient lorsque vous choisissez de payer une facture d’abonnement.' },
              { q: 'L’abonnement est-il renouvelé automatiquement ?', a: 'Non. Dans la version actuelle de Hofeti, le renouvellement de l’abonnement est manuel. Une facture de renouvellement est mise à disposition et le titulaire doit effectuer le paiement.' },
              { q: 'Que se passe-t-il si je paie après la date d’échéance ?', a: 'Un délai de grâce de cinq jours est prévu après l’échéance. À son terme, si la facture reste impayée, les fonctionnalités de gestion peuvent être suspendues. Les espaces de facturation et de notification restent accessibles pour régulariser la situation.' },
              { q: 'Les locataires peuvent-ils accéder à leurs informations ?', a: 'Oui. Le portail locataire permet aux locataires invités d’accéder aux informations, documents et paiements mis à leur disposition.' },
              { q: 'Puis-je changer de formule ou résilier ?', a: 'Les changements de formule et la résiliation se gèrent depuis l’espace Abonnement & facturation. Les modalités et la date d’effet sont indiquées avant confirmation.' },
              { q: 'Quels moyens de paiement sont disponibles ?', a: 'Les moyens de paiement effectivement disponibles sont présentés au moment du règlement. Ils peuvent varier selon la configuration et le prestataire de paiement.' },
            ].map((item) => (
              <details key={item.q} className="group rounded-xl border border-border bg-card p-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">
                  <span>{item.q}</span><ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-90" />
                </summary>
                <p className="mt-3 pr-7 text-sm leading-6 text-muted-foreground">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="a-propos" className="border-y border-border bg-secondary/35 py-16">
        <div className="container mx-auto grid gap-8 px-4 md:grid-cols-[1fr_auto] md:items-center md:px-6">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">À propos de Hofeti</p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">Un outil pensé autour du quotidien de la location.</h2>
            <p className="mt-3 leading-7 text-muted-foreground">Hofeti rassemble les tâches qui rythment la gestion locative : organiser les biens, suivre les contrats, préparer les factures et garder une trace des paiements. Son nom s’inspire du mot ewe associé au loyer.</p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5 text-sm">
            <p className="font-semibold">Une question ?</p>
            {supportEmail ? <a href={`mailto:${supportEmail}`} className="mt-2 inline-flex items-center gap-2 text-primary hover:underline">{supportEmail} <ArrowRight className="h-4 w-4" /></a> : <p className="mt-2 text-muted-foreground">Adresse e-mail de contact à renseigner.</p>}
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24">
        <div className="container mx-auto px-4 md:px-6">
          <div className="relative overflow-hidden rounded-3xl bg-foreground px-6 py-12 text-background sm:px-12 sm:py-16">
            <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
            <div className="relative mx-auto max-w-3xl text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Passez à une gestion mieux organisée</p>
              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">Commencez à suivre votre gestion locative avec Hofeti.</h2>
              <p className="mt-4 text-background/70">Créez votre espace, ajoutez vos biens et retrouvez vos informations locatives au même endroit.</p>
              {isAuthLoading ? (
                <Button size="lg" className="mt-8 h-12 px-6 text-base" disabled>Vérification de la session…</Button>
              ) : (
                <Button asChild size="lg" className="mt-8 h-12 px-6 text-base">
                  <Link href={mainActionHref}>{isAuthenticated ? 'Accéder à mon espace' : 'Créer mon compte'} <ArrowRight className="ml-2 h-4 w-4" /></Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
