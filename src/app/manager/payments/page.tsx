"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Wallet, Terminal } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { PageHeader } from "@/components/shared/PageHeader";
import { BillingTransactionFilters, TransactionMethodFilter, TransactionStatusFilter } from "@/features/billing/components/BillingTransactionFilters";
import { useRentPaymentTransactions } from "@/features/billing/hooks/useRentPaymentTransactions.hooks";
import { getRentPeriodInfo } from "@/features/billing/lib/rentPeriod";
import { paymentMethodLabels, paymentStatusLabels } from "@/features/billing/lib/billingLabels";
import { formatDateTime } from "@/lib/dateUtils";
import { formatCurrency } from "@/lib/utils";
import { PaymentTransactionStatus } from "@/types/enums";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { Permission, hasPermission } from "@/lib/permissions";
const PAGE_SIZE = 10;
type TxStatus = "outline" | "success" | "warning" | "destructive";
const statusVariant: Record<PaymentTransactionStatus, TxStatus> = {
	[PaymentTransactionStatus.PENDING]: "warning",
	[PaymentTransactionStatus.PROCESSING]: "warning",
	[PaymentTransactionStatus.SUCCESS]: "success",
	[PaymentTransactionStatus.FAILED]: "destructive",
	[PaymentTransactionStatus.CANCELLED]: "destructive",
	[PaymentTransactionStatus.EXPIRED]: "destructive",
	[PaymentTransactionStatus.REFUNDED]: "outline",
	[PaymentTransactionStatus.PARTIALLY_REFUNDED]: "outline",
};

