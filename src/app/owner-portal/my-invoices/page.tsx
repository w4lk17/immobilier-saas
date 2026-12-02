'use client';

import { useMemo, useState } from 'react';
import { AlertCircle, FileText, Search } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { PageHeader } from '@/components/shared/PageHeader';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useInvoicesWithRelations } from '@/features/invoices/hooks/useInvoices.hooks';
import { invoiceStatusLabels } from '@/features/invoices/lib/invoiceLabels';
import { Permission, hasPermission } from '@/lib/permissions';
import { formatCurrency } from '@/lib/utils';
import { formatDate } from '@/lib/dateUtils';
import { InvoiceStatus, InvoiceType } from '@/types/enums';
import type { InvoiceWithRelations, InvoiceLine } from '@/types';

type StatusFilter = 'ALL' | InvoiceStatus;
const PAGE_SIZE = 10;

const statusVariant: Record<InvoiceStatus, 'success' | 'outline' | 'warning' | 'destructive' | 'secondary'> = {
  [InvoiceStatus.PAID]: 'success',
  [InvoiceStatus.PENDING]: 'outline',
  [InvoiceStatus.PARTIAL]: 'warning',
  [InvoiceStatus.OVERDUE]: 'destructive',
  [InvoiceStatus.CANCELLED]: 'secondary',
};

function amount(value: number | string | null | undefined): number {
  const result = Number(value ?? 0);
  return Number.isFinite(result) ? result : 0;
}

function capitalize(value: string) {
  return value ? value.charAt(0).toLocaleUpperCase('fr-FR') + value.slice(1) : value;
}

function periodLabel(invoice: InvoiceWithRelations): string {
  const periodLine = invoice.lines?.find((line: InvoiceLine) => line.periodStart || line.periodEnd);
  const dateValue = periodLine?.periodStart ?? periodLine?.periodEnd;
  if (dateValue) {
    return capitalize(new Date(dateValue).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }));
  }

  // Anciennes factures sans période enregistrée : estimation explicitement signalée.
  const dueDate = new Date(invoice.dueDate);
  if (Number.isNaN(dueDate.getTime())) return 'Période non précisée';
  dueDate.setMonth(dueDate.getMonth() - 1);
  return `${capitalize(dueDate.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }))} (estimée)`;
}

function tenantLabel(invoice: InvoiceWithRelations) {
  const tenant = invoice.tenant?.user ?? invoice.contract?.tenant?.user;
  if (!tenant) return 'Locataire non renseigné';
  return `${tenant.firstName ?? ''} ${tenant.lastName ?? ''}`.trim() || tenant.email;
}

function propertyLabel(invoice: InvoiceWithRelations) {
  return invoice.contract?.property?.name || invoice.contract?.property?.address || 'Bien immobilier';
}

