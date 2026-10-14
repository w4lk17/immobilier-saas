'use client';

import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, CheckCircle2, ChevronLeft, ChevronRight, ReceiptText } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { BillingTransactionFilters, TransactionMethodFilter, TransactionStatusFilter } from '@/features/billing/components/BillingTransactionFilters';
import { useRentPaymentTransactions } from '@/features/billing/hooks/useRentPaymentTransactions.hooks';
import { getRentPeriodInfo } from '@/features/billing/lib/rentPeriod';
import { formatDateTime } from '@/lib/dateUtils';
import { formatCurrency } from '@/lib/utils';
import { paymentMethodLabels, paymentStatusLabels } from '@/features/billing/lib/billingLabels';

const PAGE_SIZE = 10;

function tenantName(payment: any) {
	const user = payment.invoice?.tenant?.user;
	return user ? `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() || 'Locataire' : 'Locataire';
}

function statusVariant(status: string) {
	if (status === 'SUCCESS') return 'success' as const;
	if (status === 'FAILED' || status === 'CANCELLED' || status === 'EXPIRED') return 'destructive' as const;
	if (status === 'PENDING' || status === 'PROCESSING') return 'warning' as const;
	return 'outline' as const;
}

function rentPeriod(payment: any) {
	return getRentPeriodInfo(payment.invoice);
}

export default function AdminPaymentsPage() {
	const [searchInput, setSearchInput] = useState('');
	const [search, setSearch] = useState('');
	const [status, setStatus] = useState<TransactionStatusFilter>('ALL');
	const [method, setMethod] = useState<TransactionMethodFilter>('ALL');
	const [page, setPage] = useState(1);

	useEffect(() => {
		const timer = window.setTimeout(() => {
			setSearch(searchInput.trim());
			setPage(1);
		}, 300);
		return () => window.clearTimeout(timer);
	}, [searchInput]);

	useEffect(() => setPage(1), [status, method]);

	const query = useRentPaymentTransactions({ page, pageSize: PAGE_SIZE, search, status, method });
	const data = query.data;
	const items = data?.items ?? [];
	const totalPages = data?.totalPages ?? 1;
	const currentPage = data?.page ?? page;

	useEffect(() => {
		if (data && data.totalPages > 0 && page > data.totalPages) setPage(data.totalPages);
	}, [data, page]);

	return (
		<div className="mx-auto w-full min-w-0 max-w-full space-y-6 overflow-x-clip p-4 md:p-6">
			<div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
				<div className="min-w-0">
					{/* <Button variant="ghost" asChild className="mb-2 -ml-3 max-w-full">
						<Link href="/admin" className="min-w-0">
							<ArrowLeft className="size-4 shrink-0" />
							<span>Tableau de bord</span>
						</Link>
					</Button> */}
					<h1 className="break-words text-2xl font-bold tracking-tight sm:text-3xl">Paiements de loyer</h1>
					<p className="mt-1 max-w-3xl text-sm text-muted-foreground">Recherchez, filtrez et consultez les paiements de loyer de votre organisation, avec le mois de loyer concerné.</p>
				</div>
				<Button variant="outline" className="w-full shrink-0 sm:w-auto" asChild>
					<Link href="/admin/invoices">Voir les factures</Link>
				</Button>
			</div>

			<Card className="w-full min-w-0 max-w-full overflow-hidden">
				<CardHeader className="min-w-0">
					<CardTitle>Historique des paiements</CardTitle>
					<CardDescription>
						{data ? `${data.total} transaction${data.total > 1 ? 's' : ''} · ${PAGE_SIZE} par page · du plus récent au plus ancien.` : 'Chargement des transactions…'}
					</CardDescription>
				</CardHeader>
				<CardContent className="w-full min-w-0 space-y-4">
					<BillingTransactionFilters
						search={searchInput}
						status={status}
						method={method}
						onSearchChange={setSearchInput}
						onStatusChange={setStatus}
						onMethodChange={setMethod}
					/>

					{query.isLoading && !data ? (
						<div className="flex justify-center py-16"><LoadingSpinner size={32} /></div>
					) : query.isError ? (
						<div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center text-sm text-destructive sm:p-8">
							Impossible de charger les paiements pour le moment.
						</div>
					) : !items.length ? (
						<div className="flex flex-col items-center justify-center rounded-xl border border-dashed px-4 py-14 text-center">
							<ReceiptText className="size-10 text-muted-foreground" />
							<p className="mt-3 font-medium">Aucun paiement trouvé</p>
							<p className="mt-1 max-w-md text-sm text-muted-foreground">Modifiez votre recherche ou vos filtres pour afficher d&apos;autres transactions.</p>
						</div>
					) : (
						<>
							{/* Large screens only: fixed-layout table avoids a horizontally scrolling table on tablets and laptops. */}
							<div className="hidden w-full min-w-0 xl:block">
								<div className="w-full min-w-0 overflow-hidden rounded-xl border">
									<table className="w-full table-fixed text-sm">
										<colgroup>
											<col className="w-[15%]" />
											<col className="w-[13%]" />
											<col className="w-[19%]" />
											<col className="w-[11%]" />
											<col className="w-[13%]" />
											<col className="w-[14%]" />
											<col className="w-[9%]" />
											<col className="w-[6%]" />
										</colgroup>
										<thead className="bg-muted/40">
											<tr className="border-b text-left">
												<th className="px-3 py-3 font-medium">Locataire</th>
												<th className="px-3 py-3 font-medium">Mois du loyer</th>
												<th className="px-3 py-3 font-medium">Transaction</th>
												<th className="px-3 py-3 font-medium">Moyen</th>
												<th className="px-3 py-3 font-medium">Montant</th>
												<th className="px-3 py-3 font-medium">Date</th>
												<th className="px-3 py-3 font-medium">Statut</th>
												<th className="px-2 py-3 text-center font-medium"><span className="sr-only">Actions</span></th>
											</tr>
										</thead>
										<tbody>
											{items.map((payment) => {
												const period = rentPeriod(payment);
												return (
													<tr key={payment.id} className="border-b last:border-0 hover:bg-muted/30">
														<td className="px-3 py-3 align-top font-medium"><span className="block break-words">{tenantName(payment)}</span></td>
														<td className="px-3 py-3 align-top">
															<span className="block break-words font-medium" title={period?.inferred ? 'Mois déduit de la date d’échéance : la période n’est pas enregistrée explicitement sur cette facture.' : 'Période enregistrée sur la facture.'}>{period?.label ?? '—'}</span>
															{period?.inferred && period.label !== 'Non renseigné' && <span className="mt-1 block text-xs text-muted-foreground">selon échéance</span>}
														</td>
														<td className="px-3 py-3 align-top">
															<span className="block break-all font-medium" title={payment.reference}>{payment.reference}</span>
														</td>
														<td className="px-3 py-3 align-top"><span className="block break-words">{paymentMethodLabels[payment.method] ?? payment.method}</span></td>
														<td className="px-3 py-3 align-top font-semibold"><span className="block break-words">{formatCurrency(Number(payment.amount) || 0)}</span></td>
														<td className="px-3 py-3 align-top text-muted-foreground"><span className="block break-words">{formatDateTime(payment.completedAt ?? payment.initiatedAt)}</span></td>
														<td className="px-3 py-3 align-top"><Badge variant={statusVariant(payment.status)}>{paymentStatusLabels[payment.status] ?? payment.status}</Badge></td>
														<td className="px-2 py-3 align-top text-center">
															<Button variant="ghost" size="icon" asChild aria-label={`Voir le détail de la transaction ${payment.reference}`} title="Voir le détail">
																<Link href={`/settings/billing/transactions/${payment.id}`}><ArrowUpRight className="size-4" /></Link>
															</Button>
														</td>
													</tr>
												);
											})}
										</tbody>
									</table>
								</div>
							</div>

							{/* Card layout below 2xl: keeps narrow content areas free of horizontal scrolling. */}
							<div className="grid min-w-0 gap-3 xl:hidden">
								{items.map((payment) => {
									const period = rentPeriod(payment);
									return (
										<div key={payment.id} className="w-full min-w-0 rounded-xl border p-4">
											<div className="flex min-w-0 items-start gap-3">
												<div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950/40">
													<CheckCircle2 className="size-5" />
												</div>
												<div className="min-w-0 flex-1">
													<div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
														<p className="min-w-0 break-words font-semibold">{tenantName(payment)}</p>
														<Badge className="max-w-full shrink-0" variant={statusVariant(payment.status)}>{paymentStatusLabels[payment.status] ?? payment.status}</Badge>
													</div>
													<p className="mt-1 break-all text-xs text-muted-foreground">{payment.reference}</p>
													<div className="mt-3 rounded-lg bg-muted/40 p-3">
														<p className="text-xs text-muted-foreground">Mois du loyer</p>
														<p className="mt-0.5 break-words font-semibold">{period?.label ?? '—'}</p>
														{period?.inferred && period.label !== 'Non renseigné' && <p className="mt-0.5 text-xs text-muted-foreground">Mois déduit de l&apos;échéance</p>}
													</div>
													<div className="mt-3 grid min-w-0 grid-cols-2 gap-x-3 gap-y-3 text-sm">
														<div className="min-w-0"><p className="text-xs text-muted-foreground">Moyen</p><p className="break-words">{paymentMethodLabels[payment.method] ?? payment.method}</p></div>
														<div className="min-w-0"><p className="text-xs text-muted-foreground">Montant</p><p className="break-words font-semibold">{formatCurrency(Number(payment.amount) || 0)}</p></div>
														<div className="min-w-0"><p className="text-xs text-muted-foreground">Date</p><p className="break-words">{formatDateTime(payment.completedAt ?? payment.initiatedAt)}</p></div>
													</div>
													<div className="mt-3 flex items-center justify-between gap-3 border-t pt-3">
														<span className="text-xs text-muted-foreground">Détail de la transaction</span>
														<Button variant="ghost" size="icon" asChild aria-label={`Voir le détail de la transaction ${payment.reference}`} title="Voir le détail">
															<Link href={`/settings/billing/transactions/${payment.id}`}><ArrowUpRight className="size-4" /></Link>
														</Button>
													</div>
												</div>
											</div>
										</div>
									);
								})}
							</div>
						</>
					)}

					{data && totalPages > 1 && (
						<div className="flex min-w-0 flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
							<p className="text-sm text-muted-foreground">Page {currentPage} sur {totalPages} · {data.total} transactions</p>
							<div className="flex w-full min-w-0 gap-2 sm:w-auto">
								<Button variant="outline" className="min-w-0 flex-1 sm:flex-none" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={currentPage <= 1}>
									<ChevronLeft className="size-4 shrink-0" /> Précédent
								</Button>
								<Button variant="outline" className="min-w-0 flex-1 sm:flex-none" onClick={() => setPage((value) => Math.min(totalPages, value + 1))} disabled={currentPage >= totalPages}>
									Suivant <ChevronRight className="size-4 shrink-0" />
								</Button>
							</div>
						</div>
					)}
				</CardContent>
			</Card>
		</div>
	);
}
