export function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "string" && error) return error;
  return "Something went wrong. Try again.";
}

export function defaultIsEmpty(data: unknown): boolean {
  return Array.isArray(data) && data.length === 0;
}
