"use client";

import Link from "next/link";
import { use } from "react";
import { ArrowLeft, Building2, FileText, Mail, Phone, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useSuperAdminOrganization } from "@/features/s-admin/hooks/useSuperAdmin";
import {
  EmptyPanel,
  ErrorPanel,
  formatDate,
  formatMoney,
  LoadingPanel,
  MetricCard,
  PageHeader,
  StatusPill,
} from "@/features/s-admin/components/s-admin-primitives";

const SUBSCRIPTION_EVENT_LABELS: Record<string, string> = {
  CREATED: "Abonnement créé",
  ACTIVATED: "Abonnement activé",
  RENEWED: "Abonnement renouvelé",
  UPGRADED: "Passage à une formule supérieure",
  DOWNGRADED: "Passage à une formule inférieure",
  DOWNGRADE_SCHEDULED: "Changement de formule programmé",
  PAYMENT_FAILED: "Échec du paiement",
  CANCEL_REQUESTED: "Résiliation demandée",
  RESUMED: "Abonnement repris",
  CANCELED: "Abonnement résilié",
  EXPIRED: "Abonnement expiré",
};

function getSubscriptionEventLabel(type: string) {
  return SUBSCRIPTION_EVENT_LABELS[type] ?? "Événement d’abonnement";
}

type SubscriptionEventPlanContext = {
  fromPlanName: string | null;
  toPlanName: string | null;
};

function getSubscriptionEventPlanContext(event: SubscriptionEventPlanContext) {
  const fromPlan = event.fromPlanName;
  const toPlan = event.toPlanName;

  if (fromPlan && toPlan) {
    return fromPlan === toPlan ? `Formule ${toPlan}` : `${fromPlan} → ${toPlan}`;
  }

  if (toPlan) return `Formule ${toPlan}`;
  if (fromPlan) return `Formule ${fromPlan}`;
  return null;
}

