"use client";

import Link from "next/link";
import type { ElementType } from "react";
import {
  Activity,
  ArrowDownToLine,
  ArrowRight,
  Building2,
  Clock3,
  FileText,
  FileWarning,
  RefreshCw,
  Users,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useSuperAdminDashboard } from "@/features/s-admin/hooks/useSuperAdmin";
import {
  EmptyPanel,
  ErrorPanel,
  formatDate,
  formatMoney,
  fullName,
  LoadingPanel,
  MetricCard,
  PageHeader,
  StatusPill,
} from "@/features/s-admin/components/s-admin-primitives";
type CurrencyAmount = {
  currency: string;
  amount: number;
  overdueAmount?: number;
  invoiceCount?: number;
  overdueInvoiceCount?: number;
};

function currencyName(currency: string) {
  if (currency === "XOF" || currency === "CFA" || currency === "FCFA") {
    return "Franc CFA";
  }
  return currency === "UNKNOWN" ? "Devise non renseignée" : currency;
}

function displayAmount(amount: number, currency: string) {
  if (currency !== "UNKNOWN") return formatMoney(amount, currency);
  return `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(amount)} (devise inconnue)`;
}

function formatUpdatedAt(timestamp: number) {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(timestamp));
}

function FinanceAmountCard({
  title,
  description,
  icon: Icon,
  items,
  emptyTitle,
  emptyDescription,
  kind,
}: {
  title: string;
  description: string;
  icon: ElementType;
  items: CurrencyAmount[];
  emptyTitle: string;
  emptyDescription: string;
  kind: "portfolio" | "collections" | "receivables";
}) {
  return (
    <Card className="min-w-0 shadow-none">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Icon className="size-4 shrink-0 text-primary" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {items.length ? (
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.currency}
                className="rounded-xl bg-muted/50 p-4"
              >
                <p className="text-xs text-muted-foreground">
                  {currencyName(item.currency)}
                </p>
                <p className="mt-1 text-2xl font-semibold tabular-nums">
                  {displayAmount(item.amount, item.currency)}
                </p>
                {kind === "receivables" && item.invoiceCount !== undefined && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    {item.invoiceCount} facture(s) non soldée(s)
                    {(item.overdueInvoiceCount ?? 0) > 0
                      ? ` · ${item.overdueInvoiceCount ?? 0} en retard (${displayAmount(item.overdueAmount ?? 0, item.currency)})`
                      : " · aucune en retard"}
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <EmptyPanel title={emptyTitle} description={emptyDescription} />
        )}
        <p className="text-xs leading-relaxed text-muted-foreground">
          {description}
        </p>
      </CardContent>
    </Card>
  );
}

