
"use client";

import { useState } from 'react';
import { FileText, PlusCircle } from "lucide-react";

import { ContractWithRelations } from "@/types";
import { DataTable } from '@/components/shared/DataTable/DataTable';
import { DataTableEmptyState } from '@/components/shared/DataTable/DataTableEmptyState';
import { contractColumns } from './contract.columns';
import { ContractDetailsModal } from './ContractDetailsModal';

interface ContractListProps {
	contracts: ContractWithRelations[];
	mode?: 'admin' | 'manager' | 'owner';
}

export function ContractList({ contracts, mode = 'admin' }: ContractListProps) {
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [selectedContract, setSelectedContract] = useState<ContractWithRelations | null>(null);

	const handleViewDetails = (contract: ContractWithRelations) => {
		setSelectedContract(contract);
		setIsModalOpen(true);
	};

	const emptyState = (
		<DataTableEmptyState
			icon={FileText}
			title="Aucun contrat trouvé"
			description={mode === 'admin' ? "Vous n’avez pas encore de contrat." : "Aucun contrat n'est actuellement affecté à votre périmètre."}
			{...(mode === 'admin' ? { actionHref: "/admin/contracts/new", actionLabel: "Ajouter un contrat", actionIcon: PlusCircle } : {})}
		/>
	);

	return (
		<div className='grid grid-cols-1 gap-4'>
			<DataTable
				columns={contractColumns}
				data={contracts || []}
				meta={{ viewDetails: handleViewDetails }}
				searchPlaceholder='Rechercher par locataire '
				searchColumns={['tenantName']}
				newButtonHref={mode === 'admin' ? '/admin/contracts/new' : undefined}
				newButtonTitle={mode === 'admin' ? 'Nouveau contrat' : undefined}
				enableExport={mode === 'admin'}
				exportFileName='contrats'
				enableMobileCards
				emptyStateContent={emptyState} />

			<ContractDetailsModal
				contract={selectedContract}
				isOpen={isModalOpen}
				onOpenChange={setIsModalOpen}
			/>
		</div >
	);
}