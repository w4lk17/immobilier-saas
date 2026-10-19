'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowUpRight, CheckCircle2, ChevronLeft, ChevronRight, CircleAlert, Eye, ReceiptText } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { PageHeader } from '@/components/shared/PageHeader';
import { BillingTransactionFilters, TransactionMethodFilter, TransactionStatusFilter } from '@/features/billing/components/BillingTransactionFilters';
import { useRentPaymentTransactions } from '@/features/billing/hooks/useRentPaymentTransactions.hooks';
import { getRentPeriodInfo } from '@/features/billing/lib/rentPeriod';
import { paymentMethodLabels, paymentStatusLabels } from '@/features/billing/lib/billingLabels';
import { formatDateTime } from '@/lib/dateUtils';
import { formatCurrency } from '@/lib/utils';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { Permission, hasPermission } from '@/lib/permissions';

const PAGE_SIZE = 10;

function tenantName(payment: any) {
  const tenant = payment.invoice?.tenant?.user;
  return [tenant?.firstName, tenant?.lastName].filter(Boolean).join(' ').trim() || 'Locataire';
}

function statusVariant(status: string) {
  if (status === 'SUCCESS') return 'success' as const;
  if (status === 'FAILED' || status === 'CANCELLED' || status === 'EXPIRED') return 'destructive' as const;
  if (status === 'PENDING' || status === 'PROCESSING') return 'warning' as const;
  return 'outline' as const;
}

