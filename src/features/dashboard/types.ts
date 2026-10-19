export type AdminDashboardNotification = {
	id: string;
	kind: string;
	severity: 'critical' | 'warning' | 'info';
	title: string;
	description: string;
	date: string;
	href: string;
};

export type AdminDashboardPayment = {
	id: number;
	amount: number | string;
	status: string;
	method: string;
	reference: string;
	invoiceId: number;
	initiatedAt?: string;
	completedAt?: string | null;
	invoice?: any;
};

export type AdminDashboardData = {
	totalTenants: number;
	activeTenants: number;
	totalManagers: number;
	totalProperties: number;
	totalContracts: number;
	activeContracts: number;
	totalRevenue: number;
	totalUnpaid: number;
	pendingInvoices: number;
	recentInvoices: any[];
	recentPayments: AdminDashboardPayment[];
	importantNotifications: AdminDashboardNotification[];
};

export type ManagerDashboardData = {
	totalProperties: number;
	occupiedProperties: number;
	vacantProperties: number;
	totalContracts: number;
	activeContracts: number;
	totalTenants: number;
	monthlyRevenue: number;
	monthlyExpenses: number;
	pendingInvoices: number;
	recentInvoices: any[];
	recentExpenses: any[];
};

export type OwnerDashboardData = {
	monthlyRevenue: number;
	annualRevenue: number;
	totalProperties: number;
	occupiedProperties: number;
	vacantProperties: number;
	maintenanceProperties: number;
	occupancyRate: number;
	activeTenants: number;
	activeContracts: number;
	recentPayments: any[];
	recentExpenses: any[];
	propertySummary: any[];
};

export type TenantDashboardData = {
	monthlyRent: number;
	currentMonthRentDue?: number;
	nextInvoice: any | null;
	nextRentInvoice?: any | null;
	daysRemaining: number | null;
	paymentStatus: string | null;
	activeContract: any | null;
	currentHousing: {
		title: string;
		address: string;
		surface: number;
		roomCount: number;
		owner?: { name: string; phone?: string | null };
		leaseStatus: string;
		leaseStart: string;
		leaseEnd?: string | null;
	} | null;
	recentPayments: any[];
	documentSummary: { contract: number; receipts: number; insurance: number };
	maintenanceSummary: { total: number; pending: number; inProgress: number; completed: number };
	unreadMessages: number;
};
