"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import {
  GoogleAuthProvider,
  getRedirectResult,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type UserCredential,
} from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase/client";
import { isAllowedStaffEmail } from "@/lib/admin-auth-config";
import { media } from "@/lib/media";

type Phase = "ready" | "checking" | "connecting" | "verifying" | "success";

async function phoneFromGoogleAccount(result: UserCredential): Promise<string> {
  try {
    const accessToken = GoogleAuthProvider.credentialFromResult(result)?.accessToken;
    if (!accessToken) return "";
    const response = await fetch(
      "https://people.googleapis.com/v1/people/me?personFields=phoneNumbers",
      { headers: { Authorization: `Bearer ${accessToken}` } },
    );
    if (!response.ok) return "";
    const data = (await response.json()) as {
      phoneNumbers?: Array<{ value?: string; metadata?: { primary?: boolean } }>;
    };
    const numbers = data.phoneNumbers ?? [];
    const chosen = numbers.find((item) => item.metadata?.primary) ?? numbers[0];
    return typeof chosen?.value === "string" ? chosen.value.trim().slice(0, 30) : "";
  } catch {
    return "";
  }
}

function GoogleMark() {
  return (
    <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden>
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3a7.2 7.2 0 0 1-10.78-3.8H1.28v3.09A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.29a7.2 7.2 0 0 1 0-4.58V6.62H1.28a12 12 0 0 0 0 10.76l4-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.6 4.58 1.79l3.43-3.43C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.69 1.28 6.62l4 3.09A7.14 7.14 0 0 1 12 4.75Z"
      />
    </svg>
  );
}

export type GoogleAuthSuccess = {
  role?: "staff" | "student";
  staffRole?: "admin";
  homePath?: string;
  onboardingComplete?: boolean;
  email?: string;
  phone?: string;
};

type GoogleAuthCardProps = {
  title: string;
  subtitle: string;
  buttonLabel: string;
  loginEndpoint: string;
  locale?: string;
  allowAnyAccount?: boolean;
  loginHint?: string;
  unauthorizedMessage: string;
  firebaseMissing: string;
  popupBlocked: string;
  genericError: string;
  domainUnauthorized: string;
  redirectRecover: string;
  checkingLabel: string;
  connectingLabel: string;
  verifyingLabel: string;
  successLabel: string;
  onSuccess?: (payload: GoogleAuthSuccess) => void;
  footer?: ReactNode;
  consumeRedirectOnMount?: boolean;
  /** Best-effort: ask Google for a phone number. Sign-in still works if Google does not share one. */
  requestPhone?: boolean;
  /** Full branded card (default) or a single Google button for checkout embeds. */
  variant?: "card" | "compact";
  /** Maps API `error` codes to a user-facing message. */
  errorMessages?: Record<string, string>;
};

