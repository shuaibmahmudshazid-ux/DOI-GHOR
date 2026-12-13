"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { signInWithPopup } from "firebase/auth";
import { Loader2, AlertCircle } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import {
  createGoogleProvider,
  getFirebaseClientAuth,
  isFirebaseClientConfigured,
} from "@/lib/firebaseClient";

interface GoogleSignInButtonProps {
  nextPath?: string;
}

export default function GoogleSignInButton({
  nextPath = "/membership",
}: GoogleSignInButtonProps) {
  const { tr, setUser } = useStore();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGoogleSignIn = async () => {
    setError("");

    if (!isFirebaseClientConfigured()) {
      setError(
        tr({
          bn: ".env.local ফাইলে NEXT_PUBLIC_FIREBASE_API_KEY বসানো হয়নি। Firebase Console -> Project Settings -> Web App থেকে apiKey কপি করে দিন।",
          en: "NEXT_PUBLIC_FIREBASE_API_KEY is missing in .env.local. Copy your Web App apiKey from Firebase Console -> Project Settings.",
        })
      );
      return;
    }

    setLoading(true);
    try {
      const auth = getFirebaseClientAuth();
      const provider = createGoogleProvider();
      const result = await signInWithPopup(auth, provider);
      const idToken = await result.user.getIdToken();

      const res = await fetch("/api/auth/firebase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(
          data.error ||
            tr({
              bn: "গুগল লগইন সম্পন্ন করা যায়নি।",
              en: "Google sign-in could not be completed.",
            })
        );
        return;
      }

      if (data.user) {
        setUser(data.user);
        if (nextPath) {
          router.push(nextPath);
        }
      }
    } catch (err: unknown) {
      const code =
        typeof err === "object" && err !== null && "code" in err
          ? String((err as { code?: string }).code)
          : "";

      if (code === "auth/popup-closed-by-user") {
        setError("");
      } else if (code === "auth/unauthorized-domain") {
        setError(
          tr({
            bn: "এই ডোমেইনটি Firebase Auth -> Settings -> Authorized domains-এ যোগ করা নেই।",
            en: "This domain is not listed in Firebase Auth -> Settings -> Authorized domains.",
          })
        );
      } else if (
        code === "auth/operation-not-allowed" ||
        code === "auth/configuration-not-found"
      ) {
        setError(
          tr({
            bn: `Firebase Console-এ Authentication -> Sign-in method -> Google চালু করা নেই (${code})।`,
            en: `Google Sign-In is not enabled in Firebase Console -> Authentication -> Sign-in method (${code}).`,
          })
        );
      } else {
        const msg =
          err instanceof Error ? err.message : code || "unknown_error";
        setError(
          tr({
            bn: `গুগল লগইনে সমস্যা হয়েছে (${code || msg})।`,
            en: `Google sign-in failed (${code || msg}).`,
          })
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2.5">
      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={loading}
        className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-cream-100 disabled:opacity-60 border border-cream-300 text-terracotta-900 font-semibold text-sm shadow-sm transition flex items-center justify-center gap-2.5"
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin text-terracotta-700" />
        ) : (
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
        )}
        <span>
          {loading
            ? tr({ bn: "গুগল দিয়ে লগইন হচ্ছে...", en: "Signing in with Google..." })
            : tr({
                bn: "গুগল দিয়ে লগইন করুন",
                en: "Continue with Google",
              })}
        </span>
      </button>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
