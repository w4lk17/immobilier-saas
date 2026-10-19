"use client";

import Link from "next/link";
import { Wrench, FileText } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function TenantMaintenancePage() {
	return (
		<div className="min-w-0 space-y-6 p-4 md:p-6">
			<PageHeader
				title="Maintenance du logement"
				description="Suivez les demandes d’intervention concernant votre logement."
			/>
			<Card className="mx-auto max-w-2xl border-dashed">
				<CardHeader className="items-center text-center">
					<div className="flex size-14 items-center justify-center rounded-full bg-muted">
						<Wrench className="size-7 text-muted-foreground" />
					</div>
					<CardTitle>Les demandes de maintenance ne sont pas encore activées</CardTitle>
				</CardHeader>
				<CardContent className="space-y-4 text-center">
					<p className="text-sm text-muted-foreground">
						Cette page ne permet pas encore d’envoyer ni de suivre une intervention. Pour le moment, consultez votre contrat et utilisez les coordonnées qui y figurent pour joindre votre interlocuteur.
					</p>
					<Button variant="outline" asChild>
						<Link href="/tenant-portal/my-contracts"><FileText className="mr-2 size-4" />Consulter mes contrats</Link>
					</Button>
				</CardContent>
			</Card>
		</div>
	);
}
