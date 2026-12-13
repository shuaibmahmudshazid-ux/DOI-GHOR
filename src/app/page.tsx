"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Search, RotateCcw, SlidersHorizontal } from "lucide-react";
import HeroSection from "@/components/HeroSection";
import ProductCard from "@/components/ProductCard";
import HeritageSection from "@/components/HeritageSection";
import { useStore, toBengaliNumber } from "@/context/StoreContext";
import { DoiCategory } from "@/types";

type FilterCategory = "all" | DoiCategory;

const ALL_CATEGORY_PILLS: { id: FilterCategory; label: { bn: string; en: string } }[] = [
  { id: "all", label: { bn: "সবগুলো", en: "All" } },
  { id: "mishti", label: { bn: "সরা দই", en: "Shora Doi" } },
  { id: "shahi", label: { bn: "শাহী দই", en: "Shahi Doi" } },
  { id: "cup", label: { bn: "কাপ দই", en: "Cup Doi" } },
  { id: "tok", label: { bn: "টক দই", en: "Tok Doi" } },
  { id: "diet", label: { bn: "সুগার-ফ্রি", en: "Sugar-Free" } },
];

export default function HomePage() {
  const { lang, tr, products, loadingProducts, user } = useStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>("all");

  const activeProducts = useMemo(() => {
    return products.filter((p) => p.active !== false);
  }, [products]);

  const visibleCategoryPills = useMemo(() => {
    const presentCategories = new Set(activeProducts.map((p) => p.category));
    return ALL_CATEGORY_PILLS.filter(
      (pill) =>
        pill.id === "all" ||
        pill.id === "mishti" ||
        pill.id === "shahi" ||
        pill.id === "cup" ||
        presentCategories.has(pill.id as DoiCategory)
    );
  }, [activeProducts]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeProducts.filter((product) => {
      const matchesCategory =
        selectedCategory === "all" || product.category === selectedCategory;

      if (!matchesCategory) return false;
      if (!q) return true;

      const haystack = [
        product.name.bn,
        product.name.en,
        product.description.bn,
        product.description.en,
        product.badge?.bn || "",
        product.badge?.en || "",
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [activeProducts, searchQuery, selectedCategory]);

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
  };

  return (
    <div className="min-h-screen bg-[#F5EDE1]">
      <HeroSection />

      {/* Doi Collection Section */}
      <section
        id="products"
        className="scroll-mt-20 py-16 sm:py-22 bg-gradient-to-b from-[#EFE4D3] via-[#F8F3EA] to-[#F1E6D6]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-9">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#8B471C] mb-2">
                {tr({
                  bn: "প্রতিদিন তাজা মাটির সরা ও কাপে",
                  en: "Freshly Set Daily in Clay Pots",
                })}
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#23140C] tracking-tight">
                {tr({
                  bn: "আমাদের দই সম্ভার",
                  en: "Our Signature Doi Collection",
                })}
              </h2>
              <p className="mt-2 text-[#4A3022]/80 max-w-2xl text-sm sm:text-base">
                {tr({
                  bn: "বগুড়ার ঐতিহ্যবাহী রেসিপিতে খাঁটি দুধ জ্বাল দিয়ে তৈরি প্রতিটি দই—পরিবার ও উৎসবের সেরা সঙ্গী।",
                  en: "Slow-simmered pure milk crafted using heritage Bogura recipes—perfect for family tables and festive gatherings.",
                })}
              </p>
            </div>

            {!loadingProducts && (
              <div className="flex items-center gap-2.5 self-start md:self-auto">
                <span className="text-xs font-semibold text-[#5E2C17] bg-[#FFFDF9]/85 backdrop-blur-sm border border-[#2B170F]/10 px-3.5 py-2 rounded-full">
                  {lang === "bn"
                    ? `মোট ${toBengaliNumber(filteredProducts.length)} টি দই`
                    : `${filteredProducts.length} ${filteredProducts.length === 1 ? "variety" : "varieties"}`}
                </span>
                {user?.role === "admin" && (
                  <Link
                    href="/admin"
                    className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-[#24140C] hover:bg-[#3A2114] text-[#F0B429] text-xs font-bold transition"
                  >
                    {tr({ bn: "অ্যাডমিন প্যানেল", en: "Admin Panel" })}
                  </Link>
                )}
              </div>
            )}
          </div>

          {/* Search & Category Filters */}
          <div className="mb-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Search Input */}
            <div className="relative w-full lg:max-w-sm">
              <Search className="w-4 h-4 text-terracotta-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={tr({
                  bn: "দই খুঁজুন (যেমন: সরা দই, শাহী দই, কাপ দই)...",
                  en: "Search Doi (e.g., Shora Doi, Shahi Doi, Cup Doi)...",
                })}
                aria-label={tr({ bn: "দই খুঁজুন", en: "Search Doi" })}
                className="w-full pl-10 pr-4 py-2.5 rounded-full bg-[#FFFDF9]/90 backdrop-blur-sm border border-[#2B170F]/10 text-[#23140C] placeholder:text-[#4A3022]/45 focus:outline-none focus:ring-2 focus:ring-[#D99B43]/35 focus:border-[#D99B43]/60 transition text-sm shadow-sm"
              />
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-terracotta-700 mr-1 shrink-0">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                {tr({ bn: "ক্যাটাগরি:", en: "Category:" })}
              </span>
              {visibleCategoryPills.map((cat) => {
                const isActive = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all border ${
                      isActive
                        ? "bg-gradient-to-r from-[#2C170D] to-[#4A2513] text-[#F0B429] border-[#2C170D] shadow-sm"
                        : "bg-[#FFFDF9]/80 text-[#3B2216] border-[#2B170F]/10 hover:bg-[#FFFDF9] hover:border-[#D99B43]/50"
                    }`}
                  >
                    {tr(cat.label)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Product Grid / Loading Skeleton / Empty State */}
          {loadingProducts ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-white border border-cream-200 overflow-hidden shadow-sm animate-pulse"
                >
                  <div className="h-56 bg-cream-200" />
                  <div className="p-5 space-y-3">
                    <div className="h-5 w-2/3 bg-cream-200 rounded" />
                    <div className="h-4 w-full bg-cream-100 rounded" />
                    <div className="h-4 w-4/5 bg-cream-100 rounded" />
                    <div className="pt-2 flex gap-2">
                      <div className="h-8 w-20 bg-cream-200 rounded-lg" />
                      <div className="h-8 w-20 bg-cream-200 rounded-lg" />
                    </div>
                    <div className="pt-2 flex items-center justify-between">
                      <div className="h-6 w-20 bg-cream-200 rounded" />
                      <div className="h-10 w-32 bg-cream-300 rounded-xl" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="rounded-3xl bg-white border border-cream-300 p-10 sm:p-14 text-center max-w-xl mx-auto shadow-sm">
              <div className="w-14 h-14 rounded-2xl bg-cream-100 border border-cream-300 flex items-center justify-center mx-auto mb-4 text-terracotta-600">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-terracotta-900 mb-2">
                {tr({
                  bn: "কোনো দই খুঁজে পাওয়া যায়নি",
                  en: "No matching Doi found",
                })}
              </h3>
              <p className="text-sm text-terracotta-700 mb-6">
                {tr({
                  bn: "আপনার সার্চ বা ক্যাটাগরি ফিল্টারের সাথে কোনো পণ্য মেলেনি। সব দই দেখতে ফিল্টার রিসেট করুন।",
                  en: "No varieties matched your current search or category filter. Reset filters to view all Doi.",
                })}
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-terracotta-700 hover:bg-terracotta-800 text-cream-50 text-sm font-semibold transition"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{tr({ bn: "সব দই দেখুন", en: "Reset Filters" })}</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      <HeritageSection />
    </div>
  );
}
