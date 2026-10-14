import type { BillingInvoice } from '../types/billing';

export interface RentPeriodInfo {
  label: string;
  inferred: boolean;
}

function monthYearLabel(date: Date): string {
  const label = new Intl.DateTimeFormat('fr-FR', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);

  return label.length > 0 ? label[0].toLocaleUpperCase('fr-FR') + label.slice(1) : label;
}

function validDate(value?: string | Date | null): Date | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Returns the rent month for an invoice.
 * Prefer an explicitly stored InvoiceLine period. Legacy rent invoices created
 * by the monthly generator do not have lines, so for those we infer the rent
 * month as the calendar month before the due date (the existing billing rule).
 */
export function getRentPeriodInfo(invoice?: Pick<BillingInvoice, 'type' | 'dueDate' | 'lines'> | null): RentPeriodInfo | null {
  if (!invoice || invoice.type !== 'RENT') return null;

  const lineWithPeriod = invoice.lines?.find((line) => Boolean(validDate(line.periodStart)));
  const start = validDate(lineWithPeriod?.periodStart);
  if (start) {
    const end = validDate(lineWithPeriod?.periodEnd);
    const startLabel = monthYearLabel(new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), 1)));
    if (end && (end.getUTCFullYear() !== start.getUTCFullYear() || end.getUTCMonth() !== start.getUTCMonth())) {
      const endLabel = monthYearLabel(new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), 1)));
      return { label: `${startLabel} – ${endLabel}`, inferred: false };
    }
    return { label: startLabel, inferred: false };
  }

  const dueDate = validDate(invoice.dueDate);
  if (!dueDate) return { label: 'Non renseigné', inferred: false };

  const inferredMonth = new Date(Date.UTC(dueDate.getUTCFullYear(), dueDate.getUTCMonth() - 1, 1));
  return { label: monthYearLabel(inferredMonth), inferred: true };
}
