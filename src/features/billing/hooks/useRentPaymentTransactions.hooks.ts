'use client';

import { useQuery } from '@tanstack/react-query';
import billingService from '../services/billingApi';

export const RENT_PAYMENTS_QUERY_KEY = ['billing', 'rent-payments'] as const;

export function useRentPaymentTransactions(params: {
  page: number;
  pageSize?: number;
  search?: string;
  status?: string;
  method?: string;
}) {
  return useQuery({
    queryKey: [...RENT_PAYMENTS_QUERY_KEY, params],
    queryFn: () => billingService.getRentPayments(params),
    staleTime: 1000 * 20,
    placeholderData: (previousData) => previousData,
  });
}
