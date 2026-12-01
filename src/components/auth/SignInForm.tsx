"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FaGoogle, FaEye, FaEyeSlash } from "react-icons/fa";
import { toast } from "react-hot-toast";
import { signIn, useSession } from "next-auth/react";
import { getSafeAuthReturnPath, requestEmailVerificationModal } from "@/lib/authModal";
import {useTranslations} from "next-intl";

function getSignInErrorMessage(error: unknown): string {
  const value = error instanceof Error ? error.message : String(error || "");
  const normalized = value.toLowerCase();
  if (normalized === "credentialssignin" || normalized.includes("invalid email or password") || normalized.includes("auth/invalid-credential")) {
    return "Invalid email or password.";
  }
  if (normalized.includes("resource_exhausted") || normalized.includes("quota exceeded")) {
    return "Sign-in is temporarily unavailable because the database quota has been exceeded. Please try again later.";
  }
  if (normalized.includes("permission_denied") || normalized.includes("permission-denied")) {
    return "Sign-in is unavailable because the database denied the request. Please contact support.";
  }
  if (normalized.includes("unavailable") || normalized.includes("unreachable") || normalized.includes("deadline_exceeded") || normalized.includes("network")) {
    return "Unable to reach the sign-in service. Check your connection and try again.";
  }
  if (normalized.includes("please verify your email")) return "Please verify your email.";
  if (normalized.includes("account is temporarily locked")) return value;
  return value || "Authentication failed. Please try again.";
}

interface SignInFormProps {
  onSuccess?: () => void | Promise<void>;
  callbackUrl?: string;
  onTwoFactorRequired?: () => void;
  onRequestSignUp?: () => void;
  onRequestForgotPassword?: () => void;
  onRequestEmailVerification?: (email: string) => void | Promise<void>;
}

export default function SignInForm({
  onSuccess,
  callbackUrl: callbackUrlProp,
  onTwoFactorRequired,
  onRequestSignUp,
  onRequestForgotPassword,
  onRequestEmailVerification,
}: SignInFormProps = {}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const t = useTranslations('Auth');
  const signInInFlight = useRef(false);
  const router = useRouter();
  const { data: session, update } = useSession();
  const searchParams = new URLSearchParams(typeof window !== "undefined" ? window.location.search : "");
  const callbackUrl = getSafeAuthReturnPath(
    callbackUrlProp || searchParams.get("callbackUrl") || undefined
  );

  useEffect(() => {
    if (typeof window === "undefined") return;

    const params = new URLSearchParams(window.location.search);
    const error = params.get("error");

    if (!error) return;

    const errorMessages: Record<string, string> = {
      CredentialsSignin: "Invalid email or password.",
      OAuthSignin: "OAuth sign-in failed",
      OAuthCallback: "OAuth authentication failed",
      AccessDenied: "Access denied",
      SessionRequired: "Please sign in to continue",
      "Please verify your email before signing in.": "Please verify your email.",
    };

    toast.error(errorMessages[error] || getSignInErrorMessage(error));

    params.delete("error");
    const newUrl = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ""
    }`;

    window.history.replaceState({}, "", newUrl);
  }, [router]);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (signInInFlight.current) return;

    if (session) {
      toast.error("You are already logged in.");
      return;
    }

    setAuthError("");
    signInInFlight.current = true;
    setIsLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        if (result.error === "Please verify your email before signing in.") {
          if (onRequestEmailVerification) {
            await onRequestEmailVerification(email);
          } else {
            requestEmailVerificationModal(email);
          }
        } else if (result.error.startsWith("2FA_REQUIRED:")) {
          const tempToken = result.error.split(":")[1];
          toast.success("2-Step Verification required");
          onTwoFactorRequired?.();
          router.push(`/verify-2fa?email=${encodeURIComponent(email)}&token=${tempToken}&callbackUrl=${encodeURIComponent(callbackUrl)}`);
        } else {
          const message = getSignInErrorMessage(result.error);
          setAuthError(message);
          toast.error(message);
        }
      } else if (result?.ok) {
        await update();
        toast.success("Sign in successful!");
        if (onSuccess) {
          await onSuccess();
        } else {
          const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
          if (callbackUrl !== current) router.replace(callbackUrl);
          router.refresh();
        }
      }
    } catch (error) {
      const message = getSignInErrorMessage(error);
      setAuthError(message);
      toast.error(message);
    } finally {
      signInInFlight.current = false;
      setIsLoading(false);
    }
  };

  const handleOAuthSignIn = async (provider: "google") => {
    if (signInInFlight.current) return;
    if (session) {
      toast.error("You are already logged in.");
      return;
    }

    signInInFlight.current = true;
    try {
      await signIn(provider, { callbackUrl });
    } catch (error) {
      const message = getSignInErrorMessage(error);
      setAuthError(message);
      toast.error(message);
    } finally {
      signInInFlight.current = false;
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label
            htmlFor="email"
            className="block text-sm font-medium text-gray-700"
          >
            {t('email')}
          </label>
          <div className="mt-1">
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="username"
              required
              disabled={isLoading}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setAuthError("");
              }}
              className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md placeholder-gray-400 focus:outline-none focus:ring-theme-color focus:border-theme-color"
              placeholder={t('enterEmail')}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="password"
            className="block text-sm font-medium text-gray-700"
          >
            {t('password')}
          </label>
          <div className="mt-1 relative">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              disabled={isLoading}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setAuthError("");
              }}
              className="appearance-none block w-full px-3 py-2 pr-10 border border-gray-300 rounded-md placeholder-gray-400 focus:outline-none focus:ring-theme-color focus:border-theme-color"
              placeholder={t('enterPassword')}
            />
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              disabled={isLoading}
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <FaEyeSlash className="h-5 w-5 text-gray-400" />
              ) : (
                <FaEye className="h-5 w-5 text-gray-400" />
              )}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-end">
          <div className="text-sm">
            {onRequestForgotPassword ? (
              <button
                type="button"
                onClick={onRequestForgotPassword}
                className="font-medium text-theme-color hover:text-accent-color"
              >
                {t('forgot')}
              </button>
            ) : (
              <Link
                href="/auth/forgot-password"
                className="font-medium text-theme-color hover:text-accent-color"
              >
                {t('forgot')}
              </Link>
            )}
          </div>
        </div>

        <div>
          {authError && (
            <p role="alert" className="text-sm text-red-600">
              {authError}
            </p>
          )}
          <button
            type="submit"
            disabled={isLoading}
            className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-theme-color hover:bg-accent-color focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-theme-color disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? t('signingIn') : t('signIn')}
          </button>
        </div>
      </form>

      <div>
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-gray-500">
              {t('orContinueWith')}
            </span>
          </div>
        </div>

        <div className="mt-6">
          <button
            type="button"
            onClick={() => handleOAuthSignIn("google")}
            disabled={isLoading}
            className="w-full inline-flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
          >
            <FaGoogle className="h-5 w-5 text-red-500" />
            <span className="ml-2">Google</span>
          </button>
        </div>
      </div>
      {onRequestSignUp && (
        <p className="text-center text-sm text-gray-600">
          {t('noAccount')}{" "}
          <button
            type="button"
            onClick={onRequestSignUp}
            className="font-semibold text-theme-color hover:text-accent-color"
          >
            {t('signUp')}
          </button>
        </p>
      )}
    </div>
  );
}