export default function ManagerPaymentsPage() {
	const { user } = useAuth();
	const [searchInput, setSearchInput] = useState("");
	const [search, setSearch] = useState("");
	const [status, setStatus] = useState<TransactionStatusFilter>("ALL");
	const [method, setMethod] = useState<TransactionMethodFilter>("ALL");
	const [page, setPage] = useState(1);

	useEffect(() => { const timer = window.setTimeout(() => setSearch(searchInput.trim()), 300); return () => window.clearTimeout(timer); }, [searchInput]);
	useEffect(() => setPage(1), [search, status, method]);

	const query = useRentPaymentTransactions({ page, pageSize: PAGE_SIZE, search, status, method });
	const canRead = Boolean(user && hasPermission(user.role, Permission.INVOICES_READ));
	const data = query.data;
	const rows = data?.items ?? [];
	const currentPage = data?.page ?? page;
	const totalPages = data?.totalPages ?? 0;

	if (!canRead) return <Alert variant="destructive" className="m-4 max-w-2xl"><Terminal className="h-4 w-4" /><AlertTitle>Accès refusé</AlertTitle><AlertDescription>Vous n'avez pas la permission de consulter ces paiements.</AlertDescription></Alert>;
	if (query.isLoading && !data) return <div className="flex h-64 items-center justify-center"><LoadingSpinner size={32} /></div>;
	if (query.isError && !data) return <Alert variant="destructive" className="m-4 max-w-2xl"><Terminal className="h-4 w-4" /><AlertTitle>Erreur de chargement</AlertTitle><AlertDescription>{query.error?.message || "Impossible de charger les paiements."}</AlertDescription></Alert>;

	return (
		<div className="min-w-0 space-y-6 overflow-x-hidden p-4 md:p-6">
			<PageHeader title="Paiements des loyers" description="Transactions concernant les biens et contrats de votre périmètre." actions={<Button asChild variant="outline"><Link href="/manager"><Wallet className="mr-2 size-4" />Tableau de bord</Link></Button>} />
			<Card className="min-w-0 overflow-hidden">
				<CardHeader><CardTitle>Historique des transactions</CardTitle><CardDescription>{data?.total ?? 0} transaction(s) correspondant aux filtres. Dix résultats maximum par page.</CardDescription></CardHeader>
				<CardContent className="min-w-0 space-y-4">
					<BillingTransactionFilters search={searchInput} status={status} method={method} onSearchChange={setSearchInput} onStatusChange={(value) => { setStatus(value); setPage(1); }} onMethodChange={(value) => { setMethod(value); setPage(1); }} />
					{query.isFetching && <p className="text-xs text-muted-foreground">Actualisation des résultats…</p>}
					{rows.length === 0 ? <div className="rounded-xl border border-dashed p-8 text-center"><Wallet className="mx-auto mb-3 size-8 text-muted-foreground" /><p className="font-medium">Aucun paiement trouvé</p><p className="mt-1 text-sm text-muted-foreground">Essayez de modifier la recherche ou les filtres.</p></div> : <>
						<div className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-2 2xl:hidden">
							{rows.map((payment) => { const period = getRentPeriodInfo(payment.invoice); const tenant = `${payment.invoice?.tenant?.user?.firstName ?? ""} ${payment.invoice?.tenant?.user?.lastName ?? ""}`.trim(); return <article key={payment.id} className="min-w-0 space-y-3 rounded-xl border bg-card p-4"><div className="flex min-w-0 items-start justify-between gap-3"><div className="min-w-0"><p className="break-words text-sm font-semibold">{tenant || "Locataire"}</p><p className="mt-1 break-all text-xs text-muted-foreground">{payment.reference}</p></div><Badge variant={statusVariant[payment.status] ?? "outline"}>{paymentStatusLabels[payment.status] ?? payment.status}</Badge></div><div className="grid grid-cols-2 gap-3 text-sm"><div className="min-w-0"><p className="text-xs text-muted-foreground">Mois du loyer</p><p className="break-words font-medium">{period?.label ?? "Non renseigné"}{period?.inferred ? <span className="block text-xs font-normal text-muted-foreground">Estimé</span> : null}</p></div><div className="min-w-0"><p className="text-xs text-muted-foreground">Moyen</p><p className="break-words">{paymentMethodLabels[payment.method] ?? payment.method}</p></div><div className="min-w-0"><p className="text-xs text-muted-foreground">Montant</p><p className="break-words font-semibold">{formatCurrency(Number(payment.amount) || 0)}</p></div><div className="min-w-0"><p className="text-xs text-muted-foreground">Date</p><p className="break-words">{formatDateTime(payment.completedAt ?? payment.initiatedAt)}</p></div></div><div className="flex justify-end border-t pt-3"><Button variant="outline" size="icon" asChild><Link href={`/billing/payment/${payment.id}`} aria-label={`Voir le détail de ${payment.reference}`} title="Détail"><ArrowUpRight className="size-4" /></Link></Button></div></article>; })}
						</div>
						<div className="hidden min-w-0 overflow-x-auto rounded-md border 2xl:block">
							<table className="w-full table-fixed text-sm"><thead className="bg-muted"><tr><th className="w-[16%] px-3 py-3 text-left font-medium">Locataire</th><th className="w-[14%] px-3 py-3 text-left font-medium">Mois du loyer</th><th className="w-[17%] px-3 py-3 text-left font-medium">Transaction</th><th className="w-[12%] px-3 py-3 text-left font-medium">Moyen</th><th className="w-[12%] px-3 py-3 text-right font-medium">Montant</th><th className="w-[15%] px-3 py-3 text-left font-medium">Date</th><th className="w-[10%] px-3 py-3 text-left font-medium">Statut</th><th className="w-[4%] px-2 py-3 text-center font-medium">Détail</th></tr></thead><tbody className="divide-y">{rows.map((payment) => { const period = getRentPeriodInfo(payment.invoice); const tenant = `${payment.invoice?.tenant?.user?.firstName ?? ""} ${payment.invoice?.tenant?.user?.lastName ?? ""}`.trim(); return <tr key={payment.id}><td className="break-words px-3 py-3">{tenant || "Locataire"}</td><td className="break-words px-3 py-3">{period?.label ?? "Non renseigné"}{period?.inferred ? <span className="block text-xs text-muted-foreground">Estimé</span> : null}</td><td className="break-all px-3 py-3">{payment.reference}</td><td className="break-words px-3 py-3">{paymentMethodLabels[payment.method] ?? payment.method}</td><td className="break-words px-3 py-3 text-right font-medium">{formatCurrency(Number(payment.amount) || 0)}</td><td className="break-words px-3 py-3">{formatDateTime(payment.completedAt ?? payment.initiatedAt)}</td><td className="px-3 py-3"><Badge variant={statusVariant[payment.status] ?? "outline"}>{paymentStatusLabels[payment.status] ?? payment.status}</Badge></td><td className="px-2 py-3 text-center"><Button variant="outline" size="icon" asChild><Link href={`/billing/payment/${payment.id}`} aria-label={`Voir le détail de ${payment.reference}`} title="Détail"><ArrowUpRight className="size-4" /></Link></Button></td></tr>; })}</tbody></table>
						</div>
					</>}
					<div className="flex min-w-0 flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between"><p className="text-sm text-muted-foreground">{data?.total ? `Page ${currentPage} sur ${totalPages} · ${data.total} transaction(s)` : "Aucun résultat"}</p><div className="flex items-center gap-2"><Button variant="outline" size="sm" disabled={currentPage <= 1 || query.isFetching} onClick={() => setPage((value) => Math.max(1, value - 1))}><ChevronLeft className="mr-1 size-4" />Précédent</Button><Button variant="outline" size="sm" disabled={!totalPages || currentPage >= totalPages || query.isFetching} onClick={() => setPage((value) => Math.min(totalPages, value + 1))}>Suivant<ChevronRight className="ml-1 size-4" /></Button></div></div>
				</CardContent>
			</Card>
		</div>
	);
}
