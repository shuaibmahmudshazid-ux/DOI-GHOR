"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  Clock,
  Crown,
  Gift,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Truck,
  User as UserIcon,
  XCircle,
  ArrowRight,
} from "lucide-react";
import { useStore, toBengaliNumber } from "@/context/StoreContext";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import { MembershipTier, Order, OrderStatus, PaymentMethod } from "@/types";

const TIER_CONFIG: Record<
  MembershipTier,
  {
    label: { bn: string; en: string };
    badgeClass: string;
    cardGradient: string;
  }
> = {
  classic: {
    label: { bn: "ক্লাসিক মেম্বার", en: "Classic Member" },
    badgeClass: "bg-cream-200 text-terracotta-900 border-cream-300",
    cardGradient: "from-terracotta-800 via-terracotta-700 to-caramel-600",
  },
  gold: {
    label: { bn: "গোল্ড মেম্বার", en: "Gold Member" },
    badgeClass: "bg-caramel-400/25 text-cream-50 border-caramel-400/60",
    cardGradient: "from-terracotta-900 via-caramel-600 to-caramel-500",
  },
  royal: {
    label: { bn: "রয়্যাল মেম্বার", en: "Royal Member" },
    badgeClass: "bg-amber-300/25 text-amber-100 border-amber-300/60",
    cardGradient: "from-stone-900 via-terracotta-900 to-caramel-600",
  },
};

const ORDER_STATUS_CONFIG: Record<
  OrderStatus,
  { label: { bn: string; en: string }; badgeClass: string; icon: React.ReactNode }
> = {
  pending: {
    label: { bn: "অপেক্ষমাণ", en: "Pending" },
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
    icon: <Clock className="w-3.5 h-3.5" />,
  },
  confirmed: {
    label: { bn: "নিশ্চিত", en: "Confirmed" },
    badgeClass: "bg-blue-50 text-blue-800 border-blue-200",
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
  },
  preparing: {
    label: { bn: "প্রস্তুত হচ্ছে", en: "Preparing" },
    badgeClass: "bg-purple-50 text-purple-800 border-purple-200",
    icon: <Sparkles className="w-3.5 h-3.5" />,
  },
  out_for_delivery: {
    label: { bn: "ডেলিভারির পথে", en: "Out for Delivery" },
    badgeClass: "bg-indigo-50 text-indigo-800 border-indigo-200",
    icon: <Truck className="w-3.5 h-3.5" />,
  },
  delivered: {
    label: { bn: "ডেলিভারি সম্পন্ন", en: "Delivered" },
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
  },
  cancelled: {
    label: { bn: "বাতিল", en: "Cancelled" },
    badgeClass: "bg-rose-50 text-rose-800 border-rose-200",
    icon: <XCircle className="w-3.5 h-3.5" />,
  },
};

const PAYMENT_METHOD_LABELS: Record<PaymentMethod, { bn: string; en: string }> = {
  cod: { bn: "ক্যাশ অন ডেলিভারি", en: "Cash on Delivery" },
  bkash: { bn: "বিকাশ পেমেন্ট", en: "bKash Payment" },
  nagad: { bn: "নগদ পেমেন্ট", en: "Nagad Payment" },
  sslcommerz: { bn: "কার্ড / SSLCommerz", en: "Card / SSLCommerz" },
};

