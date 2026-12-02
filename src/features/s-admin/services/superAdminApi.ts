import api from "@/lib/api";

export type Paginated<T> = {
  items: T[];
  meta: { page: number; pageSize: number; total: number; totalPages: number };
};

export type AdminPerson = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string | null;
  isActive?: boolean;
  createdAt?: string;
};

export type PlanSummary = {
  id?: number;
  amount: number | string;
  currency: string;
  interval: "MONTHLY" | "YEARLY" | string;
  plan: { id: number; name: string; slug: string };
};

export type OrganizationRow = {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  createdAt: string;
  _count: { users: number; properties: number; contracts: number };
  users: AdminPerson[];
  subscriptions: Array<{
    id: number;
    status: string;
    trialEndsAt?: string | null;
    currentPeriodEnd?: string | null;
    planPrice: PlanSummary;
  }>;
};

export type OrganizationDetails = Omit<OrganizationRow, "subscriptions"> & {
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  updatedAt: string;
  _count: OrganizationRow["_count"] & { invoices: number };
  subscriptions: Array<{
    id: number;
    status: string;
    trialEndsAt?: string | null;
    currentPeriodStart?: string | null;
    currentPeriodEnd?: string | null;
    cancelAtPeriodEnd: boolean;
    canceledAt?: string | null;
    createdAt: string;
    planPrice: PlanSummary & {
      plan: {
        id: number;
        name: string;
        slug: string;
        maxContracts?: number | null;
        maxUsers?: number | null;
        hasAutoInvoice?: boolean;
        hasSms?: boolean;
        features?: unknown;
      };
    };
    scheduledPlanPrice?: PlanSummary | null;
    events: Array<{
      id: number;
      type: string;
      createdAt: string;
      fromPlanId: number | null;
      toPlanId: number | null;
      fromPlanName: string | null;
      toPlanName: string | null;
      details?: string | null;
    }>;
    invoices: Array<{
      id: number;
      invoiceNumber: string;
      amountDue: number | string;
      status: string;
      dueDate: string;
      paidDate?: string | null;
      createdAt: string;
      lines: Array<{
        planPrice: { currency: string } | null;
      }>;
    }>;
  }>;
};

export type PlatformUser = AdminPerson & {
  role: string;
  isActive: boolean;
  isPhoneVerified: boolean;
  createdAt: string;
  organization: { id: number; name: string; email: string };
};

export type PlatformSubscription = {
  id: number;
  status: string;
  trialEndsAt?: string | null;
  currentPeriodStart?: string | null;
  currentPeriodEnd?: string | null;
  createdAt: string;
  cancelAtPeriodEnd: boolean;
  organization: { id: number; name: string; email: string; phone?: string | null };
  planPrice: PlanSummary;
  scheduledPlanPrice?: PlanSummary | null;
  invoices: Array<{
    id: number;
    invoiceNumber: string;
    amountDue: number | string;
    paidAmount: number | string;
    status: string;
    dueDate: string;
    paidDate?: string | null;
  }>;
};

export type DashboardData = {
  counts: {
    organizations: number;
    users: number;
    properties: number;
    activeContracts: number;
  };
  subscriptions: Record<string, number>;
  mrrByCurrency: Array<{ currency: string; amount: number }>;
  subscriptionCollectionsByCurrency: Array<{ currency: string; amount: number }>;
  subscriptionReceivablesByCurrency: Array<{
    currency: string;
    amount: number;
    overdueAmount: number;
    invoiceCount: number;
    overdueInvoiceCount: number;
  }>;
  recentOrganizations: OrganizationRow[];
};

export type ListParams = { page?: number; pageSize?: number; search?: string };

const BASE = "/s-admin";

export const superAdminApi = {
  dashboard: async () => (await api.get<DashboardData>(`${BASE}/dashboard`)).data,
  organizations: async (params: ListParams) =>
    (await api.get<Paginated<OrganizationRow>>(`${BASE}/organizations`, { params })).data,
  organization: async (id: number) =>
    (await api.get<OrganizationDetails>(`${BASE}/organizations/${id}`)).data,
  users: async (params: ListParams) =>
    (await api.get<Paginated<PlatformUser>>(`${BASE}/users`, { params })).data,
  subscriptions: async (params: ListParams) =>
    (await api.get<Paginated<PlatformSubscription>>(`${BASE}/subscriptions`, { params })).data,
};
