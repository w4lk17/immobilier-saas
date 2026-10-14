"use client";

import Link from "next/link";
import {
	AlertCircle,
	AlertTriangle,
	ArrowUpRight,
	Building2,
	CheckCircle2,
	Clock3,
	FileText,
	ReceiptText,
	Shield,
	Users,
	Wallet,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAdminDashboard } from "@/features/dashboard/hooks/useDashboard.hooks";
import { formatDateTime } from "@/lib/dateUtils";
import { formatCurrency } from "@/lib/utils";
import { paymentMethodLabels } from "@/features/billing/lib/billingLabels";
import { PaymentMethodType } from "@/types/enums";

function getTenantName(item: any) {
	const user = item?.tenant?.user;
	return user ? `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() || "Locataire" : "Locataire";
}

function getInvoiceStatusLabel(status?: string) {
	const labels: Record<string, string> = {
		PAID: "Payée",
		PARTIAL: "Partielle",
		PENDING: "En attente",
		OVERDUE: "En retard",
		CANCELLED: "Annulée",
	};
	return labels[status ?? ""] ?? status ?? "-";
}

function getInvoiceStatusVariant(status?: string): "success" | "warning" | "destructive" | "outline" {
	if (status === "PAID") return "success";
	if (status === "OVERDUE") return "destructive";
	if (status === "PARTIAL" || status === "PENDING") return "warning";
	return "outline";
}

export default function AdminDashboardPage() {
	const { data: dashboard, isLoading } = useAdminDashboard();

	const stats = {
		totalTenants: dashboard?.totalTenants ?? 0,
		activeTenants: dashboard?.activeTenants ?? 0,
		totalProperties: dashboard?.totalProperties ?? 0,
		totalContracts: dashboard?.totalContracts ?? 0,
		activeContracts: dashboard?.activeContracts ?? 0,
		totalRevenue: dashboard?.totalRevenue ?? 0,
		totalUnpaid: dashboard?.totalUnpaid ?? 0,
	};

	const recentPayments = (dashboard?.recentPayments ?? []).slice(0, 4);
	const recentInvoices = (dashboard?.recentInvoices ?? []).slice(0, 4);
	const importantNotifications = (dashboard?.importantNotifications ?? []).slice(0, 5);

	return (
		<div className="min-w-0 space-y-6 p-4 md:p-6">
			<div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
				<div>
					<h1 className="text-3xl font-bold tracking-tight">Tableau de bord</h1>
					<p className="text-muted-foreground">Vue d&apos;ensemble de votre activité locative.</p>
				</div>
				<Badge variant="outline" className="w-fit gap-1.5 px-3 py-1.5">
					<Shield className="h-3.5 w-3.5" />
					Espace Propriétaire
				</Badge>
			</div>

			<div className="grid min-w-0 gap-4 sm:grid-cols-2 lg:grid-cols-4">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Locataires</CardTitle>
						<Users className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{stats.totalTenants}</div>
						<p className="mt-2 text-xs text-muted-foreground">{stats.activeTenants} actifs sur l&apos;organisation</p>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Propriétés</CardTitle>
						<Building2 className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{stats.totalProperties}</div>
						<p className="mt-2 text-xs text-muted-foreground">Biens enregistrés dans votre organisation</p>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Contrats</CardTitle>
						<FileText className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{stats.totalContracts}</div>
						<p className="mt-2 text-xs text-muted-foreground">{stats.activeContracts} contrats actifs</p>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Impayés</CardTitle>
						<Wallet className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{formatCurrency(stats.totalUnpaid)}</div>
						<p className="mt-2 text-xs text-muted-foreground">Montant restant dû sur les loyers</p>
					</CardContent>
				</Card>
			</div>

			<div className="grid min-w-0 gap-4 lg:grid-cols-3">
				<Card className="lg:col-span-2">
					<CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
						<div>
							<CardTitle className="flex items-center gap-2">
								<AlertTriangle className="h-5 w-5 text-amber-500" />
								Notifications importantes
							</CardTitle>
							<CardDescription>Les éléments qui nécessitent votre attention.</CardDescription>
						</div>
						<Button variant="outline" size="sm" asChild>
							<Link href="/notifications">Voir toutes</Link>
						</Button>
					</CardHeader>
					<CardContent>
						{importantNotifications.length ? (
							<div className="space-y-3">
								{importantNotifications.map((notification) => {
									const critical = notification.severity === "critical";
									return (
										<div key={notification.id} className="flex flex-col gap-3 rounded-xl border p-3 sm:flex-row sm:items-center">
											<div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${critical ? "bg-red-100 text-red-600 dark:bg-red-950/40" : "bg-amber-100 text-amber-600 dark:bg-amber-950/40"}`}>
												{critical ? <AlertCircle className="h-5 w-5" /> : <Clock3 className="h-5 w-5" />}
											</div>
											<div className="min-w-0 flex-1">
												<div className="flex flex-wrap items-center gap-2">
													<p className="font-medium">{notification.title}</p>
													<Badge variant={critical ? "destructive" : "warning"}>{critical ? "Urgent" : "À surveiller"}</Badge>
												</div>
												<p className="mt-1 break-words text-sm text-muted-foreground">{notification.description}</p>
												<p className="mt-1 text-xs text-muted-foreground">{formatDateTime(notification.date)}</p>
											</div>
											<Button variant="ghost" size="sm" className="shrink-0" asChild>
												<Link href={notification.href}>Voir</Link>
											</Button>
										</div>
									);
								})}
							</div>
						) : (
							<div className="flex flex-col items-center justify-center rounded-xl border border-dashed p-8 text-center">
								<CheckCircle2 className="h-10 w-10 text-emerald-500" />
								<p className="mt-3 font-medium">Tout est en ordre</p>
								<p className="mt-1 text-sm text-muted-foreground">Aucune alerte importante à traiter actuellement.</p>
							</div>
						)}
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Actions rapides</CardTitle>
						<CardDescription>Accès direct aux tâches courantes.</CardDescription>
					</CardHeader>
					<CardContent className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
						<Button variant="outline" className="w-full justify-start" asChild>
							<Link href="/admin/tenants/new"><Users className="mr-2 h-4 w-4" />Ajouter un locataire</Link>
						</Button>
						<Button variant="outline" className="w-full justify-start" asChild>
							<Link href="/admin/properties/new"><Building2 className="mr-2 h-4 w-4" />Ajouter un bien</Link>
						</Button>
						<Button variant="outline" className="w-full justify-start" asChild>
							<Link href="/admin/contracts/new"><FileText className="mr-2 h-4 w-4" />Ajouter un contrat</Link>
						</Button>
						<Button variant="outline" className="w-full justify-start" asChild>
							<Link href="/admin/invoices"><ReceiptText className="mr-2 h-4 w-4" />Gérer les factures</Link>
						</Button>
					</CardContent>
				</Card>
			</div>

			<div className="grid min-w-0 gap-4 lg:grid-cols-2">
				<Card className="min-w-0">
					<CardHeader className="flex flex-row items-center justify-between gap-3">
						<div>
							<CardTitle>Paiements récents</CardTitle>
							<CardDescription>Les 4 derniers paiements de loyer confirmés.</CardDescription>
						</div>
						<Button variant="ghost" size="sm" asChild>
							<Link href="/admin/payments">Voir tout<ArrowUpRight className="ml-1 h-3.5 w-3.5" /></Link>
						</Button>
					</CardHeader>
					<CardContent>
						{recentPayments.length ? (
							<div className="space-y-2">
								{recentPayments.map((payment) => {
									const amount = Number(payment.amount) || 0;
									return (
										<Link key={payment.id} href={`/settings/billing/transactions/${payment.id}`} className="flex min-w-0 items-center gap-3 rounded-xl border p-3 transition-colors hover:bg-muted/50">
											<div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950/40"><CheckCircle2 className="h-4 w-4" /></div>
											<div className="min-w-0 flex-1">
												<p className="truncate text-sm font-medium">{getTenantName(payment.invoice)}</p>
												<p className="truncate text-xs text-muted-foreground">{payment.invoice?.invoiceNumber ?? `Facture #${payment.invoiceId}`} · {formatDateTime(payment.completedAt ?? payment.initiatedAt)}</p>
											</div>
											<div className="shrink-0 text-right">
												<p className="font-semibold">{formatCurrency(amount)}</p>
												<p className="text-xs text-muted-foreground">{paymentMethodLabels[payment.method as PaymentMethodType] ?? payment.method}</p>
											</div>
										</Link>
									);
								})}
							</div>
						) : (
							<div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">Aucun paiement récent.</div>
						)}
					</CardContent>
				</Card>

				<Card className="min-w-0">
					<CardHeader className="flex flex-row items-center justify-between gap-3">
						<div>
							<CardTitle>Dernières factures</CardTitle>
							<CardDescription>Les 4 dernières factures de loyer créées.</CardDescription>
						</div>
						<Button variant="ghost" size="sm" asChild>
							<Link href="/admin/invoices">Voir tout<ArrowUpRight className="ml-1 h-3.5 w-3.5" /></Link>
						</Button>
					</CardHeader>
					<CardContent>
						{recentInvoices.length ? (
							<div className="space-y-2">
								{recentInvoices.map((invoice) => (
									<div key={invoice.id} className="flex min-w-0 items-center gap-3 rounded-xl border p-3">
										<div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted"><ReceiptText className="h-4 w-4 text-muted-foreground" /></div>
										<div className="min-w-0 flex-1">
											<p className="truncate text-sm font-medium">{invoice.invoiceNumber}</p>
											<p className="truncate text-xs text-muted-foreground">{getTenantName(invoice)} · échéance {formatDateTime(invoice.dueDate)}</p>
										</div>
										<div className="shrink-0 text-right">
											<p className="font-semibold">{formatCurrency(Number(invoice.amountDue) || 0)}</p>
											<Badge variant={getInvoiceStatusVariant(invoice.status)}>{getInvoiceStatusLabel(invoice.status)}</Badge>
										</div>
									</div>
								))}
							</div>
						) : (
							<div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">Aucune facture récente.</div>
						)}
					</CardContent>
				</Card>
			</div>

			{isLoading && <p className="text-center text-xs text-muted-foreground">Actualisation des données du tableau de bord…</p>}
		</div>
	);
}
