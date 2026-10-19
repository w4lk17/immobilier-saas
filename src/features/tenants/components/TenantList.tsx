"use client";

import { useState } from 'react';
import { Contact } from "lucide-react";
import { FrontendTenant } from "@/types";
import { DataTable } from '@/components/shared/DataTable/DataTable';
import { DataTableEmptyState } from '@/components/shared/DataTable/DataTableEmptyState';
import { tenantColumns } from './tenant.columns';
import { TenantDetailsModal } from './TenantDetailsModal';
import { useTenant } from '../hooks/useTenants.hooks';

interface TenantListProps {
	tenants: FrontendTenant[];
	mode?: 'admin' | 'manager';
}

export function TenantList({ tenants, mode = 'admin' }: TenantListProps) {
	const isAdmin = mode === 'admin';
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [selectedTenant, setSelectedTenant] = useState<FrontendTenant | null>(null);

	const { data: tenantDetails } = useTenant(selectedTenant?.id, isModalOpen && !!selectedTenant?.id);

	const handleViewDetails = (tenant: FrontendTenant) => {
		setSelectedTenant(tenant);
		setIsModalOpen(true);
	};

	const emptyState = (
		<DataTableEmptyState
			icon={Contact}
			title="Aucun locataire trouvé"
			description={isAdmin ? "Ajoutez un locataire pour lui associer un contrat." : "Aucun locataire n’est lié aux contrats que vous gérez."}
		/>
	);

	return (
		<div className='grid grid-cols-1 gap-4'>
			<DataTable
				columns={tenantColumns}
				data={tenants || []}
				meta={{
					mode,
					viewDetails: handleViewDetails,
				}}
				searchPlaceholder='Rechercher par nom'
				searchColumns={['name', 'email']}
				newButtonHref={isAdmin ? '/admin/tenants/new' : undefined}
				newButtonTitle={isAdmin ? 'Nouveau locataire' : undefined}
				enableExport={false}
				enableMobileCards={true}
				exportFileName='locataires'
				emptyStateContent={emptyState} />

			<TenantDetailsModal
				showSensitiveSections={isAdmin}
				tenant={tenantDetails ?? selectedTenant}
				isOpen={isModalOpen}
				onOpenChange={setIsModalOpen}
			/>
		</div >
	);
}
