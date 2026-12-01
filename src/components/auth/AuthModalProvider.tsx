"use client";

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { Dialog, DialogPanel, Transition, TransitionChild } from "@headlessui/react";
import { signIn, useSession } from "next-auth/react";
import { IoClose } from "react-icons/io5";
import toast from "react-hot-toast";
import SignInForm from "@/components/auth/SignInForm";
import RegisterForm from "@/components/auth/RegisterForm";
import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";
import { AuthModalMode, getSafeAuthReturnPath } from "@/lib/authModal";
import EmailVerificationForm from "@/components/auth/EmailVerificationForm";

type AuthModalState =
  | AuthModalMode
  | "verificationSent"
  | "verificationCode"
  | "emailVerified";

interface AuthModalContextValue {
  openAuthModal: (mode?: AuthModalMode, callbackUrl?: string) => void;
}

const AuthModalContext = createContext<AuthModalContextValue | null>(null);

export const useAuthModal = () => {
  const context = useContext(AuthModalContext);
  if (!context) {
    throw new Error("useAuthModal must be used within AuthModalProvider");
  }
  return context;
};

interface AuthModalProviderProps {
  children: ReactNode;
}

export default function AuthModalProvider({
  children,
}: AuthModalProviderProps) {
  const [mode, setMode] = useState<AuthModalState | null>(null);
  const [callbackUrl, setCallbackUrl] = useState<string>();
  const [registeredEmail, setRegisteredEmail] = useState("");
  const pendingSignupCredentials = useRef<{ email: string; password: string } | null>(null);
  const isSendingVerification = useRef(false);
  const verificationRequestId = useRef(0);
  const pathname = usePathname();
  const router = useRouter();
  const { update } = useSession();

  const openAuthModal = useCallback(
    (nextMode: AuthModalMode = "signIn", nextCallbackUrl?: string) => {
      setCallbackUrl(getSafeAuthReturnPath(nextCallbackUrl));
      setMode(nextMode);
    },
    []
  );
  const closeModal = useCallback(() => {
    verificationRequestId.current += 1;
    pendingSignupCredentials.current = null;
    setMode(null);
  }, []);

  useEffect(() => {
    const handleRequest = (event: Event) => {
      const detail = (event as CustomEvent<{
        mode?: AuthModalMode;
        callbackUrl?: string;
      }>).detail;
      openAuthModal(detail?.mode, detail?.callbackUrl);
    };
    window.addEventListener("awegift:auth-modal", handleRequest);
    return () => window.removeEventListener("awegift:auth-modal", handleRequest);
  }, [openAuthModal]);

  const handleRequestEmailVerification = useCallback(async (email: string) => {
    if (isSendingVerification.current) return;
    const requestId = verificationRequestId.current + 1;
    verificationRequestId.current = requestId;
    isSendingVerification.current = true;
    try {
      const response = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (requestId !== verificationRequestId.current) return;
      if (!response.ok) {
        toast.error(data.error || "Unable to send a verification code.");
        return;
      }
      setRegisteredEmail(email);
      setMode("verificationSent");
    } catch {
      if (requestId === verificationRequestId.current) {
        toast.error("Unable to send a verification code. Please try again.");
      }
    } finally {
      isSendingVerification.current = false;
    }
  }, []);

  useEffect(() => {
    const handleVerificationRequest = (event: Event) => {
      const detail = (event as CustomEvent<{
        email?: string;
        codeAlreadySent?: boolean;
      }>).detail;
      if (!detail?.email) return;

      if (detail.codeAlreadySent) {
        setRegisteredEmail(detail.email);
        setMode("verificationSent");
      } else {
        void handleRequestEmailVerification(detail.email);
      }
    };
    window.addEventListener(
      "awegift:email-verification-modal",
      handleVerificationRequest
    );
    return () =>
      window.removeEventListener(
        "awegift:email-verification-modal",
        handleVerificationRequest
      );
  }, [handleRequestEmailVerification]);

  useEffect(() => {
    const handleAnchorClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest<HTMLAnchorElement>("a[href]");
      if (!anchor || anchor.target === "_blank") return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      const routes: Record<string, AuthModalMode> = {
        "/auth/signin": "signIn",
        "/auth/register": "signUp",
        "/auth/forgot-password": "forgotPassword",
      };
      const normalizedPath = url.pathname.replace(/^\/(en|fr|rw)(?=\/)/, "");
      const nextMode = routes[normalizedPath];
      if (!nextMode) return;
      event.preventDefault();
      openAuthModal(
        nextMode,
        url.searchParams.get("callbackUrl") || getSafeAuthReturnPath()
      );
    };
    document.addEventListener("click", handleAnchorClick, true);
    return () => document.removeEventListener("click", handleAnchorClick, true);
  }, [openAuthModal]);

  useEffect(() => {
    const routeModes: Record<string, AuthModalMode> = {
      "/auth/signin": "signIn",
      "/auth/register": "signUp",
      "/auth/forgot-password": "forgotPassword",
    };
    const normalizedPath = pathname.replace(/^\/(en|fr|rw)(?=\/)/, "");
    const routeMode = routeModes[normalizedPath];
    if (routeMode) {
      const requestedReturn = new URLSearchParams(window.location.search).get("callbackUrl") || undefined;
      openAuthModal(routeMode, requestedReturn);
    }

    if (normalizedPath === "/auth/verify-email") {
      const email = new URLSearchParams(window.location.search).get("email");
      if (email) {
        setRegisteredEmail(email);
        setMode("verificationCode");
      }
    }
  }, [pathname, openAuthModal]);

  const value = useMemo(() => ({ openAuthModal }), [openAuthModal]);

  const handleSignInSuccess = useCallback(async () => {
    closeModal();
    router.refresh();
    const destination = getSafeAuthReturnPath(callbackUrl);
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (destination !== current) router.replace(destination);
  }, [callbackUrl, closeModal, router]);

  const handleRegistrationSuccess = useCallback((email: string, password: string) => {
    pendingSignupCredentials.current = { email, password };
    setRegisteredEmail(email);
    setMode("verificationSent");
  }, []);

  const handleEmailVerified = useCallback(async () => {
    const credentials = pendingSignupCredentials.current;
    if (!credentials) {
      setMode("emailVerified");
      return;
    }

    pendingSignupCredentials.current = null;
    let result;
    try {
      result = await signIn("credentials", {
        email: credentials.email,
        password: credentials.password,
        redirect: false,
      });
    } catch {
      setMode("emailVerified");
      toast("Email verified. Sign in to continue.");
      return;
    }
    if (!result?.ok) {
      setMode("emailVerified");
      toast("Email verified. Sign in to continue.");
      return;
    }

    try {
      await update();
    } catch {
      setMode("emailVerified");
      toast("Email verified. Sign in to continue.");
      return;
    }
    toast.success("Your account is ready. You’re signed in.");
    closeModal();
    router.refresh();
    const destination = getSafeAuthReturnPath(callbackUrl);
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (destination !== current) router.replace(destination);
  }, [callbackUrl, closeModal, router, update]);

  const maskedEmail = registeredEmail.replace(
    /^(.{1,2})[^@]*(@.*)$/,
    "$1***$2"
  );

  return (
    <AuthModalContext.Provider value={value}>
      {children}
      <Transition show={!!mode} appear>
        <Dialog open={!!mode} onClose={closeModal} className="relative z-[120]">
          <TransitionChild
            enter="ease-out duration-200"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-150"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div aria-hidden="true" className="fixed inset-0 bg-black/50 backdrop-blur-sm" />
          </TransitionChild>
          <div className="fixed inset-0 flex items-end justify-center sm:items-center sm:p-4">
            <TransitionChild
              enter="ease-out duration-200"
              enterFrom="translate-y-6 opacity-0 sm:translate-y-0 sm:scale-95"
              enterTo="translate-y-0 opacity-100 sm:scale-100"
              leave="ease-in duration-150"
              leaveFrom="translate-y-0 opacity-100 sm:scale-100"
              leaveTo="translate-y-6 opacity-0 sm:translate-y-0 sm:scale-95"
            >
            <DialogPanel className="relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-white p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-xl sm:rounded-2xl sm:p-8">
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close authentication dialog"
                className="absolute right-4 top-4 rounded p-1 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-800 focus:outline-none focus:ring-2 focus:ring-theme-color active:bg-gray-200"
              >
                <IoClose className="h-6 w-6" />
              </button>
              <div className="mb-6 pr-8">
                <h2 id="auth-modal-title" className="text-2xl font-bold text-gray-900">
                  {mode === "signIn" && "Sign In"}
                  {mode === "signUp" && "Create Account"}
                  {mode === "forgotPassword" && "Forgot Your Password?"}
                  {(mode === "verificationSent" ||
                    mode === "verificationCode") && "Verify Your Email"}
                  {mode === "emailVerified" && "Email Verified"}
                </h2>
                <p className="mt-1 text-sm text-gray-600">
                  {mode === "signIn" && "Sign in to continue."}
                  {mode === "signUp" && "Create an account to get started."}
                  {mode === "forgotPassword" &&
                    "Enter your email and we’ll send you a reset link."}
                  {mode === "verificationSent" &&
                    `Your verification code was sent successfully to ${maskedEmail}.`}
                  {mode === "verificationCode" &&
                    `Enter the 6-digit code sent to ${maskedEmail}.`}
                  {mode === "emailVerified" &&
                    "Your email address has been verified successfully."}
                </p>
              </div>
              {mode === "signIn" && (
                <SignInForm
                  onSuccess={handleSignInSuccess}
                  callbackUrl={callbackUrl || pathname}
                  onTwoFactorRequired={closeModal}
                  onRequestSignUp={() => setMode("signUp")}
                  onRequestForgotPassword={() => setMode("forgotPassword")}
                  onRequestEmailVerification={handleRequestEmailVerification}
                />
              )}
              {mode === "signUp" && (
                <RegisterForm
                  onSuccess={handleRegistrationSuccess}
                  callbackUrl={callbackUrl}
                  onRequestSignIn={() => setMode("signIn")}
                />
              )}
              {mode === "forgotPassword" && (
                <ForgotPasswordForm onRequestSignIn={() => setMode("signIn")} />
              )}
              {mode === "verificationSent" && (
                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={() => setMode("verificationCode")}
                    className="w-full rounded-md bg-theme-color px-4 py-2 text-sm font-medium text-white hover:bg-accent-color focus:outline-none focus:ring-2 focus:ring-theme-color"
                  >
                    Enter verification code
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("signIn")}
                    className="w-full text-center text-sm font-medium text-theme-color hover:text-accent-color"
                  >
                    Back to Sign In
                  </button>
                </div>
              )}
              {mode === "verificationCode" && (
                <EmailVerificationForm
                  email={registeredEmail}
                  onVerified={() => void handleEmailVerified()}
                />
              )}
              {mode === "emailVerified" && (
                <button
                  type="button"
                  onClick={() => setMode("signIn")}
                  className="w-full rounded-md bg-theme-color px-4 py-2 text-sm font-medium text-white hover:bg-accent-color focus:outline-none focus:ring-2 focus:ring-theme-color"
                >
                  Continue to Sign In
                </button>
              )}
            </DialogPanel>
            </TransitionChild>
          </div>
        </Dialog>
      </Transition>
    </AuthModalContext.Provider>
  );
}
