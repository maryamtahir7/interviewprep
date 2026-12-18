"use client";

import { ErrorState, LoadingState } from "./States";

/** Renders loading / error / data states for a useServiceQuery result. */
export function AsyncView({ query, loading = "page", errorTitle, errorAction, children }) {
  if (query.isLoading) return <LoadingState variant={loading} />;
  if (query.error) return <ErrorState title={errorTitle} error={query.error} onRetry={() => query.refetch()} action={errorAction} />;
  return children(query.data);
}
