"use client";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { ContractList } from "@/features/contracts/components/ContractList";
import { useContractsWithRelations } from "@/features/contracts/hooks/useContracts.hooks";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { Permission, hasPermission } from "@/lib/permissions";
import { Terminal } from "lucide-react";

export default function ManagerContractsPage() {
	const { data: contracts, isLoading, isError, error } = useContractsWithRelations();
	const { user } = useAuth();
	const canRead = Boolean(user && hasPermission(user.role, Permission.CONTRACTS_READ));

	if (!canRead) return <Alert variant="destructive" className="m-4 max-w-2xl"><Terminal className="h-4 w-4" /><AlertTitle>Accès refusé</AlertTitle><AlertDescription>Vous n'avez pas la permission de consulter les contrats.</AlertDescription></Alert>;
	if (isLoading) return <div className="flex h-64 items-center justify-center"><LoadingSpinner size={32} /></div>;
	if (isError) return <Alert variant="destructive" className="m-4 max-w-2xl"><Terminal className="h-4 w-4" /><AlertTitle>Erreur de chargement</AlertTitle><AlertDescription>{error?.message || "Impossible de charger les contrats de votre périmètre."}</AlertDescription></Alert>;

	return (
		<div className="min-w-0 space-y-6 p-4 md:p-6">
			<div className="min-w-0">
				<h1 className="text-2xl font-bold tracking-tight">Contrats de location</h1>
				<p className="text-sm text-muted-foreground">Consultation des contrats affectés à votre périmètre de gestion.</p>
			</div>
			<ContractList contracts={contracts || []} mode="manager" />
		</div>
	);
}
