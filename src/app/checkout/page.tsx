"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Banknote,
  CheckCircle2,
  CreditCard,
  Info,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Tag,
  Truck,
  User as UserIcon,
  Wallet,
  XCircle,
} from "lucide-react";
import { useStore, toBengaliNumber } from "@/context/StoreContext";
import { Order, PaymentMethod, PaymentStatus } from "@/types";

const DELIVERY_FEES = {
  inside_dhaka: 60,
  outside_dhaka: 120,
} as const;

const PAYMENT_STATUS_LABELS: Record<PaymentStatus, { bn: string; en: string }> = {
  pending: { bn: "ক্যাশ অন ডেলিভারি (বাকি)", en: "Pending (Cash on Delivery)" },
  demo_authorized: { bn: "ডেমো গেটওয়ে অনুমোদিত", en: "Demo Gateway Authorized" },
  paid: { bn: "পরিশোধিত", en: "Paid" },
};

const PAYMENT_METHOD_NAMES: Record<PaymentMethod, { bn: string; en: string }> = {
  cod: { bn: "ক্যাশ অন ডেলিভারি", en: "Cash on Delivery" },
  bkash: { bn: "বিকাশ অনলাইন পেমেন্ট", en: "bKash Online Payment" },
  nagad: { bn: "নগদ অনলাইন পেমেন্ট", en: "Nagad Online Payment" },
  sslcommerz: { bn: "কার্ড / SSLCommerz", en: "Card / Mobile Banking (SSLCommerz)" },
};

