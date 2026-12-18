"use client";

import { useQuery } from "@tanstack/react-query";

/**
 * Loads data from a service function with client-side caching so page transitions
 * stay instant while mutations can still call `refetch()` for fresh data.
 */
export function useServiceQuery(key, queryFn, options = {}) {
  return useQuery({
    queryKey: key,
    queryFn,
    retry: false,
    refetchOnWindowFocus: false,
    staleTime: 30_000,
    gcTime: 5 * 60_000,
    ...options,
  });
}
