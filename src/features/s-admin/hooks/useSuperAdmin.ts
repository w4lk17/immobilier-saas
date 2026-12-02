import { useQuery } from "@tanstack/react-query";
import { superAdminApi, type ListParams } from "../services/superAdminApi";

export const SUPER_ADMIN_KEYS = {
  dashboard: ["s-admin", "dashboard"] as const,
  organizations: (params: ListParams) => ["s-admin", "organizations", params] as const,
  organization: (id: number) => ["s-admin", "organization", id] as const,
  users: (params: ListParams) => ["s-admin", "users", params] as const,
  subscriptions: (params: ListParams) => ["s-admin", "subscriptions", params] as const,
};

export function useSuperAdminDashboard() {
  return useQuery({
    queryKey: SUPER_ADMIN_KEYS.dashboard,
    queryFn: superAdminApi.dashboard,
    staleTime: 30_000,
  });
}

export function useSuperAdminOrganizations(params: ListParams) {
  return useQuery({
    queryKey: SUPER_ADMIN_KEYS.organizations(params),
    queryFn: () => superAdminApi.organizations(params),
    placeholderData: (previous) => previous,
    staleTime: 30_000,
  });
}

export function useSuperAdminOrganization(id: number) {
  return useQuery({
    queryKey: SUPER_ADMIN_KEYS.organization(id),
    queryFn: () => superAdminApi.organization(id),
    enabled: Number.isInteger(id) && id > 0,
    staleTime: 30_000,
  });
}

export function useSuperAdminUsers(params: ListParams) {
  return useQuery({
    queryKey: SUPER_ADMIN_KEYS.users(params),
    queryFn: () => superAdminApi.users(params),
    placeholderData: (previous) => previous,
    staleTime: 30_000,
  });
}

export function useSuperAdminSubscriptions(params: ListParams) {
  return useQuery({
    queryKey: SUPER_ADMIN_KEYS.subscriptions(params),
    queryFn: () => superAdminApi.subscriptions(params),
    placeholderData: (previous) => previous,
    staleTime: 30_000,
  });
}
