"use client";

import React, { useEffect, useState } from "react";
import {
  ShoppingCart,
  BookOpen,
  Milk,
  ShieldCheck,
  Landmark,
  Truck,
  Minus,
  Plus,
  Check,
  ChevronDown,
} from "lucide-react";
import { useStore, toBengaliNumber } from "@/context/StoreContext";
import type { Product } from "@/types";

const FALLBACK_HERO_PRODUCTS: Product[] = [
  {
    id: "prod-shora",
    slug: "special-shora-doi",
    name: { bn: "স্পেশাল সরা দই", en: "Special Sora Doi" },
    description: {
      bn: "ঐতিহ্যবাহী মাটির সরায় পাতা ঘন সরযুক্ত খাঁটি মিষ্টি দই।",
      en: "Signature caramelized sweet curd set in a traditional clay shora.",
    },
    category: "mishti",
    imageUrl: "/images/special-shora-doi.jpg",
    featured: true,
    active: true,
    createdAt: "",
    variants: [
      {
        id: "var-shora-standard",
        label: { bn: "১ সরা (মাটির সরা)", en: "1 Full Clay Shora" },
        weightGrams: 700,
        price: 300,
        stock: 50,
      },
    ],
  },
  {
    id: "prod-shahi",
    slug: "shahi-doi",
    name: { bn: "শাহী দই", en: "Shahi Doi" },
    description: {
      bn: "ঘন ক্ষীর ও মালাইয়ের রাজকীয় স্বাদে মাটির সরায় তৈরি প্রিমিয়াম শাহী দই।",
      en: "Royal dense kheer and malai curd set in a handcrafted clay shora.",
    },
    category: "shahi",
    imageUrl: "/images/shahi-doi.jpg",
    featured: true,
    active: true,
    createdAt: "",
    variants: [
      {
        id: "var-shahi-standard",
        label: { bn: "১ সরা (শাহী সরা)", en: "1 Full Royal Shora" },
        weightGrams: 750,
        price: 380,
        stock: 40,
      },
    ],
  },
  {
    id: "prod-cup",
    slug: "special-cup-doi",
    name: { bn: "স্পেশাল কাপ দই", en: "Special Cup Doi" },
    description: {
      bn: "পোড়ামাটির ঐতিহ্যবাহী কাপে জমানো ঘন সরযুক্ত স্পেশাল কাপ দই।",
      en: "Single-serve thick malai sweet curd in an authentic terracotta cup.",
    },
    category: "cup",
    imageUrl: "/images/special-cup-doi.jpg",
    featured: true,
    active: true,
    createdAt: "",
    variants: [
      {
        id: "var-cup-single",
        label: { bn: "১ কাপ (মাটির কাপ)", en: "1 Clay Cup" },
        weightGrams: 150,
        price: 60,
        stock: 120,
      },
    ],
  },
];

