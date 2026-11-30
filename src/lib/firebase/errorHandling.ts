export type DatabaseFailureKind = "quota" | "permission" | "network" | "other";

export function getDatabaseFailureKind(error: unknown): DatabaseFailureKind {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code?: unknown }).code).toLowerCase()
      : "";
  const message = error instanceof Error ? error.message.toLowerCase() : "";

  if (
    code === "8" ||
    code === "resource-exhausted" ||
    message.includes("resource_exhausted") ||
    message.includes("quota exceeded")
  ) {
    return "quota";
  }
  if (code === "7" || code === "permission-denied") return "permission";
  if (
    code === "4" ||
    code === "14" ||
    code === "unavailable" ||
    code === "deadline-exceeded" ||
    code.startsWith("econn") ||
    code === "etimedout"
  ) {
    return "network";
  }
  return "other";
}

export function databaseFailureMessage(kind: DatabaseFailureKind): string {
  switch (kind) {
    case "quota":
      return "The database quota has been exceeded. Please try again later.";
    case "permission":
      return "The database denied this request. Please contact support.";
    case "network":
      return "The database is temporarily unreachable. Please try again.";
    default:
      return "The database request failed. Please try again.";
  }
}

export function databaseFailureStatus(kind: DatabaseFailureKind): number {
  if (kind === "permission") return 403;
  if (kind === "quota" || kind === "network") return 503;
  return 500;
}