export function GoogleAuthCard({
  title,
  subtitle,
  buttonLabel,
  loginEndpoint,
  locale,
  allowAnyAccount = false,
  loginHint,
  unauthorizedMessage,
  firebaseMissing,
  popupBlocked,
  genericError,
  domainUnauthorized,
  redirectRecover,
  checkingLabel,
  connectingLabel,
  verifyingLabel,
  successLabel,
  onSuccess,
  footer,
  consumeRedirectOnMount = true,
  requestPhone = false,
  variant = "card",
  errorMessages,
}: GoogleAuthCardProps) {
  const [error, setError] = useState("");
  const [phase, setPhase] = useState<Phase>(consumeRedirectOnMount ? "checking" : "ready");

  function mapFirebaseCode(code: string): string {
    if (code === "auth/unauthorized-domain") return domainUnauthorized;
    if (code === "auth/popup-blocked") return popupBlocked;
    return genericError;
  }

  async function establishSession(idToken: string, phone?: string): Promise<GoogleAuthSuccess> {
    const res = await fetch(loginEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken, locale, ...(phone ? { phone } : {}) }),
    });
    const payload = (await res.json().catch(() => null)) as
      | (GoogleAuthSuccess & { error?: string; message?: string })
      | null;
    if (!res.ok) {
      const code = typeof payload?.error === "string" ? payload.error : "";
      throw new Error(errorMessages?.[code] || payload?.message || unauthorizedMessage);
    }
    return payload ?? {};
  }

  async function finishWithUser(
    getIdToken: () => Promise<string>,
    email?: string | null,
    phone?: string,
  ) {
    const auth = getFirebaseAuth();
    try {
      if (!allowAnyAccount && email && !isAllowedStaffEmail(email)) {
        throw new Error(unauthorizedMessage);
      }

      setPhase("verifying");
      const idToken = await getIdToken();
      const payload = await establishSession(idToken, phone);
      setPhase("success");
      onSuccess?.({ ...payload, phone: payload.phone || phone || "" });
    } finally {
      if (auth) await signOut(auth);
    }
  }

  useEffect(() => {
    if (!consumeRedirectOnMount) return;
    let cancelled = false;

    function clearStaleOauthStorage() {
      try {
        for (const key of Object.keys(sessionStorage)) {
          if (key.startsWith("firebase:")) sessionStorage.removeItem(key);
        }
      } catch {
        /* ignore storage errors */
      }
    }

    async function consumeRedirect() {
      const auth = getFirebaseAuth();
      if (!auth) {
        if (!cancelled) {
          setError(firebaseMissing);
          setPhase("ready");
        }
        return;
      }

      // Incomplete custom-domain OAuth leaves firebase:oauthHelperState and hangs getRedirectResult.
      let hasStaleOauth = false;
      try {
        hasStaleOauth = Boolean(sessionStorage.getItem("firebase:oauthHelperState"));
      } catch {
        hasStaleOauth = false;
      }
      if (hasStaleOauth) {
        clearStaleOauthStorage();
        if (!cancelled) setPhase("ready");
        return;
      }

      try {
        let timedOut = false;
        const result = await Promise.race([
          getRedirectResult(auth),
          new Promise<null>((resolve) => {
            window.setTimeout(() => {
              timedOut = true;
              resolve(null);
            }, 2_500);
          }),
        ]);
        if (timedOut) clearStaleOauthStorage();
        if (result?.user) {
          if (!cancelled) setPhase("verifying");
          const phone = requestPhone ? await phoneFromGoogleAccount(result) : "";
          await finishWithUser(() => result.user.getIdToken(), result.user.email, phone);
          return;
        }
      } catch (redirectError) {
        clearStaleOauthStorage();
        if (!cancelled) {
          setError(
            redirectError instanceof Error
              ? redirectError.message || redirectRecover
              : redirectRecover,
          );
        }
      } finally {
        if (!cancelled) setPhase((current) => (current === "checking" ? "ready" : current));
      }
    }

    void consumeRedirect();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [consumeRedirectOnMount]);

  async function handleGoogleSignIn() {
    setPhase("connecting");
    setError("");

    const auth = getFirebaseAuth();
    if (!auth) {
      setError(firebaseMissing);
      setPhase("ready");
      return;
    }

    try {
      for (const key of Object.keys(sessionStorage)) {
        if (key.startsWith("firebase:")) sessionStorage.removeItem(key);
      }
    } catch {
      /* ignore */
    }

    function createProvider(includePhone: boolean) {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({
        prompt: "select_account",
        ...(loginHint ? { login_hint: loginHint } : {}),
      });
      provider.addScope("email");
      provider.addScope("profile");
      if (includePhone) {
        provider.addScope("https://www.googleapis.com/auth/user.phonenumbers.read");
      }
      return provider;
    }

    const provider = createProvider(requestPhone);

    try {
      let result;
      try {
        result = await signInWithPopup(auth, provider);
      } catch (firstError) {
        const firstCode =
          firstError && typeof firstError === "object" && "code" in firstError
            ? String((firstError as { code: string }).code)
            : "";
        const userStopped =
          firstCode === "auth/popup-closed-by-user" ||
          firstCode === "auth/cancelled-popup-request" ||
          firstCode === "auth/popup-blocked";
        if (!requestPhone || userStopped) throw firstError;
        result = await signInWithPopup(auth, createProvider(false));
      }
      const phone = requestPhone ? await phoneFromGoogleAccount(result) : "";
      await finishWithUser(() => result.user.getIdToken(), result.user.email, phone);
    } catch (popupError) {
      const code =
        popupError && typeof popupError === "object" && "code" in popupError
          ? String((popupError as { code: string }).code)
          : "";

      if (code === "auth/popup-blocked") {
        try {
          await signInWithRedirect(auth, provider);
          return;
        } catch {
          setError(popupBlocked);
        }
      } else if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
        setError("");
      } else if (popupError instanceof Error) {
        setError(popupError.message.includes("permiso") ? popupError.message : mapFirebaseCode(code));
      } else {
        setError(mapFirebaseCode(code));
      }
      setPhase("ready");
    }
  }

  const busy = phase === "checking" || phase === "connecting" || phase === "verifying" || phase === "success";
  const label =
    phase === "checking"
      ? checkingLabel
      : phase === "connecting"
        ? connectingLabel
        : phase === "verifying" || phase === "success"
          ? verifyingLabel
          : buttonLabel;

  const googleButton = (
    <button
      type="button"
      disabled={busy}
      onClick={handleGoogleSignIn}
      className="inline-flex w-full items-center justify-center gap-3 rounded-full border border-hielo/15 bg-white px-5 py-3 text-sm font-semibold text-pizarra shadow-[0_6px_20px_rgba(14,14,15,0.06)] transition hover:border-hielo/30 hover:bg-nieve disabled:cursor-wait disabled:opacity-70"
    >
      <GoogleMark />
      <span>{label}</span>
    </button>
  );

  if (variant === "compact") {
    return (
      <div className="space-y-3">
        {phase === "success" ? (
          <div role="status" className="rounded-xl border border-hielo/15 bg-hielo/5 px-3 py-2 text-center text-sm font-semibold text-hielo">
            {successLabel}
          </div>
        ) : null}
        {error ? (
          <div role="alert" className="rounded-xl border border-accent/20 bg-accent/5 px-3 py-2 text-sm leading-relaxed text-accent">
            {error}
          </div>
        ) : null}
        {googleButton}
        {footer}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-hielo/10 bg-white shadow-[0_24px_60px_rgba(14,14,15,0.12)]">
      <div className="border-b border-hielo/8 bg-gradient-to-r from-frost/40 via-white to-white px-5 py-5 text-center sm:px-6">
        <div className="inline-flex flex-col items-center gap-2.5">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm">
            <Image src={media.logo} alt="" width={48} height={48} className="h-10 w-10 object-contain" priority />
          </span>
          <span>
            <span className="block font-display text-lg font-semibold text-hielo sm:text-xl">{title}</span>
            <span className="mt-0.5 block text-[0.65rem] font-medium uppercase tracking-[0.16em] text-muted">
              {subtitle}
            </span>
          </span>
        </div>
      </div>

      <div className="space-y-4 px-5 py-5 sm:px-6">
        {phase === "success" ? (
          <div role="status" className="rounded-2xl border border-hielo/15 bg-hielo/5 px-4 py-3 text-center">
            <p className="text-sm font-semibold text-hielo">{successLabel}</p>
          </div>
        ) : null}

        {error ? (
          <div
            role="alert"
            className="rounded-2xl border border-accent/20 bg-accent/5 px-4 py-3 text-sm leading-relaxed text-accent"
          >
            {error}
          </div>
        ) : null}

        {googleButton}

        {footer}
      </div>
    </div>
  );
}
