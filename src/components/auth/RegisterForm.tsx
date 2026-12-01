"use client";

import { useRef, useState } from "react";
import { signIn, useSession } from "next-auth/react";
import { FaGoogle, FaEye, FaEyeSlash } from "react-icons/fa";
import { toast } from "react-hot-toast";
import { getSafeAuthReturnPath, requestEmailVerificationModal } from "@/lib/authModal";
import {useTranslations} from "next-intl";

interface RegisterFormProps {
  onSuccess?: (email: string, password: string) => void | Promise<void>;
  callbackUrl?: string;
  onRequestSignIn?: () => void;
}

export default function RegisterForm({
  onSuccess,
  callbackUrl: callbackUrlProp,
  onRequestSignIn,
}: RegisterFormProps = {}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const registrationInFlight = useRef(false);
  const { data: session } = useSession();
  const t = useTranslations('Auth');
  const callbackUrl = getSafeAuthReturnPath(callbackUrlProp);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (registrationInFlight.current) return;

    if (session) {
      toast.error("You are already logged in.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    registrationInFlight.current = true;
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          password,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success("Your account was created. Verify your email to finish setting it up.");
        const submittedPassword = password;
        // Clear form
        setName("");
        const registeredEmail = email; // Store email before clearing
        setEmail("");
        setPassword("");
        setConfirmPassword("");

        // Redirect to verify email page
        if (onSuccess) {
          await onSuccess(registeredEmail, submittedPassword);
        } else {
          requestEmailVerificationModal(registeredEmail, true);
        }
      } else {
        toast.error(data.error || "Registration failed");
      }
    } catch (error) {
      toast.error("Unable to reach the registration service. Check your connection and try again.");
    } finally {
      registrationInFlight.current = false;
      setIsLoading(false);
    }
  };

  const handleOAuthSignIn = async (provider: "google") => {
    if (registrationInFlight.current) return;
    if (session) {
      toast.error("You are already logged in.");
      return;
    }

    registrationInFlight.current = true;
    try {
      await signIn(provider, { callbackUrl });
    } catch (error) {
      toast.error("Google sign-in could not be completed. Please try again.");
    } finally {
      registrationInFlight.current = false;
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label
            htmlFor="name"
            className="block text-sm font-medium text-gray-700"
          >
            {t('name')}
          </label>
          <div className="mt-1">
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              required
              disabled={isLoading}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md placeholder-gray-400 focus:outline-none focus:ring-theme-color focus:border-theme-color"
              placeholder={t('enterName')}
            />
          </div>
        </div>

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
              autoComplete="email"
              required
              disabled={isLoading}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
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
              autoComplete="new-password"
              required
              disabled={isLoading}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="appearance-none block w-full px-3 py-2 pr-10 border border-gray-300 rounded-md placeholder-gray-400 focus:outline-none focus:ring-theme-color focus:border-theme-color"
              placeholder={t('enterPassword')}
              minLength={6}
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
          <p className="mt-1 text-xs text-gray-500">
            {t('passwordMin')}
          </p>
        </div>

        <div>
          <label
            htmlFor="confirmPassword"
            className="block text-sm font-medium text-gray-700"
          >
            {t('confirmPassword')}
          </label>
          <div className="mt-1 relative">
            <input
              id="confirmPassword"
              name="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              disabled={isLoading}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="appearance-none block w-full px-3 py-2 pr-10 border border-gray-300 rounded-md placeholder-gray-400 focus:outline-none focus:ring-theme-color focus:border-theme-color"
              placeholder={t('confirmPassword')}
            />
            <button
              type="button"
              aria-label={showConfirmPassword ? "Hide password confirmation" : "Show password confirmation"}
              disabled={isLoading}
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              {showConfirmPassword ? (
                <FaEyeSlash className="h-5 w-5 text-gray-400" />
              ) : (
                <FaEye className="h-5 w-5 text-gray-400" />
              )}
            </button>
          </div>
        </div>

        <div>
          <button
            type="submit"
            disabled={isLoading}
            className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-theme-color hover:bg-accent-color focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-theme-color disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? t('creatingAccount') : t('signUp')}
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
      {onRequestSignIn && (
        <p className="text-center text-sm text-gray-600">
          {t('haveAccount')}{" "}
          <button
            type="button"
            onClick={onRequestSignIn}
            className="font-semibold text-theme-color hover:text-accent-color"
          >
            {t('signIn')}
          </button>
        </p>
      )}
    </div>
  );
}
