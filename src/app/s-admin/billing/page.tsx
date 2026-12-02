"use client";

import { useState } from "react";
import { CreditCard, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useSuperAdminSubscriptions } from "@/features/s-admin/hooks/useSuperAdmin";
import { EmptyPanel, ErrorPanel, formatDate, formatMoney, LoadingPanel, PageHeader, Pagination, StatusPill } from "@/features/s-admin/components/s-admin-primitives";

export default function PlatformBillingPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const query = useSuperAdminSubscriptions({ page, pageSize: 20, search: search.trim() || undefined });
  const result = query.data;

  return <div className="min-w-0">
    <PageHeader title="Abonnements & facturation" description="Consultez les souscriptions, périodes de facturation et dernières factures des organisations clientes." action={<div className="flex items-center gap-2 rounded-lg border bg-muted/40 px-3 py-2 text-xs text-muted-foreground"><CreditCard className="size-4" />{result?.meta.total ?? "—"} abonnement(s)</div>} />
    <div className="space-y-4 p-4 sm:p-6">
      <div className="relative max-w-xl"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Rechercher une organisation…" className="pl-9 pr-9" />{search ? <button aria-label="Effacer la recherche" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" onClick={() => { setSearch(""); setPage(1); }}><X className="size-4" /></button> : null}</div>
      {query.isLoading ? <LoadingPanel /> : query.isError ? <ErrorPanel onRetry={() => query.refetch()} /> : result ? <Card className="shadow-none"><CardContent className="p-0">
        {result.items.length ? <>
          <div className="hidden overflow-x-auto lg:block"><Table><TableHeader><TableRow><TableHead>Organisation</TableHead><TableHead>Formule</TableHead><TableHead>Tarif</TableHead><TableHead>Statut</TableHead><TableHead>Fin de période</TableHead><TableHead>Dernière facture</TableHead></TableRow></TableHeader><TableBody>{result.items.map((sub) => {
            const invoice = sub.invoices[0]; return <TableRow key={sub.id}>
              <TableCell><p className="font-medium">{sub.organization.name}</p><p className="text-xs text-muted-foreground">{sub.organization.email}</p></TableCell>
              <TableCell><p className="font-medium">{sub.planPrice.plan.name}</p><p className="text-xs text-muted-foreground">{sub.planPrice.interval === "YEARLY" ? "Annuel" : "Mensuel"}</p></TableCell>
              <TableCell>{formatMoney(sub.planPrice.amount, sub.planPrice.currency)}<p className="text-xs text-muted-foreground">/{sub.planPrice.interval === "YEARLY" ? "an" : "mois"}</p></TableCell>
              <TableCell><StatusPill status={sub.status} />{sub.cancelAtPeriodEnd ? <p className="mt-1 text-xs text-muted-foreground">Résiliation programmée</p> : null}</TableCell>
              <TableCell>{formatDate(sub.currentPeriodEnd)}</TableCell>
              <TableCell>{invoice ? <div><p className="font-medium">{invoice.invoiceNumber}</p><p className="text-xs text-muted-foreground">{formatMoney(invoice.amountDue, sub.planPrice.currency)} · {formatDate(invoice.dueDate)}</p><StatusPill status={invoice.status} /></div> : <span className="text-muted-foreground">Aucune facture</span>}</TableCell>
            </TableRow>;
          })}</TableBody></Table></div>
          <div className="divide-y lg:hidden">{result.items.map((sub) => {
            const invoice = sub.invoices[0]; return <div key={sub.id} className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="font-semibold">{sub.organization.name}</p><p className="break-all text-xs text-muted-foreground">{sub.organization.email}</p></div><StatusPill status={sub.status} /></div>
              <div className="grid grid-cols-2 gap-3 rounded-lg bg-muted/50 p-3"><div><p className="text-xs text-muted-foreground">Formule</p><p className="font-medium">{sub.planPrice.plan.name}</p></div><div><p className="text-xs text-muted-foreground">Tarif</p><p className="font-medium">{formatMoney(sub.planPrice.amount, sub.planPrice.currency)}</p></div><div><p className="text-xs text-muted-foreground">Périodicité</p><p>{sub.planPrice.interval === "YEARLY" ? "Annuelle" : "Mensuelle"}</p></div><div><p className="text-xs text-muted-foreground">Fin de période</p><p>{formatDate(sub.currentPeriodEnd)}</p></div></div>
              <div className="text-sm"><p className="text-xs text-muted-foreground">Dernière facture</p>{invoice ? <div className="mt-1 flex flex-wrap items-center justify-between gap-2"><span>{invoice.invoiceNumber} · {formatMoney(invoice.amountDue, sub.planPrice.currency)}</span><StatusPill status={invoice.status} /></div> : <span className="text-muted-foreground">Aucune facture enregistrée</span>}</div>
            </div>;
          })}</div>
        </> : <div className="p-4"><EmptyPanel title="Aucun abonnement trouvé" description="Aucun abonnement ne correspond à cette recherche." /></div>}
        <Pagination page={result.meta.page} totalPages={result.meta.totalPages} total={result.meta.total} onPageChange={setPage} />
      </CardContent></Card> : null}
    </div>
  </div>;
}
