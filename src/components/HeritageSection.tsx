"use client";

import React from "react";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import {
  Milk,
  Flame,
  UtensilsCrossed,
  Truck,
  Crown,
  Award,
  ArrowRight,
  Check,
  Landmark,
} from "lucide-react";

export default function HeritageSection() {
  const { lang, tr } = useStore();

  const processCards = [
    {
      icon: Milk,
      iconTone: "bg-emerald-900/10 text-emerald-800",
      title: {
        bn: "১০০% খাঁটি গরুর দুধ",
        en: "100% Pure Farm Milk",
      },
      desc: {
        bn: "বগুড়া ও সিরাজগঞ্জের গ্রামীণ খামার থেকে সংগৃহীত ভেজালমুক্ত তাজা দুধ।",
        en: "Sourced directly from trusted rural dairy farms in Bogura and Sirajganj.",
      },
    },
    {
      icon: Flame,
      iconTone: "bg-[#D99B43]/15 text-[#8B471C]",
      title: {
        bn: "ঐতিহ্যবাহী মৃদু জ্বাল",
        en: "Slow Caramel Simmering",
      },
      desc: {
        bn: "ধীর আঁচে দুধ ঘন করে নিখুঁত ক্যারামেল রঙ ও ক্ষীরের মতো স্বাদ আনা হয়।",
        en: "Simmered slowly to achieve the signature creamy texture and warm amber hue.",
      },
    },
    {
      icon: UtensilsCrossed,
      iconTone: "bg-[#5E2610]/10 text-[#5E2610]",
      title: {
        bn: "প্রাকৃতিক মাটির সরা ও কাপ",
        en: "Breathable Clay Shora & Cup",
      },
      desc: {
        bn: "পোড়ামাটির সরা অতিরিক্ত আর্দ্রতা শুষে দইকে করে তোলে ঘন ও সুঘ্রাণযুক্ত।",
        en: "Porous terracotta pots absorb excess moisture for thick, velvety set curd.",
      },
    },
    {
      icon: Truck,
      iconTone: "bg-amber-800/10 text-amber-900",
      title: {
        bn: "তাজা হোম ডেলিভারি",
        en: "Chilled Doorstep Delivery",
      },
      desc: {
        bn: "সুরক্ষিত প্যাকেজিংয়ে ঠাণ্ডা ও তাজা অবস্থায় সরাসরি আপনার ঘরে পৌঁছায়।",
        en: "Delivered fresh and chilled in temperature-safe packaging right to your door.",
      },
    },
  ];

  const membershipTiers = [
    {
      tier: "classic" as const,
      name: { bn: "ক্লাসিক মেম্বার", en: "Classic Member" },
      discount: { bn: "১০% ছাড়", en: "10% Off" },
      perk: {
        bn: "যোগ দেওয়ার সাথে সাথেই প্রতিটি অর্ডারে ১০% স্থায়ী ছাড় ও ৫০ ওয়েলকাম পয়েন্ট।",
        en: "Instant 10% flat discount on every order plus 50 welcome loyalty points.",
      },
      icon: Award,
    },
    {
      tier: "gold" as const,
      name: { bn: "গোল্ড মেম্বার", en: "Gold Member" },
      discount: { bn: "১২% ছাড়", en: "12% Off" },
      perk: {
        bn: "২০০+ পয়েন্ট হলেই অটোমেটিক গোল্ড আপগ্রেড ও প্রতিটি অর্ডারে ১২% ছাড়।",
        en: "Automatic upgrade at 200+ loyalty points with 12% off every order.",
      },
      icon: Check,
    },
    {
      tier: "royal" as const,
      name: { bn: "রয়্যাল মেম্বার", en: "Royal Member" },
      discount: { bn: "১৫% ছাড়", en: "15% Off" },
      perk: {
        bn: "৫০০+ পয়েন্টে ১৫% সর্বোচ্চ ডিসকাউন্ট ও উৎসবের ব্যাচে প্রায়োরিটি ডেলিভারি।",
        en: "15% lifetime discount at 500+ points with priority festive batch delivery.",
      },
      icon: Crown,
    },
  ];

  return (
    <section className="py-16 sm:py-22 bg-gradient-to-b from-[#F1E6D6] via-[#EAE0CE] to-[#E2D3BC] border-t border-[#2B170F]/[0.08]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 sm:space-y-20">
        {/* SECTION 0: Ancient Bogura & Mahasthangarh Heritage Feature (Matched to Hero Palette) */}
        <div
          id="story"
          className="scroll-mt-24 rounded-3xl bg-gradient-to-br from-[#23140C] via-[#311B10] to-[#1A0E08] border border-white/10 overflow-hidden shadow-[0_20px_50px_-18px_rgba(26,14,8,0.45)]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 p-7 sm:p-10 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#F0B429]">
                <Landmark className="w-4 h-4" />
                <span>
                  {lang === "bn"
                    ? "প্রাচীন পুণ্ড্রনগর • মহাস্থানগড়, বগুড়া"
                    : "Ancient Pundranagara • Mahasthangarh, Bogura"}
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-cream-50 leading-snug">
                {lang === "bn"
                  ? "হাজার বছরের পোড়ামাটির ঐতিহ্যে বগুড়ার আসল দই"
                  : "Bogura's Authentic Curd Steeped in Millennia of Terracotta Craft"}
              </h2>

              <p className="text-sm sm:text-base text-cream-200/85 leading-relaxed">
                {lang === "bn"
                  ? "করতোয়া নদীর তীরে গড়ে ওঠা বাংলার প্রাচীনতম নগরী মহাস্থানগড় শুধু ইতিহাসের সাক্ষী নয়—এই জনপদের পোড়ামাটির কারিগরি আর শতাব্দীপ্রাচীন দুগ্ধ ঐতিহ্যই বগুড়ার দইকে দিয়েছে অনন্য ঘ্রাণ ও স্বাদ। সেই খাঁটি ধারাকে ধরে রেখেই দই ঘরের প্রতিটি সরা তৈরি হয়।"
                  : "Standing along the Karatoya River, Mahasthangarh—the oldest citadel of Bengal—gave rise to generations of terracotta artisans and dairy craft. Every clay shora at DOI GHOR honors that timeless Bogura lineage."}
              </p>

              <div className="pt-4 flex flex-wrap gap-6 text-xs font-semibold border-t border-white/12">
                <div>
                  <span className="block text-base font-bold text-[#F0B429]">
                    {lang === "bn" ? "পুণ্ড্রনগর" : "Pundranagara"}
                  </span>
                  <span className="text-cream-200/75">
                    {lang === "bn" ? "পোড়ামাটির সরা" : "Earthenware heritage"}
                  </span>
                </div>
                <div>
                  <span className="block text-base font-bold text-emerald-400">
                    {lang === "bn" ? "করতোয়া জনপদ" : "Karatoya Valley"}
                  </span>
                  <span className="text-cream-200/75">
                    {lang === "bn" ? "খাঁটি গাভীর দুধ" : "Pure local dairy"}
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 h-64 sm:h-80 lg:h-full min-h-[290px] relative bg-[#1A0E08]">
              <img
                src="/images/mahasthangarh-bg.jpeg"
                alt={
                  lang === "bn"
                    ? "প্রাচীন মহাস্থানগড়, বগুড়া"
                    : "Ancient Mahasthangarh Citadel, Bogura"
                }
                className="w-full h-full object-cover object-center"
              />
              <div className="pointer-events-none absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-[#24140C] to-transparent hidden lg:block" />
            </div>
          </div>
        </div>

        {/* SECTION 1: Artisanal Doi-Making Process */}
        <div>
          <div className="max-w-2xl mb-8 space-y-2">
            <p className="text-xs font-bold uppercase tracking-widest text-[#8B471C]">
              {lang === "bn" ? "ঐতিহ্য ও মান" : "Craft & Quality"}
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#23140C]">
              {lang === "bn"
                ? "আমাদের দই তৈরির পদ্ধতি"
                : "How We Craft Every Pot"}
            </h2>
            <p className="text-[#4A3022]/80 text-sm sm:text-base">
              {lang === "bn"
                ? "বংশপরম্পরায় চলে আসা খাঁটি বাঙালি রেসিপি ও স্বাস্থ্যসম্মত প্যাকেজিংয়ের সমন্বয়।"
                : "Traditional Bengali craftsmanship paired with modern hygienic standards."}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {processCards.map((item, idx) => {
              const IconComponent = item.icon;
              return (
                <div
                  key={idx}
                  className="bg-gradient-to-b from-[#FFFDF9]/95 to-[#F6EDE0]/90 rounded-2xl p-6 border border-[#2B170F]/[0.08] shadow-[0_6px_20px_-10px_rgba(35,20,12,0.08)] hover:border-[#D99B43]/50 transition-colors"
                >
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${item.iconTone}`}
                  >
                    <IconComponent className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-[#23140C] mb-1.5">
                    {tr(item.title)}
                  </h3>
                  <p className="text-[#4A3022]/75 text-sm leading-relaxed">
                    {tr(item.desc)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* SECTION 2: Membership Club — Deep Espresso Glass Theme Matched to Hero */}
        <div className="rounded-3xl bg-gradient-to-br from-[#23140C] via-[#321C11] to-[#1A0F09] p-7 sm:p-10 border border-white/10 shadow-[0_20px_50px_-18px_rgba(26,14,8,0.45)] text-cream-50">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-bold uppercase tracking-widest text-[#F0B429]">
                {lang === "bn"
                  ? "দই ঘর মেম্বারশিপ ক্লাব"
                  : "DOI GHOR Membership"}
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-cream-50">
                {lang === "bn"
                  ? "নিয়মিত ক্রেতাদের জন্য স্থায়ী ডিসকাউন্ট"
                  : "Permanent Savings for Regular Customers"}
              </h2>
              <p className="text-cream-200/80 text-sm sm:text-base">
                {lang === "bn"
                  ? "প্রতিটি অর্ডারে পয়েন্ট জমিয়ে স্বয়ংক্রিয়ভাবে মেম্বারশিপ আপগ্রেড করুন।"
                  : "Earn loyalty points with every order and unlock automatic tier upgrades."}
              </p>
            </div>

            <Link
              href="/membership"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#F0B429] hover:bg-[#F7C44B] text-[#1D1008] text-sm font-bold transition-colors shrink-0 shadow-md"
            >
              <span>
                {lang === "bn" ? "মেম্বারশিপ যোগ দিন" : "Join Membership"}
              </span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {membershipTiers.map((tier) => {
              const TierIcon = tier.icon;
              return (
                <div
                  key={tier.tier}
                  className="rounded-2xl p-6 bg-white/[0.06] hover:bg-white/[0.09] backdrop-blur-md border border-white/12 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-9 h-9 rounded-xl bg-[#F0B429]/15 border border-[#F0B429]/30 flex items-center justify-center text-[#F0B429]">
                        <TierIcon className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#F0B429]/20 text-[#F0B429]">
                        {tr(tier.discount)}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-cream-50 mb-1.5">
                      {tr(tier.name)}
                    </h3>
                    <p className="text-sm text-cream-200/80 leading-relaxed">
                      {tr(tier.perk)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
