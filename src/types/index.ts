import {
	BillingInterval,
	ContractStatus,
	EmploymentType,
	ExpenseStatus,
	ExpenseType,
	InvoiceStatus,
	InvoiceType,
	LeaseType,
	PaymentAccountOwnerType,
	PaymentDestinationType,
	PaymentMethodType,
	PaymentOperator,
	PaymentProvider,
	PaymentTransactionStatus,
	PropertyStatus,
	PropertyType,
	RentalStatus,
	RentalType,
	SubscriptionEventType,
	SubscriptionStatus,
	UserRole,
} from './enums';

export type MoneyValue = number | string;
export type DateValue = Date | string;
export type JsonObject = Record<string, unknown>;

// ==========================================
// SAAS / BILLING CORE
// ==========================================

export interface PlanPrice {
	id: number;
	planId: number;
	amount: MoneyValue;
	currency: string;
	interval: BillingInterval;
	active: boolean;
	createdAt?: DateValue;
	updatedAt?: DateValue;
}

export interface PlanFeature {
	id: number;
	planId: number;
	code: string;
	value?: unknown;
}

export interface Plan {
	id: number;
	name: string;
	slug: string;
	maxContracts: number;
	maxUsers: number;
	hasAutoInvoice: boolean;
	hasSms: boolean;
	prices?: PlanPrice[];
	features?: PlanFeature[];
}

export interface Subscription {
	id: number;
	organizationId: number;
	planPriceId: number;
	status: SubscriptionStatus;
	trialEndsAt: DateValue | null;
	currentPeriodStart: DateValue;
	currentPeriodEnd: DateValue;
	cancelAtPeriodEnd: boolean;
	canceledAt: DateValue | null;
	createdAt: DateValue;
	updatedAt: DateValue;
	planPrice?: PlanPrice & { plan?: Plan };
	invoices?: Invoice[];
}

export interface SubscriptionEvent {
	id: number;
	subscriptionId: number;
	type: SubscriptionEventType;
	fromPlanId: number | null;
	toPlanId: number | null;
	metadata?: unknown;
	createdAt: DateValue;
}

export interface Organization {
	id: number;
	name: string;
	email: string;
	phone: string | null;
	isEmailVerified: boolean;
	emailVerifyToken?: string | null;
	isPhoneVerified: boolean;
	phoneVerifyCode?: string | null;
	createdAt: DateValue;
	updatedAt: DateValue;
	users?: User[];
	properties?: Property[];
	contracts?: Contract[];
	invoices?: Invoice[];
	subscriptions?: Subscription[];
	paymentAccounts?: PaymentDestinationAccount[];
	// Compatibilité avec d'anciens payloads enrichis côté API/UI.
	plan?: Plan;
	subscriptionStatus?: SubscriptionStatus;
	trialEndsAt?: DateValue | null;
	subscriptionEndsAt?: DateValue | null;
}

// ==========================================
// BASE PROFILE TYPES
// ==========================================

export interface Owner {
	id: number;
	userId: number;
	user?: User;
	contracts?: Contract[];
	properties?: Property[];
}

export interface Manager {
	id: number;
	userId: number;
	position: string;
	hireDate: DateValue;
	terminationDate?: DateValue | null;
	employmentType: EmploymentType;
	user?: User;
}

export interface Tenant {
	id: number;
	userId: number;
	oldAddress?: string | null;
	user?: User;
	contracts?: Contract[];
	invoices?: Invoice[];
}

// ==========================================
// USER TYPES
// ==========================================

