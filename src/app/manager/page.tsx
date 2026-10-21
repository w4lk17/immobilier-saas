"use client";

import Link from "next/link";
import { AlertTriangle, ArrowUpRight, Building2, FileText, ReceiptText, Users, Wallet, Bell, ChevronRight, Terminal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useManagerDashboard } from "@/features/dashboard/hooks/useDashboard.hooks";
import { useNotifications } from "@/features/notifications/hooks";
import { formatCurrency } from "@/lib/utils";
import { formatDateTime, formatDate } from "@/lib/dateUtils";
import { invoiceStatusLabels } from "@/features/billing/lib/billingLabels";
import { InvoiceStatus } from "@/types/enums";
const quickActions = [
	{ label: "Consulter les contrats", href: "/manager/contracts", icon: FileText },
	{ label: "Consulter les biens", href: "/manager/properties", icon: Building2 },
	{ label: "Suivre les paiements", href: "/manager/payments", icon: Wallet },
];

function statusLabel(status: string) {
	return invoiceStatusLabels[status as InvoiceStatus] ?? status;
}

export default function ManagerDashboardPage() {
	const { data: dashboard, isLoading, isError, error } = useManagerDashboard();
	const { data: notifications = [], isLoading: notificationsLoading } = useNotifications(20);
	const monthName = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date());

	if (isLoading) return <div className="flex h-64 items-center justify-center"><LoadingSpinner size={32} /></div>;
	if (isError) return <Alert variant="destructive" className="m-4 max-w-2xl"><Terminal className="h-4 w-4" /><AlertTitle>Erreur de chargement</AlertTitle><AlertDescription>{error?.message || "Impossible de charger votre tableau de bord."}</AlertDescription></Alert>;

	const stats = [
		{ label: "Biens gérés", value: dashboard?.totalProperties ?? 0, detail: `${dashboard?.occupiedProperties ?? 0} occupés · ${dashboard?.vacantProperties ?? 0} vacants`, icon: Building2 },
		{ label: "Contrats actifs", value: dashboard?.activeContracts ?? 0, detail: `${dashboard?.totalContracts ?? 0} contrats au total`, icon: FileText },
		{ label: "Locataires suivis", value: dashboard?.totalTenants ?? 0, detail: "Locataires de vos contrats", icon: Users },
		{ label: "Factures à suivre", value: dashboard?.pendingInvoices ?? 0, detail: "En attente, partielles ou en retard", icon: ReceiptText },
	];
	const recentInvoices = (dashboard?.recentInvoices ?? []).slice(0, 4);
	const actionNotifications = notifications.filter((item) => item.severity === "critical" || item.severity === "warning").slice(0, 4);

	return (
		<div className="min-w-0 space-y-6 p-4 md:p-6">
			<header className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
				<div className="min-w-0">
					<h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Tableau de bord Gestionnaire</h1>
					<p className="text-sm text-muted-foreground">Vue d’ensemble des biens et contrats qui vous sont affectés.</p>
				</div>
				<Badge variant="outline" className="w-fit">Espace Gestionnaire</Badge>
			</header>

			<section className="grid min-w-0 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
				{stats.map((stat) => (
					<Card key={stat.label} className="min-w-0 overflow-hidden">
						<CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
							<CardTitle className="text-sm font-medium">{stat.label}</CardTitle>
							<stat.icon className="size-4 shrink-0 text-muted-foreground" />
						</CardHeader>
						<CardContent className="min-w-0">
							<div className="text-2xl font-bold tabular-nums">{stat.value.toLocaleString("fr-FR")}</div>
							<p className="mt-2 break-words text-xs text-muted-foreground">{stat.detail}</p>
						</CardContent>
					</Card>
				))}
			</section>

			<section className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.8fr)]">
				<Card className="min-w-0 overflow-hidden">
					<CardHeader className="flex flex-row items-start justify-between gap-3">
						<div className="min-w-0"><CardTitle>Revenus encaissés ce mois</CardTitle><CardDescription className="capitalize">{monthName}</CardDescription></div>
						<Wallet className="size-5 shrink-0 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<p className="break-words text-3xl font-bold tabular-nums">{formatCurrency(dashboard?.monthlyRevenue ?? 0)}</p>
						<p className="mt-2 text-sm text-muted-foreground">Total des transactions de loyer confirmées durant le mois civil courant.</p>
						<Button asChild variant="outline" className="mt-4 w-full sm:w-auto"><Link href="/manager/payments">Consulter les paiements <ArrowUpRight className="ml-2 size-4" /></Link></Button>
					</CardContent>
				</Card>
				<Card className="min-w-0 overflow-hidden">
					<CardHeader><CardTitle>Accès rapides</CardTitle><CardDescription>Les actions disponibles pour votre rôle</CardDescription></CardHeader>
					<CardContent className="grid gap-2">
						{quickActions.map((item) => <Button key={item.href} variant="outline" className="w-full justify-start" asChild><Link href={item.href}><item.icon className="mr-2 size-4" />{item.label}<ChevronRight className="ml-auto size-4" /></Link></Button>)}
					</CardContent>
				</Card>
			</section>

			<section className="grid min-w-0 gap-4 xl:grid-cols-2">
				<Card className="min-w-0 overflow-hidden">
					<CardHeader><CardTitle>Dernières factures</CardTitle><CardDescription>Les quatre factures récentes de votre périmètre</CardDescription></CardHeader>
					<CardContent className="min-w-0">
						{recentInvoices.length === 0 ? <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">Aucune facture à afficher pour le moment.</p> : <div className="divide-y">{recentInvoices.map((invoice: any) => { const tenantName = `${invoice.tenant?.user?.firstName ?? ""} ${invoice.tenant?.user?.lastName ?? ""}`.trim(); return <div key={invoice.id} className="flex min-w-0 flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"><div className="min-w-0"><p className="break-all text-sm font-medium">{invoice.invoiceNumber}</p><p className="break-words text-xs text-muted-foreground">{tenantName || "Locataire"} · Échéance {formatDate(invoice.dueDate)}</p></div><div className="flex items-center justify-between gap-3 sm:justify-end"><span className="whitespace-nowrap text-sm font-semibold">{formatCurrency(Number(invoice.amountDue) || 0)}</span><Badge variant={invoice.status === "PAID" ? "success" : invoice.status === "OVERDUE" ? "destructive" : "secondary"}>{statusLabel(invoice.status)}</Badge></div></div>; })}</div>}
					</CardContent>
				</Card>

				<Card className="min-w-0 overflow-hidden">
					<CardHeader className="flex flex-row items-start justify-between gap-3"><div className="min-w-0"><CardTitle>Alertes et notifications</CardTitle><CardDescription>Éléments nécessitant votre attention</CardDescription></div><Bell className="size-5 shrink-0 text-muted-foreground" /></CardHeader>
					<CardContent className="min-w-0">
						{notificationsLoading ? <div className="flex justify-center py-6"><LoadingSpinner size={24} /></div> : actionNotifications.length === 0 ? <div className="rounded-lg border border-dashed p-6 text-center"><p className="text-sm font-medium">Aucune alerte prioritaire</p><p className="mt-1 text-xs text-muted-foreground">Les nouvelles alertes apparaîtront ici.</p></div> : <div className="space-y-3">{actionNotifications.map((notification) => <div key={notification.id} className="flex min-w-0 items-start gap-3 rounded-lg border p-3"><AlertTriangle className={`mt-0.5 size-4 shrink-0 ${notification.severity === "critical" ? "text-destructive" : "text-amber-600"}`} /><div className="min-w-0 flex-1"><p className="break-words text-sm font-medium">{notification.title}</p><p className="mt-1 break-words text-xs text-muted-foreground">{notification.description}</p><p className="mt-1 text-xs text-muted-foreground">{formatDateTime(notification.date)}</p></div><Button size="sm" variant="outline" asChild><Link href={notification.href || "/notifications"}>Voir</Link></Button></div>)}</div>}
						<Button asChild variant="link" className="mt-3 px-0"><Link href="/notifications">Voir toutes les notifications <ArrowUpRight className="ml-1 size-4" /></Link></Button>
					</CardContent>
				</Card>
			</section>
		</div>
	);
}
