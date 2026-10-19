"use client";

import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Clock3,
  FileText,
  Home,
  RefreshCw,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { useOwnerDashboard } from "@/features/dashboard/hooks/useDashboard.hooks";
import { getRentPeriodInfo } from "@/features/billing/lib/rentPeriod";
import { formatDate, formatDateTime } from "@/lib/dateUtils";
import { formatCurrency } from "@/lib/utils";

function personName(user?: { firstName?: string | null; lastName?: string | null } | null) {
  const name = [user?.firstName, user?.lastName].filter(Boolean).join(" ").trim();
  return name || "Locataire";
}

function propertyStatus(property: any): "occupied" | "vacant" | "maintenance" | "unavailable" {
  if (property.contracts?.length) return "occupied";
  if (property.status === "MAINTENANCE") return "maintenance";
  if (property.status === "AVAILABLE" || property.status === "FOR_RENT") return "vacant";
  return "unavailable";
}

function statusLabel(status: ReturnType<typeof propertyStatus>) {
  switch (status) {
    case "occupied": return "Occupé";
    case "vacant": return "Vacant";
    case "maintenance": return "En maintenance";
    default: return "Indisponible";
  }
}

function statusStyles(status: ReturnType<typeof propertyStatus>) {
  switch (status) {
    case "occupied": return { icon: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300", badge: "border-emerald-500 text-emerald-700 dark:text-emerald-300" };
    case "vacant": return { icon: "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300", badge: "border-amber-500 text-amber-700 dark:text-amber-300" };
    case "maintenance": return { icon: "bg-orange-100 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300", badge: "border-orange-500 text-orange-700 dark:text-orange-300" };
    default: return { icon: "bg-muted text-muted-foreground", badge: "border-muted-foreground/30 text-muted-foreground" };
  }
}

export default function OwnerDashboardPage() {
  const query = useOwnerDashboard();
  const dashboard = query.data;

  if (query.isLoading && !dashboard) {
    return <div className="flex min-h-[50vh] items-center justify-center"><LoadingSpinner size={32} /></div>;
  }

  if (query.isError && !dashboard) {
    return (
      <div className="min-w-0 p-4 md:p-6">
        <Alert variant="destructive" className="mx-auto max-w-2xl">
          <AlertCircle className="size-4" />
          <AlertTitle>Impossible de charger le tableau de bord</AlertTitle>
          <AlertDescription className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span>Les données du portefeuille ne sont pas disponibles pour le moment.</span>
            <Button size="sm" variant="outline" onClick={() => query.refetch()}><RefreshCw className="mr-2 size-4" />Réessayer</Button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const properties = (dashboard?.propertySummary ?? []).map((property: any) => {
    const activeContract = property.contracts?.[0];
    return {
      id: property.id,
      name: property.name || property.address || `Bien #${property.id}`,
      address: property.address || "Adresse non renseignée",
      status: propertyStatus(property),
      monthlyIncome: activeContract
        ? Number(activeContract.rentAmount ?? 0) + Number(activeContract.chargesAmount ?? 0)
        : 0,
      tenant: activeContract?.tenant?.user ? personName(activeContract.tenant.user) : null,
      contractEnd: activeContract?.endDate ?? null,
    };
  });
  const payments = dashboard?.recentPayments ?? [];
  const expenses = dashboard?.recentExpenses ?? [];
  const totalProperties = dashboard?.totalProperties ?? 0;
  const occupiedProperties = dashboard?.occupiedProperties ?? 0;
  const vacantProperties = dashboard?.vacantProperties ?? 0;
  const occupancyRate = dashboard?.occupancyRate ?? 0;

  return (
    <main className="mx-auto w-full min-w-0 max-w-full space-y-6 overflow-x-clip p-4 md:p-6">
      <header className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="break-words text-2xl font-bold tracking-tight sm:text-3xl">Tableau de bord propriétaire</h1>
          <p className="mt-1 text-sm text-muted-foreground">Vue d’ensemble de vos biens, contrats et loyers réellement encaissés.</p>
        </div>
        <Badge variant="outline" className="w-fit shrink-0">Espace Propriétaire</Badge>
      </header>

      {query.isError && dashboard && (
        <Alert variant="destructive"><AlertCircle className="size-4" /><AlertTitle>Données partiellement actualisées</AlertTitle><AlertDescription>Les dernières données n’ont pas pu être rechargées. Les informations affichées proviennent du dernier chargement réussi.</AlertDescription></Alert>
      )}

      <section aria-label="Indicateurs principaux" className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="min-w-0 overflow-hidden">
          <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">Loyers encaissés sur la période</CardTitle><Wallet className="size-4 text-muted-foreground" /></CardHeader>
          <CardContent><p className="break-words text-2xl font-bold">{formatCurrency(Number(dashboard?.monthlyRevenue ?? 0))}</p><p className="mt-1 text-xs text-muted-foreground">Transactions confirmées sur le cycle mensuel de facturation</p></CardContent>
        </Card>
        <Card className="min-w-0 overflow-hidden">
          <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">Loyers encaissés cette année</CardTitle><TrendingUp className="size-4 text-muted-foreground" /></CardHeader>
          <CardContent><p className="break-words text-2xl font-bold">{formatCurrency(Number(dashboard?.annualRevenue ?? 0))}</p><p className="mt-1 text-xs text-muted-foreground">Somme des transactions de loyer réussies</p></CardContent>
        </Card>
        <Card className="min-w-0 overflow-hidden">
          <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">Taux d’occupation</CardTitle><Home className="size-4 text-muted-foreground" /></CardHeader>
          <CardContent><p className="text-2xl font-bold">{occupancyRate}%</p><p className="mt-1 text-xs text-muted-foreground">{occupiedProperties} bien(s) occupé(s) sur {totalProperties}</p><div className="mt-3 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${Math.max(0, Math.min(100, occupancyRate))}%` }} /></div></CardContent>
        </Card>
        <Card className="min-w-0 overflow-hidden">
          <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">Contrats actifs</CardTitle><FileText className="size-4 text-muted-foreground" /></CardHeader>
          <CardContent><p className="text-2xl font-bold">{dashboard?.activeContracts ?? 0}</p><p className="mt-1 text-xs text-muted-foreground">{dashboard?.activeTenants ?? 0} locataire(s) actif(s) · {vacantProperties} bien(s) vacant(s)</p></CardContent>
        </Card>
      </section>

      <section className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <Card className="min-w-0 overflow-hidden">
          <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
            <div><CardTitle>Mes biens récents</CardTitle><CardDescription>Biens associés à votre profil propriétaire</CardDescription></div>
            <Button variant="outline" size="sm" asChild><Link href="/owner-portal/my-properties">Voir tous <ArrowUpRight className="ml-1 size-4" /></Link></Button>
          </CardHeader>
          <CardContent className="min-w-0 space-y-3">
            {properties.length ? properties.map((property: any) => {
              const styles = statusStyles(property.status);
              return (
                <div key={property.id} className="flex min-w-0 flex-col gap-3 rounded-xl border p-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className={`flex size-10 shrink-0 items-center justify-center rounded-full ${styles.icon}`}><Building2 className="size-5" /></div>
                    <div className="min-w-0"><p className="break-words text-sm font-semibold">{property.name}</p><p className="break-words text-xs text-muted-foreground">{property.address}</p>{property.tenant && <p className="mt-1 break-words text-xs text-muted-foreground">Locataire : {property.tenant}</p>}{property.contractEnd && <p className="mt-1 text-xs text-muted-foreground">Fin du contrat : {formatDate(property.contractEnd, "dd/MM/yyyy")}</p>}</div>
                  </div>
                  <div className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end"><Badge variant="outline" className={styles.badge}>{statusLabel(property.status)}</Badge><p className="text-sm font-semibold tabular-nums">{formatCurrency(property.monthlyIncome)}<span className="ml-1 text-xs font-normal text-muted-foreground">/ mois</span></p></div>
                </div>
              );
            }) : <EmptyState title="Aucun bien à afficher" description="Les biens associés à votre profil apparaîtront ici." />}
          </CardContent>
        </Card>

        <Card className="min-w-0 overflow-hidden">
          <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3"><div><CardTitle>Paiements reçus récemment</CardTitle><CardDescription>Transactions de loyer confirmées</CardDescription></div><Button variant="outline" size="sm" asChild><Link href="/owner-portal/my-payments">Voir tout <ArrowUpRight className="ml-1 size-4" /></Link></Button></CardHeader>
          <CardContent className="min-w-0 space-y-3">
            {payments.length ? payments.map((payment: any) => {
              const invoice = payment.invoice;
              const period = getRentPeriodInfo(invoice);
              const address = invoice?.contract?.property?.name || invoice?.contract?.property?.address || "Bien immobilier";
              return (
                <Link key={payment.id} href={`/settings/billing/transactions/${payment.id}`} className="flex min-w-0 items-start gap-3 rounded-xl border p-3 transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"><CheckCircle2 className="size-4" /></div>
                  <div className="min-w-0 flex-1"><div className="flex min-w-0 flex-wrap items-start justify-between gap-2"><p className="break-words text-sm font-medium">{personName(invoice?.tenant?.user)}</p><p className="shrink-0 text-sm font-semibold tabular-nums">{formatCurrency(Number(payment.amount ?? 0))}</p></div><p className="break-words text-xs text-muted-foreground">{address}{period?.label ? ` · ${period.label}` : ""}</p><p className="mt-1 text-xs text-muted-foreground">{formatDateTime(payment.completedAt ?? payment.initiatedAt)}</p></div>
                  <ArrowUpRight className="mt-1 size-4 shrink-0 text-muted-foreground" />
                </Link>
              );
            }) : <EmptyState title="Aucun paiement récent" description="Les transactions de loyer confirmées apparaîtront ici." />}
          </CardContent>
        </Card>
      </section>

      <section className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Card className="min-w-0 overflow-hidden">
          <CardHeader className="flex flex-row items-start justify-between gap-3"><div><CardTitle>Répartition des biens</CardTitle><CardDescription>État actuel du portefeuille</CardDescription></div><Building2 className="size-5 text-muted-foreground" /></CardHeader>
          <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <StatusTile label="Occupés" value={occupiedProperties} icon="occupied" />
            <StatusTile label="Vacants" value={vacantProperties} icon="vacant" />
            <StatusTile label="Maintenance" value={dashboard?.maintenanceProperties ?? 0} icon="maintenance" />
          </CardContent>
        </Card>
        <Card className="min-w-0 overflow-hidden">
          <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3"><div><CardTitle>Dépenses récentes</CardTitle><CardDescription>Dépenses enregistrées sur vos biens</CardDescription></div><Button variant="outline" size="sm" asChild><Link href="/owner-portal/my-expenses">Consulter <ArrowUpRight className="ml-1 size-4" /></Link></Button></CardHeader>
          <CardContent className="min-w-0 space-y-3">
            {expenses.length ? expenses.map((expense: any) => <div key={expense.id} className="flex min-w-0 items-start gap-3 rounded-xl border p-3"><div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300"><Clock3 className="size-4" /></div><div className="min-w-0 flex-1"><p className="break-words text-sm font-medium">{expense.description || expense.type || "Dépense"}</p><p className="break-words text-xs text-muted-foreground">{expense.property?.name || expense.property?.address || "Bien immobilier"} · {formatDate(expense.date, "dd/MM/yyyy")}</p></div><p className="shrink-0 text-sm font-semibold tabular-nums">{formatCurrency(Number(expense.amount ?? 0))}</p></div>) : <EmptyState title="Aucune dépense enregistrée" description="Les dépenses réelles apparaîtront ici lorsqu’elles seront enregistrées." />}
          </CardContent>
        </Card>
      </section>
    </main>
  );
}

function EmptyState({ title, description }: { title: string; description: string }) {
  return <div className="rounded-xl border border-dashed px-4 py-8 text-center"><p className="text-sm font-medium">{title}</p><p className="mx-auto mt-1 max-w-sm text-xs text-muted-foreground">{description}</p></div>;
}

function StatusTile({ label, value, icon }: { label: string; value: number; icon: "occupied" | "vacant" | "maintenance" }) {
  const styles = {
    occupied: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300",
    vacant: "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300",
    maintenance: "bg-orange-50 text-orange-700 dark:bg-orange-950/30 dark:text-orange-300",
  };
  return <div className={`min-w-0 rounded-xl border p-4 ${styles[icon]}`}><p className="text-2xl font-bold tabular-nums">{value}</p><p className="mt-1 break-words text-sm">{label}</p></div>;
}