export interface User {
	id: number;
	email: string;
	password?: string;
	role: UserRole;
	organizationId: number;
	firstName: string | null;
	lastName: string | null;
	phoneNumber: string | null;
	isPhoneVerified?: boolean;
	civility: string | null;
	dateOfBirth: DateValue | null;
	address: string | null;
	pictureUrl: string | null;
	workPlace: string | null;
	occupation: string | null;
	identityDocumentNumber: string | null;
	identityDocumentType: string | null;
	identityDeliveryCity: string | null;
	identityDeliveryDate: DateValue | null;
	identityExpiryDate: DateValue | null;
	pacLastName: string | null;
	pacFirstName: string | null;
	pacPhoneNumber: string | null;
	isActive: boolean;
	createdAt: DateValue;
	updatedAt: DateValue;
	organization?: Organization;
	ownerProfile?: Owner | null;
	managerProfile?: Manager | null;
	tenantProfile?: Tenant | null;
}

export interface CurrentUser extends User {
	organization: Organization;
	ownerProfile: Owner | null;
	managerProfile: Manager | null;
	tenantProfile: Tenant | null;
}

// ==========================================
// REAL ESTATE
// ==========================================

export interface Property {
	id: number;
	organizationId: number;
	ownerId: number;
	managerId: number | null;
	address: string;
	description: string | null;
	type: PropertyType;
	propertyValue: MoneyValue | null;
	rentalUnits: number;
	status: PropertyStatus;
	isForSale: boolean;
	nLot: number | null;
	lot: number | null;
	landTitle: string | null;
	surface: MoneyValue | null;
	name: string | null;
	city: string | null;
	neighborhood: string | null;
	createdAt: DateValue;
	updatedAt: DateValue;
	owner?: Owner | null;
	manager?: Manager | null;
	rentals?: Rental[];
}

export interface Rental {
	id: number;
	propertyId: number;
	name: string;
	type: RentalType;
	status: RentalStatus;
	roomCount: number;
	surface: MoneyValue;
	isFurnished?: boolean;
	rentalValue: MoneyValue;
	charges: MoneyValue;
	createdAt: DateValue;
	updatedAt: DateValue;
	property?: Property;
	contracts?: Contract[];
	expenses?: Expense[];
}

export interface Contract {
	id: number;
	organizationId: number;
	reference: string | null;
	ownerId: number;
	propertyId: number;
	rentalId: number;
	tenantId: number;
	managerId: number | null;
	rentDeposit: number;
	rentAdvance: number;
	paymentStartAfter: number;
	dayAddToPaymentDay: number;
	rentAmount: MoneyValue;
	chargesAmount: MoneyValue;
	depositAmount: MoneyValue;
	advanceAmount: MoneyValue;
	leaseType: LeaseType;
	status: ContractStatus;
	pdfUrl: string | null;
	startDate: DateValue;
	endDate: DateValue | null;
	createdAt: DateValue;
	updatedAt: DateValue;
	designation?: string | null;
	address?: string | null;
	owner?: Owner;
	property?: Property;
	rental?: Rental;
	tenant?: Tenant;
	manager?: Manager | null;
	invoices?: Invoice[];
}

// ==========================================
// INVOICES / PAYMENTS
// ==========================================

export interface Invoice {
	id: number;
	organizationId: number;
	invoiceNumber: string;
	receiptNumber?: string | null;
	contractId: number | null;
	tenantId: number | null;
	subscriptionId: number | null;
	amountDue: MoneyValue;
	paidAmount: MoneyValue;
	type: InvoiceType;
	status: InvoiceStatus;
	dueDate: DateValue;
	paidDate: DateValue | null;
	createdAt: DateValue;
	updatedAt: DateValue;
	contract?: Contract | null;
	tenant?: Tenant | null;
	subscription?: Subscription | null;
	transactions?: PaymentTransaction[];
	lines?: InvoiceLine[];
}

