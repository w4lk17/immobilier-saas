"use client";

import { useState } from "react";
import {
	Check,
	Home,
	Calendar,
	Wallet,
	FileText,
	Clock,
	Building2,
	MapPin,
	User,
	Phone,
	ArrowRightIcon,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import Link from "next/link";
import { useTenantDashboard } from "@/features/dashboard/hooks/useDashboard.hooks";
import { formatCurrency } from "@/lib/utils";
import { InvoiceStatus, InvoiceType } from "@/types/enums";
import type { BillingInvoice } from "@/features/billing/types/billing";
import { BillingInvoicePaymentDialog } from "@/features/billing/components/BillingInvoicePaymentDialog";
import { getRentPeriodInfo } from "@/features/billing/lib/rentPeriod";

export default function TenantDashboardPage() {
	const { data: dashboard, isLoading, isError, error } = useTenantDashboard();
	const [paymentInvoice, setPaymentInvoice] = useState<BillingInvoice | null>(null);
	const nextRentInvoice = dashboard?.nextRentInvoice ?? dashboard?.nextInvoice ?? null;
	const currentHousing = dashboard?.currentHousing ?? null;
	const daysRemaining = dashboard?.daysRemaining ?? null;

	const recentPayments = (dashboard?.recentPayments ?? []).map((invoice: any) => ({
		id: invoice.id,
		month: getRentPeriodInfo(invoice as BillingInvoice)?.label ?? "Période non renseignée",
		amount: Number(invoice.paidAmount ?? invoice.amountDue ?? 0),
		date: invoice.paidDate ?? invoice.updatedAt ?? invoice.createdAt,
		status: String(invoice.status ?? "PAID").toLowerCase(),
	}));

	const upcomingPeriod = getRentPeriodInfo(nextRentInvoice as BillingInvoice | null);
	const upcomingPayment = nextRentInvoice
		? {
			month: upcomingPeriod?.label ?? "Période non renseignée",
			periodEstimated: upcomingPeriod?.inferred ?? false,
			amount: Number(nextRentInvoice.amountDue ?? 0),
			dueDate: nextRentInvoice.dueDate,
			daysRemaining,
		}
		: null;

	const openNextInvoicePayment = () => {
		if (!nextRentInvoice) return;
		setPaymentInvoice({
			id: nextRentInvoice.id,
			invoiceNumber: nextRentInvoice.invoiceNumber ?? `Facture-${nextRentInvoice.id}`,
			contractId: nextRentInvoice.contractId ?? null,
			tenantId: nextRentInvoice.tenantId ?? null,
			subscriptionId: nextRentInvoice.subscriptionId ?? null,
			amountDue: Number(nextRentInvoice.amountDue ?? 0),
			paidAmount: Number(nextRentInvoice.paidAmount ?? 0),
			type: nextRentInvoice.type ?? InvoiceType.RENT,
			status: nextRentInvoice.status ?? InvoiceStatus.PENDING,
			dueDate: String(nextRentInvoice.dueDate),
			paidDate: nextRentInvoice.paidDate ? String(nextRentInvoice.paidDate) : null,
			organizationId: nextRentInvoice.organizationId ?? 0,
			createdAt: String(nextRentInvoice.createdAt ?? nextRentInvoice.dueDate),
			updatedAt: String(nextRentInvoice.updatedAt ?? nextRentInvoice.dueDate),
			lines: nextRentInvoice.lines ?? [],
		});
	};

	if (isLoading) {
		return <div className="flex h-64 items-center justify-center"><LoadingSpinner size={32} /></div>;
	}

	if (isError) {
		return (
			<Alert variant="destructive" className="mx-4 my-6 max-w-2xl">
				<AlertTitle>Impossible de charger votre tableau de bord</AlertTitle>
				<AlertDescription>{error?.message || "Une erreur est survenue. Veuillez réessayer."}</AlertDescription>
			</Alert>
		);
	}

	return (
		<div className="min-w-0 space-y-6 p-4 md:p-6">
			{/* Header */}
			<div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
				<div>
					<h1 className="text-3xl font-bold tracking-tight">Tableau de Bord</h1>
					<p className="text-muted-foreground">
						Bienvenue dans votre espace locataire
					</p>
				</div>
				<div className="flex items-center gap-2">
					<Badge variant="outline" className="gap-1">
						<Home className="h-3 w-3" />
						Locataire
					</Badge>
				</div>
			</div>

			{/* Stats Overview Cards */}
			<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
				{/* Monthly Rent */}
				<Card className="overflow-hidden gap-2">
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Loyer Mensuel</CardTitle>
						<Wallet className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{currentHousing ? `${Number(dashboard?.monthlyRent ?? 0).toLocaleString('fr-FR')} F CFA` : "—"}</div>
						<p className="text-xs text-muted-foreground mt-1">
							Montant du loyer mensuel
						</p>
					</CardContent>
				</Card>


				{/* Days Remaining */}
				<Card className="overflow-hidden gap-1">
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Jours Restants</CardTitle>
						<Calendar className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">
							{daysRemaining === null ? "—" : daysRemaining < 0 ? "Échéance dépassée" : daysRemaining}
						</div>
						<p className="text-xs text-muted-foreground mt-1">
							{daysRemaining === null
								? "Aucune échéance de loyer en attente"
								: daysRemaining < 0
									? "Le délai de paiement est dépassé"
									: "Avant la date limite"}
						</p>
						{daysRemaining !== null && (daysRemaining < 0 ? (
							<Badge variant="outline" className="mt-2 border-red-500 text-red-600">
								<Clock className="h-3 w-3 mr-1" />
								En retard
							</Badge>
						) : daysRemaining <= 5 ? (
							<Badge variant="outline" className="mt-2 border-yellow-500 text-yellow-600">
								<Clock className="h-3 w-3 mr-1" />
								Urgent
							</Badge>
						) : (
							<Badge variant="outline" className="mt-2 border-green-500 text-green-600">
								<Check className="h-3 w-3 mr-1" />
								À temps
							</Badge>
						))}
					</CardContent>
				</Card>

				{/* Contract Status */}
				<Card className="overflow-hidden gap-1">
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">
							Contrat
						</CardTitle>
						<FileText className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						{currentHousing ? (
							<>
								<div className={`text-2xl font-bold ${currentHousing.leaseStatus === "ACTIVE" ? "text-green-600" : "text-muted-foreground"}`}>
									{currentHousing.leaseStatus === "ACTIVE" ? "Actif" : currentHousing.leaseStatus === "TERMINATED" ? "Terminé" : currentHousing.leaseStatus === "EXPIRED" ? "Expiré" : "À confirmer"}
								</div>
								<p className="mt-1 text-xs text-muted-foreground">
									{currentHousing.leaseEnd ? `Fin du bail : ${new Date(currentHousing.leaseEnd).toLocaleDateString('fr-FR')}` : "Aucune date de fin renseignée"}
								</p>
								<Button variant="ghost" size="sm" className="mt-2 h-6 w-full justify-start px-0" asChild>
									<Link href="/tenant-portal/my-contracts">Voir mes contrats →</Link>
								</Button>
							</>
						) : (
							<div className="flex flex-col items-center py-2 text-center">
								<div className="text-xl font-bold text-muted-foreground">Aucun contrat actif</div>
								<p className="mt-1 text-xs text-muted-foreground">Aucun bail actif n’est associé à votre compte.</p>
								<Button variant="ghost" size="sm" className="mt-2" asChild>
									<Link href="/tenant-portal/my-contracts">Consulter mes contrats</Link>
								</Button>
							</div>
						)}
					</CardContent>
				</Card>
			</div>

			{/* Housing Info & Quick Actions */}
			<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
				{/* Current Housing */}
				<Card className="col-span-2">
					<CardHeader>
						<div className="flex items-center justify-between">
							<div>
								<CardTitle>Mon Logement</CardTitle>
								<CardDescription>Informations sur votre location actuelle</CardDescription>
							</div>
							<Building2 className="h-8 w-8 text-blue-600" />
						</div>
					</CardHeader>
					<CardContent>
						{currentHousing ? (
							<div className="min-w-0 space-y-4">
								<div className="flex min-w-0 items-start gap-4">
									<div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-blue-100">
										<Home className="h-6 w-6 text-blue-600" />
									</div>
									<div className="min-w-0 flex-1">
										<h3 className="break-words text-lg font-semibold">{currentHousing.title || "Logement loué"}</h3>
										<p className="mt-1 flex items-start gap-1 break-words text-sm text-muted-foreground">
											<MapPin className="mt-0.5 h-3 w-3 shrink-0" />
											{currentHousing.address || "Adresse non renseignée"}
										</p>
									</div>
								</div>
								<Separator />
								<div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
									{currentHousing.roomCount != null && <div className="rounded-lg bg-muted/40 p-3 text-center"><div className="text-xl font-bold text-blue-600">{currentHousing.roomCount}</div><div className="text-xs text-muted-foreground">Chambres</div></div>}
									{currentHousing.surface != null && <div className="rounded-lg bg-muted/40 p-3 text-center"><div className="text-xl font-bold text-blue-600">{currentHousing.surface}</div><div className="text-xs text-muted-foreground">m²</div></div>}
									{currentHousing.leaseStart && <div className="rounded-lg bg-muted/40 p-3 text-center"><div className="text-sm font-semibold">{new Date(currentHousing.leaseStart).toLocaleDateString('fr-FR')}</div><div className="text-xs text-muted-foreground">Début du bail</div></div>}
								</div>
								{currentHousing.owner?.name && (
									<>
										<Separator />
										<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
											<div className="flex min-w-0 items-center gap-3">
												<div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-green-100"><User className="h-5 w-5 text-green-600" /></div>
												<div className="min-w-0"><p className="text-sm font-medium">Propriétaire</p><p className="break-words text-xs text-muted-foreground">{currentHousing.owner.name}</p></div>
											</div>
											{currentHousing.owner.phone && <Button variant="outline" size="sm" className="gap-2 self-start sm:self-auto" asChild><a href={`tel:${currentHousing.owner.phone}`}><Phone className="h-4 w-4" />Contacter</a></Button>}
										</div>
									</>
								)}
							</div>
						) : (
							<div className="flex flex-col items-center gap-3 rounded-xl border border-dashed p-8 text-center">
								<Building2 className="h-9 w-9 text-muted-foreground" />
								<p className="text-sm text-muted-foreground">Les informations du logement apparaîtront ici lorsqu’un contrat actif sera associé à votre compte.</p>
								<Button variant="outline" size="sm" asChild><Link href="/tenant-portal/my-contracts">Consulter mes contrats</Link></Button>
							</div>
						)}
					</CardContent>
				</Card>

				{/* Quick Actions */}
				<Card className="col-span-2 lg:col-span-1">
					<CardHeader>
						<CardTitle>Actions Rapides</CardTitle>
						<CardDescription>Tâches courantes</CardDescription>
					</CardHeader>
					<CardContent className="space-y-2">
						<Button variant="outline" size="sm" className="w-full justify-start" asChild>
							<Link href="/tenant-portal/my-payments">
								<Wallet className="mr-2 h-4 w-4" />
								Payer le loyer
							</Link>
						</Button>

						<Button variant="outline" size="sm" className="w-full justify-start" asChild>
							<Link href="/tenant-portal/my-contracts">
								<FileText className="mr-2 h-4 w-4" />
								Voir mon contrat
							</Link>
						</Button>


					</CardContent>
				</Card>
			</div>

			{/* Payment History & Upcoming */}
			<div className="grid gap-4 md:grid-cols-2">
				{/* Upcoming Payment */}
				<Card>
					<CardHeader>
						<div className="flex items-center justify-between">
							<div>
								<CardTitle>Prochain Paiement</CardTitle>
								<CardDescription>{upcomingPayment ? `${upcomingPayment.month}${upcomingPayment.periodEstimated ? " (période estimée)" : ""}` : "Aucun loyer en attente"}</CardDescription>
							</div>
							<div className="flex items-center justify-center w-10 h-10 bg-yellow-100 rounded-full">
								<Clock className="h-6 w-6 text-yellow-600" />
							</div>
						</div>
					</CardHeader>
					<CardContent>
						<div className="flex items-center gap-2 mb-2">
							<div className="text-3xl font-bold">
								{upcomingPayment
									? `${(upcomingPayment.amount ?? 0).toLocaleString('fr-FR')} F CFA`
									: "--"}
							</div>
							{upcomingPayment && (
								<span className="ml-1 inline-flex items-center rounded px-2 py-0.5 bg-blue-100 text-xs font-medium text-blue-800 border border-blue-200">
									Loyer + Charges
								</span>
							)}
						</div>

						<p className="text-sm text-muted-foreground mb-4">
							{upcomingPayment
								? `Date limite: ${new Date(upcomingPayment.dueDate).toLocaleDateString('fr-FR')}`
								: "Vous n'avez aucune facture de loyer en attente."}
						</p>

						{upcomingPayment && <div className="mb-4">
							<div className="flex items-center justify-between gap-3 text-sm mb-2">
								<span>{upcomingPayment.daysRemaining !== null && upcomingPayment.daysRemaining < 0 ? "Retard de paiement" : "Temps restant"}</span>
								<span className={`text-right font-semibold ${upcomingPayment.daysRemaining !== null && upcomingPayment.daysRemaining < 0 ? "text-red-600" : ""}`}>
									{upcomingPayment.daysRemaining === null
										? "—"
										: upcomingPayment.daysRemaining < 0
											? `${Math.abs(upcomingPayment.daysRemaining)} ${Math.abs(upcomingPayment.daysRemaining) === 1 ? "jour" : "jours"} de retard`
											: upcomingPayment.daysRemaining === 0
												? "Échéance aujourd’hui"
												: `${upcomingPayment.daysRemaining} ${upcomingPayment.daysRemaining === 1 ? "jour" : "jours"}`}
								</span>
							</div>
							<div className="h-2 overflow-hidden rounded-full bg-gray-100">
								<div
									className={`h-full rounded-full transition-all ${upcomingPayment.daysRemaining !== null && upcomingPayment.daysRemaining < 0 ? "bg-red-500" : "bg-yellow-500"}`}
									style={{ width: `${upcomingPayment.daysRemaining === null ? 0 : upcomingPayment.daysRemaining < 0 ? 100 : Math.max(0, Math.min(100, ((30 - upcomingPayment.daysRemaining) / 30) * 100))}%` }}
								></div>
							</div>
						</div>}

						<Button
							className="w-full"
							onClick={openNextInvoicePayment}
							disabled={!upcomingPayment || !nextRentInvoice}
						>
							<Wallet className="mr-2 h-4 w-4" />
							{upcomingPayment ? "Payer maintenant" : "Aucun paiement à effectuer"}
						</Button>
					</CardContent>
				</Card>

				{/* Recent Payments */}
				<Card className="min-w-0 overflow-hidden">
					<CardHeader className="gap-3 pb-3">
						<div className="flex min-w-0 items-start justify-between gap-3">
							<div className="min-w-0">
								<CardTitle className="text-base sm:text-lg">Historique des paiements</CardTitle>
								<CardDescription>Vos derniers règlements de loyer</CardDescription>
							</div>
							<Link href="/tenant-portal/my-payments" className="shrink-0 text-sm font-medium text-blue-700 hover:underline">
								Voir tout <ArrowRightIcon className="ml-1 inline-block" size={14} />
							</Link>
						</div>
					</CardHeader>
					<CardContent className="pt-0">
						{recentPayments.length > 0 ? (
							<div className="space-y-2">
								{recentPayments.slice(0, 4).map((payment) => (
									<div key={payment.id} className="flex min-w-0 items-center gap-3 rounded-xl border bg-muted/20 p-3">
										<div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/10">
											<Check className="size-4 text-emerald-600" />
										</div>
										<div className="min-w-0 flex-1">
											<p className="truncate text-sm font-medium capitalize">{payment.month}</p>
											<p className="mt-0.5 text-xs text-muted-foreground">{new Date(payment.date).toLocaleDateString('fr-FR')}</p>
										</div>
										<div className="shrink-0 text-right">
											<p className="text-sm font-semibold">{formatCurrency(Number(payment.amount) || 0)}</p>
											<Badge variant="outline" className={`mt-1 text-xs ${payment.status === "partial" ? "border-amber-500 text-amber-600" : "border-emerald-500 text-emerald-600"}`}>
												{payment.status === "partial" ? "Partiellement payé" : "Payé"}
											</Badge>
										</div>
									</div>
								))}
							</div>
						) : (
							<div className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
								Aucun paiement de loyer récent.
							</div>
						)}
					</CardContent>
				</Card>
			</div>

			{paymentInvoice && (
				<BillingInvoicePaymentDialog
					open={Boolean(paymentInvoice)}
					onOpenChange={(open) => !open && setPaymentInvoice(null)}
					invoice={paymentInvoice}
				/>
			)}
		</div>
	);
}