export default function OwnerMyPaymentsPage() {
  const { user } = useAuth();
  const canRead = user && hasPermission(user.role, Permission.INVOICES_READ);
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
  const totalPages = Math.max(1, data?.totalPages ?? 1);
  const currentPage = data?.page ?? page;

  useEffect(() => {
    if (data && data.totalPages > 0 && page > data.totalPages) setPage(data.totalPages);
  }, [data, page]);

  if (!canRead) {
    return <div className="min-w-0 p-4 md:p-6"><Alert variant="destructive" className="mx-auto max-w-2xl"><CircleAlert className="size-4" /><AlertTitle>Accès refusé</AlertTitle><AlertDescription>Vous n’avez pas la permission de consulter les paiements de vos biens.</AlertDescription></Alert></div>;
  }

  return (
    <main className="mx-auto w-full min-w-0 max-w-full space-y-6 overflow-x-clip p-4 md:p-6">
      <PageHeader title="Paiements reçus" description="Consultez les transactions de loyer reçues pour les biens dont vous êtes propriétaire." />
      <Card className="w-full min-w-0 max-w-full overflow-hidden">
        <CardHeader className="min-w-0">
          <CardTitle>Historique des paiements</CardTitle>
          <CardDescription>{data ? `${data.total} transaction${data.total === 1 ? '' : 's'} · ${PAGE_SIZE} par page · du plus récent au plus ancien.` : 'Chargement des transactions…'}</CardDescription>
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
            <Alert variant="destructive"><CircleAlert className="size-4" /><AlertTitle>Erreur de chargement</AlertTitle><AlertDescription>Impossible de charger les paiements reçus pour le moment. Réessayez dans quelques instants.</AlertDescription></Alert>
          ) : !items.length ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed px-4 py-14 text-center"><ReceiptText className="size-10 text-muted-foreground" /><p className="mt-3 font-medium">Aucun paiement trouvé</p><p className="mt-1 max-w-md text-sm text-muted-foreground">Modifiez la recherche ou les filtres pour consulter d’autres transactions.</p></div>
          ) : (
            <>
              <div className="hidden w-full min-w-0 xl:block">
                <div className="w-full min-w-0 overflow-hidden rounded-xl border">
                  <table className="w-full table-fixed text-sm">
                    <colgroup><col className="w-[17%]" /><col className="w-[15%]" /><col className="w-[21%]" /><col className="w-[13%]" /><col className="w-[14%]" /><col className="w-[12%]" /><col className="w-[8%]" /></colgroup>
                    <thead className="bg-muted/40"><tr className="border-b text-left"><th className="px-3 py-3 font-medium">Locataire</th><th className="px-3 py-3 font-medium">Mois du loyer</th><th className="px-3 py-3 font-medium">Transaction</th><th className="px-3 py-3 font-medium">Moyen</th><th className="px-3 py-3 font-medium">Montant</th><th className="px-3 py-3 font-medium">Date</th><th className="px-3 py-3 font-medium text-right">Détail</th></tr></thead>
                    <tbody>
                      {items.map((payment) => {
                        const period = getRentPeriodInfo(payment.invoice);
                        return <tr key={payment.id} className="border-b last:border-0 hover:bg-muted/20">
                          <td className="px-3 py-3 align-top"><span className="block break-words font-medium">{tenantName(payment)}</span><span className="mt-1 block break-words text-xs text-muted-foreground">{payment.invoice?.contract?.property?.address || 'Bien immobilier'}</span></td>
                          <td className="px-3 py-3 align-top"><span className="block break-words font-medium" title={period?.inferred ? 'Mois estimé à partir de l’échéance.' : 'Période enregistrée sur la facture.'}>{period?.label ?? '—'}</span>{period?.inferred && period.label !== 'Non renseigné' && <span className="mt-1 block text-xs text-muted-foreground">estimé</span>}</td>
                          <td className="px-3 py-3 align-top"><span className="block break-all font-medium" title={payment.reference}>{payment.reference}</span><Badge className="mt-1" variant={statusVariant(payment.status)}>{paymentStatusLabels[payment.status] ?? payment.status}</Badge></td>
                          <td className="px-3 py-3 align-top"><span className="block break-words">{paymentMethodLabels[payment.method] ?? payment.method}</span></td>
                          <td className="px-3 py-3 align-top font-semibold"><span className="block break-words">{formatCurrency(Number(payment.amount) || 0)}</span></td>
                          <td className="px-3 py-3 align-top text-muted-foreground"><span className="block break-words">{formatDateTime(payment.completedAt ?? payment.initiatedAt)}</span></td>
                          <td className="px-3 py-3 text-right align-top"><Button asChild size="icon" variant="ghost" aria-label={`Voir la transaction ${payment.reference}`}><Link href={`/settings/billing/transactions/${payment.id}`}><Eye className="size-4" /></Link></Button></td>
                        </tr>;
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="grid min-w-0 gap-3 xl:hidden">
                {items.map((payment) => {
                  const period = getRentPeriodInfo(payment.invoice);
                  return <article key={payment.id} className="min-w-0 rounded-xl border p-4">
                    <div className="flex min-w-0 items-start gap-3"><div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"><CheckCircle2 className="size-5" /></div><div className="min-w-0 flex-1"><div className="flex min-w-0 flex-wrap items-start justify-between gap-2"><p className="min-w-0 break-words font-semibold">{tenantName(payment)}</p><Badge className="max-w-full shrink-0" variant={statusVariant(payment.status)}>{paymentStatusLabels[payment.status] ?? payment.status}</Badge></div><p className="mt-1 break-all text-xs text-muted-foreground">{payment.reference}</p></div></div>
                    <div className="mt-3 grid min-w-0 grid-cols-1 gap-3 rounded-lg bg-muted/40 p-3 sm:grid-cols-2"><div className="min-w-0"><p className="text-xs text-muted-foreground">Mois du loyer</p><p className="break-words font-medium">{period?.label ?? '—'}{period?.inferred && period.label !== 'Non renseigné' ? ' · estimé' : ''}</p></div><div className="min-w-0"><p className="text-xs text-muted-foreground">Bien</p><p className="break-words">{payment.invoice?.contract?.property?.address || 'Bien immobilier'}</p></div><div className="min-w-0"><p className="text-xs text-muted-foreground">Moyen de paiement</p><p className="break-words">{paymentMethodLabels[payment.method] ?? payment.method}</p></div><div className="min-w-0"><p className="text-xs text-muted-foreground">Montant</p><p className="break-words font-semibold">{formatCurrency(Number(payment.amount) || 0)}</p></div><div className="min-w-0 sm:col-span-2"><p className="text-xs text-muted-foreground">Date du paiement</p><p className="break-words">{formatDateTime(payment.completedAt ?? payment.initiatedAt)}</p></div></div>
                    <div className="mt-3 flex justify-end"><Button asChild size="sm" variant="outline"><Link href={`/settings/billing/transactions/${payment.id}`}>Voir le détail <ArrowUpRight className="ml-1 size-4" /></Link></Button></div>
                  </article>;
                })}
              </div>
            </>
          )}

          {data && totalPages > 1 && <div className="flex min-w-0 flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between"><p className="text-sm text-muted-foreground">Page {currentPage} sur {totalPages} · {data.total} transactions</p><div className="flex w-full min-w-0 gap-2 sm:w-auto"><Button variant="outline" className="min-w-0 flex-1 sm:flex-none" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={currentPage <= 1}><ChevronLeft className="size-4 shrink-0" /> Précédent</Button><Button variant="outline" className="min-w-0 flex-1 sm:flex-none" onClick={() => setPage((value) => Math.min(totalPages, value + 1))} disabled={currentPage >= totalPages}>Suivant <ChevronRight className="size-4 shrink-0" /></Button></div></div>}
        </CardContent>
      </Card>
    </main>
  );
}
