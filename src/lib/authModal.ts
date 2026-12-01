export type AuthModalMode = "signIn" | "signUp" | "forgotPassword";

const authEntryPath = /^\/(?:(?:en|fr|rw)\/)?auth\/(?:signin|register|forgot-password)\/?$/;

export function getSafeAuthReturnPath(candidate?: string): string {
  if (typeof window === "undefined") return "/";

  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  const fallback = authEntryPath.test(window.location.pathname) ? "/" : current;
  if (!candidate) return fallback;

  try {
    const destination = new URL(candidate, window.location.origin);
    const path = `${destination.pathname}${destination.search}${destination.hash}`;
    if (destination.origin !== window.location.origin) return fallback;
    if (authEntryPath.test(destination.pathname)) return fallback;
    return path.startsWith("/") && !path.startsWith("//") ? path : fallback;
  } catch {
    return fallback;
  }
}

export const requestAuthModal = (
  mode: AuthModalMode = "signIn",
  callbackUrl?: string
) => {
  if (typeof window === "undefined") return;
  // Capture the page before deferring the event so closing a menu or another
  // UI transition cannot change the return destination underneath the modal.
  const returnPath = getSafeAuthReturnPath(callbackUrl);
  const event = new CustomEvent("awegift:auth-modal", {
    detail: { mode, callbackUrl: returnPath },
  });
  window.setTimeout(() => window.dispatchEvent(event), 0);
};

export const requestEmailVerificationModal = (
  email: string,
  codeAlreadySent = false
) => {
  if (typeof window === "undefined") return;
  const event = new CustomEvent("awegift:email-verification-modal", {
    detail: { email, codeAlreadySent },
  });
  window.setTimeout(() => window.dispatchEvent(event), 0);
};
