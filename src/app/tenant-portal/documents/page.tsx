"use client";

import Link from "next/link";
import { FileText, ReceiptText, ScrollText, ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const documentAreas = [
	{
		title: "Mes contrats",
		description: "Consultez les contrats de location réellement associés à votre compte.",
		href: "/tenant-portal/my-contracts",
		icon: ScrollText,
	},
	{
		title: "Mes factures",
		description: "Retrouvez les factures de loyer et leur statut de règlement.",
		href: "/tenant-portal/my-invoices",
		icon: FileText,
	},
	{
		title: "Mes quittances",
		description: "Consultez et téléchargez les quittances disponibles après paiement.",
		href: "/tenant-portal/my-receipts",
		icon: ReceiptText,
	},
];

export default function TenantDocumentsPage() {
	return (
		<div className="min-w-0 space-y-6 p-4 md:p-6">
			<PageHeader title="Documents" description="Accédez aux documents réels disponibles dans votre espace locataire." />
			<div className="grid min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-3">
				{documentAreas.map(({ title, description, href, icon: Icon }) => (
					<Card key={href} className="min-w-0 overflow-hidden">
						<CardHeader>
							<div className="flex items-start gap-3">
								<div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon className="size-5" /></div>
								<div className="min-w-0">
									<CardTitle className="text-base">{title}</CardTitle>
									<CardDescription className="mt-1">{description}</CardDescription>
								</div>
							</div>
						</CardHeader>
						<CardContent>
							<Button variant="outline" className="w-full" asChild>
								<Link href={href}>Ouvrir <ArrowRight className="ml-2 size-4" /></Link>
							</Button>
						</CardContent>
					</Card>
				))}
			</div>
		</div>
	);
}