export default function HeroSection() {
  const { lang, tr, formatPrice, products, addToCart } = useStore();
  const isBn = lang === "bn";

  const heroProducts =
    products.length > 0
      ? products.filter((p) => p.active !== false).slice(0, 3)
      : FALLBACK_HERO_PRODUCTS;

  const [selectedProductId, setSelectedProductId] = useState<string>(
    heroProducts[0]?.id || "prod-shora"
  );
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    heroProducts[0]?.variants[0]?.id || "var-shora-standard"
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [justAdded, setJustAdded] = useState<boolean>(false);

  const activeProduct =
    heroProducts.find((p) => p.id === selectedProductId) || heroProducts[0];

  useEffect(() => {
    if (activeProduct && activeProduct.variants.length > 0) {
      const hasVariant = activeProduct.variants.some(
        (v) => v.id === selectedVariantId
      );
      if (!hasVariant) {
        setSelectedVariantId(activeProduct.variants[0].id);
      }
    }
  }, [activeProduct, selectedVariantId]);

  const activeVariant =
    activeProduct?.variants.find((v) => v.id === selectedVariantId) ||
    activeProduct?.variants[0];

  const handleSelectProduct = (product: Product) => {
    setSelectedProductId(product.id);
    setSelectedVariantId(product.variants[0]?.id || "");
    setQuantity(1);
  };

  const handleAddToCart = () => {
    if (!activeProduct || !activeVariant || activeVariant.stock <= 0) return;
    addToCart(activeProduct, activeVariant.id, quantity);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  const trustHighlights = [
    {
      icon: Milk,
      iconColor: "text-emerald-400",
      label: isBn ? "১০০% খাঁটি দুধ" : "100% Pure Milk",
    },
    {
      icon: ShieldCheck,
      iconColor: "text-[#F0B429]",
      label: isBn ? "ঐতিহ্যবাহী প্রস্তুত প্রণালী" : "Traditional Preparation",
    },
    {
      icon: Landmark,
      iconColor: "text-[#E8A938]",
      label: isBn ? "আসল বগুড়ার ঐতিহ্য" : "Authentic Bogura Heritage",
    },
    {
      icon: Truck,
      iconColor: "text-amber-300",
      label: isBn ? "হোম ডেলিভারি" : "Home Delivery",
    },
  ];

  return (
    <section className="relative min-h-[92vh] flex flex-col justify-between overflow-hidden bg-[#180E08] pt-24 sm:pt-28 pb-8">
      {/* Bogura Mahasthangarh Archaeological Heritage Background */}
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-center scale-[1.02]"
        style={{ backgroundImage: "url('/images/mahasthangarh-bg.jpeg')" }}
        aria-hidden="true"
      />

      {/* Cinematic Dark Brown Gradient Overlays for Readability & Depth */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#170C06]/88 via-[#170C06]/42 to-[#170C06]/60"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#170C06]/65 via-transparent to-[#170C06]/90"
        aria-hidden="true"
      />

      {/* Main Hero Grid */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 my-auto py-8 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Hero Copy */}
          <div className="lg:col-span-6 space-y-6 animate-hero-fade">
            <h1 className="font-display font-normal text-4xl sm:text-5xl lg:text-[3.75rem] text-cream-50 leading-[1.24] tracking-normal drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)]">
              {isBn ? (
                <>
                  বগুড়ার ঐতিহ্যবাহী{" "}
                  <span className="text-[#F0B429]">মাটির সরা দই</span>, সরাসরি
                  আপনার টেবিলে
                </>
              ) : (
                <>
                  Bogura&apos;s Traditional{" "}
                  <span className="text-[#F0B429]">Clay-Pot Sora Doi</span>,
                  Direct to Your Table
                </>
              )}
            </h1>

            <p className="text-base sm:text-lg text-cream-100/90 max-w-lg leading-relaxed drop-shadow-[0_1px_4px_rgba(0,0,0,0.4)]">
              {isBn
                ? "বাংলার মাটির স্বাদ, মহাস্থানগড়ের ঐতিহ্য আর খাঁটি গাভীর দুধের মেলবন্ধন — প্রতিদিন তাজা সরা দই এখন আপনার ঘরেই!"
                : "Authentic Bogura dairy heritage crafted with pure cow milk in traditional earthen clay pots — freshly set and delivered straight to your home."}
            </p>

            {/* Primary & Secondary CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <a
                href="#products"
                className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#F0B429] hover:bg-[#F7C44B] text-[#1D1008] font-bold text-sm sm:text-base shadow-[0_8px_24px_-6px_rgba(240,180,41,0.55)] transition-all duration-200 hover:-translate-y-0.5"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>{isBn ? "দই অর্ডার করুন" : "Order Fresh Doi"}</span>
              </a>

              <a
                href="#story"
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/35 text-cream-50 font-semibold text-sm sm:text-base transition-all duration-200"
              >
                <BookOpen className="w-4 h-4 text-[#F0B429]" />
                <span>{isBn ? "আমাদের গল্প জানুন" : "Our Story"}</span>
              </a>
            </div>
          </div>

          {/* Right Floating Glassmorphic Product Card */}
          <div className="lg:col-span-6 flex lg:justify-end animate-hero-fade-delay">
            {activeProduct && activeVariant && (
              <div className="w-full max-w-[400px] rounded-3xl bg-[#24160E]/75 backdrop-blur-xl border border-white/20 p-4 sm:p-5 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.65)] transition-transform duration-300 hover:-translate-y-1">
                {/* Realistic Bogura Doi Photograph */}
                <div className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-[#1A0F0A]">
                  <img
                    src={activeProduct.imageUrl}
                    alt={tr(activeProduct.name)}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#1A0F0A]/90 via-[#1A0F0A]/35 to-transparent" />

                  {/* Price Pill Overlay */}
                  <div className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-[#F0B429] text-[#1D1008] text-sm font-extrabold shadow-md">
                    {formatPrice(activeVariant.price)}
                  </div>

                  {/* Product Title & Subtitle over Bottom Left */}
                  <div className="absolute bottom-3 left-3.5 right-24 text-cream-50">
                    <h2 className="text-lg font-extrabold leading-tight truncate">
                      {tr(activeProduct.name)}
                    </h2>
                    <p className="text-[11px] text-cream-200/90 truncate mt-0.5">
                      {tr(activeVariant.label)}
                    </p>
                  </div>
                </div>

                {/* Short Description */}
                <p className="mt-3 text-xs text-cream-200/85 line-clamp-2 leading-relaxed">
                  {tr(activeProduct.description)}
                </p>

                {/* Selectable Products (Special Sora Doi / Shahi Doi / Special Cup Doi) */}
                <div className="mt-3.5 grid grid-cols-3 gap-1.5">
                  {heroProducts.map((prod) => {
                    const isSelected = prod.id === activeProduct.id;
                    const price = prod.variants[0]?.price ?? 0;
                    return (
                      <button
                        key={prod.id}
                        type="button"
                        onClick={() => handleSelectProduct(prod)}
                        className={`px-2 py-2 rounded-xl text-center transition-all border ${
                          isSelected
                            ? "bg-[#F0B429] text-[#1D1008] border-[#F0B429] font-extrabold shadow-sm"
                            : "bg-white/10 hover:bg-white/20 text-cream-100 border-white/15 font-semibold"
                        }`}
                      >
                        <span className="block text-[11px] truncate leading-tight">
                          {tr(prod.name)}
                        </span>
                        <span
                          className={`block text-[10px] mt-0.5 ${
                            isSelected ? "text-[#1D1008]/80" : "text-[#F0B429]"
                          }`}
                        >
                          {formatPrice(price)}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Variant Selector (if multiple sizes exist) + Quantity Row */}
                <div className="mt-3 flex items-center justify-between gap-2">
                  {activeProduct.variants.length > 1 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {activeProduct.variants.map((v) => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => setSelectedVariantId(v.id)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors border ${
                            v.id === activeVariant.id
                              ? "bg-cream-50 text-[#1D1008] border-cream-50"
                              : "bg-white/10 text-cream-100 border-white/15 hover:bg-white/20"
                          }`}
                        >
                          {tr(v.label)}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <span className="text-xs font-medium text-cream-200/80">
                      {isBn ? "পরিমাণ:" : "Quantity:"}
                    </span>
                  )}

                  {/* Quantity Stepper */}
                  <div className="inline-flex items-center rounded-full bg-white/10 border border-white/20 p-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      className="p-1.5 rounded-full text-cream-50 hover:bg-white/15 disabled:opacity-40 transition-colors"
                      aria-label={isBn ? "কমান" : "Decrease"}
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="min-w-[28px] text-center text-xs font-bold text-cream-50">
                      {isBn ? toBengaliNumber(quantity) : quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) =>
                          Math.min(activeVariant.stock || 20, q + 1)
                        )
                      }
                      className="p-1.5 rounded-full text-cream-50 hover:bg-white/15 transition-colors"
                      aria-label={isBn ? "বাড়ান" : "Increase"}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Add to Cart Button */}
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={activeVariant.stock <= 0}
                  className={`mt-4 w-full py-3 px-4 rounded-full text-sm font-bold flex items-center justify-center gap-2 transition-all duration-200 ${
                    justAdded
                      ? "bg-emerald-500 text-white"
                      : "bg-cream-50 hover:bg-white text-[#1D1008] shadow-md active:scale-[0.98]"
                  }`}
                >
                  {justAdded ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>{isBn ? "কার্টে যোগ হয়েছে!" : "Added to Cart!"}</span>
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="w-4 h-4" />
                      <span>
                        {isBn
                          ? `কার্টে যোগ করুন • ${formatPrice(activeVariant.price * quantity)}`
                          : `Add to Cart • ${formatPrice(activeVariant.price * quantity)}`}
                      </span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Trust Highlights Bar & Scroll Cue */}
      <div className="relative z-10 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 mt-4 space-y-4">
        <div className="rounded-2xl bg-[#1C110B]/70 backdrop-blur-md border border-white/15 px-4 py-3.5 sm:px-6 sm:py-4 shadow-lg">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-0 md:divide-x md:divide-white/15">
            {trustHighlights.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex items-center justify-center gap-2.5 px-2 text-center"
                >
                  <Icon className={`w-4 h-4 sm:w-5 sm:h-5 shrink-0 ${item.iconColor}`} />
                  <span className="text-xs sm:text-sm font-semibold text-cream-100">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Minimal Scroll Cue */}
        <div className="flex justify-center">
          <a
            href="#products"
            aria-label={isBn ? "নিচে দেখুন" : "Scroll to products"}
            className="w-7 h-10 rounded-full border border-white/35 bg-white/5 hover:bg-white/15 flex items-center justify-center text-cream-100 transition-colors"
          >
            <ChevronDown className="w-4 h-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
