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
            <TableHead>Solde</TableHead>
            <TableHead>Statut</TableHead>
            <TableHead className="text-right">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map((invoice) => {
            const remaining = Math.max(amount(invoice.amountDue) - amount(invoice.paidAmount), 0);
            return (
              <TableRow key={invoice.id}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <ReceiptText className="size-4 text-muted-foreground" />
                    <span className="font-medium">{invoice.invoiceNumber}</span>
                  </div>
                </TableCell>
                <TableCell>{invoiceTypeLabels[invoice.type] ?? invoice.type}</TableCell>
                <TableCell>{formatDate(invoice.createdAt, 'dd/MM/yyyy')}</TableCell>
                <TableCell>{formatCurrency(amount(invoice.amountDue))}</TableCell>
                <TableCell className={remaining > 0 ? 'font-medium' : 'text-muted-foreground'}>
                  {formatCurrency(remaining)}
                </TableCell>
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
