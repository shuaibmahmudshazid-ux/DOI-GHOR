"use client";

import React, { useMemo, useState } from "react";
import {
  Award,
  Calendar,
  Crown,
  Mail,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { toBengaliNumber, useStore } from "@/context/StoreContext";
import type { Order, User } from "@/types";

export interface AdminMember extends User {
  orderCount: number;
  totalSpent: number;
}

interface AdminMembersTabProps {
  members: AdminMember[];
  orders: Order[];
  loading: boolean;
}

const TIER_STYLES: Record<
  User["membershipTier"],
  { bn: string; en: string; cls: string }
> = {
  classic: {
    bn: "ক্লাসিক",
    en: "Classic",
    cls: "bg-cream-200 text-terracotta-800 border-cream-300",
  },
  gold: {
    bn: "গোল্ড",
    en: "Gold",
    cls: "bg-amber-100 text-amber-800 border-amber-300",
  },
  royal: {
    bn: "রয়্যাল",
    en: "Royal",
    cls: "bg-purple-100 text-purple-800 border-purple-300",
  },
};

export default function AdminMembersTab({
  members,
  orders,
  loading,
}: AdminMembersTabProps) {
  const { lang, tr, formatPrice } = useStore();
  const [search, setSearch] = useState("");
  const [selectedMember, setSelectedMember] = useState<AdminMember | null>(
    null
  );

  const t = (bn: string, en: string) => (lang === "bn" ? bn : en);
  const fmtNum = (n: number) => (lang === "bn" ? toBengaliNumber(n) : String(n));

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return members;
    return members.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        (m.phone || "").toLowerCase().includes(q) ||
        (m.address || "").toLowerCase().includes(q)
    );
  }, [members, search]);

  const selectedMemberOrders = useMemo(() => {
    if (!selectedMember) return [];
    return orders.filter(
      (o) =>
        o.userId === selectedMember.id ||
        (o.customerEmail &&
          o.customerEmail.toLowerCase() === selectedMember.email.toLowerCase())
    );
  }, [selectedMember, orders]);

  const googleCount = useMemo(
    () => members.filter((m) => m.authProvider === "google").length,
    [members]
  );

  const totalPoints = useMemo(
    () => members.reduce((sum, m) => sum + (m.loyaltyPoints || 0), 0),
    [members]
  );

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

  return (
    <div className="space-y-4">
      {/* Search & Summary Bar */}
      <div className="bg-white rounded-2xl p-4 border border-cream-300 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-terracotta-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t(
              "নাম, ইমেইল, ফোন বা ঠিকানা দিয়ে খুঁজুন...",
              "Search by name, email, phone, or address..."
            )}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-cream-300 bg-cream-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="px-3 py-1.5 rounded-xl bg-cream-100 border border-cream-300 text-terracotta-800">
            {t(
              `মোট মেম্বার: ${fmtNum(members.length)}`,
              `Total Members: ${members.length}`
            )}
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-800">
            {t(
              `গুগল লগইন: ${fmtNum(googleCount)}`,
              `Google Sign-In: ${googleCount}`
            )}
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800">
            {t(
              `মোট পয়েন্ট: ${fmtNum(totalPoints)}`,
              `Total Points: ${totalPoints}`
            )}
          </span>
        </div>
      </div>

      {/* Members List */}
      {loading && members.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 border border-cream-300 text-center text-sm text-terracotta-600">
          {t("মেম্বারদের তথ্য লোড হচ্ছে...", "Loading member details...")}
        </div>
      ) : filteredMembers.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 border border-cream-300 text-center space-y-2">
          <Users className="w-8 h-8 text-terracotta-400 mx-auto" />
          <p className="text-sm font-semibold text-terracotta-800">
            {t("কোনো মেম্বার পাওয়া যায়নি", "No members found")}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredMembers.map((member) => {
            const tier = TIER_STYLES[member.membershipTier] || TIER_STYLES.classic;
            const initials = (member.name || member.email || "U")
              .trim()
              .slice(0, 2)
              .toUpperCase();

            return (
              <div
                key={member.id}
                className="bg-white rounded-2xl p-5 border border-cream-300 shadow-sm hover:border-caramel-400 transition flex flex-col justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  {member.avatarUrl ? (
                    <img
                      src={member.avatarUrl}
                      alt={member.name}
                      className="w-12 h-12 rounded-2xl object-cover border border-cream-300 shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-terracotta-700 to-caramel-500 text-cream-50 font-bold text-sm flex items-center justify-center shrink-0">
                      {initials}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h3 className="text-base font-bold text-terracotta-900 truncate">
                        {member.name}
                      </h3>
                      {member.role === "admin" && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-terracotta-700 text-cream-50 text-[10px] font-bold">
                          <ShieldCheck className="w-3 h-3" />
                          {t("অ্যাডমিন", "Admin")}
                        </span>
                      )}
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-bold ${tier.cls}`}
                      >
                        <Crown className="w-3 h-3" />
                        {lang === "bn" ? tier.bn : tier.en} ({fmtNum(member.discountPercent)}%)
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-cream-100 border border-cream-300 text-[10px] font-semibold text-terracotta-700">
                        {member.authProvider === "google" ? "Google" : "Email"}
                      </span>
                    </div>

                    <div className="mt-2 space-y-1 text-xs text-terracotta-700">
                      <p className="flex items-center gap-1.5 truncate">
                        <Mail className="w-3.5 h-3.5 text-terracotta-500 shrink-0" />
                        <span className="truncate">{member.email}</span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-terracotta-500 shrink-0" />
                        <span>
                          {member.phone || t("ফোন নম্বর দেওয়া নেই", "No phone added")}
                        </span>
                      </p>
                      {member.address && (
                        <p className="flex items-start gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-terracotta-500 shrink-0 mt-0.5" />
                          <span className="line-clamp-1">{member.address}</span>
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Stats & Action Footer */}
                <div className="pt-3 border-t border-cream-200 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 text-xs">
                    <span className="inline-flex items-center gap-1 font-semibold text-terracotta-800">
                      <ShoppingBag className="w-3.5 h-3.5 text-blue-600" />
                      {fmtNum(member.orderCount)} {t("অর্ডার", "orders")}
                    </span>
                    <span className="font-bold text-emerald-700">
                      {formatPrice(member.totalSpent)}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                      <Sparkles className="w-3.5 h-3.5" />
                      {fmtNum(member.loyaltyPoints)} {t("পয়েন্ট", "pts")}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedMember(member)}
                    className="px-3.5 py-1.5 rounded-xl bg-cream-100 hover:bg-terracotta-700 hover:text-cream-50 border border-cream-300 text-terracotta-800 text-xs font-semibold transition"
                  >
                    {t("বিস্তারিত দেখুন", "View Details")}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Member Details Modal */}
      {selectedMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-terracotta-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-2xl max-h-[88vh] rounded-3xl shadow-2xl border border-cream-300 flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-gradient-to-r from-terracotta-800 to-terracotta-700 text-cream-50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                {selectedMember.avatarUrl ? (
                  <img
                    src={selectedMember.avatarUrl}
                    alt={selectedMember.name}
                    className="w-11 h-11 rounded-2xl object-cover border border-cream-200/40"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-2xl bg-caramel-500 text-white font-bold flex items-center justify-center">
                    {(selectedMember.name || "U").slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div>
                  <h2 className="text-lg font-bold">{selectedMember.name}</h2>
                  <p className="text-xs text-cream-200">{selectedMember.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMember(null)}
                className="p-2 rounded-xl hover:bg-white/15 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6">
              {/* Profile Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div className="p-3.5 rounded-2xl bg-cream-50 border border-cream-200">
                  <p className="text-[11px] font-semibold text-terracotta-600 uppercase">
                    {t("ফোন নম্বর", "Phone Number")}
                  </p>
                  <p className="font-semibold text-terracotta-900 mt-1">
                    {selectedMember.phone || t("দেওয়া নেই", "Not provided")}
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-cream-50 border border-cream-200">
                  <p className="text-[11px] font-semibold text-terracotta-600 uppercase">
                    {t("যোগদানের তারিখ", "Joined Date")}
                  </p>
                  <p className="font-semibold text-terracotta-900 mt-1 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-terracotta-500" />
                    {formatDate(selectedMember.createdAt)}
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-cream-50 border border-cream-200 sm:col-span-2">
                  <p className="text-[11px] font-semibold text-terracotta-600 uppercase">
                    {t("ডেলিভারি ঠিকানা", "Delivery Address")}
                  </p>
                  <p className="font-semibold text-terracotta-900 mt-1">
                    {selectedMember.address || t("কোনো ঠিকানা সংরক্ষিত নেই", "No saved address")}
                  </p>
                </div>
              </div>

              {/* Membership Stats */}
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200">
                  <Award className="w-4 h-4 text-amber-700 mx-auto mb-1" />
                  <p className="text-lg font-extrabold text-amber-900">
                    {fmtNum(selectedMember.discountPercent)}%
                  </p>
                  <p className="text-[11px] text-amber-800">
                    {t("মেম্বার ডিসকাউন্ট", "Member Discount")}
                  </p>
                </div>
                <div className="p-3 rounded-2xl bg-cream-100 border border-cream-300">
                  <Sparkles className="w-4 h-4 text-caramel-600 mx-auto mb-1" />
                  <p className="text-lg font-extrabold text-terracotta-900">
                    {fmtNum(selectedMember.loyaltyPoints)}
                  </p>
                  <p className="text-[11px] text-terracotta-700">
                    {t("লয়্যালটি পয়েন্ট", "Loyalty Points")}
                  </p>
                </div>
                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200">
                  <ShoppingBag className="w-4 h-4 text-emerald-700 mx-auto mb-1" />
                  <p className="text-lg font-extrabold text-emerald-900">
                    {formatPrice(selectedMember.totalSpent)}
                  </p>
                  <p className="text-[11px] text-emerald-800">
                    {t(
                      `${fmtNum(selectedMember.orderCount)}টি অর্ডার`,
                      `${selectedMember.orderCount} Orders`
                    )}
                  </p>
                </div>
              </div>

              {/* Member's Order History */}
              <div>
                <h3 className="text-sm font-bold text-terracotta-900 mb-3">
                  {t("এই মেম্বারের অর্ডারসমূহ", "Orders by This Member")}
                </h3>
                {selectedMemberOrders.length === 0 ? (
                  <p className="text-xs text-terracotta-600 bg-cream-50 border border-cream-200 rounded-2xl p-4 text-center">
                    {t("এখনো কোনো অর্ডার করেননি।", "No orders placed yet.")}
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {selectedMemberOrders.map((ord) => (
                      <div
                        key={ord.id}
                        className="p-3.5 rounded-2xl bg-cream-50 border border-cream-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <p className="font-bold text-terracotta-900">
                            {ord.orderNumber} • {formatDate(ord.createdAt)}
                          </p>
                          <p className="text-terracotta-700 mt-0.5">
                            {ord.items
                              .map(
                                (it) =>
                                  `${tr(it.productName)} × ${fmtNum(it.quantity)}`
                              )
                              .join(", ")}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="px-2.5 py-1 rounded-full bg-white border border-cream-300 font-semibold text-terracotta-800 capitalize">
                            {ord.orderStatus.replace(/_/g, " ")}
                          </span>
                          <span className="font-extrabold text-terracotta-900">
                            {formatPrice(ord.total)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
