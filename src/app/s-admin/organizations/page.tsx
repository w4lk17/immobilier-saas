"use client";

import { useState } from "react";
import Link from "next/link";
import { Building2, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useSuperAdminOrganizations } from "@/features/s-admin/hooks/useSuperAdmin";
import { EmptyPanel, ErrorPanel, formatDate, fullName, LoadingPanel, PageHeader, Pagination, StatusPill } from "@/features/s-admin/components/s-admin-primitives";

export default function OrganizationsPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const query = useSuperAdminOrganizations({ page, pageSize: 20, search: search.trim() || undefined });
  const result = query.data;

  return <div className="min-w-0">
    <PageHeader title="Organisations" description="Répertoire des organisations clientes, leurs responsables et leur activité." action={<div className="flex items-center gap-2 rounded-lg border bg-muted/40 px-3 py-2 text-xs text-muted-foreground"><Building2 className="size-4" />{result?.meta.total ?? "—"} organisation(s)</div>} />
    <div className="space-y-4 p-4 sm:p-6">
      <div className="relative max-w-xl">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Rechercher par nom, e-mail ou téléphone…" className="pl-9 pr-9" />
        {search ? <button aria-label="Effacer la recherche" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" onClick={() => { setSearch(""); setPage(1); }}><X className="size-4" /></button> : null}
      </div>
      {query.isLoading ? <LoadingPanel /> : query.isError ? <ErrorPanel onRetry={() => query.refetch()} /> : result ? <Card className="shadow-none">
        <CardContent className="p-0">
          {result.items.length ? <>
            <div className="hidden overflow-x-auto md:block">
              <Table>
                <TableHeader><TableRow><TableHead>Organisation</TableHead><TableHead>Responsable</TableHead><TableHead>Utilisateurs</TableHead><TableHead>Biens</TableHead><TableHead>Contrats</TableHead><TableHead>Abonnement</TableHead><TableHead>Créée le</TableHead><TableHead className="text-right">Détail</TableHead></TableRow></TableHeader>
                <TableBody>{result.items.map((org) => {
                  const sub = org.subscriptions[0]; return <TableRow key={org.id}>
                    <TableCell><p className="font-medium">{org.name}</p><p className="text-xs text-muted-foreground">{org.email}</p></TableCell>
                    <TableCell>{fullName(org.users[0])}<p className="text-xs text-muted-foreground">{org.users[0]?.email ?? "—"}</p></TableCell>
                    <TableCell>{org._count.users}</TableCell><TableCell>{org._count.properties}</TableCell><TableCell>{org._count.contracts}</TableCell>
                    <TableCell>{sub ? <div className="space-y-1"><p className="font-medium">{sub.planPrice.plan.name}</p><StatusPill status={sub.status} /></div> : <span className="text-muted-foreground">Aucun</span>}</TableCell>
                    <TableCell className="text-muted-foreground">{formatDate(org.createdAt)}</TableCell>
                    <TableCell className="text-right"><Button asChild size="sm" variant="outline"><Link href={`/s-admin/organizations/${org.id}`}>Consulter</Link></Button></TableCell>
                  </TableRow>;
                })}</TableBody>
              </Table>
            </div>
            <div className="divide-y md:hidden">{result.items.map((org) => {
              const sub = org.subscriptions[0]; return <div key={org.id} className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="font-semibold">{org.name}</p><p className="break-all text-xs text-muted-foreground">{org.email}</p></div>{sub ? <StatusPill status={sub.status} /> : <StatusPill status="PENDING" />}</div>
                <p className="text-sm text-muted-foreground">{fullName(org.users[0])} · {sub?.planPrice.plan.name ?? "Sans abonnement"}</p>
                <div className="grid grid-cols-3 gap-2 text-center"><div className="rounded-lg bg-muted/50 p-2"><p className="font-semibold">{org._count.users}</p><p className="text-[11px] text-muted-foreground">Utilisateurs</p></div><div className="rounded-lg bg-muted/50 p-2"><p className="font-semibold">{org._count.properties}</p><p className="text-[11px] text-muted-foreground">Biens</p></div><div className="rounded-lg bg-muted/50 p-2"><p className="font-semibold">{org._count.contracts}</p><p className="text-[11px] text-muted-foreground">Contrats</p></div></div>
                <div className="flex items-center justify-between"><span className="text-xs text-muted-foreground">Créée le {formatDate(org.createdAt)}</span><Button size="sm" variant="outline" asChild><Link href={`/s-admin/organizations/${org.id}`}>Consulter</Link></Button></div>
              </div>;
            })}</div>
          </> : <div className="p-4"><EmptyPanel title="Aucune organisation trouvée" description="Modifie les termes de recherche ou efface le filtre." /></div>}
          <Pagination page={result.meta.page} totalPages={result.meta.totalPages} total={result.meta.total} onPageChange={setPage} />
        </CardContent>
      </Card> : null}
    </div>
  </div>;
}
