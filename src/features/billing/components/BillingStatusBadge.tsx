import { Badge } from '@/components/ui/badge';
import { SubscriptionStatus } from '@/types/enums';
import { subscriptionStatusLabels } from '../lib/billingLabels';

const variantByStatus = {
  TRIAL: 'secondary',
  ACTIVE: 'success',
  PAST_DUE: 'warning',
  PAUSED: 'outline',
  CANCELED: 'destructive',
  EXPIRED: 'outline',
} as const;

export function BillingStatusBadge({ status }: { status: SubscriptionStatus }) {
  return <Badge variant={variantByStatus[status] ?? 'outline'}>{subscriptionStatusLabels[status] ?? status}</Badge>;
}