export default function OrganizationDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: rawId } = use(params);
  const id = Number(rawId);
  const query = useSuperAdminOrganization(id);
  const org = query.data;
  const latest = org?.subscriptions[0];
  const recentEvents = org
    ? org.subscriptions
      .flatMap((sub) =>
        sub.events.map((event) => ({
          ...event,
          subscriptionId: sub.id,
        })),
      )
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .slice(0, 5)
    : [];

  return (
    <div className="min-w-0">
      <PageHeader
        title={org?.name ?? "Détail de l’organisation"}
        description="Informations du compte client, activité, abonnements et factures de souscription."
        action={
          <Button variant="outline" asChild>
            <Link href="/s-admin/organizations">
              <ArrowLeft className="mr-2 size-4" />
              Retour aux organisations
            </Link>
          </Button>
        }
      />
      <div className="min-w-0 space-y-5 p-4 sm:p-6">
        {query.isLoading ? (
          <LoadingPanel />
        ) : query.isError ? (
          <ErrorPanel onRetry={() => query.refetch()} />
        ) : org ? (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <StatusPill status={latest?.status ?? "PENDING"} />
              <span className="text-sm text-muted-foreground">
                Client depuis le {formatDate(org.createdAt)}
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <MetricCard label="Utilisateurs" value={org._count.users} icon={Users} />
              <MetricCard label="Biens immobiliers" value={org._count.properties} icon={Building2} />
              <MetricCard label="Contrats" value={org._count.contracts} icon={FileText} />
              <MetricCard
                label="Factures émises"
                value={org._count.invoices}
                detail="Tous types de factures de l’organisation"
                icon={FileText}
              />
            </div>

            {/*
              Deux colonnes indépendantes : chaque colonne empile ses propres cartes.
              Cela évite qu'une longue liste de factures étire artificiellement
              la carte des informations de l'organisation.
            */}
            <div className="grid min-w-0 items-start gap-4 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
              <div className="min-w-0 space-y-4">
                <Card className="min-w-0 shadow-none">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Informations de l’organisation</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground">Nom</p>
                      <p className="mt-1 font-medium">{org.name}</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <Mail className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                      <div className="min-w-0">
                        <p className="text-xs text-muted-foreground">Adresse e-mail</p>
                        <p className="break-all">{org.email}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {org.isEmailVerified ? "Adresse vérifiée" : "Adresse non vérifiée"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Phone className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                      <div className="min-w-0">
                        <p className="text-xs text-muted-foreground">Téléphone</p>
                        <p>{org.phone || "Non renseigné"}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {org.isPhoneVerified ? "Téléphone vérifié" : "Téléphone non vérifié"}
                        </p>
                      </div>
                    </div>
                    <Separator />
                    <div>
                      <p className="text-xs text-muted-foreground">Responsable principal</p>
                      {org.users[0] ? (
                        <>
                          <p className="mt-1 font-medium">
                            {org.users[0].firstName} {org.users[0].lastName}
                          </p>
                          <p className="text-xs text-muted-foreground">{org.users[0].email}</p>
                        </>
                      ) : (
                        <p>Non renseigné</p>
                      )}
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Dernière mise à jour</p>
                      <p>{formatDate(org.updatedAt)}</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="min-w-0 shadow-none">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Historique récent</CardTitle>
                    <p className="text-xs text-muted-foreground">
                      Les 5 derniers événements d’abonnement de cette organisation.
                    </p>
                  </CardHeader>
                  <CardContent>
                    {recentEvents.length ? (
                      <div className="space-y-0">
                        {recentEvents.map((event) => {
                          const planContext = getSubscriptionEventPlanContext(event);

                          return (
                            <div
                              key={`${event.subscriptionId}-${event.id}`}
                              className="flex min-w-0 items-start justify-between gap-3 py-2 text-sm"
                            >
                              <div className="min-w-0">
                                <p className="font-medium">{getSubscriptionEventLabel(event.type)}</p>
                                {planContext ? (
                                  <p className="text-xs text-muted-foreground">{planContext}</p>
                                ) : null}
                              </div>
                              <span className="shrink-0 whitespace-nowrap text-xs text-muted-foreground">
                                {formatDate(event.createdAt)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <EmptyPanel
                        title="Aucun événement récent"
                        description="L’historique des abonnements apparaîtra ici."
                      />
                    )}
                  </CardContent>
                </Card>
              </div>

              <div className="min-w-0 space-y-4">
                <Card className="min-w-0 shadow-none">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Abonnements</CardTitle>
                  </CardHeader>
                  <CardContent className="min-w-0 space-y-3">
                    {org.subscriptions.length ? (
                      org.subscriptions.map((sub) => (
                        <div key={sub.id} className="min-w-0 rounded-xl border p-3 sm:p-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="min-w-0">
                              <p className="font-semibold">{sub.planPrice.plan.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {formatMoney(sub.planPrice.amount, sub.planPrice.currency)} / {sub.planPrice.interval === "YEARLY" ? "an" : "mois"}
                              </p>
                            </div>
                            <StatusPill status={sub.status} />
                          </div>

                          <div className="mt-3 grid min-w-0 gap-x-4 gap-y-2 text-sm sm:grid-cols-2">
                            <div className="min-w-0">
                              <p className="text-xs text-muted-foreground">Début de période</p>
                              <p>{formatDate(sub.currentPeriodStart)}</p>
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs text-muted-foreground">Fin de période</p>
                              <p>{formatDate(sub.currentPeriodEnd)}</p>
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs text-muted-foreground">Essai jusqu’au</p>
                              <p>{formatDate(sub.trialEndsAt)}</p>
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs text-muted-foreground">Résiliation en fin de période</p>
                              <p>{sub.cancelAtPeriodEnd ? "Oui" : "Non"}</p>
                            </div>
                          </div>

                          {sub.scheduledPlanPrice ? (
                            <p className="mt-3 rounded-lg bg-muted/50 p-2 text-xs">
                              Changement programmé : {sub.scheduledPlanPrice.plan.name}
                            </p>
                          ) : null}
                        </div>
                      ))
                    ) : (
                      <EmptyPanel
                        title="Aucun abonnement"
                        description="Cette organisation ne possède aucun abonnement enregistré."
                      />
                    )}
                  </CardContent>
                </Card>

                <Card className="min-w-0 shadow-none">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Factures d’abonnement</CardTitle>
                    <p className="text-xs text-muted-foreground">
                      Les 3 factures les plus récentes par abonnement.
                    </p>
                  </CardHeader>
                  <CardContent className="min-w-0 space-y-4">
                    {org.subscriptions.some((sub) => sub.invoices.length > 0) ? (
                      org.subscriptions.map((sub) => {
                        if (!sub.invoices.length) return null;

                        return (
                          <section key={sub.id} className="min-w-0 space-y-2">
                            {org.subscriptions.length > 1 ? (
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-sm font-medium">{sub.planPrice.plan.name}</p>
                                <StatusPill status={sub.status} />
                              </div>
                            ) : null}
                            {sub.invoices.map((invoice) => {
                              const currency = invoice.lines.find((line) => line.planPrice?.currency)?.planPrice?.currency ?? sub.planPrice.currency;

                              return (
                                <div key={invoice.id} className="min-w-0 rounded-lg bg-muted/40 p-3">
                                  <div className="flex min-w-0 flex-wrap items-start justify-between gap-x-3 gap-y-1">
                                    <div className="min-w-0">
                                      <p className="break-all text-sm font-medium">{invoice.invoiceNumber}</p>
                                      <p className="mt-0.5 text-xs text-muted-foreground">
                                        Émise le {formatDate(invoice.createdAt)} · Échéance {formatDate(invoice.dueDate)}
                                      </p>
                                    </div>
                                    <StatusPill status={invoice.status} />
                                  </div>
                                  <div className="mt-2 flex flex-wrap items-end justify-between gap-x-4 gap-y-1 border-t border-border/60 pt-2">
                                    <div>
                                      <p className="text-xs text-muted-foreground">Montant de la facture</p>
                                      <p className="mt-0.5 text-sm font-semibold tabular-nums">
                                        {formatMoney(invoice.amountDue, currency)}
                                      </p>
                                    </div>
                                    {invoice.status === "PAID" && invoice.paidDate ? (
                                      <p className="text-xs text-muted-foreground">
                                        Réglée le {formatDate(invoice.paidDate)}
                                      </p>
                                    ) : null}
                                  </div>
                                </div>
                              );
                            })}
                          </section>
                        );
                      })
                    ) : (
                      <EmptyPanel
                        title="Aucune facture d’abonnement"
                        description="Aucune facture de souscription n’est associée aux abonnements de cette organisation."
                      />
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
