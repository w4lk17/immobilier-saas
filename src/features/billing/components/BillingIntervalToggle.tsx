'use client';

import { BillingInterval } from '@/types/enums';
import { cn } from '@/lib/utils';

export function BillingIntervalToggle({
  value,
  onChange,
}: {
  value: BillingInterval;
  onChange: (value: BillingInterval) => void;
}) {
  return (
    <div className="inline-flex rounded-lg border bg-muted/40 p-1">
      {(['MONTHLY', 'YEARLY'] as BillingInterval[]).map((interval) => {
        const active = value === interval;
        return (
          <button
            key={interval}
            type="button"
            onClick={() => onChange(interval)}
            className={cn(
              'rounded-md px-4 py-2 text-sm font-medium transition-colors',
              active
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {interval === 'MONTHLY' ? 'Mensuel' : 'Annuel'}
          </button>
        );
      })}
    </div>
  );
}
