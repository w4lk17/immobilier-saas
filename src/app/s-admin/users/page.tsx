"use client";

import { useState } from "react";
import { Search, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useSuperAdminUsers } from "@/features/s-admin/hooks/useSuperAdmin";
import { EmptyPanel, ErrorPanel, formatDate, LoadingPanel, PageHeader, Pagination, StatusPill } from "@/features/s-admin/components/s-admin-primitives";

const roleLabels: Record<string, string> = { ADMIN: "Propriétaire", OWNER: "Propriétaire délégué", MANAGER: "Gestionnaire", TENANT: "Locataire", USER: "Utilisateur" };

export default function PlatformUsersPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const query = useSuperAdminUsers({ page, pageSize: 20, search: search.trim() || undefined });
  const result = query.data;

  return <div className="min-w-0">
    <PageHeader title="Utilisateurs" description="Annuaire des comptes appartenant aux organisations clientes. Les comptes Super Admin sont exclus." action={<div className="flex items-center gap-2 rounded-lg border bg-muted/40 px-3 py-2 text-xs text-muted-foreground"><Users className="size-4" />{result?.meta.total ?? "—"} compte(s)</div>} />
    <div className="space-y-4 p-4 sm:p-6">
      <div className="relative max-w-xl"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Nom, e-mail ou organisation…" className="pl-9 pr-9" />{search ? <button aria-label="Effacer la recherche" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" onClick={() => { setSearch(""); setPage(1); }}><X className="size-4" /></button> : null}</div>
      {query.isLoading ? <LoadingPanel /> : query.isError ? <ErrorPanel onRetry={() => query.refetch()} /> : result ? <Card className="shadow-none"><CardContent className="p-0">
        {result.items.length ? <>
          <div className="hidden overflow-x-auto md:block"><Table><TableHeader><TableRow><TableHead>Utilisateur</TableHead><TableHead>Organisation</TableHead><TableHead>Rôle</TableHead><TableHead>Compte</TableHead><TableHead>Téléphone</TableHead><TableHead>Créé le</TableHead></TableRow></TableHeader><TableBody>{result.items.map((user) => <TableRow key={user.id}>
            <TableCell><p className="font-medium">{user.firstName} {user.lastName}</p><p className="text-xs text-muted-foreground">{user.email}</p></TableCell>
            <TableCell><p className="font-medium">{user.organization.name}</p><p className="text-xs text-muted-foreground">{user.organization.email}</p></TableCell>
            <TableCell><span className="rounded-md bg-muted px-2 py-1 text-xs">{roleLabels[user.role] ?? user.role}</span></TableCell>
            <TableCell><StatusPill status={user.isActive ? "ACTIVE" : "INACTIVE"} /></TableCell>
            <TableCell className="text-muted-foreground">{user.phoneNumber || "—"}{user.phoneNumber ? <p className="text-xs">{user.isPhoneVerified ? "Vérifié" : "Non vérifié"}</p> : null}</TableCell>
            <TableCell className="text-muted-foreground">{formatDate(user.createdAt)}</TableCell>
          </TableRow>)}</TableBody></Table></div>
          <div className="divide-y md:hidden">{result.items.map((user) => <div key={user.id} className="space-y-3 p-4"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="font-semibold">{user.firstName} {user.lastName}</p><p className="break-all text-xs text-muted-foreground">{user.email}</p></div><StatusPill status={user.isActive ? "ACTIVE" : "INACTIVE"} /></div><div className="rounded-lg bg-muted/50 p-3"><p className="text-sm font-medium">{user.organization.name}</p><p className="text-xs text-muted-foreground">{user.organization.email}</p></div><div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground"><span>{roleLabels[user.role] ?? user.role}</span><span>Créé le {formatDate(user.createdAt)}</span></div></div>)}</div>
        </> : <div className="p-4"><EmptyPanel title="Aucun utilisateur trouvé" description="Aucun compte ne correspond à cette recherche." /></div>}
        <Pagination page={result.meta.page} totalPages={result.meta.totalPages} total={result.meta.total} onPageChange={setPage} />
      </CardContent></Card> : null}
    </div>
  </div>;
}
