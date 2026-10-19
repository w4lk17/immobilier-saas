
"use client";

import { ColumnDef, Row } from "@tanstack/react-table";
import { useState } from "react";
import Link from "next/link";

import { Button, buttonVariants } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { MoreVertical, Edit3, Trash2, LucideReceiptText, Eye, CheckCircle2, } from "lucide-react";
import { useUpdateTenantStatus } from '../hooks/useTenants.hooks';
import { DataTableColumnHeader } from "@/components/shared/DataTable/data-table-column-header";
// import { TenantActions } from "./tenant-actions";
import { FrontendTenant } from "@/types";
import { formatPhone } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
function TenantActions({ row, table }: { row: Row<FrontendTenant>, table: any }) {
	const tenant = row.original;
	const mode = table.options.meta?.mode === 'manager' ? 'manager' : 'admin';
	const isAdmin = mode === 'admin';
	const { mutate: updateStatus, isPending } = useUpdateTenantStatus();
	const [isDropdownOpen, setIsDropdownOpen] = useState(false);
	const [isAlertOpen, setIsAlertOpen] = useState(false);

	const handleDeactivate = () => {
		updateStatus({ id: tenant.id, isActive: false });
		setIsDropdownOpen(false); // close dropdown after deletion
		setIsAlertOpen(false);
	}

	const handleActivate = () => updateStatus({ id: tenant.id, isActive: true });

	const openViewModal = () => {
		table?.options?.meta?.viewDetails?.(tenant);
		setIsDropdownOpen(false);

	};

	return (
		<>
			<DropdownMenu open={isDropdownOpen} onOpenChange={setIsDropdownOpen}>
				<DropdownMenuTrigger asChild>
					<Button
						variant="ghost"
						className="h-8 w-8 p-0"
						onClick={(e) => { e.stopPropagation() }}
					>
						<MoreVertical className="h-4 w-4" />
					</Button>
				</DropdownMenuTrigger>
				<DropdownMenuContent align="end"
					onInteractOutside={() => setIsDropdownOpen(false)}
				>
					<DropdownMenuLabel>Actions</DropdownMenuLabel>
					<DropdownMenuItem onClick={openViewModal} className="flex w-full items-center cursor-pointer">
						<Eye className="mr-2 h-4 w-4" /> Détails
					</DropdownMenuItem>

					{isAdmin && <DropdownMenuItem asChild>
						<Link href={`/admin/tenants/${tenant.id}/edit`} className="flex w-full items-center cursor-pointer"	>
							<Edit3 className="mr-2 h-4 w-4" /> Modifier
						</Link>
					</DropdownMenuItem>}
					{isAdmin && <DropdownMenuItem asChild>
						<Link href={`/admin/tenants/${tenant.id}/payments`} className="flex w-full items-center cursor-pointer"
							onClick={() => setIsDropdownOpen(false)}>
							<LucideReceiptText className="mr-2 h-4 w-4" /> Paiements
						</Link>
					</DropdownMenuItem>}

					{isAdmin && <DropdownMenuSeparator />}
					{isAdmin && (tenant.isActive ? <DropdownMenuItem
						className="text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer"
						onClick={() => {
							setIsAlertOpen(true);
							setIsDropdownOpen(false);
						}}
					>
						<Trash2 className="mr-2 h-4 w-4" /> Désactiver
					</DropdownMenuItem> : <DropdownMenuItem onClick={handleActivate} disabled={isPending}>
						<CheckCircle2 className="mr-2 h-4 w-4" /> Réactiver
					</DropdownMenuItem>)}
				</DropdownMenuContent>
			</DropdownMenu>

			<AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Désactiver ce locataire ?</AlertDialogTitle>
						<AlertDialogDescription>Le compte sera désactivé, mais les contrats, factures et paiements seront conservés.</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Annuler</AlertDialogCancel>
						<AlertDialogAction onClick={handleDeactivate}
							className={buttonVariants({ variant: "destructive" })}
							disabled={isPending}
						>
							{isPending ? "Désactivation..." : "Confirmer la désactivation"}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</>
	);
}

type TenantRow = FrontendTenant;

export const tenantColumns: ColumnDef<TenantRow>[] = [
	{
		id: "name",
		header: ({ column }) => <DataTableColumnHeader column={column} title="Nom" />,
		accessorFn: row => `${row.firstName || ''} ${row.lastName || ''}`.trim() || 'N/A',
		cell: ({ row }) => {
			const name = `${row.original.firstName || ''} ${row.original.lastName || ''}`.trim() || 'N/A';
			return <div className="font-medium">{name}</div>;
		}
	},
	{
		id: "email",
		header: ({ column }) => <DataTableColumnHeader column={column} title="Email" />,
		accessorFn: row => row.email,
		enableSorting: false,
	},
	{
		accessorKey: "phoneNumber",
		header: ({ column }) => <DataTableColumnHeader column={column} title="Téléphone" />,
		cell: ({ row }) => formatPhone(row.getValue("phoneNumber")) || '-',
		enableSorting: false,
	},
	// {
	// 	id: "status",
	// 	header: ({ column }) => <DataTableColumnHeader column={column} title="Statut" />,
	// cell: ({ row, table }) => {
	// 	const user = row.original;
	// 	const toggleStatus = table.options.meta?.toggleStatus;
	// 	const isUpdatingStatus = table.options.meta?.isUpdatingStatus;

	// 	return (
	// 		<div className="flex items-center gap-2">
	// 			<Switch
	// 				checked={user.isActive}
	// 				onCheckedChange={() => toggleStatus?.(user.id, user.isActive)}
	// 				disabled={isUpdatingStatus}
	// 				aria-label="Changer le statut"
	// 			/>
	// 			<span className="text-xs text-muted-foreground">
	// 				{user.isActive ? "Actif" : "Inactif"}
	// 			</span>
	// 		</div>
	// 	);
	// },
	// enableSorting: false,
	// },
	{
		id: "status",
		header: ({ column }) => <DataTableColumnHeader column={column} title="Statut" />,
		cell: ({ row }) => {
			const user = row.original;
			const label = user.isActive ? "Actif" : "Inactif";
			let variant: "success" | "outline" = user.isActive ? "success" : "outline";
			return <Badge variant={variant}>{label}</Badge>;
		},
		enableSorting: false,
	},

	{
		id: "actions",
		cell: ({ row, table }) => <TenantActions row={row} table={table} />,
	},
];
