"use client";

import React from "react";
import Link from "next/link";
import {
  Phone,
  MapPin,
  Clock,
  Banknote,
  CreditCard,
  Smartphone,
  ShieldCheck,
  Heart,
} from "lucide-react";
import { useStore, toBengaliNumber } from "@/context/StoreContext";

export default function Footer() {
  const { lang } = useStore();
  const isBn = lang === "bn";
  const year = new Date().getFullYear();

  return (
    <footer
      id="contact"
      className="bg-gradient-to-b from-[#21120A] to-[#140B06] text-cream-100 border-t border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {/* Brand Story */}
          <div className="lg:col-span-1 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-caramel-400/20 border border-caramel-400/40 flex items-center justify-center text-caramel-400 font-black text-lg">
                {isBn ? "দ" : "D"}
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-cream-50 tracking-tight">
                  {isBn ? "দই ঘর" : "DOI GHOR"}
                </h3>
                <p className="text-xs text-cream-300">
                  {isBn ? "খাঁটি ঐতিহ্যের স্বাদ" : "Authentic Artisanal Curd"}
                </p>
              </div>
            </div>
            <p className="text-sm text-cream-200/90 leading-relaxed">
              {isBn
                ? "বগুড়ার ঐতিহ্যবাহী কারিগরি ও খাঁটি গরুর দুধ দিয়ে মাটির হাঁড়িতে তৈরি প্রিমিয়াম মিষ্টি দই, টক দই ও শাহী দই — প্রতিদিন তাজা ও স্বাস্থ্যসম্মতভাবে পৌঁছে দিই আপনার ঘরে।"
                : "Crafted daily with 100% pure cow milk in traditional clay pots following Bogura's heritage recipe — delivering rich Mishti Doi, Tok Doi, and Shahi Doi fresh to your doorstep."}
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold uppercase tracking-wider text-caramel-400">
              {isBn ? "দ্রুত লিংক" : "Quick Links"}
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/"
                  className="text-cream-200 hover:text-caramel-400 transition-colors"
                >
                  {isBn ? "হোম ও দই সম্ভার" : "Home & Curd Collection"}
                </Link>
              </li>
              <li>
                <Link
                  href="/membership"
                  className="text-cream-200 hover:text-caramel-400 transition-colors"
                >
                  {isBn
                    ? "মেম্বারশিপ ক্লাব (১০%–১৫% ছাড়)"
                    : "Membership Club (10%–15% Off)"}
                </Link>
              </li>
              <li>
                <Link
                  href="/checkout"
                  className="text-cream-200 hover:text-caramel-400 transition-colors"
                >
                  {isBn ? "চেকআউট ও ডেলিভারি" : "Checkout & Delivery"}
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 text-cream-200 hover:text-caramel-400 transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{isBn ? "অ্যাডমিন ড্যাশবোর্ড" : "Admin Panel"}</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Hours */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold uppercase tracking-wider text-caramel-400">
              {isBn ? "যোগাযোগ ও সময়সূচি" : "Contact & Hours"}
            </h4>
            <ul className="space-y-3 text-sm text-cream-200/90">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-caramel-400 shrink-0 mt-0.5" />
                <span>
                  {isBn
                    ? "বাড়ি ২৪, রোড ৭, ধানমন্ডি, ঢাকা-১২০৫ (বগুড়া কারিগরি কিচেন)"
                    : "House 24, Road 7, Dhanmondi, Dhaka-1205 (Bogura Artisan Kitchen)"}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-caramel-400 shrink-0" />
                <span>
                  {isBn ? "হটলাইন: +৮৮০ ১৭১১-০০২২৩৩" : "Hotline: +880 1711-002233"}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-caramel-400 shrink-0 mt-0.5" />
                <span>
                  {isBn
                    ? "প্রতিদিন সকাল ৯:০০ – রাত ১০:০০ (তাজা ব্যাচ সকাল ও বিকেলে)"
                    : "Daily 9:00 AM – 10:00 PM (Fresh batches morning & evening)"}
                </span>
              </li>
            </ul>
          </div>

          {/* Payment Methods */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold uppercase tracking-wider text-caramel-400">
              {isBn ? "পেমেন্ট মাধ্যম" : "Payment Methods"}
            </h4>
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-white/[0.06] border border-white/10">
                <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-cream-100">
                  <Banknote className="w-4 h-4 text-emerald-400" />
                  {isBn ? "ক্যাশ অন ডেলিভারি" : "Cash on Delivery"}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 text-[10px] font-semibold">
                  {isBn ? "সক্রিয়" : "Active"}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10 space-y-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/[0.07] text-cream-200 text-xs font-medium">
                    <Smartphone className="w-3 h-3 text-caramel-400" />
                    {isBn ? "বিকাশ" : "bKash"}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/[0.07] text-cream-200 text-xs font-medium">
                    <Smartphone className="w-3 h-3 text-caramel-400" />
                    {isBn ? "নগদ" : "Nagad"}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/[0.07] text-cream-200 text-xs font-medium">
                    <CreditCard className="w-3 h-3 text-caramel-400" />
                    {isBn ? "কার্ড" : "Cards"}
                  </span>
                </div>
                <p className="text-[11px] text-cream-300/70">
                  {isBn
                    ? "ডিজিটাল পেমেন্ট (শীঘ্রই লাইভ হচ্ছে)"
                    : "Digital Payment (Gateway Ready)"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Strip */}
        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-cream-300/75">
          <p>
            © {isBn ? toBengaliNumber(year) : year}{" "}
            {isBn ? "দই ঘর — সর্বস্বত্ব সংরক্ষিত।" : "DOI GHOR — All rights reserved."}
          </p>
          <p className="inline-flex items-center gap-1.5">
            <span>{isBn ? "বাংলার মাটির ঘ্রাণে তৈরি" : "Crafted with heritage love"}</span>
            <Heart className="w-3.5 h-3.5 text-caramel-400 fill-caramel-400" />
          </p>
        </div>
      </div>
    </footer>
  );
}