export default function SAdminDashboardPage() {
  const query = useSuperAdminDashboard();
  const data = query.data;

  const updatedLabel = query.isFetching
    ? "Actualisation en cours…"
    : query.dataUpdatedAt
      ? `Dernière actualisation : ${formatUpdatedAt(query.dataUpdatedAt)}`
      : "En attente du premier chargement";

  return (
    <div className="min-w-0">
      <PageHeader
        title="Vue d’ensemble"
        description="Suivez l’activité et les indicateurs réels de la plateforme Hofeti."
        action={
          <div className="flex flex-col items-start gap-2 sm:items-end">
            <Button
              variant="outline"
              onClick={() => void query.refetch()}
              disabled={query.isFetching}
            >
              <RefreshCw
                className={`mr-2 size-4 ${query.isFetching ? "animate-spin" : ""}`}
              />
              {query.isFetching ? "Actualisation…" : "Actualiser"}
            </Button>
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Clock3 className="size-3.5" />
              {updatedLabel}
            </span>
          </div>
        }
      />

      <div className="space-y-6 p-4 sm:p-6">
        {query.isLoading ? (
          <LoadingPanel />
        ) : query.isError ? (
          <ErrorPanel onRetry={() => void query.refetch()} />
        ) : data ? (
          <>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <MetricCard
                label="Organisations clientes"
                value={data.counts.organizations}
                detail="Hors organisation technique Hofeti"
                icon={Building2}
              />
              <MetricCard
                label="Utilisateurs"
                value={data.counts.users}
                detail="Comptes des organisations clientes"
                icon={Users}
              />
              <MetricCard
                label="Biens immobiliers"
                value={data.counts.properties}
                detail="Enregistrés sur la plateforme"
                icon={Activity}
              />
              <MetricCard
                label="Contrats actifs"
                value={data.counts.activeContracts}
                detail="Tous clients confondus"
                icon={FileText}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <FinanceAmountCard
                title="Valeur mensuelle des abonnements actifs"
                description="Valeur indicative des forfaits actuellement actifs, ramenée au mois. Ce montant n’est pas un encaissement et ne constitue pas un revenu garanti."
                icon={Wallet}
                items={data.mrrByCurrency}
                emptyTitle="Aucun abonnement actif"
                emptyDescription="Aucun forfait actif ne contribue actuellement à cette estimation."
                kind="portfolio"
              />
              <FinanceAmountCard
                title="Paiements d’abonnement confirmés ce mois"
                description="Transactions d’abonnement marquées SUCCESS via CinetPay, PI-SPI ou Stripe, selon leur date de confirmation. Les paiements MOCK sont exclus ; les transactions sandbox peuvent rester incluses. Ce total n’est pas un rapprochement bancaire."
                icon={ArrowDownToLine}
                items={data.subscriptionCollectionsByCurrency}
                emptyTitle="Aucun paiement confirmé ce mois"
                emptyDescription="Les paiements apparaîtront ici après confirmation."
                kind="collections"
              />
              <FinanceAmountCard
                title="Solde des factures d’abonnement"
                description="Reste à payer sur les factures d’abonnement non soldées. Les échéances en retard sont précisées dans le détail."
                icon={FileWarning}
                items={data.subscriptionReceivablesByCurrency}
                emptyTitle="Aucun solde restant"
                emptyDescription="Toutes les factures d’abonnement sont soldées."
                kind="receivables"
              />
            </div>

            <Card className="shadow-none">
              <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle className="text-base">
                    Répartition des abonnements
                  </CardTitle>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Nombre d’abonnements par statut, toutes organisations clientes confondues.
                  </p>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link href="/s-admin/billing">
                    Voir les abonnements
                    <ArrowRight className="ml-2 size-4" />
                  </Link>
                </Button>
              </CardHeader>
              <CardContent>
                {Object.keys(data.subscriptions).length ? (
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                    {Object.entries(data.subscriptions).map(([status, count]) => (
                      <div
                        key={status}
                        className="flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5"
                      >
                        <StatusPill status={status} />
                        <span className="font-semibold tabular-nums">{count}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyPanel />
                )}
              </CardContent>
            </Card>

            <Card className="shadow-none">
              <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle className="text-base">
                    Organisations récemment créées
                  </CardTitle>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Les cinq dernières organisations clientes.
                  </p>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link href="/s-admin/organizations">
                    Toutes les organisations
                    <ArrowRight className="ml-2 size-4" />
                  </Link>
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                {data.recentOrganizations.length ? (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Organisation</TableHead>
                          <TableHead>Responsable</TableHead>
                          <TableHead>Utilisateurs</TableHead>
                          <TableHead>Biens</TableHead>
                          <TableHead>Abonnement</TableHead>
                          <TableHead>Création</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {data.recentOrganizations.map((org) => {
                          const sub = org.subscriptions[0];
                          return (
                            <TableRow key={org.id}>
                              <TableCell>
                                <Link
                                  className="font-medium hover:underline"
                                  href={`/s-admin/organizations/${org.id}`}
                                >
                                  {org.name}
                                </Link>
                                <p className="text-xs text-muted-foreground">
                                  {org.email}
                                </p>
                              </TableCell>
                              <TableCell>{fullName(org.users[0])}</TableCell>
                              <TableCell>{org._count.users}</TableCell>
                              <TableCell>{org._count.properties}</TableCell>
                              <TableCell>
                                {sub ? (
                                  <div className="space-y-1">
                                    <span className="text-sm font-medium">
                                      {sub.planPrice.plan.name}
                                    </span>
                                    <br />
                                    <StatusPill status={sub.status} />
                                  </div>
                                ) : (
                                  "Aucun"
                                )}
                              </TableCell>
                              <TableCell className="text-muted-foreground">
                                {formatDate(org.createdAt)}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <div className="p-4">
                    <EmptyPanel />
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        ) : null}
      </div>
    </div>
  );
}
