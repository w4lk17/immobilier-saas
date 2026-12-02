'use client';

import Link from 'next/link';
import { ArrowRight, ReceiptText } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatDate } from '@/lib/dateUtils';
import { formatCurrency } from '@/lib/utils';
import { BillingInvoice } from '../types/billing';
import { invoiceStatusLabels, invoiceTypeLabels } from '../lib/billingLabels';

function amount(value: number | string) {
  return typeof value === 'number' ? value : Number(value);
}

const invoiceStatusVariant = {
  PENDING: 'warning',
  PAID: 'success',
  PARTIAL: 'outline',
  OVERDUE: 'destructive',
  CANCELLED: 'secondary',
} as const;

export function BillingInvoicesTable({ invoices }: { invoices: BillingInvoice[] }) {
  return (
    <div className="overflow-hidden rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Facture</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Émise le</TableHead>
            <TableHead>Montant</TableHead>
            <TableHead>Statut</TableHead>
            <TableHead className="text-right">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map((invoice) => {
            return (
              <TableRow key={invoice.id}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <ReceiptText className="size-4 text-muted-foreground" />
                    <div className="min-w-0">
                      <span className="font-medium">{invoice.invoiceNumber}</span>
                      {invoice.replacedBy ? (
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          Remplacée par{' '}
                          <Link className="underline underline-offset-2" href={`/settings/billing/invoices/${invoice.replacedBy.id}`}>
                            {invoice.replacedBy.invoiceNumber}
                          </Link>
                        </p>
                      ) : null}
                    </div>
                  </div>
                </TableCell>
                <TableCell>{invoiceTypeLabels[invoice.type] ?? invoice.type}</TableCell>
                <TableCell>{formatDate(invoice.createdAt, 'dd/MM/yyyy')}</TableCell>
                <TableCell>{formatCurrency(amount(invoice.amountDue))}</TableCell>
                <TableCell>
                  <Badge variant={invoiceStatusVariant[invoice.status] ?? 'outline'}>
                    {invoiceStatusLabels[invoice.status] ?? invoice.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button asChild variant="ghost" size="sm">
                    <Link href={`/settings/billing/invoices/${invoice.id}`}>
                      Détails
                      <ArrowRight className="size-4" />
                    </Link>
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
