'use client';

import Link from 'next/link';
import { ArrowLeft, ChevronLeft, ChevronRight, CreditCard, Loader2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/shared/PageHeader';
import { BillingTransactionFilters, TransactionMethodFilter, TransactionStatusFilter } from '@/features/billing/components/BillingTransactionFilters';
import { BillingTransactionsTable } from '@/features/billing/components/BillingTransactionsTable';
import { useBillingTransactions } from '@/features/billing/hooks/useBillingTransactions.hooks';
import { filterBillingTransactions, paginateTransactions } from '@/features/billing/lib/billingTransactions';

const PAGE_SIZE = 8;

export default function BillingTransactionsPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<TransactionStatusFilter>('ALL');
  const [method, setMethod] = useState<TransactionMethodFilter>('ALL');
  const [page, setPage] = useState(1);

  const query = useBillingTransactions();
  const filtered = useMemo(
    () => filterBillingTransactions(query.transactions, { search, status, method }),
    [query.transactions, search, status, method],
  );
  const paginated = useMemo(
    () => paginateTransactions(filtered, page, PAGE_SIZE),
    [filtered, page],
  );

  useEffect(() => setPage(1), [search, status, method]);
  useEffect(() => {
    if (page > paginated.totalPages) setPage(paginated.totalPages);
  }, [page, paginated.totalPages]);

  if (query.isLoading) {
    return (
      <div className="flex min-h-[420px] items-center justify-center">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-5 animate-spin" />
          Chargement de l’historique des paiements…
        </div>
      </div>
    );
  }

  if (query.isError) {
    return (
      <div className="space-y-6 p-4 md:p-6">
        <PageHeader
          title="Historique des paiements"
          description="Consultez les transactions liées à vos factures d’abonnement Hofeti."
        />
        <Alert variant="destructive">
          <AlertTitle>Impossible de charger les transactions</AlertTitle>
          <AlertDescription>{query.error?.message || 'Une erreur est survenue.'}</AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!query.data) {
    return (
      <div className="space-y-6 p-4 md:p-6">
        <PageHeader
          title="Historique des paiements"
          description="Consultez les transactions liées à vos factures d’abonnement Hofeti."
        />
        <Card>
          <CardHeader>
            <CardTitle>Aucun abonnement</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Aucun historique de paiement n’est disponible tant qu’aucun abonnement Hofeti n’est créé.
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div>
        <Button variant="ghost" asChild className="mb-3 -ml-3">
          <Link href="/settings/billing">
            <ArrowLeft className="size-4" />
            Abonnement & facturation
          </Link>
        </Button>
        <PageHeader
          title="Historique des paiements"
          description="Consultez et recherchez les transactions liées à vos factures d’abonnement Hofeti."
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="size-5" />
            Transactions
            <span className="text-sm font-normal text-muted-foreground">({filtered.length})</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <BillingTransactionFilters
            search={search}
            status={status}
            method={method}
            onSearchChange={setSearch}
            onStatusChange={setStatus}
            onMethodChange={setMethod}
          />

          <BillingTransactionsTable transactions={paginated.items} />

          {filtered.length > PAGE_SIZE && (
            <div className="flex items-center justify-between gap-3 border-t pt-4">
              <div className="text-sm text-muted-foreground">
                Page {paginated.page} sur {paginated.totalPages}
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((value) => Math.max(1, value - 1))}
                  disabled={paginated.page <= 1}
                >
                  <ChevronLeft className="size-4" />
                  Précédent
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((value) => Math.min(paginated.totalPages, value + 1))}
                  disabled={paginated.page >= paginated.totalPages}
                >
                  Suivant
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="rounded-lg border border-dashed p-3 text-xs text-muted-foreground">
        <span className="font-medium">Note :</span> cette vue utilise les transactions des 10 dernières factures d’abonnement actuellement renvoyées par l’API Billing.
      </div>
    </div>
  );
}
