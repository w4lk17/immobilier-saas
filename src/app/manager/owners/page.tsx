"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { DataTable } from "@/components/shared/DataTable/DataTable";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { useManagerVisibleOwners } from "@/features/owners/hooks/useOwners.hooks";
import type { ManagerVisibleOwner } from "@/features/owners/services/ownersApi";
import { Permission, hasPermission } from "@/lib/permissions";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { Terminal, UserRound } from "lucide-react";

const columns: ColumnDef<ManagerVisibleOwner>[] = [
	{
		id: "name",
		header: "Propriétaire",
		accessorFn: (owner) => `${owner.user.firstName ?? ""} ${owner.user.lastName ?? ""}`.trim() || "Nom non renseigné",
		cell: ({ row }) => <div className="min-w-0 font-medium break-words">{`${row.original.user.firstName ?? ""} ${row.original.user.lastName ?? ""}`.trim() || "Nom non renseigné"}</div>,
	},
	{
		id: "email",
		header: "E-mail",
		accessorFn: (owner) => owner.user.email || "—",
		cell: ({ row }) => <span className="break-all">{row.original.user.email || "—"}</span>,
	},
	{
		id: "phoneNumber",
		header: "Téléphone",
		accessorFn: (owner) => owner.user.phoneNumber || "—",
		cell: ({ row }) => row.original.user.phoneNumber || "—",
	},
	{
		id: "status",
		header: "Statut",
		accessorFn: (owner) => owner.user.isActive ? "Actif" : "Inactif",
		cell: ({ row }) => <Badge variant={row.original.user.isActive ? "success" : "secondary"}>{row.original.user.isActive ? "Actif" : "Inactif"}</Badge>,
	},
];

export default function ManagerOwnersPage() {
	const { data: owners = [], isLoading, isError, error } = useManagerVisibleOwners();
	const { user } = useAuth();
	const canRead = Boolean(user && hasPermission(user.role, Permission.OWNERS_READ));

	if (!canRead) return <Alert variant="destructive" className="m-4 max-w-2xl"><Terminal className="h-4 w-4" /><AlertTitle>Accès refusé</AlertTitle><AlertDescription>Vous n'avez pas la permission de consulter ces propriétaires.</AlertDescription></Alert>;
	if (isLoading) return <div className="flex h-64 items-center justify-center"><LoadingSpinner size={32} /></div>;
	if (isError) return <Alert variant="destructive" className="m-4 max-w-2xl"><Terminal className="h-4 w-4" /><AlertTitle>Erreur de chargement</AlertTitle><AlertDescription>{error?.message || "Impossible de charger les propriétaires liés à vos biens gérés."}</AlertDescription></Alert>;

	return (
		<div className="min-w-0 space-y-6 p-4 md:p-6">
			<div className="flex min-w-0 items-start gap-3">
				<div className="rounded-lg bg-muted p-2"><UserRound className="size-5" /></div>
				<div className="min-w-0">
					<h1 className="text-2xl font-bold tracking-tight">Propriétaires liés à vos biens</h1>
					<p className="text-sm text-muted-foreground">Consultation en lecture seule des propriétaires de votre périmètre de gestion.</p>
				</div>
			</div>
			<DataTable columns={columns} data={owners} searchPlaceholder="Rechercher par nom, e-mail ou téléphone" searchColumns={["name", "email", "phoneNumber"]} enableMobileCards emptyStateContent="Aucun propriétaire n'est lié aux biens ou contrats que vous gérez." />
		</div>
	);
}
