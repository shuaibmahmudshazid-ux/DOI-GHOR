"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ShoppingBag,
  Menu,
  X,
  Crown,
  ShieldCheck,
  Search,
  User as UserIcon,
} from "lucide-react";
import { useStore, toBengaliNumber } from "@/context/StoreContext";

function ClayPotLogo({
  className = "w-9 h-9",
  light = false,
}: {
  className?: string;
  light?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle
        cx="24"
        cy="24"
        r="22"
        className={light ? "fill-[#E8A938]/20 stroke-[#E8A938]/60" : "fill-terracotta-700"}
        strokeWidth={light ? "1.5" : "0"}
      />
      <ellipse cx="24" cy="17" rx="11" ry="3.5" className="fill-cream-100" />
      <path
        d="M13 18.5C11.5 22.5 11 29.5 14.5 34C17 37.2 20.5 38.5 24 38.5C27.5 38.5 31 37.2 33.5 34C37 29.5 36.5 22.5 35 18.5C32.5 20 28.5 20.8 24 20.8C19.5 20.8 15.5 20 13 18.5Z"
        className="fill-[#E8A938]"
      />
      <path
        d="M14.5 23.5C17.5 25 20.8 25.5 24 25.5C27.2 25.5 30.5 25 33.5 23.5"
        stroke="#5E2610"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <ellipse
        cx="24"
        cy="16.5"
        rx="9.5"
        ry="2.3"
        className="fill-cream-50 stroke-terracotta-800"
        strokeWidth="1.2"
      />
    </svg>
  );
}