export default function CheckoutPage() {
  const {
    lang,
    tr,
    formatPrice,
    cart,
    cartSubtotal,
    clearCart,
    refreshProducts,
    user,
    setUser,
  } = useStore();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryArea, setDeliveryArea] = useState<"inside_dhaka" | "outside_dhaka">(
    "inside_dhaka"
  );
  const [deliveryNote, setDeliveryNote] = useState("");

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [demoWalletPhone, setDemoWalletPhone] = useState("01711-000000");
  const [demoSslChannel, setDemoSslChannel] = useState<"card" | "rocket" | "upay">("card");

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  // Pre-fill customer fields from logged-in user without overwriting edits
  useEffect(() => {
    if (!user) return;
    setCustomerName((prev) => prev || user.name || "");
    setCustomerPhone((prev) => prev || user.phone || "");
    setCustomerEmail((prev) => prev || user.email || "");
    setDeliveryAddress((prev) => prev || user.address || "");
  }, [user]);

  const memberDiscount = user
    ? Math.round((cartSubtotal * user.discountPercent) / 100)
    : 0;
  const deliveryFee = DELIVERY_FEES[deliveryArea];
  const grandTotal = Math.max(0, cartSubtotal - memberDiscount) + deliveryFee;
  const estimatedPoints = user ? Math.max(5, Math.floor(grandTotal / 100) * 5) : 0;

  const formatNum = (num: number) =>
    lang === "bn" ? toBengaliNumber(num) : String(num);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0 || submitting) return;

    setSubmitError("");
    setSubmitting(true);

    let paymentReference: string | undefined;
    if (paymentMethod === "bkash") {
      paymentReference = `DEMO-BKASH-${demoWalletPhone.replace(/\D/g, "") || "SANDBOX"}`;
    } else if (paymentMethod === "nagad") {
      paymentReference = `DEMO-NAGAD-${demoWalletPhone.replace(/\D/g, "") || "SANDBOX"}`;
    } else if (paymentMethod === "sslcommerz") {
      paymentReference = `DEMO-SSL-${demoSslChannel.toUpperCase()}`;
    }

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          customerEmail: customerEmail.trim() || undefined,
          deliveryAddress: deliveryAddress.trim(),
          deliveryArea,
          deliveryNote: deliveryNote.trim() || undefined,
          items: cart,
          paymentMethod,
          paymentReference,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setSubmitError(
          data.error ||
            tr({
              bn: "অর্ডার সম্পন্ন করা যায়নি। অনুগ্রহ করে তথ্য যাচাই করে আবার চেষ্টা করুন।",
              en: "Could not complete order. Please check your details and try again.",
            })
        );
        return;
      }

      const createdOrder: Order = data.order || data;
      setConfirmedOrder(createdOrder);
      clearCart();

      // Refresh product stock & user loyalty points in parallel
      await Promise.all([
        refreshProducts(),
        (async () => {
          try {
            const meRes = await fetch("/api/auth/me", { cache: "no-store" });
            if (meRes.ok) {
              const meData = await meRes.json();
              setUser(meData.user || null);
            }
          } catch {
            // ignore auth refresh failure
          }
        })(),
      ]);
    } catch {
      setSubmitError(
        tr({
          bn: "নেটওয়ার্ক সমস্যার কারণে অর্ডার পাঠানো যায়নি।",
          en: "Network error while placing order. Please try again.",
        })
      );
    } finally {
      setSubmitting(false);
    }
  };

  // 1. Celebratory Order Confirmed Receipt
  if (confirmedOrder) {
    const paymentStatusText =
      PAYMENT_STATUS_LABELS[confirmedOrder.paymentStatus] ||
      PAYMENT_STATUS_LABELS.pending;
    const paymentMethodText =
      PAYMENT_METHOD_NAMES[confirmedOrder.paymentMethod] || PAYMENT_METHOD_NAMES.cod;

    return (
      <div className="min-h-screen bg-cream-50 py-12 sm:py-16 px-4">
        <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-cream-300 shadow-lg p-6 sm:p-10 text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-100 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cream-200 text-terracotta-800 text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5 text-caramel-600" />
            <span>
              {tr({
                bn: "অভিনন্দন! অর্ডার সফলভাবে গৃহীত হয়েছে",
                en: "Congratulations! Order Confirmed",
              })}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-terracotta-900">
            {tr({
              bn: "আপনার তাজা দইয়ের অর্ডার নিশ্চিত হয়েছে!",
              en: "Your Fresh Doi Order Is Confirmed!",
            })}
          </h1>
          <p className="text-sm text-terracotta-700 mt-2">
            {tr({
              bn: `ধন্যবাদ, ${confirmedOrder.customerName}! আমরা যত্নসহকারে আপনার মাটির হাঁড়ির দই প্রস্তুত করছি।`,
              en: `Thank you, ${confirmedOrder.customerName}! We are preparing your artisanal clay-pot Doi with care.`,
            })}
          </p>

          {/* Receipt Card */}
          <div className="mt-7 rounded-2xl bg-cream-50 border border-cream-300 p-5 text-left space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-cream-200">
              <div>
                <p className="text-xs text-terracotta-700">
                  {tr({ bn: "অর্ডার নম্বর", en: "Order Number" })}
                </p>
                <p className="text-lg font-bold text-terracotta-900">
                  #{confirmedOrder.orderNumber}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {tr(paymentStatusText)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs text-terracotta-700">
                  {tr({ bn: "পেমেন্ট মাধ্যম", en: "Payment Method" })}
                </p>
                <p className="font-semibold text-terracotta-900">
                  {tr(paymentMethodText)}
                </p>
              </div>
              <div>
                <p className="text-xs text-terracotta-700">
                  {tr({ bn: "মোট বিল", en: "Total Amount" })}
                </p>
                <p className="font-bold text-terracotta-900 text-base">
                  {formatPrice(confirmedOrder.total)}
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs text-terracotta-700">
                  {tr({ bn: "ডেলিভারি ঠিকানা", en: "Delivery Address" })}
                </p>
                <p className="font-medium text-terracotta-900">
                  {confirmedOrder.deliveryAddress} ({confirmedOrder.customerPhone})
                </p>
              </div>
            </div>

            {confirmedOrder.pointsEarned > 0 && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-2.5 flex items-center justify-between text-xs font-semibold text-amber-900">
                <span className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-caramel-600" />
                  {tr({
                    bn: "এই অর্ডারে অর্জিত লয়্যালটি পয়েন্ট",
                    en: "Loyalty Points Earned on This Order",
                  })}
                </span>
                <span className="text-sm font-bold">
                  +{formatNum(confirmedOrder.pointsEarned)}{" "}
                  {tr({ bn: "পয়েন্ট", en: "pts" })}
                </span>
              </div>
            )}
          </div>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/membership"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-terracotta-700 hover:bg-terracotta-800 text-cream-50 text-sm font-semibold transition shadow-sm"
            >
              <span>
                {tr({
                  bn: "মেম্বারশিপ পেজে অর্ডার ট্র্যাক করুন",
                  en: "Track Order in Membership",
                })}
              </span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-cream-100 hover:bg-cream-200 border border-cream-300 text-terracotta-900 text-sm font-semibold transition"
            >
              <span>{tr({ bn: "আরও দই দেখুন", en: "Continue Shopping" })}</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 2. Empty Cart State
  if (cart.length === 0) {
    return (
      <div className="min-h-[75vh] bg-cream-50 flex items-center justify-center px-4 py-14">
        <div className="max-w-md w-full bg-white rounded-3xl border border-cream-300 p-8 sm:p-10 text-center shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-cream-100 border border-cream-300 text-terracotta-600 flex items-center justify-center mx-auto mb-5">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-terracotta-900 mb-2">
            {tr({ bn: "আপনার ঝুড়ি খালি!", en: "Your Cart Is Empty" })}
          </h1>
          <p className="text-sm text-terracotta-700 mb-6">
            {tr({
              bn: "চেকআউট করতে প্রথমে আমাদের দই সম্ভার থেকে আপনার পছন্দের দই ঝুড়িতে যোগ করুন।",
              en: "Add your favorite freshly set Doi to your cart before proceeding to checkout.",
            })}
          </p>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-terracotta-700 hover:bg-terracotta-800 text-cream-50 text-sm font-semibold transition shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{tr({ bn: "দই সম্ভারে ফিরে যান", en: "Back to Doi Collection" })}</span>
          </Link>
        </div>
      </div>
    );
  }

  // 3. Checkout Form & Payment Page
  return (
    <div className="min-h-screen bg-cream-50 py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <Link
              href="/#products"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-terracotta-700 hover:text-terracotta-900 mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{tr({ bn: "দই সম্ভারে ফিরুন", en: "Back to Shop" })}</span>
            </Link>
            <h1 className="text-2xl sm:text-3xl font-bold text-terracotta-900">
              {tr({ bn: "চেকআউট ও পেমেন্ট", en: "Checkout & Payment" })}
            </h1>
          </div>
        </div>

        {/* Guest Member Discount Prompt Banner */}
        {!user && (
          <div className="mb-8 rounded-2xl bg-gradient-to-r from-cream-200 via-cream-100 to-cream-200 border border-caramel-400/60 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3">
              <div className="p-2.5 rounded-xl bg-terracotta-700 text-cream-50 shrink-0">
                <Tag className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-terracotta-900">
                  {tr({
                    bn: "মেম্বার হয়ে সাথে সাথে ১০% ছাড় পান!",
                    en: "Log in or join as a Member to save 10% immediately!",
                  })}
                </h2>
                <p className="text-xs text-terracotta-800 mt-0.5">
                  {tr({
                    bn: "অথবা অতিথি (Guest) হিসেবেও সরাসরি নিচের ফর্ম পূরণ করে অর্ডার সম্পন্ন করতে পারেন।",
                    en: "Or continue seamlessly as a guest by filling in your delivery details below.",
                  })}
                </p>
              </div>
            </div>
            <Link
              href="/membership"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-terracotta-700 hover:bg-terracotta-800 text-cream-50 text-xs font-semibold transition shrink-0"
            >
              <span>{tr({ bn: "লগইন / মেম্বার হন", en: "Login / Save 10%" })}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Customer Details, Delivery Area, Payment Method */}
          <div className="lg:col-span-7 space-y-6">
            {submitError && (
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-2.5">
                <XCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{submitError}</span>
              </div>
            )}

            {/* Customer & Delivery Address */}
            <div className="bg-white rounded-3xl border border-cream-300 p-6 sm:p-7 shadow-sm space-y-4">
              <h2 className="text-lg font-bold text-terracotta-900 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-terracotta-600" />
                <span>
                  {tr({ bn: "ডেলিভারি তথ্য", en: "Delivery Information" })}
                </span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-terracotta-800 mb-1.5">
                    {tr({ bn: "গ্রাহকের নাম *", en: "Full Name *" })}
                  </label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-terracotta-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder={tr({ bn: "আপনার নাম লিখুন", en: "Enter your full name" })}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-terracotta-900 focus:outline-none focus:ring-2 focus:ring-caramel-400 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-terracotta-800 mb-1.5">
                    {tr({ bn: "মোবাইল নম্বর *", en: "Phone Number *" })}
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-terracotta-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="017XXXXXXXX"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-terracotta-900 focus:outline-none focus:ring-2 focus:ring-caramel-400 text-sm"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-terracotta-800 mb-1.5">
                  {tr({ bn: "ইমেইল (ঐচ্ছিক)", en: "Email Address (Optional)" })}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-terracotta-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-terracotta-900 focus:outline-none focus:ring-2 focus:ring-caramel-400 text-sm"
                  />
                </div>
              </div>

              {/* Delivery Area Selector */}
              <div>
                <label className="block text-xs font-semibold text-terracotta-800 mb-2">
                  {tr({ bn: "ডেলিভারি এলাকা *", en: "Delivery Area *" })}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setDeliveryArea("inside_dhaka")}
                    className={`p-3.5 rounded-2xl border text-left transition flex items-center justify-between ${
                      deliveryArea === "inside_dhaka"
                        ? "bg-cream-100 border-terracotta-700 ring-2 ring-terracotta-700/20"
                        : "bg-cream-50 border-cream-300 hover:border-caramel-400"
                    }`}
                  >
                    <div>
                      <p className="text-sm font-bold text-terracotta-900">
                        {tr({ bn: "ঢাকার ভেতরে", en: "Inside Dhaka" })}
                      </p>
                      <p className="text-xs text-terracotta-700">
                        {tr({ bn: "একই দিনে বা পরদিন", en: "Same-day / Next-day" })}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-terracotta-800">
                      {formatPrice(DELIVERY_FEES.inside_dhaka)}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeliveryArea("outside_dhaka")}
                    className={`p-3.5 rounded-2xl border text-left transition flex items-center justify-between ${
                      deliveryArea === "outside_dhaka"
                        ? "bg-cream-100 border-terracotta-700 ring-2 ring-terracotta-700/20"
                        : "bg-cream-50 border-cream-300 hover:border-caramel-400"
                    }`}
                  >
                    <div>
                      <p className="text-sm font-bold text-terracotta-900">
                        {tr({ bn: "ঢাকার বাইরে", en: "Outside Dhaka" })}
                      </p>
                      <p className="text-xs text-terracotta-700">
                        {tr({ bn: "কুলিং প্যাক ডেলিভারি", en: "Chilled Express Courier" })}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-terracotta-800">
                      {formatPrice(DELIVERY_FEES.outside_dhaka)}
                    </span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-terracotta-800 mb-1.5">
                  {tr({ bn: "সম্পূর্ণ ডেলিভারি ঠিকানা *", en: "Full Delivery Address *" })}
                </label>
                <textarea
                  rows={2}
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder={tr({
                    bn: "বাসা নং, রোড নং, এলাকা, জেলা...",
                    en: "House no, Road, Area, District...",
                  })}
                  className="w-full px-4 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-terracotta-900 focus:outline-none focus:ring-2 focus:ring-caramel-400 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-terracotta-800 mb-1.5">
                  {tr({
                    bn: "ডেলিভারি নোট (ঐচ্ছিক)",
                    en: "Delivery Note (Optional)",
                  })}
                </label>
                <input
                  type="text"
                  value={deliveryNote}
                  onChange={(e) => setDeliveryNote(e.target.value)}
                  placeholder={tr({
                    bn: "যেমন: বিকেল ৫টার পর কল দিয়ে আসবেন / উপহারের চিরকুট...",
                    en: "e.g., Call upon arrival after 5 PM / Gift note...",
                  })}
                  className="w-full px-4 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-terracotta-900 focus:outline-none focus:ring-2 focus:ring-caramel-400 text-sm"
                />
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="bg-white rounded-3xl border border-cream-300 p-6 sm:p-7 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-terracotta-900 flex items-center gap-2">
                  <Wallet className="w-5 h-5 text-terracotta-600" />
                  <span>{tr({ bn: "পেমেন্ট মাধ্যম", en: "Payment Method" })}</span>
                </h2>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-cream-100 border border-cream-300 text-terracotta-800">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  {tr({ bn: "গেটওয়ে-রেডি সিস্টেম", en: "Gateway-Ready Flow" })}
                </span>
              </div>

              <div className="space-y-3">
                {/* 1. Cash on Delivery */}
                <label
                  className={`block p-4 rounded-2xl border cursor-pointer transition ${
                    paymentMethod === "cod"
                      ? "bg-cream-100 border-terracotta-700 ring-2 ring-terracotta-700/20"
                      : "bg-cream-50 border-cream-300 hover:border-caramel-400"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={paymentMethod === "cod"}
                      onChange={() => setPaymentMethod("cod")}
                      className="mt-1 accent-terracotta-700"
                    />
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-sm text-terracotta-900 flex items-center gap-2">
                          <Banknote className="w-4 h-4 text-emerald-700" />
                          {tr({
                            bn: "ক্যাশ অন ডেলিভারি (Cash on Delivery)",
                            en: "Cash on Delivery (ক্যাশ অন ডেলিভারি)",
                          })}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800">
                          {tr({ bn: "এখনই সক্রিয়", en: "Active Now" })}
                        </span>
                      </div>
                      <p className="text-xs text-terracotta-700 mt-1">
                        {tr({
                          bn: "হাতে দই বুঝে পেয়ে ডেলিভারি ম্যানের কাছে নগদ অর্থ পরিশোধ করুন।",
                          en: "Pay in cash at your doorstep once your fresh clay-pot Doi arrives.",
                        })}
                      </p>
                    </div>
                  </div>
                </label>

                {/* 2. bKash Online Payment */}
                <div
                  onClick={() => setPaymentMethod("bkash")}
                  className={`p-4 rounded-2xl border cursor-pointer transition ${
                    paymentMethod === "bkash"
                      ? "bg-pink-50/70 border-pink-500 ring-2 ring-pink-500/20"
                      : "bg-cream-50 border-cream-300 hover:border-pink-300"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="bkash"
                      checked={paymentMethod === "bkash"}
                      onChange={() => setPaymentMethod("bkash")}
                      className="mt-1 accent-pink-600"
                    />
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-sm text-terracotta-900 flex items-center gap-2">
                          <Smartphone className="w-4 h-4 text-pink-600" />
                          {tr({
                            bn: "বিকাশ পেমেন্ট (bKash Online)",
                            en: "bKash Online Payment (বিকাশ পেমেন্ট)",
                          })}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-pink-100 text-pink-800">
                          {tr({ bn: "ডেমো / স্যান্ডবক্স", en: "Demo / Sandbox" })}
                        </span>
                      </div>
                      <p className="text-xs text-terracotta-700 mt-1">
                        Gateway Ready — Demo Mode (পরে Live bKash Merchant API যুক্ত হবে)
                      </p>

                      {paymentMethod === "bkash" && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="mt-3 p-3.5 rounded-xl bg-white border border-pink-200 space-y-2.5"
                        >
                          <div className="flex items-center gap-2 text-xs font-semibold text-pink-800">
                            <Info className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              {tr({
                                bn: "বিকাশ স্যান্ডবক্স ওয়ালেট (কোনো আসল টাকা কাটবে না)",
                                en: "bKash Sandbox Wallet (No real money will be charged)",
                              })}
                            </span>
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-terracotta-800 mb-1">
                              {tr({ bn: "ডেমো বিকাশ নম্বর", en: "Demo bKash Number" })}
                            </label>
                            <input
                              type="tel"
                              value={demoWalletPhone}
                              onChange={(e) => setDemoWalletPhone(e.target.value)}
                              className="w-full px-3 py-2 rounded-lg bg-cream-50 border border-pink-200 text-sm text-terracotta-900 focus:outline-none focus:ring-2 focus:ring-pink-400"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* 3. Nagad Online Payment */}
                <div
                  onClick={() => setPaymentMethod("nagad")}
                  className={`p-4 rounded-2xl border cursor-pointer transition ${
                    paymentMethod === "nagad"
                      ? "bg-orange-50/70 border-orange-500 ring-2 ring-orange-500/20"
                      : "bg-cream-50 border-cream-300 hover:border-orange-300"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="nagad"
                      checked={paymentMethod === "nagad"}
                      onChange={() => setPaymentMethod("nagad")}
                      className="mt-1 accent-orange-600"
                    />
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-sm text-terracotta-900 flex items-center gap-2">
                          <Smartphone className="w-4 h-4 text-orange-600" />
                          {tr({
                            bn: "নগদ পেমেন্ট (Nagad Online)",
                            en: "Nagad Online Payment (নগদ পেমেন্ট)",
                          })}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-orange-100 text-orange-800">
                          {tr({ bn: "ডেমো / স্যান্ডবক্স", en: "Demo / Sandbox" })}
                        </span>
                      </div>
                      <p className="text-xs text-terracotta-700 mt-1">
                        Gateway Ready — Demo Mode (পরে Live Nagad Merchant API যুক্ত হবে)
                      </p>

                      {paymentMethod === "nagad" && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="mt-3 p-3.5 rounded-xl bg-white border border-orange-200 space-y-2.5"
                        >
                          <div className="flex items-center gap-2 text-xs font-semibold text-orange-800">
                            <Info className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              {tr({
                                bn: "নগদ স্যান্ডবক্স ওয়ালেট (কোনো আসল টাকা কাটবে না)",
                                en: "Nagad Sandbox Wallet (No real money will be charged)",
                              })}
                            </span>
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-terracotta-800 mb-1">
                              {tr({ bn: "ডেমো নগদ নম্বর", en: "Demo Nagad Number" })}
                            </label>
                            <input
                              type="tel"
                              value={demoWalletPhone}
                              onChange={(e) => setDemoWalletPhone(e.target.value)}
                              className="w-full px-3 py-2 rounded-lg bg-cream-50 border border-orange-200 text-sm text-terracotta-900 focus:outline-none focus:ring-2 focus:ring-orange-400"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* 4. SSLCommerz Card / Mobile Banking */}
                <div
                  onClick={() => setPaymentMethod("sslcommerz")}
                  className={`p-4 rounded-2xl border cursor-pointer transition ${
                    paymentMethod === "sslcommerz"
                      ? "bg-blue-50/70 border-blue-500 ring-2 ring-blue-500/20"
                      : "bg-cream-50 border-cream-300 hover:border-blue-300"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="sslcommerz"
                      checked={paymentMethod === "sslcommerz"}
                      onChange={() => setPaymentMethod("sslcommerz")}
                      className="mt-1 accent-blue-600"
                    />
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-sm text-terracotta-900 flex items-center gap-2">
                          <CreditCard className="w-4 h-4 text-blue-600" />
                          {tr({
                            bn: "কার্ড / মোবাইল ব্যাংকিং (SSLCommerz)",
                            en: "Card / Mobile Banking via SSLCommerz",
                          })}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-100 text-blue-800">
                          {tr({ bn: "ডেমো / স্যান্ডবক্স", en: "Demo / Sandbox" })}
                        </span>
                      </div>
                      <p className="text-xs text-terracotta-700 mt-1">
                        Gateway Ready — Demo Mode (Visa, MasterCard, Rocket ও ব্যাংক কার্ড সাপোর্ট)
                      </p>

                      {paymentMethod === "sslcommerz" && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="mt-3 p-3.5 rounded-xl bg-white border border-blue-200 space-y-2.5"
                        >
                          <div className="flex items-center gap-2 text-xs font-semibold text-blue-800">
                            <Info className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              {tr({
                                bn: "SSLCommerz স্যান্ডবক্স প্রিভিউ — পরে Live Store ID যোগ হবে",
                                en: "SSLCommerz Sandbox Preview — Ready for Live Store Credentials",
                              })}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {(
                              [
                                { id: "card", label: "Visa / MasterCard" },
                                { id: "rocket", label: "Rocket" },
                                { id: "upay", label: "Upay" },
                              ] as const
                            ).map((ch) => (
                              <button
                                key={ch.id}
                                type="button"
                                onClick={() => setDemoSslChannel(ch.id)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                                  demoSslChannel === ch.id
                                    ? "bg-blue-600 text-white border-blue-600"
                                    : "bg-cream-50 text-terracotta-800 border-cream-300"
                                }`}
                              >
                                {ch.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Live Order Summary Sidebar */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="bg-white rounded-3xl border border-cream-300 p-6 sm:p-7 shadow-sm space-y-5">
              <h2 className="text-lg font-bold text-terracotta-900 flex items-center justify-between">
                <span>{tr({ bn: "অর্ডার সারসংক্ষেপ", en: "Order Summary" })}</span>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-cream-100 text-terracotta-800 border border-cream-300">
                  {formatNum(cart.reduce((sum, i) => sum + i.quantity, 0))}{" "}
                  {tr({ bn: "টি আইটেম", en: "items" })}
                </span>
              </h2>

              {/* Cart Items List */}
              <div className="divide-y divide-cream-200 max-h-72 overflow-y-auto pr-1">
                {cart.map((item) => (
                  <div
                    key={`${item.productId}-${item.variantId}`}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={item.imageUrl}
                        alt={tr(item.productName)}
                        className="w-12 h-12 rounded-xl object-cover border border-cream-200 shrink-0 bg-cream-100"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-terracotta-900 truncate">
                          {tr(item.productName)}
                        </p>
                        <p className="text-xs text-terracotta-700">
                          {tr(item.variantLabel)} × {formatNum(item.quantity)}
                        </p>
                      </div>
                    </div>
                    <div className="text-sm font-bold text-terracotta-900 shrink-0">
                      {formatPrice(item.unitPrice * item.quantity)}
                    </div>
                  </div>
                ))}
              </div>

              {/* Price Breakdown */}
              <div className="pt-4 border-t border-cream-200 space-y-2.5 text-sm">
                <div className="flex items-center justify-between text-terracotta-800">
                  <span>{tr({ bn: "সাবটোটাল", en: "Subtotal" })}</span>
                  <span className="font-semibold">{formatPrice(cartSubtotal)}</span>
                </div>

                {user && memberDiscount > 0 && (
                  <div className="flex items-center justify-between text-emerald-700">
                    <span>
                      {tr({
                        bn: `মেম্বার ডিসকাউন্ট (${toBengaliNumber(user.discountPercent)}%)`,
                        en: `Member Discount (${user.discountPercent}%)`,
                      })}
                    </span>
                    <span className="font-semibold">-{formatPrice(memberDiscount)}</span>
                  </div>
                )}

                <div className="flex items-center justify-between text-terracotta-800">
                  <span className="flex items-center gap-1.5">
                    <Truck className="w-4 h-4 text-terracotta-600" />
                    {tr({ bn: "ডেলিভারি চার্জ", en: "Delivery Fee" })}
                  </span>
                  <span className="font-semibold">{formatPrice(deliveryFee)}</span>
                </div>

                <div className="pt-3 border-t border-cream-300 flex items-center justify-between text-base font-bold text-terracotta-900">
                  <span>{tr({ bn: "সর্বমোট বিল", en: "Grand Total" })}</span>
                  <span className="text-xl text-terracotta-800">
                    {formatPrice(grandTotal)}
                  </span>
                </div>
              </div>

              {/* Loyalty Points Preview */}
              {user && (
                <div className="rounded-2xl bg-cream-100 border border-cream-300 px-4 py-3 flex items-center justify-between text-xs text-terracotta-800">
                  <span className="flex items-center gap-2 font-medium">
                    <Award className="w-4 h-4 text-caramel-600 shrink-0" />
                    {tr({
                      bn: "এই অর্ডারে আনুমানিক লয়্যালটি পয়েন্ট",
                      en: "Loyalty Points to Earn",
                    })}
                  </span>
                  <span className="font-bold text-terracotta-900">
                    +{formatNum(estimatedPoints)} {tr({ bn: "পয়েন্ট", en: "pts" })}
                  </span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 px-6 rounded-2xl bg-terracotta-700 hover:bg-terracotta-800 disabled:opacity-60 text-cream-50 font-bold text-sm sm:text-base transition shadow-md flex items-center justify-center gap-2"
              >
                <span>
                  {submitting
                    ? tr({ bn: "অর্ডার নিশ্চিত হচ্ছে...", en: "Placing Your Order..." })
                    : tr({
                        bn: `অর্ডার নিশ্চিত করুন • ${formatPrice(grandTotal)}`,
                        en: `Confirm Order • ${formatPrice(grandTotal)}`,
                      })}
                </span>
                {!submitting && <ArrowRight className="w-4 h-4" />}
              </button>

              <p className="text-[11px] text-center text-terracotta-700/80">
                {tr({
                  bn: "অর্ডার কনফার্ম করার মাধ্যমে আপনি আমাদের তাজা ও স্বাস্থ্যসম্মত ডেলিভারি নীতিতে সম্মত হচ্ছেন।",
                  en: "By confirming, you agree to our fresh clay-pot chilled delivery terms.",
                })}
              </p>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
