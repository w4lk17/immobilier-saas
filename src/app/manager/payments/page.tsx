'use client';

import { Terminal } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { PageHeader } from '@/components/shared/PageHeader';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useInvoicesWithRelations } from '@/features/invoices/hooks/useInvoices.hooks';
import { RentPaymentHistory } from '@/features/billing/components/RentPaymentHistory';
import { Permission, hasPermission } from '@/lib/permissions';

export default function ManagerPaymentsPage() {
	const { user } = useAuth();
	const query = useInvoicesWithRelations();
	const canRead = user && hasPermission(user.role, Permission.INVOICES_READ);

	if (!canRead) return <Alert variant="destructive" className="max-w-2xl mx-auto"><Terminal className="h-4 w-4" /><AlertTitle>Accès refusé</AlertTitle><AlertDescription>Vous n'avez pas la permission d'accéder à cette page.</AlertDescription></Alert>;
	if (query.isLoading) return <div className="flex h-64 items-center justify-center"><LoadingSpinner size={32} /></div>;
	if (query.isError) return <Alert variant="destructive" className="max-w-2xl mx-auto"><Terminal className="h-4 w-4" /><AlertTitle>Erreur de chargement</AlertTitle><AlertDescription>{query.error?.message || 'Impossible de charger les paiements.'}</AlertDescription></Alert>;

	return <div className="space-y-6 p-4 md:p-6"><PageHeader title="Paiements des loyers" description="Suivez les paiements liés aux contrats que vous gérez." /><RentPaymentHistory invoices={query.data ?? []} title="Suivi des paiements" description="Historique des transactions de loyer de vos biens gérés." /></div>;
}