export default function Navbar() {
  const { lang, setLang, cartCount, setIsCartOpen, user } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  const isHome = pathname === "/";
  const isTransparent = isHome && !scrolled && !mobileMenuOpen;
  const isBn = lang === "bn";
  const firstName = user?.name ? user.name.trim().split(/\s+/)[0] : "";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navLinks = [
    { href: "/", label: isBn ? "হোম" : "Home", active: pathname === "/" },
    { href: "/#story", label: isBn ? "আমাদের গল্প" : "Our Story", active: false },
    { href: "/#products", label: isBn ? "দই সম্ভার" : "Products", active: false },
    {
      href: "/membership",
      label: isBn ? "মেম্বারশিপ" : "Membership",
      active: pathname === "/membership",
    },
    { href: "/#contact", label: isBn ? "যোগাযোগ" : "Contact", active: false },
  ];

  return (
    <header
      className={`${
        isHome ? "fixed top-0 left-0 right-0" : "sticky top-0"
      } z-40 w-full transition-all duration-300 ${
        isTransparent
          ? "bg-gradient-to-b from-[#170D07]/75 to-transparent border-b border-white/10"
          : isHome
          ? "bg-[#1B100A]/92 backdrop-blur-md border-b border-white/10 shadow-lg"
          : "bg-cream-50/95 backdrop-blur-md border-b border-terracotta-900/[0.08]"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-3">
          {/* Brand Logo */}
          <Link
            href="/"
            className="flex items-center gap-2.5 sm:gap-3 group shrink-0"
            onClick={() => setMobileMenuOpen(false)}
          >
            <div className="transition-transform duration-300 group-hover:scale-105">
              <ClayPotLogo className="w-10 h-10" light={isHome} />
            </div>
            <div className="flex flex-col">
              <span
                className={`font-display font-normal text-2xl sm:text-[1.7rem] tracking-normal leading-none ${
                  isHome ? "text-cream-50" : "text-terracotta-900"
                }`}
              >
                {isBn ? "দই ঘর" : "DOI GHOR"}
              </span>
              <span
                className={`text-[11px] font-medium mt-1 leading-none ${
                  isHome ? "text-[#E8A938]" : "text-terracotta-600"
                }`}
              >
                {isBn ? "ঐতিহ্যের স্বাদ, ঘরে ঘরে" : "Authentic Bogura Curd"}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3.5 py-2 text-sm font-semibold transition-colors relative ${
                  isHome
                    ? link.active
                      ? "text-[#F0B429] after:absolute after:left-3.5 after:right-3.5 after:bottom-0.5 after:h-0.5 after:bg-[#F0B429] after:rounded-full"
                      : "text-cream-100/85 hover:text-[#F0B429]"
                    : link.active
                    ? "text-terracotta-700 bg-cream-100 rounded-lg"
                    : "text-terracotta-800 hover:text-terracotta-900 hover:bg-cream-100 rounded-lg"
                }`}
              >
                {link.label}
              </Link>
            ))}

            <Link
              href="/admin"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ml-1 ${
                isHome
                  ? "text-cream-200/80 hover:text-cream-50 hover:bg-white/10"
                  : pathname === "/admin"
                  ? "bg-terracotta-800 text-cream-50"
                  : "text-terracotta-700/80 hover:text-terracotta-900 hover:bg-cream-100"
              }`}
              title={isBn ? "অ্যাডমিন প্যানেল" : "Admin Panel"}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{isBn ? "অ্যাডমিন" : "Admin"}</span>
            </Link>
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Search shortcut to catalog */}
            <Link
              href="/#products"
              className={`hidden sm:inline-flex p-2 rounded-full transition-colors ${
                isHome
                  ? "text-cream-100/85 hover:text-[#F0B429] hover:bg-white/10"
                  : "text-terracotta-800 hover:bg-cream-100"
              }`}
              aria-label={isBn ? "দই খুঁজুন" : "Search products"}
              title={isBn ? "দই খুঁজুন" : "Search Doi"}
            >
              <Search className="w-4 h-4" />
            </Link>

            {/* Language Switcher */}
            <div
              className={`inline-flex items-center p-0.5 rounded-full border ${
                isHome
                  ? "bg-white/10 border-white/20"
                  : "bg-cream-100 border-terracotta-900/10"
              }`}
              role="group"
              aria-label={isBn ? "ভাষা পরিবর্তন করুন" : "Switch language"}
            >
              <button
                type="button"
                onClick={() => setLang("bn")}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors ${
                  isBn
                    ? isHome
                      ? "bg-[#F0B429] text-[#1D120C]"
                      : "bg-terracotta-700 text-cream-50"
                    : isHome
                    ? "text-cream-100/80 hover:text-white"
                    : "text-terracotta-800"
                }`}
              >
                বাংলা
              </button>
              <button
                type="button"
                onClick={() => setLang("en")}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors ${
                  !isBn
                    ? isHome
                      ? "bg-[#F0B429] text-[#1D120C]"
                      : "bg-terracotta-700 text-cream-50"
                    : isHome
                    ? "text-cream-100/80 hover:text-white"
                    : "text-terracotta-800"
                }`}
              >
                EN
              </button>
            </div>

            {/* Member Pill */}
            <Link
              href="/membership"
              className={`hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors border ${
                isHome
                  ? "bg-white/10 hover:bg-white/20 border-white/20 text-cream-50"
                  : "bg-white hover:bg-cream-100 border-terracotta-900/10 text-terracotta-900"
              }`}
            >
              {user ? (
                <>
                  <Crown className="w-3.5 h-3.5 text-[#F0B429] shrink-0" />
                  <span className="max-w-[75px] truncate">{firstName}</span>
                </>
              ) : (
                <>
                  <UserIcon className="w-3.5 h-3.5" />
                  <span>{isBn ? "লগইন" : "Login"}</span>
                </>
              )}
            </Link>

            {/* Cart Button */}
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className={`relative inline-flex items-center gap-2 px-3 py-2 rounded-full text-xs sm:text-sm font-bold transition-colors ${
                isHome
                  ? "bg-white/15 hover:bg-white/25 border border-white/20 text-cream-50"
                  : "bg-terracotta-700 hover:bg-terracotta-800 text-cream-50"
              }`}
              aria-label={isBn ? "শপিং কার্ট খুলুন" : "Open shopping cart"}
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[#F0B429] text-[#1D120C] text-[11px] font-extrabold leading-none">
                {isBn ? toBengaliNumber(cartCount) : cartCount}
              </span>
            </button>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className={`lg:hidden p-2 rounded-xl transition-colors ${
                isHome
                  ? "text-cream-50 hover:bg-white/10"
                  : "text-terracotta-800 hover:bg-cream-200"
              }`}
              aria-label={isBn ? "মেনু" : "Menu"}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div
            className={`lg:hidden pb-4 pt-2 border-t space-y-1.5 ${
              isHome ? "border-white/10" : "border-terracotta-900/[0.08]"
            }`}
          >
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  isHome
                    ? link.active
                      ? "bg-[#F0B429] text-[#1D120C]"
                      : "text-cream-100 hover:bg-white/10"
                    : link.active
                    ? "bg-terracotta-700 text-cream-50"
                    : "text-terracotta-900 hover:bg-cream-100"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold ${
                isHome
                  ? "text-cream-200 hover:bg-white/10"
                  : "text-terracotta-800 hover:bg-cream-100"
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              {isBn ? "অ্যাডমিন প্যানেল" : "Admin Panel"}
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
