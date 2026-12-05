export type DetailPageState = "loading" | "not-found" | "error" | "ready";

export function detailPageState({
  loading,
  notFound,
  error,
  hasData,
}: {
  loading?: boolean;
  notFound?: boolean;
  error?: string | null;
  hasData: boolean;
}): DetailPageState {
  if (notFound) return "not-found";
  if (loading && !hasData) return "loading";
  if (error && !hasData) return "error";
  return "ready";
}
