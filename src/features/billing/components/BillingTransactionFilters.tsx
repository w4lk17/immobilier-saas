'use client';

import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PaymentMethodType, PaymentTransactionStatus } from '@/types/enums';
import {
  paymentMethodLabels,
  paymentStatusLabels,
} from '../lib/billingLabels';

export type TransactionStatusFilter = 'ALL' | PaymentTransactionStatus;
export type TransactionMethodFilter = 'ALL' | PaymentMethodType;

interface Props {
  search: string;
  status: TransactionStatusFilter;
  method: TransactionMethodFilter;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: TransactionStatusFilter) => void;
  onMethodChange: (value: TransactionMethodFilter) => void;
}

export function BillingTransactionFilters({
  search,
  status,
  method,
  onSearchChange,
  onStatusChange,
  onMethodChange,
}: Props) {
  return (
    <div className="grid w-full min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(170px,220px)_minmax(170px,220px)]">
      <div className="relative min-w-0 sm:col-span-2 xl:col-span-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Rechercher locataire, facture ou référence…"
          className="pl-9"
        />
      </div>

      <Select value={status} onValueChange={(value) => onStatusChange(value as TransactionStatusFilter)}>
        <SelectTrigger className="min-w-0">
          <SelectValue placeholder="Tous les statuts" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">Tous les statuts</SelectItem>
          {Object.entries(paymentStatusLabels).map(([value, label]) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={method} onValueChange={(value) => onMethodChange(value as TransactionMethodFilter)}>
        <SelectTrigger className="min-w-0">
          <SelectValue placeholder="Tous les moyens" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">Tous les moyens</SelectItem>
          {Object.entries(paymentMethodLabels).map(([value, label]) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
