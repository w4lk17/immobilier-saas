export type NotificationKind =
  | 'OVERDUE_INVOICE'
  | 'EXPIRING_CONTRACT'
  | 'INVOICE_DUE_SOON'
  | 'PAYMENT_CONFIRMED'
  | 'INVOICE_GENERATED'
  | 'INVOICE_PAID'
  | 'INVOICE_EXPIRED'
  | 'INVOICE_CANCELLED'
  | 'INVOICE_SENT'
  | 'WELCOME'
  | 'SYSTEM';

export type NotificationSeverity = 'critical' | 'warning' | 'info';
export type NotificationSource = 'stored' | 'alert';

export type HofetiNotification = {
  /** Stored notifications use `stored-{databaseId}`; calculated alerts use domain IDs. */
  id: string;
  kind: NotificationKind;
  source: NotificationSource;
  read: boolean;
  severity: NotificationSeverity;
  title: string;
  description: string;
  date: string;
  href: string;
};