export default function MembershipPage() {
  const { lang, tr, formatPrice, user, loadingAuth, setUser, logout } = useStore();

  // Auth tab & form state
  const [authTab, setAuthTab] = useState<"login" | "register">("login");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regAddress, setRegAddress] = useState("");
  const [regPassword, setRegPassword] = useState("");

  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState("");

  // Profile edit state
  const [profileName, setProfileName] = useState("");
  const [profilePhone, setProfilePhone] = useState("");
  const [profileAddress, setProfileAddress] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Order history state
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [ordersError, setOrdersError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const oauthError = params.get("oauth_error");
    if (oauthError === "not_configured") {
      setAuthError(
        tr({
          bn: "Google OAuth এখনো .env.local ফাইলে কনফিগার করা হয়নি। GOOGLE_CLIENT_ID ও GOOGLE_CLIENT_SECRET যোগ করুন।",
          en: "Google OAuth is not configured yet in .env.local. Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.",
        })
      );
    } else if (oauthError) {
      setAuthError(
        tr({
          bn: "Google OAuth লগইন সম্পন্ন হয়নি। অনুগ্রহ করে আবার চেষ্টা করুন।",
          en: "Google OAuth sign-in failed. Please try again.",
        })
      );
    }
  }, [tr]);

  useEffect(() => {
    if (user) {
      setProfileName(user.name || "");
      setProfilePhone(user.phone || "");
      setProfileAddress(user.address || "");
    }
  }, [user]);

  const fetchOrders = useCallback(async () => {
    if (!user) return;
    setLoadingOrders(true);
    setOrdersError("");
    try {
      const res = await fetch("/api/orders", { cache: "no-store" });
      if (!res.ok) {
        throw new Error("Failed to load orders");
      }
      const data = await res.json();
      const list: Order[] = Array.isArray(data.orders) ? data.orders : [];
      const sorted = [...list].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      setOrders(sorted);
    } catch {
      setOrdersError(
        tr({
          bn: "অর্ডার ইতিহাস লোড করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।",
          en: "Could not load order history. Please try again.",
        })
      );
    } finally {
      setLoadingOrders(false);
    }
  }, [user, tr]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const oauthError = params.get("oauth_error");
    if (oauthError === "not_configured") {
      setAuthError(
        tr({
          bn: "Google OAuth এখনো .env.local ফাইলে কনফিগার করা হয়নি। GOOGLE_CLIENT_ID ও GOOGLE_CLIENT_SECRET যোগ করুন।",
          en: "Google OAuth is not configured yet in .env.local. Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.",
        })
      );
    } else if (oauthError) {
      setAuthError(
        tr({
          bn: "Google OAuth লগইন সম্পন্ন হয়নি। অনুগ্রহ করে আবার চেষ্টা করুন।",
          en: "Google OAuth sign-in failed. Please try again.",
        })
      );
    }
  }, [tr]);

  useEffect(() => {
    if (user) {
      fetchOrders();
    } else {
      setOrders([]);
    }
  }, [user, fetchOrders]);

  const performLogin = async (email: string, password: string) => {
    setAuthError("");
    setAuthSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(
          data.error ||
            tr({
              bn: "ইমেইল বা পাসওয়ার্ড সঠিক নয়।",
              en: "Invalid email or password.",
            })
        );
        return;
      }
      if (data.user) {
        setUser(data.user);
      }
    } catch {
      setAuthError(
        tr({
          bn: "সার্ভারের সাথে সংযোগ করা যায়নি।",
          en: "Could not connect to server.",
        })
      );
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await performLogin(loginEmail, loginPassword);
  };

  const handleQuickDemoLogin = async (email: string, password: string) => {
    setAuthTab("login");
    setLoginEmail(email);
    setLoginPassword(password);
    await performLogin(email, password);
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthSubmitting(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: regName,
          email: regEmail,
          phone: regPhone,
          address: regAddress,
          password: regPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(
          data.error ||
            tr({
              bn: "রেজিস্ট্রেশন সম্পন্ন করা যায়নি। অনুগ্রহ করে তথ্য যাচাই করুন।",
              en: "Registration failed. Please verify your details.",
            })
        );
        return;
      }
      if (data.user) {
        setUser(data.user);
      }
    } catch {
      setAuthError(
        tr({
          bn: "সার্ভারের সাথে সংযোগ করা যায়নি।",
          en: "Could not connect to server.",
        })
      );
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileMessage(null);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: profileName,
          phone: profilePhone,
          address: profileAddress,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setProfileMessage({
          type: "error",
          text:
            data.error ||
            tr({
              bn: "তথ্য সংরক্ষণ করা যায়নি।",
              en: "Failed to save profile changes.",
            }),
        });
        return;
      }
      if (data.user) {
        setUser(data.user);
      }
      setProfileMessage({
        type: "success",
        text: tr({
          bn: "আপনার প্রোফাইল ও ঠিকানা সফলভাবে আপডেট হয়েছে।",
          en: "Your profile and delivery address have been updated.",
        }),
      });
    } catch {
      setProfileMessage({
        type: "error",
        text: tr({
          bn: "নেটওয়ার্ক ত্রুটি হয়েছে।",
          en: "Network error occurred.",
        }),
      });
    } finally {
      setProfileSaving(false);
    }
  };

  const formatNum = (val: number) =>
    lang === "bn" ? toBengaliNumber(val) : String(val);

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString(lang === "bn" ? "bn-BD" : "en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return iso;
    }
  };

  if (loadingAuth) {
    return (
      <div className="min-h-[70vh] bg-cream-50 py-14 px-4">
        <div className="max-w-5xl mx-auto space-y-6 animate-pulse">
          <div className="h-10 w-64 bg-cream-200 rounded-xl" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="h-80 bg-cream-200 rounded-3xl" />
            <div className="h-80 bg-cream-100 border border-cream-200 rounded-3xl" />
          </div>
        </div>
      </div>
    );
  }

  // Logged-Out View: Login / Register + Member Benefits + Quick Demo Login
  if (!user) {
    return (
      <div className="min-h-screen bg-cream-50 py-10 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cream-200 text-terracotta-800 text-xs font-semibold mb-3">
              <Crown className="w-3.5 h-3.5 text-caramel-600" />
              <span>
                {tr({
                  bn: "দই ঘর মেম্বারশিপ ক্লাব",
                  en: "DOI GHOR Membership Club",
                })}
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-terracotta-900">
              {tr({
                bn: "মেম্বার একাউন্ট ও বিশেষ সুবিধা",
                en: "Member Account & Exclusive Perks",
              })}
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-terracotta-700">
              {tr({
                bn: "লগইন বা নতুন মেম্বার হিসেবে যোগ দিয়ে প্রতিটি অর্ডারে পান তাৎক্ষণিক ডিসকাউন্ট এবং লয়্যালটি পয়েন্ট।",
                en: "Sign in or join our membership club to enjoy instant discounts and loyalty points on every fresh Doi order.",
              })}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Auth Card */}
            <div className="lg:col-span-7 bg-white rounded-3xl border border-cream-300 shadow-sm p-6 sm:p-8">
              {/* Tabs */}
              <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-cream-100 border border-cream-200 mb-6">
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab("login");
                    setAuthError("");
                  }}
                  className={`py-2.5 px-4 rounded-xl text-sm font-semibold transition ${
                    authTab === "login"
                      ? "bg-terracotta-700 text-cream-50 shadow-sm"
                      : "text-terracotta-800 hover:bg-cream-200/60"
                  }`}
                >
                  {tr({ bn: "মেম্বার লগইন", en: "Member Login" })}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab("register");
                    setAuthError("");
                  }}
                  className={`py-2.5 px-4 rounded-xl text-sm font-semibold transition ${
                    authTab === "register"
                      ? "bg-terracotta-700 text-cream-50 shadow-sm"
                      : "text-terracotta-800 hover:bg-cream-200/60"
                  }`}
                >
                  {tr({ bn: "নতুন মেম্বার হন", en: "Join Membership" })}
                </button>
              </div>

              {authError && (
                <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-2.5">
                  <XCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              {authTab === "login" ? (
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-terracotta-800 mb-1.5">
                      {tr({ bn: "ইমেইল ঠিকানা", en: "Email Address" })}
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-terracotta-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder="member@doighor.com"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-terracotta-900 focus:outline-none focus:ring-2 focus:ring-caramel-400 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-terracotta-800 mb-1.5">
                      {tr({ bn: "পাসওয়ার্ড", en: "Password" })}
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-terracotta-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        required
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-terracotta-900 focus:outline-none focus:ring-2 focus:ring-caramel-400 text-sm"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={authSubmitting}
                    className="w-full py-3 rounded-xl bg-terracotta-700 hover:bg-terracotta-800 disabled:opacity-60 text-cream-50 font-semibold text-sm transition shadow-sm"
                  >
                    {authSubmitting
                      ? tr({ bn: "লগইন হচ্ছে...", en: "Signing in..." })
                      : tr({ bn: "লগইন করুন", en: "Sign In" })}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleRegisterSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-terracotta-800 mb-1.5">
                        {tr({ bn: "আপনার নাম", en: "Full Name" })}
                      </label>
                      <div className="relative">
                        <UserIcon className="w-4 h-4 text-terracotta-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          required
                          value={regName}
                          onChange={(e) => setRegName(e.target.value)}
                          placeholder={tr({ bn: "যেমন: রাহাত আহমেদ", en: "e.g., Rahat Ahmed" })}
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-terracotta-900 focus:outline-none focus:ring-2 focus:ring-caramel-400 text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-terracotta-800 mb-1.5">
                        {tr({ bn: "মোবাইল নম্বর", en: "Phone Number" })}
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-terracotta-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="tel"
                          required
                          value={regPhone}
                          onChange={(e) => setRegPhone(e.target.value)}
                          placeholder="017XXXXXXXX"
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-terracotta-900 focus:outline-none focus:ring-2 focus:ring-caramel-400 text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-terracotta-800 mb-1.5">
                      {tr({ bn: "ইমেইল ঠিকানা", en: "Email Address" })}
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-terracotta-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-terracotta-900 focus:outline-none focus:ring-2 focus:ring-caramel-400 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-terracotta-800 mb-1.5">
                      {tr({ bn: "ডেলিভারি ঠিকানা", en: "Delivery Address" })}
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-terracotta-500 absolute left-3.5 top-3" />
                      <textarea
                        rows={2}
                        required
                        value={regAddress}
                        onChange={(e) => setRegAddress(e.target.value)}
                        placeholder={tr({
                          bn: "বাসা, রোড, এলাকা (যেমন: ধানমন্ডি, ঢাকা)",
                          en: "House, Road, Area (e.g., Dhanmondi, Dhaka)",
                        })}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-terracotta-900 focus:outline-none focus:ring-2 focus:ring-caramel-400 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-terracotta-800 mb-1.5">
                      {tr({ bn: "পাসওয়ার্ড", en: "Password" })}
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-terracotta-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder={tr({
                          bn: "কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড",
                          en: "Minimum 6 characters",
                        })}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-terracotta-900 focus:outline-none focus:ring-2 focus:ring-caramel-400 text-sm"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={authSubmitting}
                    className="w-full py-3 rounded-xl bg-terracotta-700 hover:bg-terracotta-800 disabled:opacity-60 text-cream-50 font-semibold text-sm transition shadow-sm"
                  >
                    {authSubmitting
                      ? tr({ bn: "একাউন্ট তৈরি হচ্ছে...", en: "Creating Account..." })
                      : tr({
                          bn: "মেম্বার হিসেবে যোগ দিন (১০% ছাড়)",
                          en: "Join Membership (Get 10% Off)",
                        })}
                  </button>
                </form>
              )}

              {/* Google OAuth & 1-Click Demo Quick Login Section */}
              <div className="mt-7 pt-6 border-t border-cream-200 space-y-5">
                <GoogleSignInButton nextPath="/membership" />

                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-terracotta-700 uppercase tracking-wider mb-3">
                    <KeyRound className="w-3.5 h-3.5 text-caramel-600" />
                    <span>
                      {tr({
                        bn: "টেস্টিংয়ের জন্য ১-ক্লিক ডেমো লগইন",
                        en: "1-Click Demo Login for Testing",
                      })}
                    </span>
                  </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    disabled={authSubmitting}
                    onClick={() => handleQuickDemoLogin("member@doighor.com", "member123")}
                    className="flex flex-col items-start p-3 rounded-xl bg-cream-100 hover:bg-cream-200 border border-cream-300 text-left transition disabled:opacity-60"
                  >
                    <span className="text-xs font-bold text-terracotta-900">
                      {tr({ bn: "ডেমো মেম্বার", en: "Demo Member" })}
                    </span>
                    <span className="text-[11px] text-terracotta-700 mt-0.5">
                      member@doighor.com / member123
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={authSubmitting}
                    onClick={() => handleQuickDemoLogin("admin@doighor.com", "admin123")}
                    className="flex flex-col items-start p-3 rounded-xl bg-cream-100 hover:bg-cream-200 border border-cream-300 text-left transition disabled:opacity-60"
                  >
                    <span className="text-xs font-bold text-terracotta-900">
                      {tr({ bn: "ডেমো শপ অ্যাডমিন", en: "Demo Shop Admin" })}
                    </span>
                    <span className="text-[11px] text-terracotta-700 mt-0.5">
                      admin@doighor.com / admin123
                    </span>
                  </button>
                </div>
                </div>
              </div>
            </div>

            {/* Right: Sleek Member Benefits Side Panel */}
            <div className="lg:col-span-5 rounded-3xl bg-gradient-to-br from-terracotta-900 via-terracotta-800 to-caramel-600 text-cream-50 p-6 sm:p-8 shadow-lg">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-cream-100 text-xs font-semibold mb-4">
                <Sparkles className="w-3.5 h-3.5 text-caramel-400" />
                <span>
                  {tr({
                    bn: "মেম্বারশিপ প্রিভিলেজ",
                    en: "Membership Privileges",
                  })}
                </span>
              </div>
              <h2 className="text-2xl font-bold mb-2">
                {tr({
                  bn: "দই ঘর পরিবারের সদস্য হোন",
                  en: "Why Join DOI GHOR?",
                })}
              </h2>
              <p className="text-cream-200 text-sm mb-6">
                {tr({
                  bn: "নিয়মিত দই প্রেমীদের জন্য আমাদের বিশেষ প্রিমিয়াম মেম্বারশিপ প্রোগ্রাম।",
                  en: "Designed for authentic artisanal curd lovers with rewards from day one.",
                })}
              </p>

              <div className="space-y-4">
                <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/10 border border-white/10">
                  <div className="p-2 rounded-xl bg-caramel-400/25 text-cream-50 shrink-0">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm">
                      {tr({
                        bn: "সকল দই অর্ডারে ১০%–১৫% স্বয়ংক্রিয় ছাড়",
                        en: "Automatic 10%–15% Discount on All Orders",
                      })}
                    </h3>
                    <p className="text-xs text-cream-200 mt-0.5">
                      {tr({
                        bn: "ক্লাসিক মেম্বার ১০%, গোল্ড ১২% এবং রয়্যাল মেম্বার ১৫% ছাড় পাবেন।",
                        en: "Classic gets 10%, Gold gets 12%, and Royal gets 15% off automatically at checkout.",
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/10 border border-white/10">
                  <div className="p-2 rounded-xl bg-caramel-400/25 text-cream-50 shrink-0">
                    <Gift className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm">
                      {tr({
                        bn: "৫০ ওয়েলকাম লয়্যালটি পয়েন্ট",
                        en: "50 Welcome Loyalty Points",
                      })}
                    </h3>
                    <p className="text-xs text-cream-200 mt-0.5">
                      {tr({
                        bn: "রেজিস্ট্রেশনের সাথেই ৫০ পয়েন্ট এবং প্রতিটি অর্ডারে আরও পয়েন্ট জমা হবে।",
                        en: "Receive 50 points upon joining and earn extra points with every purchase.",
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/10 border border-white/10">
                  <div className="p-2 rounded-xl bg-caramel-400/25 text-cream-50 shrink-0">
                    <Package className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm">
                      {tr({
                        bn: "লাইভ অর্ডার ট্র্যাকিং",
                        en: "Real-Time Order Tracking",
                      })}
                    </h3>
                    <p className="text-xs text-cream-200 mt-0.5">
                      {tr({
                        bn: "প্রস্তুতি থেকে ডেলিভারি পর্যন্ত প্রতিটি ধাপ সহজেই দেখুন।",
                        en: "Follow every stage from preparation to doorstep delivery in one place.",
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/10 border border-white/10">
                  <div className="p-2 rounded-xl bg-caramel-400/25 text-cream-50 shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm">
                      {tr({
                        bn: "দ্রুত চেকআউট সুবিধা",
                        en: "1-Tap Fast Checkout",
                      })}
                    </h3>
                    <p className="text-xs text-cream-200 mt-0.5">
                      {tr({
                        bn: "সংরক্ষিত ঠিকানা ও ফোন নম্বর দিয়ে মাত্র কয়েক সেকেন্ডে অর্ডার করুন।",
                        en: "Pre-filled name, phone, and address for effortless ordering anytime.",
                      })}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Logged-In View
  const tierInfo = TIER_CONFIG[user.membershipTier] || TIER_CONFIG.classic;

  return (
    <div className="min-h-screen bg-cream-50 py-10 sm:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-terracotta-900">
              {tr({
                bn: `স্বাগতম, ${user.name}`,
                en: `Welcome back, ${user.name}`,
              })}
            </h1>
            <p className="text-sm text-terracotta-700 mt-1">
              {tr({
                bn: "আপনার মেম্বারশিপ কার্ড, প্রোফাইল ও অর্ডার ইতিহাস এখানে দেখুন।",
                en: "Manage your membership perks, delivery details, and order history.",
              })}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {user.role === "admin" && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-caramel-500 hover:bg-caramel-600 text-cream-50 text-sm font-semibold transition shadow-sm"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{tr({ bn: "অ্যাডমিন ড্যাশবোর্ড", en: "Admin Dashboard" })}</span>
              </Link>
            )}
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-cream-100 border border-cream-300 text-terracotta-800 text-sm font-semibold transition"
            >
              <LogOut className="w-4 h-4" />
              <span>{tr({ bn: "লগআউট", en: "Logout" })}</span>
            </button>
          </div>
        </div>

        {/* Visual DOI GHOR Membership Card + Profile Edit */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Membership Card */}
          <div className="lg:col-span-5">
            <div
              className={`rounded-3xl bg-gradient-to-br ${tierInfo.cardGradient} text-cream-50 p-6 sm:p-7 shadow-xl relative overflow-hidden`}
            >
              <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-white/10 blur-2xl pointer-events-none" />
              <div className="relative z-10">
                <div className="flex items-center justify-between gap-2 mb-6">
                  <div>
                    <p className="text-xs uppercase tracking-widest text-cream-200 font-semibold">
                      DOI GHOR • দই ঘর
                    </p>
                    <p className="text-xs text-cream-200/80 mt-0.5">
                      {tr({ bn: "অফিশিয়াল মেম্বারশিপ কার্ড", en: "Official Membership Card" })}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${tierInfo.badgeClass}`}
                  >
                    <Crown className="w-3.5 h-3.5" />
                    {tr(tierInfo.label)}
                  </span>
                </div>

                <div className="mb-6">
                  <p className="text-xs text-cream-200/80">
                    {tr({ bn: "কার্ডধারীর নাম", en: "Member Name" })}
                  </p>
                  <h2 className="text-2xl font-bold tracking-tight mt-0.5">{user.name}</h2>
                  <p className="text-xs text-cream-200 mt-1">{user.email}</p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/15">
                  <div className="rounded-2xl bg-white/10 p-3.5">
                    <p className="text-[11px] text-cream-200 uppercase tracking-wide">
                      {tr({ bn: "সক্রিয় ছাড়", en: "Active Discount" })}
                    </p>
                    <p className="text-xl font-bold mt-1">
                      {lang === "bn"
                        ? `${toBengaliNumber(user.discountPercent)}% ছাড়`
                        : `${user.discountPercent}% OFF`}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/10 p-3.5">
                    <p className="text-[11px] text-cream-200 uppercase tracking-wide">
                      {tr({ bn: "লয়্যালটি পয়েন্ট", en: "Loyalty Points" })}
                    </p>
                    <p className="text-xl font-bold mt-1">
                      {formatNum(user.loyaltyPoints)}{" "}
                      <span className="text-xs font-normal text-cream-200">
                        {tr({ bn: "পয়েন্ট", en: "pts" })}
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-2xl bg-cream-100 border border-cream-300 p-4 flex items-center justify-between gap-3">
              <div className="text-xs text-terracotta-800">
                {tr({
                  bn: "চেকআউটে আপনার মেম্বার ডিসকাউন্ট স্বয়ংক্রিয়ভাবে প্রযোজ্য হবে।",
                  en: "Your member discount applies automatically at checkout.",
                })}
              </div>
              <Link
                href="/"
                className="inline-flex items-center gap-1 text-xs font-bold text-terracotta-700 hover:text-terracotta-900 shrink-0"
              >
                <span>{tr({ bn: "দই অর্ডার করুন", en: "Shop Doi" })}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Editable Profile & Delivery Address Form */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-cream-300 p-6 sm:p-8 shadow-sm">
            <h2 className="text-lg font-bold text-terracotta-900 mb-1">
              {tr({
                bn: "প্রোফাইল ও ডিফল্ট ডেলিভারি ঠিকানা",
                en: "Profile & Default Delivery Address",
              })}
            </h2>
            <p className="text-xs text-terracotta-700 mb-5">
              {tr({
                bn: "দ্রুত চেকআউটের জন্য আপনার তথ্য হালনাগাদ রাখুন।",
                en: "Keep your contact and delivery address updated for faster checkout.",
              })}
            </p>

            {profileMessage && (
              <div
                className={`mb-5 p-3.5 rounded-xl text-sm border flex items-center gap-2.5 ${
                  profileMessage.type === "success"
                    ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                    : "bg-rose-50 border-rose-200 text-rose-800"
                }`}
              >
                {profileMessage.type === "success" ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{profileMessage.text}</span>
              </div>
            )}

            <form onSubmit={handleProfileSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-terracotta-800 mb-1.5">
                    {tr({ bn: "নাম", en: "Full Name" })}
                  </label>
                  <input
                    type="text"
                    required
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-terracotta-900 focus:outline-none focus:ring-2 focus:ring-caramel-400 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-terracotta-800 mb-1.5">
                    {tr({ bn: "ফোন নম্বর", en: "Phone Number" })}
                  </label>
                  <input
                    type="tel"
                    required
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-terracotta-900 focus:outline-none focus:ring-2 focus:ring-caramel-400 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-terracotta-800 mb-1.5">
                  {tr({ bn: "ইমেইল (পরিবর্তনযোগ্য নয়)", en: "Email (Read-only)" })}
                </label>
                <input
                  type="email"
                  disabled
                  value={user.email}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream-100 border border-cream-200 text-terracotta-700 text-sm cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-terracotta-800 mb-1.5">
                  {tr({ bn: "ডিফল্ট ডেলিভারি ঠিকানা", en: "Default Delivery Address" })}
                </label>
                <textarea
                  rows={2}
                  value={profileAddress}
                  onChange={(e) => setProfileAddress(e.target.value)}
                  placeholder={tr({
                    bn: "আপনার সম্পূর্ণ ডেলিভারি ঠিকানা লিখুন...",
                    en: "Enter your full delivery address...",
                  })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-terracotta-900 focus:outline-none focus:ring-2 focus:ring-caramel-400 text-sm"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={profileSaving}
                  className="px-6 py-2.5 rounded-xl bg-terracotta-700 hover:bg-terracotta-800 disabled:opacity-60 text-cream-50 text-sm font-semibold transition shadow-sm"
                >
                  {profileSaving
                    ? tr({ bn: "সংরক্ষণ হচ্ছে...", en: "Saving..." })
                    : tr({ bn: "পরিবর্তন সংরক্ষণ করুন", en: "Save Changes" })}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* My Order History */}
        <div className="bg-white rounded-3xl border border-cream-300 p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="text-xl font-bold text-terracotta-900">
                {tr({ bn: "আমার অর্ডার ইতিহাস", en: "My Order History" })}
              </h2>
              <p className="text-xs text-terracotta-700 mt-0.5">
                {tr({
                  bn: "আপনার পূর্ববর্তী এবং চলমান সকল দই অর্ডারের তালিকা",
                  en: "Track your active and past artisanal Doi orders",
                })}
              </p>
            </div>
            <button
              type="button"
              onClick={fetchOrders}
              disabled={loadingOrders}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-cream-100 hover:bg-cream-200 border border-cream-300 text-terracotta-800 text-xs font-semibold transition self-start sm:self-auto"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingOrders ? "animate-spin" : ""}`} />
              <span>{tr({ bn: "রিফ্রেশ করুন", en: "Refresh" })}</span>
            </button>
          </div>

          {ordersError && (
            <div className="mb-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm">
              {ordersError}
            </div>
          )}

          {loadingOrders ? (
            <div className="space-y-4 animate-pulse">
              {[1, 2].map((i) => (
                <div key={i} className="h-28 rounded-2xl bg-cream-100 border border-cream-200" />
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="rounded-2xl bg-cream-50 border border-cream-200 p-10 text-center">
              <Package className="w-10 h-10 text-terracotta-500 mx-auto mb-3" />
              <h3 className="font-bold text-terracotta-900 mb-1">
                {tr({ bn: "এখনও কোনো অর্ডার নেই", en: "No Orders Yet" })}
              </h3>
              <p className="text-xs text-terracotta-700 mb-5">
                {tr({
                  bn: "খাঁটি মাটির হাঁড়ির দই স্বাদ নিতে আজই আপনার প্রথম অর্ডার দিন!",
                  en: "Place your first order today to taste freshly set clay-pot Doi!",
                })}
              </p>
              <Link
                href="/#products"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-terracotta-700 hover:bg-terracotta-800 text-cream-50 text-xs font-semibold transition"
              >
                <span>{tr({ bn: "দই সম্ভার দেখুন", en: "Browse Doi Collection" })}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const statusInfo =
                  ORDER_STATUS_CONFIG[order.orderStatus] || ORDER_STATUS_CONFIG.pending;
                const paymentLabel =
                  PAYMENT_METHOD_LABELS[order.paymentMethod] || PAYMENT_METHOD_LABELS.cod;

                return (
                  <div
                    key={order.id}
                    className="rounded-2xl bg-cream-50/70 border border-cream-300 p-4 sm:p-5 transition hover:border-caramel-400"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-cream-200">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-bold text-terracotta-900 text-sm">
                          #{order.orderNumber}
                        </span>
                        <span className="text-xs text-terracotta-700">
                          • {formatDate(order.createdAt)}
                        </span>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white border border-cream-300 text-terracotta-800">
                          {tr(paymentLabel)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${statusInfo.badgeClass}`}
                        >
                          {statusInfo.icon}
                          <span>{tr(statusInfo.label)}</span>
                        </span>
                      </div>
                    </div>

                    <div className="mt-3.5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-1.5">
                        {order.items.map((item, idx) => (
                          <div
                            key={`${item.productId}-${item.variantId}-${idx}`}
                            className="text-sm text-terracotta-900 flex items-center gap-2"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-caramel-500 shrink-0" />
                            <span className="font-medium">{tr(item.productName)}</span>
                            <span className="text-xs text-terracotta-700">
                              ({tr(item.variantLabel)}) × {formatNum(item.quantity)}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-cream-200">
                        <div className="text-xs text-terracotta-700">
                          {tr({ bn: "মোট পরিশোধ", en: "Total Paid" })}
                        </div>
                        <div className="text-lg font-bold text-terracotta-900">
                          {formatPrice(order.total)}
                        </div>
                        {order.pointsEarned > 0 && (
                          <div className="text-[11px] font-medium text-emerald-700">
                            +{formatNum(order.pointsEarned)}{" "}
                            {tr({ bn: "পয়েন্ট অর্জিত", en: "pts earned" })}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
