import {
  BillingInterval,
  InvoiceStatus,
  InvoiceType,
  PaymentMethodType,
  PaymentOperator,
  PaymentProvider,
  PaymentTransactionStatus,
  SubscriptionEventType,
  SubscriptionStatus,
} from '@/types/enums';

export interface BillingPlanFeature {
  id: number;
  planId: number;
  code: string;
  value?: unknown;
}

export interface BillingPlanPrice {
  id: number;
  planId: number;
  amount: number | string;
  currency: string;
  interval: BillingInterval;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface BillingPlan {
  id: number;
  name: string;
  slug: string;
  maxContracts: number;
  maxUsers: number;
  hasAutoInvoice: boolean;
  hasSms: boolean;
  prices: BillingPlanPrice[];
  features: BillingPlanFeature[];
}

export interface BillingPaymentTransaction {
  id: number;
  invoiceId: number;
  reference: string;
  provider: PaymentProvider;
  method: PaymentMethodType;
  operator?: PaymentOperator | string | null;
  amount: number | string;
  currency: string;
  status: PaymentTransactionStatus;
  initiatedAt?: string;
  completedAt?: string | null;
  checkoutUrl?: string | null;
  destinationAccountId?: number | null;
}

/** Transaction row enriched with the customer-facing invoice number. */
export type BillingPaymentTransactionRow = BillingPaymentTransaction & {
  invoiceNumber: string;
};

export interface RentPaymentTransactionListResponse {
  items: Array<BillingPaymentTransaction & {
    invoice?: BillingInvoice & {
      tenant?: {
        user?: { firstName?: string | null; lastName?: string | null } | null;
      } | null;
      contract?: { property?: { address?: string | null } | null } | null;
    };
  }>;
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface BillingPaymentDestinationSummary {
  id: number;
  provider: PaymentProvider;
  type: string;
  operator?: string | null;
  phoneNumber?: string | null;
  bankName?: string | null;
  accountName?: string | null;
  accountNumber?: string | null;
  piSpiAlias?: string | null;
}

export interface BillingPaymentTransactionDetail extends BillingPaymentTransaction {
  invoice: BillingInvoice;
  destinationAccount?: BillingPaymentDestinationSummary | null;
  providerRef?: string | null;
  failureCode?: string | null;
  failureMessage?: string | null;
  payerOrganizationId?: number | null;
  beneficiaryOrganizationId?: number | null;
  initiatedByUserId?: number | null;
  processingAt?: string | null;
  failedAt?: string | null;
  updatedAt?: string;
}

export interface BillingInvoiceLineSummary {
  id?: number;
  description?: string;
  periodStart?: string | null;
  periodEnd?: string | null;
  planPrice?: {
    id: number;
    plan?: { id: number; name: string; slug?: string } | null;
  } | null;
}

export interface BillingInvoice {
  id: number;
  invoiceNumber: string;
  receiptNumber?: string | null;
  contractId?: number | null;
  tenantId?: number | null;
  subscriptionId: number | null;
  amountDue: number | string;
  paidAmount: number | string;
  type: InvoiceType;
  status: InvoiceStatus;
  dueDate: string;
  paidDate: string | null;
  replacedByInvoiceId?: number | null;
  cancellationReason?: string | null;
  replacedBy?: { id: number; invoiceNumber: string } | null;
  organizationId: number;
  createdAt: string;
  updatedAt: string;
  lines?: BillingInvoiceLineSummary[];
  transactions?: BillingPaymentTransaction[];
  subscription?: {
    id: number;
    status: SubscriptionStatus;
    currentPeriodStart: string;
    currentPeriodEnd: string;
    planPrice?: {
      id: number;
      amount: number | string;
      currency: string;
      interval: BillingInterval;
      plan?: { id: number; name: string; slug: string } | null;
    } | null;
  } | null;
}

export interface BillingInvoiceListResponse {
  items: BillingInvoice[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface BillingSubscriptionEvent {
  id: number;
  subscriptionId: number;
  type: SubscriptionEventType | 'DOWNGRADE_SCHEDULED';
  fromPlanId: number | null;
  toPlanId: number | null;
  metadata?: Record<string, unknown> | unknown | null;
  createdAt: string;
}

export interface BillingSubscriptionPlanPrice extends BillingPlanPrice {
  plan?: BillingPlan;
}

export interface BillingSubscription {
  id: number;
  organizationId: number;
  planPriceId: number;
  scheduledPlanPriceId?: number | null;
  scheduledChangeAt?: string | null;
  status: SubscriptionStatus;
  trialEndsAt: string | null;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  canceledAt: string | null;
  createdAt: string;
  updatedAt: string;
  planPrice: BillingSubscriptionPlanPrice;
  scheduledPlanPrice?: BillingSubscriptionPlanPrice | null;
  invoices: BillingInvoice[];
  events: BillingSubscriptionEvent[];
}


export interface SubscriptionStatusSummary {
  status: SubscriptionStatus;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  planName: string;
}

export interface CreateSubscriptionPaymentPayload {
  planPriceId: number;
  provider: PaymentProvider;
  method: PaymentMethodType;
  payerAlias?: string;
}

export interface CreateInvoicePaymentPayload {
  provider: PaymentProvider;
  method: PaymentMethodType;
  operator?: PaymentOperator;
  payerAlias?: string;
}

export interface SubscriptionPaymentResponse {
  subscriptionId: number;
  invoice: BillingInvoice;
  payment: BillingPaymentTransaction;
  replacedInvoiceId?: number | null;
}

/** The invoice-payment endpoint returns the PaymentTransaction directly. */
export type InvoicePaymentResponse = BillingPaymentTransaction;
