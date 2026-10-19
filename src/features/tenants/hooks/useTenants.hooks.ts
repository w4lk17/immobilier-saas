// features/tenants/hooks/useTenants.hooks.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import tenantsService, { TenantCreationResult } from '../services/tenantsApi';
import { TenantFormData, TenantUpdateFormData } from '../schemas/tenantSchemas';
import { toast } from "sonner";
import { FrontendTenant } from '@/types';
import useAuthStore from '@/store/authStore';

export const TENANT_QUERY_KEY = {
	all: ["tenants"],
	lists: () => [...TENANT_QUERY_KEY.all, "list"],
	list: (filters?: Record<string, unknown>) => [...TENANT_QUERY_KEY.lists(), filters],
	details: () => [...TENANT_QUERY_KEY.all, "detail"],
	detail: (id: number | null | undefined) => [...TENANT_QUERY_KEY.details(), id],
};


// List/detail caches are scoped to the authenticated viewer to avoid reusing
// sensitive Admin data after a role/session change in the same browser.
export const useTenants = () => {
	const user = useAuthStore((state) => state.user);
	return useQuery<FrontendTenant[], Error>({
		queryKey: [...TENANT_QUERY_KEY.lists(), user?.id ?? 'anonymous', user?.role ?? 'none', user?.organizationId ?? 'none'],
		queryFn: tenantsService.getAll,
		enabled: !!user,
		staleTime: 5 * 60 * 1000,
	});
};

export const useTenant = (id: number | null | undefined, enabled = true) => {
	const user = useAuthStore((state) => state.user);
	return useQuery<FrontendTenant, Error>({
		queryKey: [...TENANT_QUERY_KEY.detail(id), user?.id ?? 'anonymous', user?.role ?? 'none', user?.organizationId ?? 'none'],
		queryFn: () => {
			if (!id) throw new Error("ID locataire invalide");
			return tenantsService.getById(id);
		},
		enabled: enabled && !!id && !!user,
		staleTime: 5 * 60 * 1000,
	});
};

export const useCreateTenant = () => {
	const queryClient = useQueryClient();
	return useMutation<TenantCreationResult, Error, TenantFormData>({
		mutationFn: (data: TenantFormData) => tenantsService.create(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: TENANT_QUERY_KEY.lists() });
			// toast.success("Locataire créé avec succès. Un email lui a été envoyé.");
		},
		onError: (error: any) => {
			toast.error(error.response?.data?.message || "Erreur lors de la création.");
		},
	});
}

// Modifier un tenant 
export const useUpdateTenant = () => {
	const queryClient = useQueryClient();

	return useMutation<FrontendTenant, Error, { id: number; data: TenantUpdateFormData }>({
		mutationFn: ({ id, data }: { id: number; data: TenantUpdateFormData }) =>
			tenantsService.update(id, data),
		onSuccess: (_, variables) => {
			toast.success("Locataire mis à jour");
			queryClient.invalidateQueries({ queryKey: TENANT_QUERY_KEY.lists() });
			queryClient.invalidateQueries({ queryKey: TENANT_QUERY_KEY.detail(variables.id) });
		},
		onError: (error: any) => {
			toast.error(error?.response?.data?.message || "Erreur lors de la mise à jour");
		},
	});
};

// Changer le statut (Admin uniquement); the backend performs organization scoping.
export const useUpdateTenantStatus = () => {
	const queryClient = useQueryClient();
	return useMutation<FrontendTenant, Error, { id: number; isActive: boolean }>({
		mutationFn: ({ id, isActive }) => tenantsService.updateTenantStatus(id, isActive),
		onSuccess: async (_tenant, variables) => {
			toast.success(variables.isActive ? "Compte locataire réactivé." : "Compte locataire désactivé.");
			await queryClient.invalidateQueries({ queryKey: TENANT_QUERY_KEY.lists() });
			await queryClient.invalidateQueries({ queryKey: TENANT_QUERY_KEY.detail(variables.id) });
		},
		onError: (error: any) => {
			toast.error(error?.response?.data?.message || "Impossible de changer le statut du locataire.");
		},
	});
};

// Supprimer un tenant
export const useDeleteTenant = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: number) => tenantsService.delete(id),
		onSuccess: () => {
			toast.success("Compte locataire désactivé.");
			queryClient.invalidateQueries({ queryKey: TENANT_QUERY_KEY.lists() });
		},
		onError: (error: any) => {
			toast.error(error?.response?.data?.message || "Erreur lors de la suppression");
		},
	});
};

// export const useTenantWithRelations(tenantId: number | null | undefined) {
// 	return useQuery<TenantWithRelations, Error>({
// 		queryKey: [...TENANT_QUERY_KEY, tenantId, 'with-relations'],
// 		queryFn: () => {
// 			if (!tenantId) throw new Error("ID locataire invalide");
// 			return tenantsService.getByIdWithRelations(tenantId);
// 		},
// 		enabled: !!tenantId,
// 		staleTime: 1000 * 60 * 5,
// 	});
// }
