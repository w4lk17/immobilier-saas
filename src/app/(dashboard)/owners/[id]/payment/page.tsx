'use client';

import { useParams } from 'next/navigation';
import { Terminal } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { PageHeader } from '@/components/shared/PageHeader';
import { useInvoicesWithRelations } from '@/features/invoices/hooks/useInvoices.hooks';
import { RentPaymentHistory } from '@/features/billing/components/RentPaymentHistory';

export default function OwnerPaymentsPage() {
  const params = useParams<{ id: string }>();
  const ownerId = Number(params?.id);
  const query = useInvoicesWithRelations();
  const invoices = (query.data ?? []).filter((invoice) => invoice.contract?.property?.ownerId === ownerId);

  if (!Number.isInteger(ownerId) || ownerId <= 0) return <Alert variant="destructive"><AlertTitle>Propriétaire invalide</AlertTitle><AlertDescription>L'identifiant du propriétaire est invalide.</AlertDescription></Alert>;
  if (query.isLoading) return <div className="flex h-64 items-center justify-center"><LoadingSpinner size={32} /></div>;
  if (query.isError) return <Alert variant="destructive"><Terminal className="h-4 w-4" /><AlertTitle>Erreur de chargement</AlertTitle><AlertDescription>{query.error?.message || 'Impossible de charger les paiements.'}</AlertDescription></Alert>;

  return <div className="space-y-6 p-4 md:p-6"><PageHeader title="Paiements du propriétaire" description="Historique des paiements liés aux propriétés de ce propriétaire." /><RentPaymentHistory invoices={invoices} title="Historique" description="Transactions de loyer des propriétés de ce propriétaire." /></div>;
}