export interface PaymentTransaction {
	id: number;
	invoiceId: number;
	reference: string;
	idempotencyKey: string;
	provider: PaymentProvider;
	method: PaymentMethodType;
	operator: PaymentOperator | null;
	providerRef: string | null;
	payerTenantId: number | null;
	payerOrganizationId: number | null;
	beneficiaryOrganizationId: number | null;
	destinationAccountId: number | null;
	amount: MoneyValue;
	currency: string;
	status: PaymentTransactionStatus;
	checkoutUrl: string | null;
	failureCode: string | null;
	failureMessage: string | null;
	providerPayload: unknown | null;
	metadata: unknown | null;
	initiatedByUserId: number | null;
	initiatedAt: DateValue;
	processingAt: DateValue | null;
	completedAt: DateValue | null;
	failedAt: DateValue | null;
	createdAt: DateValue;
	updatedAt: DateValue;
	invoice?: Invoice;
	destinationAccount?: PaymentDestinationAccount | null;
}

export interface InvoiceLine {
	id: number;
	invoiceId: number;
	planPriceId: number | null;
	description: string;
	quantity: number;
	unitAmount: MoneyValue;
	totalAmount: MoneyValue;
	periodStart: DateValue | null;
	periodEnd: DateValue | null;
	planPrice?: PlanPrice | null;
}

export interface PaymentDestinationAccount {
	id: number;
	ownerType: PaymentAccountOwnerType;
	organizationId: number | null;
	provider: PaymentProvider;
	type: PaymentDestinationType;
	operator: PaymentOperator | null;
	phoneNumber: string | null;
	bankName: string | null;
	accountName: string | null;
	accountNumber: string | null;
	piSpiAlias: string | null;
	isDefault: boolean;
	isVerified: boolean;
	active: boolean;
	metadata?: unknown;
	createdAt: DateValue;
	updatedAt: DateValue;
}

export interface InvoiceWithRelations extends Invoice {
	contract?: ContractWithRelations | null;
	tenant?: TenantWithUser | null;
	transactions: PaymentTransaction[];
	lines?: InvoiceLine[];
}

// ==========================================
// OTHER FINANCES
// ==========================================

export interface Expense {
	id: number;
	organizationId: number;
	propertyId: number;
	rentalId: number | null;
	recordedById: number;
	amount: MoneyValue;
	description: string;
	date: DateValue;
	type: ExpenseType;
	status: ExpenseStatus;
	createdAt: DateValue;
	updatedAt: DateValue;
	property?: Property;
	rental?: Rental | null;
	recordedBy?: User;
}

// ==========================================
// RELATION TYPES
// ==========================================

export type OwnerWithUser = Owner & { user: User };
export type ManagerWithUser = Manager & { user: User };
export type TenantWithUser = Tenant & { user: User };
export type FrontendTenant = User & { tenantProfile?: Tenant | null };

export interface PropertyWithRelations extends Property {
	owner: OwnerWithUser;
	manager: ManagerWithUser | null;
	rentals?: Rental[];
	_count?: { rentals: number; expenses: number };
}

export interface RentalWithRelations extends Rental {
	property: Property;
	contracts?: ContractWithRelations[];
	_count?: { contracts: number; expenses: number };
}

export interface ContractWithRelations extends Contract {
	tenant: TenantWithUser;
	owner: OwnerWithUser;
	manager: ManagerWithUser | null;
	property: Property;
	rental: Rental;
	invoices?: Invoice[];
}

export interface ExpenseWithRelations extends Expense {
	property: Property;
	rental: Rental | null;
	recordedBy: User;
}

export interface OwnerWithRelations extends OwnerWithUser {
	properties: Property[];
	contracts: Contract[];
}

export interface TenantWithRelations extends TenantWithUser {
	contracts: Contract[];
	invoices: Invoice[];
}

export interface ManagerWithRelations extends ManagerWithUser {
	managedProperties: Property[];
	managedContracts: Contract[];
}

// ==========================================
// AUTH TYPES
// ==========================================

export interface LoginDto {
	email: string;
	password: string;
}

export interface RegisterDto {
	email: string;
	password: string;
	firstName: string;
	lastName: string;
	phoneNumber?: string;
}

export interface RequestUser {
	id: number;
	email: string;
	role: UserRole;
	isActive: boolean;
}
