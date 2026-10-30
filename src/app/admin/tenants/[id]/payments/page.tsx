'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  Mail,
  PencilLine,
  Phone,
  Terminal,
  UserRound,
} from 'lucide-react';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { PageHeader } from '@/components/shared/PageHeader';
import { useInvoicesWithRelations } from '@/features/invoices/hooks/useInvoices.hooks';
import { useTenant } from '@/features/tenants/hooks/useTenants.hooks';
import { RentPaymentHistory } from '@/features/billing/components/RentPaymentHistory';
import type { User } from '@/types';

export default function TenantPaymentsPage() {
  const params = useParams<{ id: string }>();
  const tenantId = Number(params?.id);
  const isValidTenantId = Number.isInteger(tenantId) && tenantId > 0;

  const invoicesQuery = useInvoicesWithRelations();
  // The route ID is the User ID; GET /tenants/:id returns the tenant's user record.
  // Fetch this independently so the tenant identity remains visible even with no invoices.
  const tenantQuery = useTenant(tenantId, isValidTenantId);

  // Invoice.tenantId is the Tenant profile ID, while this route receives User.id.
  const invoices = (invoicesQuery.data ?? []).filter(
    (invoice) => invoice.tenant?.userId === tenantId,
  );

  // Fall back to the user relation already returned with invoices if the profile request fails.
  const tenantFromInvoices = useMemo<User | undefined>(
    () => invoices.find((invoice) => invoice.tenant?.userId === tenantId)?.tenant?.user,
    [invoices, tenantId],
  );
  const tenant = tenantQuery.data ?? tenantFromInvoices;
  const fullName = `${tenant?.firstName ?? ''} ${tenant?.lastName ?? ''}`.trim();
  const initials = `${tenant?.firstName?.[0] ?? ''}${tenant?.lastName?.[0] ?? ''}`.toUpperCase() || 'LO';

  if (!isValidTenantId) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Locataire invalide</AlertTitle>
        <AlertDescription>L&apos;identifiant du locataire est invalide.</AlertDescription>
      </Alert>
    );
  }

  if (invoicesQuery.isLoading || tenantQuery.isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner size={32} />
      </div>
    );
  }

  if (invoicesQuery.isError) {
    return (
      <Alert variant="destructive">
        <Terminal className="h-4 w-4" />
        <AlertTitle>Erreur de chargement</AlertTitle>
        <AlertDescription>
          {invoicesQuery.error?.message || 'Impossible de charger les paiements.'}
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="min-w-0 w-full space-y-6 p-4 md:p-6">
      <PageHeader
        title="Paiements du locataire"
        description="Historique des paiements de loyer de ce locataire."
        actions={
          <Button variant="outline" size="sm" asChild>
            <Link href="/admin/tenants">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Liste des locataires
            </Link>
          </Button>
        }
      />

      {tenantQuery.isError && !tenant ? (
        <Alert>
          <UserRound className="h-4 w-4" />
          <AlertTitle>Identité du locataire indisponible</AlertTitle>
          <AlertDescription>
            Les paiements peuvent être consultés, mais les coordonnées du locataire n&apos;ont pas pu être chargées.
          </AlertDescription>
        </Alert>
      ) : (
        <section
          aria-label="Identité du locataire"
          className="min-w-0 rounded-xl border bg-card p-4 sm:p-5"
        >
          <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3 sm:gap-4">
              <Avatar className="h-12 w-12 shrink-0 border sm:h-14 sm:w-14">
                <AvatarFallback className="bg-primary/10 font-semibold text-primary">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="break-words text-lg font-semibold leading-tight sm:text-xl">
                    {fullName || 'Locataire'}
                  </h2>
                  {tenant && (
                    <Badge variant={tenant.isActive ? 'success' : 'secondary'}>
                      {tenant.isActive ? 'Actif' : 'Inactif'}
                    </Badge>
                  )}
                </div>
                <div className="flex min-w-0 flex-col gap-x-4 gap-y-1 text-sm text-muted-foreground sm:flex-row sm:flex-wrap">
                  {tenant?.phoneNumber && (
                    <span className="flex min-w-0 items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 shrink-0" />
                      <span className="break-words">{tenant.phoneNumber}</span>
                    </span>
                  )}
                  {tenant?.email && (
                    <span className="flex min-w-0 items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5 shrink-0" />
                      <span className="break-all">{tenant.email}</span>
                    </span>
                  )}
                  {!tenant?.phoneNumber && !tenant?.email && (
                    <span>Coordonnées non renseignées</span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap gap-2 sm:justify-end">
              <Button variant="outline" size="sm" asChild>
                <Link href={`/admin/tenants/${tenantId}/edit`}>
                  <PencilLine className="mr-2 h-4 w-4" />
                  Modifier la fiche
                </Link>
              </Button>
            </div>
          </div>
        </section>
      )}

      <RentPaymentHistory
        invoices={invoices}
        title="Historique des paiements"
        description="Transactions liées aux factures de loyer de ce locataire."
        showRentPeriod
      />
    </div>
  );
}
