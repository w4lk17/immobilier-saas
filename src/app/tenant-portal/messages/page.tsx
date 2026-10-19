"use client";

import Link from "next/link";
import { MessageSquareText, FileText } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function TenantMessagesPage() {
	return (
		<div className="min-w-0 space-y-6 p-4 md:p-6">
			<PageHeader
				title="Messagerie"
				description="Communications avec votre propriétaire ou votre gestionnaire."
			/>
			<Card className="mx-auto max-w-2xl border-dashed">
				<CardHeader className="items-center text-center">
					<div className="flex size-14 items-center justify-center rounded-full bg-muted">
						<MessageSquareText className="size-7 text-muted-foreground" />
					</div>
					<CardTitle>La messagerie intégrée n’est pas encore activée</CardTitle>
				</CardHeader>
				<CardContent className="space-y-4 text-center">
					<p className="text-sm text-muted-foreground">
						Aucun message n’est affiché ici pour le moment, car cette fonction n’est pas encore connectée à un service de messagerie. Les messages d’exemple ont été retirés pour ne pas les confondre avec des communications réelles.
					</p>
					<Button variant="outline" asChild>
						<Link href="/tenant-portal/my-contracts"><FileText className="mr-2 size-4" />Consulter mes contrats</Link>
					</Button>
				</CardContent>
			</Card>
		</div>
	);
}
