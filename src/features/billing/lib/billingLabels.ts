import {
  BillingInterval,
  InvoiceStatus,
  InvoiceType,
  PaymentMethodType,
  PaymentProvider,
  PaymentTransactionStatus,
  SubscriptionStatus,
} from '@/types/enums';

export const subscriptionStatusLabels: Record<SubscriptionStatus, string> = {
  TRIAL: 'Période d’essai',
  ACTIVE: 'Actif',
  PAST_DUE: 'Paiement requis',
  PAUSED: 'En pause',
  CANCELED: 'Annulé',
  EXPIRED: 'Expiré',
};

export const invoiceStatusLabels: Record<InvoiceStatus, string> = {
  PENDING: 'En attente',
  PAID: 'Payée',
  PARTIAL: 'Partiellement payée',
  OVERDUE: 'En retard',
  CANCELLED: 'Annulée',
};

export const invoiceTypeLabels: Record<InvoiceType, string> = {
  RENT: 'Loyer',
  DEPOSIT: 'Dépôt',
  CHARGES: 'Charges',
  PENALTY: 'Pénalité',
  ADVANCE: 'Avance',
  SUBSCRIPTION: 'Abonnement',
};

export const paymentStatusLabels: Record<PaymentTransactionStatus, string> = {
  PENDING: 'En attente',
  PROCESSING: 'Traitement',
  SUCCESS: 'Réussi',
  FAILED: 'Échoué',
  CANCELLED: 'Annulé',
  EXPIRED: 'Expiré',
  REFUNDED: 'Remboursé',
  PARTIALLY_REFUNDED: 'Partiellement remboursé',
};

export const paymentMethodLabels: Record<PaymentMethodType, string> = {
  MOBILE_MONEY: 'Mobile Money',
  CARD: 'Carte bancaire',
  PI_SPI: 'PI-SPI',
  BANK_TRANSFER: 'Virement',
  QR_CODE: 'QR Code',
};

export const paymentProviderLabels: Record<PaymentProvider, string> = {
  MOCK: 'Mock',
  CINETPAY: 'CinetPay',
  PI_SPI: 'PI-SPI',
};

export const intervalLabels: Record<BillingInterval, string> = {
  MONTHLY: 'mensuel',
  YEARLY: 'annuel',
};

export const planFeatureLabels: Record<string, string> = {
  PROPERTY_LIMIT: 'Biens immobiliers',
  CONTRACT_LIMIT: 'Contrats',
  USER_LIMIT: 'Utilisateurs',
  TENANT_LIMIT: 'Locataires',
  AUTO_INVOICE: 'Facturation automatique',
  SMS: 'Notifications SMS',
  ADVANCED_REPORTS: 'Rapports avancés',
  API_ACCESS: 'Accès API',
};

export function getPlanFeatureLabel(code: string) {
  return planFeatureLabels[code] ?? code.replace(/_/g, ' ');
}

export function formatPlanFeatureValue(code: string, value: unknown) {
  if (typeof value === 'boolean') return value ? 'Inclus' : 'Non inclus';
  if (value === -1) return 'Illimité';
  if (typeof value === 'number') return value.toLocaleString('fr-FR');
  return String(value ?? '');
}
