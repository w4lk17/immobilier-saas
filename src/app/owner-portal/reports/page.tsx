"use client";

import { BarChart3, CalendarClock, FileChartColumn } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/PageHeader";

export default function OwnerReportsPage() {
	return (
		<main className="mx-auto w-full min-w-0 max-w-5xl space-y-6 p-4 md:p-6">
			<PageHeader
				title="Rapports financiers"
				description="Une vue consolidée des revenus, de l’occupation et des performances de vos biens."
			/>
			<Card className="overflow-hidden">
				<CardContent className="flex flex-col items-center px-5 py-12 text-center sm:px-10 sm:py-16">
					<div className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
						<FileChartColumn className="size-8" />
					</div>
					<h2 className="mt-5 text-xl font-semibold">Les rapports détaillés arrivent bientôt</h2>
					<p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
						Cette section n’affiche pas encore de rapports consolidés. Aucun chiffre estimé ou fictif n’est présenté ici. Les indicateurs actuellement disponibles restent accessibles depuis votre tableau de bord.
					</p>
					<div className="mt-8 grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
						<div className="flex items-start gap-3 rounded-xl border p-4 text-left">
							<BarChart3 className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
							<div><p className="text-sm font-medium">Revenus encaissés</p><p className="mt-1 text-xs text-muted-foreground">Synthèse mensuelle et annuelle à venir.</p></div>
						</div>
						<div className="flex items-start gap-3 rounded-xl border p-4 text-left">
							<CalendarClock className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
							<div><p className="text-sm font-medium">Occupation des biens</p><p className="mt-1 text-xs text-muted-foreground">Évolution des contrats et périodes de location à venir.</p></div>
						</div>
					</div>
				</CardContent>
			</Card>
		</main>
	);
}
