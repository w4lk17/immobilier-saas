'use client';

import { useParams } from 'next/navigation';
import { Terminal } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { PageHeader } from '@/components/shared/PageHeader';
import { useInvoicesWithRelations } from '@/features/invoices/hooks/useInvoices.hooks';
import { RentPaymentHistory } from '@/features/billing/components/RentPaymentHistory';

export default function TenantPaymentsPage() {
  const params = useParams<{ id: string }>();
  const tenantId = Number(params?.id);
  const query = useInvoicesWithRelations();

  // Filter invoices for the current tenant
  const invoices = (query.data ?? []).filter(
    (invoice) => invoice.tenantId === tenantId
  );

  // Invalid tenantId handling
  if (!Number.isInteger(tenantId) || tenantId <= 0) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Locataire invalide</AlertTitle>
        <AlertDescription>
          L&apos;identifiant du locataire est invalide.
        </AlertDescription>
      </Alert>
    );
  }

  // Loading state
  if (query.isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner size={32} />
      </div>
    );
  }

  // Error state
  if (query.isError) {
    return (
      <Alert variant="destructive">
        <Terminal className="h-4 w-4" />
        <AlertTitle>Erreur de chargement</AlertTitle>
        <AlertDescription>
          {query.error?.message ||
            "Impossible de charger les paiements."}
        </AlertDescription>
      </Alert>
    );
  }

  // Main content
  return (
    <div className="space-y-6 p-4 md:p-6">
      <PageHeader
        title="Paiements du locataire"
        description="Historique des paiements de loyer de ce locataire."
      />
      <RentPaymentHistory
        invoices={invoices}
        title="Historique"
        description="Transactions liées aux factures de loyer de ce locataire."
      />
    </div>
  );
}
