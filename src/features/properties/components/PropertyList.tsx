
"use client";

import { useState } from 'react';

import { PlusCircle, Building2 } from "lucide-react";
import { PropertyWithRelations } from "@/types";
import { DataTable } from '@/components/shared/DataTable/DataTable';
import { DataTableEmptyState } from '@/components/shared/DataTable/DataTableEmptyState';
import { propertyColumns } from './property.columns';
import { PropertyDetailsModal } from './PropertyDetailsModal';

interface PropertyListProps {
	properties: PropertyWithRelations[];
	mode?: 'admin' | 'manager' | 'owner';
}

export function PropertyList({ properties, mode = 'admin' }: PropertyListProps) {
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [selectedProperty, setSelectedProperty] = useState<PropertyWithRelations | null>(null);

	const handleViewDetails = (property: PropertyWithRelations) => {
		setSelectedProperty(property);
		setIsModalOpen(true);
	};

	const emptyState = (
		<DataTableEmptyState
			icon={Building2}
			title="Aucun bien trouvé"
			description={mode === 'admin' ? "Commencez par ajouter un bien immobilier." : "Aucun bien n'est actuellement affecté à votre compte."}
			{...(mode === 'admin' ? { actionHref: "/admin/properties/new", actionLabel: "Ajouter un bien", actionIcon: PlusCircle } : {})}
		/>
	);

	return (
		<div className='grid grid-cols-1 gap-4'>
			<DataTable
				columns={propertyColumns}
				data={properties || []}
				meta={{ viewDetails: handleViewDetails }}
				searchPlaceholder='Rechercher par adresse'
				searchColumns={['address']}
				newButtonHref={mode === 'admin' ? '/admin/properties/new' : undefined}
				newButtonTitle={mode === 'admin' ? 'Nouveau' : undefined}
				enableExport={mode === 'admin'}
				exportFileName='biens-immobiliers'
				enableMobileCards
				emptyStateContent={emptyState} />

			<PropertyDetailsModal
				property={selectedProperty}
				isOpen={isModalOpen}
				onOpenChange={setIsModalOpen}
			/>
		</div>
	);
}