export default function OwnerMyInvoicesPage() {
  const { user } = useAuth();
  const query = useInvoicesWithRelations();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<StatusFilter>('ALL');
  const [page, setPage] = useState(1);
  const canRead = !!user && hasPermission(user.role, Permission.INVOICES_READ);

  const invoices = useMemo(() => {
    const searchTerm = search.trim().toLocaleLowerCase('fr-FR');
    return [...(query.data ?? [])]
      .filter((invoice) => invoice.type !== InvoiceType.SUBSCRIPTION)
      .filter((invoice) => status === 'ALL' || invoice.status === status)
      .filter((invoice) => {
        if (!searchTerm) return true;
        const values = [
          invoice.invoiceNumber,
          tenantLabel(invoice),
          propertyLabel(invoice),
          periodLabel(invoice),
          ...(invoice.lines ?? []).map((line) => line.description),
        ];
        return values.some((value) => value.toLocaleLowerCase('fr-FR').includes(searchTerm));
      })
      .sort((a, b) => new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime());
  }, [query.data, search, status]);

  const pageCount = Math.max(1, Math.ceil(invoices.length / PAGE_SIZE));
  const visibleInvoices = invoices.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  if (!canRead) {
    return <Alert variant="destructive" className="mx-auto max-w-2xl"><AlertCircle className="h-4 w-4" /><AlertTitle>Accès refusé</AlertTitle><AlertDescription>Vous n'avez pas la permission de consulter les factures.</AlertDescription></Alert>;
  }

  if (query.isLoading) {
    return <div className="flex h-64 items-center justify-center"><LoadingSpinner size={32} /></div>;
  }

  if (query.isError) {
    return <Alert variant="destructive" className="mx-auto max-w-2xl"><AlertCircle className="h-4 w-4" /><AlertTitle>Erreur de chargement</AlertTitle><AlertDescription>Impossible de charger les factures de vos propriétés pour le moment.</AlertDescription></Alert>;
  }

  return (
    <div className="min-w-0 space-y-6 p-4 md:p-6">
      <PageHeader title="Factures reçues" description="Consultez les factures de loyer associées à vos propriétés. Les actions de paiement restent réservées aux locataires." />

      <Card className="min-w-0 overflow-hidden">
        <CardHeader className="gap-4 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            <CardTitle>Factures de mes propriétés</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">{invoices.length} facture{invoices.length > 1 ? 's' : ''} correspondant aux filtres.</p>
          </div>
          <div className="grid min-w-0 gap-2 sm:grid-cols-[minmax(0,1fr)_12rem] md:w-full md:max-w-xl">
            <div className="relative min-w-0">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => { setSearch(event.target.value); setPage(1); }}
                placeholder="Rechercher une facture, un locataire…"
                className="min-w-0 pl-9"
                aria-label="Rechercher une facture"
              />
            </div>
            <Select value={status} onValueChange={(value) => { setStatus(value as StatusFilter); setPage(1); }}>
              <SelectTrigger className="w-full"><SelectValue placeholder="Tous les statuts" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tous les statuts</SelectItem>
                {Object.values(InvoiceStatus).map((item) => <SelectItem key={item} value={item}>{invoiceStatusLabels[item]}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="min-w-0 space-y-4">
          {invoices.length === 0 ? (
            <div className="flex flex-col items-center rounded-xl border border-dashed px-4 py-12 text-center">
              <FileText className="size-9 text-muted-foreground" />
              <p className="mt-3 font-medium">Aucune facture à afficher</p>
              <p className="mt-1 max-w-md text-sm text-muted-foreground">Les factures de loyer associées à vos propriétés apparaîtront ici.</p>
            </div>
          ) : (
            <>
              <div className="hidden min-w-0 overflow-x-auto rounded-xl border xl:block">
                <Table>
                  <TableHeader><TableRow>
                    <TableHead>Facture</TableHead><TableHead>Mois du loyer</TableHead><TableHead>Locataire / bien</TableHead><TableHead>Échéance</TableHead><TableHead>Montant</TableHead><TableHead>Payé</TableHead><TableHead>Statut</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {visibleInvoices.map((invoice) => (
                      <TableRow key={invoice.id}>
                        <TableCell className="max-w-48 break-all font-medium">{invoice.invoiceNumber}</TableCell>
                        <TableCell className="min-w-36">{periodLabel(invoice)}</TableCell>
                        <TableCell className="min-w-48"><span className="block font-medium">{tenantLabel(invoice)}</span><span className="block break-words text-xs text-muted-foreground">{propertyLabel(invoice)}</span></TableCell>
                        <TableCell className="whitespace-nowrap">{formatDate(invoice.dueDate, 'dd/MM/yyyy')}</TableCell>
                        <TableCell className="whitespace-nowrap font-medium">{formatCurrency(amount(invoice.amountDue))}</TableCell>
                        <TableCell className="whitespace-nowrap">{formatCurrency(amount(invoice.paidAmount))}</TableCell>
                        <TableCell><Badge variant={statusVariant[invoice.status]}>{invoiceStatusLabels[invoice.status]}</Badge></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="grid min-w-0 gap-3 xl:hidden">
                {visibleInvoices.map((invoice) => (
                  <div key={invoice.id} className="min-w-0 rounded-xl border p-4">
                    <div className="flex min-w-0 items-start justify-between gap-3">
                      <div className="min-w-0"><p className="break-all font-semibold">{invoice.invoiceNumber}</p><p className="mt-1 break-words text-sm text-muted-foreground">Loyer · {periodLabel(invoice)}</p></div>
                      <Badge className="shrink-0" variant={statusVariant[invoice.status]}>{invoiceStatusLabels[invoice.status]}</Badge>
                    </div>
                    <div className="mt-3 min-w-0 text-sm"><p className="break-words font-medium">{tenantLabel(invoice)}</p><p className="break-words text-muted-foreground">{propertyLabel(invoice)}</p></div>
                    <div className="mt-4 grid grid-cols-2 gap-3 border-t pt-3 text-sm">
                      <div><p className="text-xs text-muted-foreground">Échéance</p><p className="mt-1 font-medium">{formatDate(invoice.dueDate, 'dd/MM/yyyy')}</p></div>
                      <div><p className="text-xs text-muted-foreground">Montant facturé</p><p className="mt-1 font-semibold">{formatCurrency(amount(invoice.amountDue))}</p></div>
                      <div className="col-span-2"><p className="text-xs text-muted-foreground">Montant payé</p><p className="mt-1 font-medium">{formatCurrency(amount(invoice.paidAmount))}</p></div>
                    </div>
                  </div>
                ))}
              </div>

              {invoices.length > PAGE_SIZE && (
                <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-muted-foreground">Page {page} sur {pageCount} · {invoices.length} factures</p>
                  <div className="flex items-center gap-2">
                    <Button type="button" variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))}>Précédent</Button>
                    <Button type="button" variant="outline" size="sm" disabled={page >= pageCount} onClick={() => setPage((current) => Math.min(pageCount, current + 1))}>Suivant</Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
