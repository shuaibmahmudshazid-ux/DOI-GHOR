"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  X,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  Crown,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { useStore, toBengaliNumber } from "@/context/StoreContext";

export default function CartDrawer() {
  const {
    lang,
    tr,
    formatPrice,
    cart,
    cartCount,
    cartSubtotal,
    isCartOpen,
    setIsCartOpen,
    updateCartQty,
    removeFromCart,
    user,
  } = useStore();

  const router = useRouter();
  const isBn = lang === "bn";

  useEffect(() => {
    if (!isCartOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsCartOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isCartOpen, setIsCartOpen]);

  if (!isCartOpen) return null;

  const memberDiscount = user
    ? Math.round(cartSubtotal * (user.discountPercent / 100))
    : 0;
  const estimatedTotal = Math.max(0, cartSubtotal - memberDiscount);

  const handleCheckout = () => {
    setIsCartOpen(false);
    router.push("/checkout");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={isBn ? "শপিং কার্ট" : "Shopping Cart"}
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-terracotta-900/50 backdrop-blur-sm transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      {/* Slide-Over Panel */}
      <aside className="relative z-10 w-full max-w-md h-full bg-gradient-to-b from-[#FAF5EC] to-[#F2E8D9] border-l border-[#2B170F]/10 shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 bg-gradient-to-r from-[#23140C] to-[#351E12] text-cream-50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#F0B429]/20 border border-[#F0B429]/30 text-[#F0B429] flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-cream-50 leading-none">
                {isBn ? "আপনার দই কার্ট" : "Your Curd Cart"}
              </h2>
              <p className="text-xs text-cream-200/80 mt-1">
                {isBn
                  ? `মোট ${toBengaliNumber(cartCount)}টি আইটেম`
                  : `${cartCount} ${cartCount === 1 ? "item" : "items"} selected`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            className="p-2 rounded-xl text-cream-100 hover:bg-white/10 transition-colors"
            aria-label={isBn ? "কার্ট বন্ধ করুন" : "Close cart"}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Items Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4 space-y-4">
              <div className="w-16 h-16 rounded-full bg-cream-200 border border-cream-300 flex items-center justify-center text-terracotta-600">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-lg font-extrabold text-terracotta-900">
                  {isBn ? "আপনার কার্ট এখনো খালি" : "Your cart is empty"}
                </h3>
                <p className="text-sm text-terracotta-700/80 max-w-xs">
                  {isBn
                    ? "মাটির হাঁড়ির তাজা মিষ্টি দই বা শাহী দই কার্টে যোগ করে অর্ডার শুরু করুন।"
                    : "Add fresh clay-pot Mishti Doi or Shahi Doi to start your order."}
                </p>
              </div>
              <Link
                href="/#products"
                onClick={() => setIsCartOpen(false)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-terracotta-700 hover:bg-terracotta-800 text-cream-50 text-sm font-bold transition-colors"
              >
                <span>{isBn ? "দই সম্ভার দেখুন" : "Browse Collection"}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <>
              <ul className="space-y-3">
                {cart.map((item) => (
                  <li
                    key={`${item.productId}-${item.variantId}`}
                    className="flex gap-3.5 p-3.5 rounded-2xl bg-cream-100/80 border border-cream-300"
                  >
                    {/* Thumbnail */}
                    <div className="w-20 h-20 rounded-xl overflow-hidden bg-cream-200 border border-cream-300 shrink-0 flex items-center justify-center">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={tr(item.productName)}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ShoppingBag className="w-6 h-6 text-terracotta-500" />
                      )}
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h4 className="text-sm font-extrabold text-terracotta-900 truncate">
                            {tr(item.productName)}
                          </h4>
                          <p className="text-xs font-semibold text-terracotta-600 mt-0.5">
                            {tr(item.variantLabel)} • {formatPrice(item.unitPrice)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            removeFromCart(item.productId, item.variantId)
                          }
                          className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          aria-label={isBn ? "আইটেম মুছে ফেলুন" : "Remove item"}
                          title={isBn ? "মুছে ফেলুন" : "Remove"}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        {/* Qty Controls */}
                        <div className="inline-flex items-center rounded-xl bg-cream-50 border border-cream-300 p-0.5">
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQty(
                                item.productId,
                                item.variantId,
                                item.quantity - 1
                              )
                            }
                            className="p-1 rounded-lg text-terracotta-800 hover:bg-cream-200 transition-colors"
                            aria-label={isBn ? "পরিমাণ কমান" : "Decrease quantity"}
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="min-w-[26px] text-center text-xs font-extrabold text-terracotta-900">
                            {isBn ? toBengaliNumber(item.quantity) : item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQty(
                                item.productId,
                                item.variantId,
                                item.quantity + 1
                              )
                            }
                            className="p-1 rounded-lg text-terracotta-800 hover:bg-cream-200 transition-colors"
                            aria-label={isBn ? "পরিমাণ বাড়ান" : "Increase quantity"}
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <span className="text-sm font-extrabold text-terracotta-900">
                          {formatPrice(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Member Discount Upsell Banner if Logged Out */}
              {!user && (
                <Link
                  href="/membership"
                  onClick={() => setIsCartOpen(false)}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-gradient-to-r from-amber-50 to-cream-200 border border-caramel-400/80 hover:shadow-sm transition-all"
                >
                  <div className="flex items-start gap-2.5">
                    <Sparkles className="w-4 h-4 text-caramel-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-extrabold text-terracotta-900">
                        {isBn
                          ? "১০% মেম্বার ডিসকাউন্ট আনলক করুন!"
                          : "Unlock 10% Member Discount!"}
                      </p>
                      <p className="text-[11px] text-terracotta-700 mt-0.5">
                        {isBn
                          ? "মেম্বার লগইন বা ফ্রি সাইনআপ করলেই সাথে সাথে ছাড় পাবেন।"
                          : "Sign in or join free membership to save on this order."}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-terracotta-700 shrink-0" />
                </Link>
              )}
            </>
          )}
        </div>

        {/* Footer Totals & Checkout */}
        {cart.length > 0 && (
          <div className="p-5 border-t border-cream-300 bg-cream-100 space-y-4">
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between text-terracotta-800">
                <span>{isBn ? "সাবটোটাল" : "Subtotal"}</span>
                <span className="font-bold">{formatPrice(cartSubtotal)}</span>
              </div>

              {user && memberDiscount > 0 && (
                <div className="flex items-center justify-between text-emerald-700 font-semibold">
                  <span className="inline-flex items-center gap-1.5">
                    <Crown className="w-3.5 h-3.5 text-caramel-600" />
                    {isBn
                      ? `মেম্বার ডিসকাউন্ট (${toBengaliNumber(user.discountPercent)}%)`
                      : `Member Discount (${user.discountPercent}%)`}
                  </span>
                  <span>−{formatPrice(memberDiscount)}</span>
                </div>
              )}

              <div className="pt-2 border-t border-cream-300 flex items-center justify-between text-base font-extrabold text-terracotta-900">
                <span>{isBn ? "সর্বমোট (ডেলিভারি ছাড়া)" : "Estimated Total"}</span>
                <span>{formatPrice(estimatedTotal)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-terracotta-700 hover:bg-terracotta-800 text-cream-50 text-sm sm:text-base font-bold shadow-md hover:shadow-lg transition-all duration-200 active:scale-[0.98]"
            >
              <span>{isBn ? "চেকআউট করুন" : "Proceed to Checkout"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
