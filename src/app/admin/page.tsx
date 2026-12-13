"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  CreditCard,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  Image as ImageIcon,
  Loader2,
  LogIn,
  MapPin,
  Package,
  Phone,
  Plus,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Trash2,
  TrendingUp,
  Upload,
  Users,
  X,
} from "lucide-react";
import { toBengaliNumber, useStore } from "@/context/StoreContext";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import AdminMembersTab, { type AdminMember } from "@/components/AdminMembersTab";
import type {
  BilingualText,
  DoiCategory,
  Order,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Product,
  ProductVariant,
} from "@/types";

const CATEGORIES: { value: DoiCategory; label: BilingualText }[] = [
  { value: "mishti", label: { bn: "সরা দই / মিষ্টি দই", en: "Shora / Mishti Doi" } },
  { value: "shahi", label: { bn: "শাহী দই", en: "Shahi Doi" } },
  { value: "cup", label: { bn: "কাপ দই", en: "Cup Doi" } },
  { value: "tok", label: { bn: "টক দই", en: "Tok Doi" } },
  { value: "diet", label: { bn: "ডায়েট / সুগার-ফ্রি", en: "Diet / Sugar-Free" } },
];

const PRESET_IMAGES: { url: string; label: BilingualText }[] = [
  { url: "/images/special-shora-doi.jpg", label: { bn: "স্পেশাল সরা দই", en: "Special Shora Doi" } },
  { url: "/images/shahi-doi.jpg", label: { bn: "শাহী দই", en: "Shahi Doi" } },
  { url: "/images/special-cup-doi.jpg", label: { bn: "স্পেশাল কাপ দই", en: "Special Cup Doi" } },
  { url: "/images/doi-tok.svg", label: { bn: "টক দই (SVG)", en: "Tok Doi (SVG)" } },
  { url: "/images/doi-sugarfree.svg", label: { bn: "সুগার-ফ্রি (SVG)", en: "Sugar-Free (SVG)" } },
];

const ORDER_STATUS_OPTIONS: {
  value: OrderStatus;
  label: BilingualText;
  badgeClass: string;
}[] = [
  {
    value: "pending",
    label: { bn: "অপেক্ষমাণ", en: "Pending" },
    badgeClass: "bg-amber-100 text-amber-800 border-amber-200",
  },
  {
    value: "confirmed",
    label: { bn: "নিশ্চিত", en: "Confirmed" },
    badgeClass: "bg-blue-100 text-blue-800 border-blue-200",
  },
  {
    value: "preparing",
    label: { bn: "প্রস্তুত হচ্ছে", en: "Preparing" },
    badgeClass: "bg-indigo-100 text-indigo-800 border-indigo-200",
  },
  {
    value: "out_for_delivery",
    label: { bn: "ডেলিভারির পথে", en: "Out for Delivery" },
    badgeClass: "bg-purple-100 text-purple-800 border-purple-200",
  },
  {
    value: "delivered",
    label: { bn: "ডেলিভার্ড", en: "Delivered" },
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
  {
    value: "cancelled",
    label: { bn: "বাতিল", en: "Cancelled" },
    badgeClass: "bg-red-100 text-red-800 border-red-200",
  },
];

const PAYMENT_STATUS_OPTIONS: {
  value: PaymentStatus;
  label: BilingualText;
  badgeClass: string;
}[] = [
  {
    value: "pending",
    label: { bn: "বাকি (Pending)", en: "Pending" },
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
  },
  {
    value: "demo_authorized",
    label: { bn: "অনুমোদিত (Demo)", en: "Demo Authorized" },
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
  },
  {
    value: "paid",
    label: { bn: "পরিশোধিত (Paid)", en: "Paid" },
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
];

const PAYMENT_METHOD_LABELS: Record<PaymentMethod, BilingualText> = {
  cod: { bn: "ক্যাশ অন ডেলিভারি (COD)", en: "Cash on Delivery (COD)" },
  bkash: { bn: "বিকাশ (bKash)", en: "bKash" },
  nagad: { bn: "নগদ (Nagad)", en: "Nagad" },
  sslcommerz: { bn: "এসএসএলকমার্জ (SSLCommerz)", en: "SSLCommerz" },
};

interface ProductFormState {
  id?: string;
  nameBn: string;
  nameEn: string;
  descriptionBn: string;
  descriptionEn: string;
  category: DoiCategory;
  badgeBn: string;
  badgeEn: string;
  imageUrl: string;
  featured: boolean;
  active: boolean;
  variants: ProductVariant[];
}

function createEmptyVariant(): ProductVariant {
  return {
    id: `var-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    label: { bn: "৫০০ গ্রাম হাঁড়ি", en: "500g Clay Hari" },
    weightGrams: 500,
    price: 240,
    stock: 25,
  };
}

function createEmptyProductForm(): ProductFormState {
  return {
    nameBn: "",
    nameEn: "",
    descriptionBn: "",
    descriptionEn: "",
    category: "mishti",
    badgeBn: "",
    badgeEn: "",
    imageUrl: "/images/doi-mishti.svg",
    featured: false,
    active: true,
    variants: [createEmptyVariant()],
  };
}

function productToFormState(product: Product): ProductFormState {
  return {
    id: product.id,
    nameBn: product.name.bn,
    nameEn: product.name.en,
    descriptionBn: product.description.bn,
    descriptionEn: product.description.en,
    category: product.category,
    badgeBn: product.badge?.bn ?? "",
    badgeEn: product.badge?.en ?? "",
    imageUrl: product.imageUrl || "/images/doi-mishti.svg",
    featured: product.featured,
    active: product.active,
    variants:
      product.variants.length > 0
        ? product.variants.map((v) => ({
            ...v,
            label: { ...v.label },
          }))
        : [createEmptyVariant()],
  };
}

export default function AdminPage() {
  const { lang, tr, formatPrice, user, loadingAuth, setUser, refreshProducts } =
    useStore();

  const t = useCallback(
    (bn: string, en: string) => (lang === "bn" ? bn : en),
    [lang]
  );

  const fmtNum = useCallback(
    (n: number | string) => (lang === "bn" ? toBengaliNumber(n) : String(n)),
    [lang]
  );

  // Auth login state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Dashboard state
  const [activeTab, setActiveTab] = useState<"products" | "orders" | "members">(
    "products"
  );
  const [adminProducts, setAdminProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [members, setMembers] = useState<AdminMember[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Product management state
  const [productSearch, setProductSearch] = useState("");
  const [uploadingProductId, setUploadingProductId] = useState<string | null>(
    null
  );
  const [togglingProductId, setTogglingProductId] = useState<string | null>(
    null
  );
  const [deletingProductId, setDeletingProductId] = useState<string | null>(
    null
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formState, setFormState] = useState<ProductFormState>(
    createEmptyProductForm()
  );
  const [modalUploading, setModalUploading] = useState(false);
  const [modalSaving, setModalSaving] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Order management state
  const [orderStatusFilter, setOrderStatusFilter] = useState<
    "all" | OrderStatus
  >("all");
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  const showToast = useCallback(
    (type: "success" | "error", message: string) => {
      setToast({ type, message });
    },
    []
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const oauthError = params.get("oauth_error");
    if (oauthError === "not_configured") {
      setLoginError(
        t(
          "Google OAuth এখনো .env.local ফাইলে কনফিগার করা হয়নি।",
          "Google OAuth is not configured yet in .env.local."
        )
      );
    } else if (oauthError) {
      setLoginError(
        t(
          "Google OAuth লগইন সম্পন্ন হয়নি। আবার চেষ্টা করুন।",
          "Google OAuth sign-in failed. Please try again."
        )
      );
    }
  }, [t]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const fetchAdminData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [prodRes, ordRes, usrRes] = await Promise.all([
        fetch("/api/products?all=true", { cache: "no-store" }),
        fetch("/api/orders", { cache: "no-store" }),
        fetch("/api/users", { cache: "no-store" }),
      ]);

      if (prodRes.ok) {
        const prodData = await prodRes.json();
        setAdminProducts(prodData.products || []);
      }
      if (ordRes.ok) {
        const ordData = await ordRes.json();
        setOrders(ordData.orders || []);
      }
      if (usrRes.ok) {
        const usrData = await usrRes.json();
        setMembers(usrData.users || []);
      }
    } catch {
      showToast(
        "error",
        t(
          "অ্যাডমিন ডেটা লোড করতে সমস্যা হয়েছে।",
          "Failed to load admin dashboard data."
        )
      );
    } finally {
      setLoadingData(false);
    }
  }, [showToast, t]);

  useEffect(() => {
    if (user?.role === "admin") {
      fetchAdminData();
    }
  }, [user, fetchAdminData]);

  // Login handlers
  const handleLogin = async (email: string, password: string) => {
    setLoggingIn(true);
    setLoginError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(
          data.error || t("লগইন ব্যর্থ হয়েছে।", "Login failed.")
        );
        return;
      }
      setUser(data.user);
      if (data.user?.role !== "admin") {
        setLoginError(
          t(
            "এই অ্যাকাউন্টটি অ্যাডমিন নয়। অনুগ্রহ করে অ্যাডমিন অ্যাকাউন্ট দিয়ে লগইন করুন।",
            "This account does not have admin privileges. Please sign in as an admin."
          )
        );
      }
    } catch {
      setLoginError(
        t("সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে।", "Could not connect to server.")
      );
    } finally {
      setLoggingIn(false);
    }
  };

  const handleManualLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleLogin(loginEmail, loginPassword);
  };

  const handleDemoAdminLogin = () => {
    setLoginEmail("admin@doighor.com");
    setLoginPassword("admin123");
    handleLogin("admin@doighor.com", "admin123");
  };

  // Image upload helper
  const uploadImageFile = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });
    const data = await res.json();
    if (!res.ok || !data.imageUrl) {
      throw new Error(
        data.error ||
          t("ছবি আপলোড করতে ব্যর্থ হয়েছে।", "Failed to upload image.")
      );
    }
    return data.imageUrl as string;
  };

  // Quick photo replacement right on product row/card
  const handleQuickImageUpload = async (product: Product, file: File) => {
    setUploadingProductId(product.id);
    try {
      const imageUrl = await uploadImageFile(file);
      const res = await fetch(`/api/products/${product.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageUrl }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(
          data.error ||
            t("ছবি আপডেট করতে ব্যর্থ হয়েছে।", "Failed to update product photo.")
        );
      }
      setAdminProducts((prev) =>
        prev.map((p) => (p.id === product.id ? data.product : p))
      );
      await refreshProducts();
      showToast(
        "success",
        t(
          `"${product.name.bn}"-এর ছবি আপডেট হয়েছে!`,
          `Photo updated for "${product.name.en}"!`
        )
      );
    } catch (err) {
      showToast(
        "error",
        err instanceof Error
          ? err.message
          : t("ছবি আপলোড ব্যর্থ হয়েছে।", "Image upload failed.")
      );
    } finally {
      setUploadingProductId(null);
    }
  };

  // Modal photo upload
  const handleModalImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setModalUploading(true);
    setModalError(null);
    try {
      const imageUrl = await uploadImageFile(file);
      setFormState((prev) => ({ ...prev, imageUrl }));
      showToast(
        "success",
        t("ছবি সফলভাবে আপলোড হয়েছে!", "Image uploaded successfully!")
      );
    } catch (err) {
      setModalError(
        err instanceof Error
          ? err.message
          : t("ছবি আপলোড করতে সমস্যা হয়েছে।", "Failed to upload image.")
      );
    } finally {
      setModalUploading(false);
    }
  };

  // Toggle Active / Hidden
  const handleToggleActive = async (product: Product) => {
    setTogglingProductId(product.id);
    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !product.active }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed");
      }
      setAdminProducts((prev) =>
        prev.map((p) => (p.id === product.id ? data.product : p))
      );
      await refreshProducts();
      showToast(
        "success",
        data.product.active
          ? t("পণ্যটি দোকানে দৃশ্যমান করা হয়েছে।", "Product is now visible in store.")
          : t("পণ্যটি দোকান থেকে লুকানো হয়েছে।", "Product is now hidden from store.")
      );
    } catch {
      showToast(
        "error",
        t("স্ট্যাটাস পরিবর্তন করতে ব্যর্থ হয়েছে।", "Failed to update visibility.")
      );
    } finally {
      setTogglingProductId(null);
    }
  };

  // Delete product
  const handleDeleteProduct = async (product: Product) => {
    setDeletingProductId(product.id);
    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed");
      }
      setAdminProducts((prev) => prev.filter((p) => p.id !== product.id));
      setConfirmDeleteId(null);
      await refreshProducts();
      showToast(
        "success",
        t(
          `"${product.name.bn}" মুছে ফেলা হয়েছে।`,
          `"${product.name.en}" deleted.`
        )
      );
    } catch {
      showToast(
        "error",
        t("পণ্য মুছে ফেলতে ব্যর্থ হয়েছে।", "Failed to delete product.")
      );
    } finally {
      setDeletingProductId(null);
    }
  };

  // Modal open helpers
  const openCreateModal = () => {
    setFormState(createEmptyProductForm());
    setModalError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setFormState(productToFormState(product));
    setModalError(null);
    setIsModalOpen(true);
  };

  // Variant editor helpers
  const handleAddVariant = () => {
    setFormState((prev) => ({
      ...prev,
      variants: [...prev.variants, createEmptyVariant()],
    }));
  };

  const handleRemoveVariant = (variantId: string) => {
    setFormState((prev) => {
      if (prev.variants.length <= 1) return prev;
      return {
        ...prev,
        variants: prev.variants.filter((v) => v.id !== variantId),
      };
    });
  };

  const handleVariantChange = (
    variantId: string,
    field: "labelBn" | "labelEn" | "weightGrams" | "price" | "stock",
    value: string
  ) => {
    setFormState((prev) => ({
      ...prev,
      variants: prev.variants.map((v) => {
        if (v.id !== variantId) return v;
        if (field === "labelBn") {
          return { ...v, label: { ...v.label, bn: value } };
        }
        if (field === "labelEn") {
          return { ...v, label: { ...v.label, en: value } };
        }
        const num = Number(value);
        return {
          ...v,
          [field]: Number.isFinite(num) ? Math.max(0, num) : 0,
        };
      }),
    }));
  };

  // Save product (create or update)
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);

    if (
      (!formState.nameBn.trim() && !formState.nameEn.trim()) ||
      (!formState.descriptionBn.trim() && !formState.descriptionEn.trim())
    ) {
      setModalError(
        t(
          "দইয়ের নাম ও বিবরণ পূরণ করা আবশ্যক।",
          "Product name and description are required."
        )
      );
      return;
    }

    const validVariants = formState.variants.filter(
      (v) =>
        (v.label.bn.trim() || v.label.en.trim()) &&
        v.weightGrams > 0 &&
        v.price >= 0
    );

    if (validVariants.length === 0) {
      setModalError(
        t(
          "অন্তত একটি সঠিক ওজন ও মূল্যের ভ্যারিয়েন্ট দিন।",
          "Please provide at least one valid size variant with weight and price."
        )
      );
      return;
    }

    const hasBadge = formState.badgeBn.trim() || formState.badgeEn.trim();
    const payload = {
      name: {
        bn: formState.nameBn.trim() || formState.nameEn.trim(),
        en: formState.nameEn.trim() || formState.nameBn.trim(),
      },
      description: {
        bn: formState.descriptionBn.trim() || formState.descriptionEn.trim(),
        en: formState.descriptionEn.trim() || formState.descriptionBn.trim(),
      },
      category: formState.category,
      badge: hasBadge
        ? {
            bn: formState.badgeBn.trim() || formState.badgeEn.trim(),
            en: formState.badgeEn.trim() || formState.badgeBn.trim(),
          }
        : null,
      imageUrl: formState.imageUrl.trim() || "/images/doi-mishti.svg",
      featured: formState.featured,
      active: formState.active,
      variants: validVariants.map((v) => ({
        id: v.id,
        label: {
          bn: v.label.bn.trim() || v.label.en.trim(),
          en: v.label.en.trim() || v.label.bn.trim(),
        },
        weightGrams: Math.round(v.weightGrams),
        price: Math.round(v.price),
        stock: Math.round(v.stock),
      })),
    };

    setModalSaving(true);
    try {
      const isEditing = Boolean(formState.id);
      const url = isEditing
        ? `/api/products/${formState.id}`
        : "/api/products";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(
          data.error ||
            t("পণ্য সংরক্ষণ করতে ব্যর্থ হয়েছে।", "Failed to save product.")
        );
      }

      if (isEditing) {
        setAdminProducts((prev) =>
          prev.map((p) => (p.id === formState.id ? data.product : p))
        );
      } else {
        setAdminProducts((prev) => [data.product, ...prev]);
      }

      await refreshProducts();
      setIsModalOpen(false);
      showToast(
        "success",
        isEditing
          ? t("দইয়ের তথ্য আপডেট করা হয়েছে!", "Doi product updated!")
          : t("নতুন দই সফলভাবে যোগ করা হয়েছে!", "New Doi product added!")
      );
    } catch (err) {
      setModalError(
        err instanceof Error
          ? err.message
          : t("সংরক্ষণ করতে সমস্যা হয়েছে।", "Failed to save product.")
      );
    } finally {
      setModalSaving(false);
    }
  };

  // Order status / payment status update
  const handleUpdateOrder = async (
    orderId: string,
    updates: { orderStatus?: OrderStatus; paymentStatus?: PaymentStatus }
  ) => {
    setUpdatingOrderId(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(
          data.error ||
            t("অর্ডার আপডেট করতে ব্যর্থ হয়েছে।", "Failed to update order.")
        );
      }
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? data.order : o))
      );
      showToast(
        "success",
        t("অর্ডার স্ট্যাটাস আপডেট হয়েছে।", "Order status updated.")
      );
    } catch (err) {
      showToast(
        "error",
        err instanceof Error
          ? err.message
          : t("অর্ডার আপডেট ব্যর্থ হয়েছে।", "Failed to update order.")
      );
    } finally {
      setUpdatingOrderId(null);
    }
  };

  // Derived KPIs & filtered lists
  const kpis = useMemo(() => {
    const totalProducts = adminProducts.length;
    const activeProducts = adminProducts.filter((p) => p.active !== false).length;
    const totalOrders = orders.length;
    const pendingOrders = orders.filter(
      (o) => o.orderStatus === "pending"
    ).length;
    const totalRevenue = orders
      .filter((o) => o.orderStatus !== "cancelled")
      .reduce((sum, o) => sum + (o.total || 0), 0);

    return {
      totalProducts,
      activeProducts,
      totalOrders,
      pendingOrders,
      totalRevenue,
    };
  }, [adminProducts, orders]);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return adminProducts;
    return adminProducts.filter(
      (p) =>
        p.name.bn.toLowerCase().includes(q) ||
        p.name.en.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [adminProducts, productSearch]);

  const filteredOrders = useMemo(() => {
    if (orderStatusFilter === "all") return orders;
    return orders.filter((o) => o.orderStatus === orderStatusFilter);
  }, [orders, orderStatusFilter]);

  const orderCountsByStatus = useMemo(() => {
    const counts: Record<string, number> = { all: orders.length };
    for (const opt of ORDER_STATUS_OPTIONS) {
      counts[opt.value] = 0;
    }
    for (const o of orders) {
      counts[o.orderStatus] = (counts[o.orderStatus] || 0) + 1;
    }
    return counts;
  }, [orders]);

  // Loading auth state
  if (loadingAuth) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="flex flex-col items-center gap-3 text-terracotta-700">
          <Loader2 className="w-8 h-8 animate-spin text-terracotta-600" />
          <p className="text-sm font-medium">
            {t("অ্যাডমিন প্যানেল লোড হচ্ছে...", "Loading Admin Panel...")}
          </p>
        </div>
      </div>
    );
  }

  // Access Guard: Admin Sign-In Card
  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-gradient-to-b from-cream-50 to-cream-100">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-cream-300 overflow-hidden">
          <div className="bg-gradient-to-r from-terracotta-800 to-terracotta-700 px-6 py-6 text-cream-50">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-cream-100/15 border border-cream-100/25 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6 text-caramel-400" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight">
                  {t("দই ঘর — অ্যাডমিন প্যানেল", "DOI GHOR — Admin Portal")}
                </h1>
                <p className="text-xs text-cream-200 mt-0.5">
                  {t(
                    "দোকান মালিক ও অ্যাডমিন প্রবেশাধিকার",
                    "Shop Owner & Admin Access"
                  )}
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-5">
            {user && user.role !== "admin" && (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-sm flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold">
                    {t(
                      `আপনি "${user.name}" হিসেবে লগইন আছেন`,
                      `Signed in as "${user.name}"`
                    )}
                  </p>
                  <p className="text-xs mt-0.5">
                    {t(
                      "ড্যাশবোর্ড দেখতে অ্যাডমিন অ্যাকাউন্ট দিয়ে লগইন করুন।",
                      "Please sign in with an admin account to access the shop dashboard."
                    )}
                  </p>
                </div>
              </div>
            )}

            {/* Google OAuth Sign-In */}
            <GoogleSignInButton nextPath="/admin" />

            {/* 1-Click Demo Admin Login */}
            <div className="p-4 rounded-2xl bg-cream-100 border border-cream-300 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-terracotta-700">
                  {t("দ্রুত ডেমো টেস্ট", "Quick Demo Access")}
                </span>
                <span className="text-[11px] font-mono bg-white px-2 py-0.5 rounded border border-cream-300 text-terracotta-800">
                  admin@doighor.com / admin123
                </span>
              </div>
              <button
                type="button"
                disabled={loggingIn}
                onClick={handleDemoAdminLogin}
                className="w-full py-2.5 px-4 rounded-xl bg-caramel-500 hover:bg-caramel-600 text-white font-semibold text-sm shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {loggingIn ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                {t(
                  "১-ক্লিকে ডেমো অ্যাডমিন লগইন করুন",
                  "1-Click Login as Demo Admin"
                )}
              </button>
            </div>

            <div className="relative flex items-center justify-center">
              <div className="border-t border-cream-200 w-full" />
              <span className="bg-white px-3 text-xs text-terracotta-600 font-medium whitespace-nowrap">
                {t("অথবা ইমেইল দিয়ে লগইন করুন", "Or sign in manually")}
              </span>
              <div className="border-t border-cream-200 w-full" />
            </div>

            {loginError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleManualLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-terracotta-800 mb-1.5">
                  {t("অ্যাডমিন ইমেইল", "Admin Email")}
                </label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="admin@doighor.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-terracotta-800 mb-1.5">
                  {t("পাসওয়ার্ড", "Password")}
                </label>
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta-500"
                />
              </div>

              <button
                type="submit"
                disabled={loggingIn}
                className="w-full py-2.5 px-4 rounded-xl bg-terracotta-600 hover:bg-terracotta-700 text-white font-semibold text-sm shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {loggingIn ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <LogIn className="w-4 h-4" />
                )}
                {t("অ্যাডমিন সাইন ইন", "Sign In to Admin")}
              </button>
            </form>

            <div className="pt-2 text-center">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-terracotta-600 hover:text-terracotta-800"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                {t("দোকানে ফিরে যান", "Back to Storefront")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream-50 pb-16">
      {/* Toast notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm animate-fade-in">
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-lg border text-sm font-medium ${
              toast.type === "success"
                ? "bg-emerald-900 text-emerald-50 border-emerald-700"
                : "bg-red-900 text-red-50 border-red-700"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-300 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Top Admin Banner */}
      <div className="bg-gradient-to-r from-terracotta-900 via-terracotta-800 to-terracotta-700 text-cream-50 border-b border-terracotta-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-caramel-400 text-xs font-semibold uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4" />
                <span>{t("দোকান মালিক ড্যাশবোর্ড", "Shop Owner Dashboard")}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold mt-1">
                {t("দই ঘর — অ্যাডমিন কনসোল", "DOI GHOR — Admin Console")}
              </h1>
              <p className="text-xs sm:text-sm text-cream-200 mt-1">
                {t(
                  `স্বাগতম, ${user.name}। আপনার দইয়ের ছবি, মূল্য ও গ্রাহকদের অর্ডার সহজেই পরিচালনা করুন।`,
                  `Welcome, ${user.name}. Manage your Doi catalog, custom photos, pricing, and customer orders.`
                )}
              </p>
            </div>

            <div className="flex items-center gap-2.5 self-start sm:self-auto">
              <button
                type="button"
                onClick={fetchAdminData}
                disabled={loadingData}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cream-100/10 hover:bg-cream-100/20 border border-cream-100/20 text-xs font-semibold transition disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${loadingData ? "animate-spin" : ""}`}
                />
                {t("রিফ্রেশ", "Refresh")}
              </button>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-caramel-500 hover:bg-caramel-600 text-white text-xs font-semibold transition shadow-sm"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                {t("দোকান দেখুন", "View Storefront")}
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-4 space-y-6">
        {/* Top KPI Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 pt-6">
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-cream-300 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-terracotta-600">
                {t("মোট দই আইটেম", "Total Doi Products")}
              </span>
              <div className="w-9 h-9 rounded-xl bg-cream-100 flex items-center justify-center text-terracotta-600">
                <Package className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-bold text-terracotta-900 mt-2">
              {fmtNum(kpis.totalProducts)}
            </p>
            <p className="text-xs text-terracotta-600 mt-1">
              {t(
                `${fmtNum(kpis.activeProducts)}টি দোকানে চালু আছে`,
                `${kpis.activeProducts} active in store`
              )}
            </p>
          </div>

          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-cream-300 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-terracotta-600">
                {t("মোট অর্ডার", "Total Orders")}
              </span>
              <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                <ShoppingBag className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-bold text-terracotta-900 mt-2">
              {fmtNum(kpis.totalOrders)}
            </p>
            <p className="text-xs text-terracotta-600 mt-1">
              {t("সকল সময়ের অর্ডার", "All-time customer orders")}
            </p>
          </div>

          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-cream-300 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-terracotta-600">
                {t("অপেক্ষমাণ অর্ডার", "Pending Orders")}
              </span>
              <div className="w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-bold text-terracotta-900 mt-2">
              {fmtNum(kpis.pendingOrders)}
            </p>
            <p className="text-xs text-amber-700 mt-1">
              {t("নিশ্চিতকরণের অপেক্ষায়", "Awaiting confirmation")}
            </p>
          </div>

          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-cream-300 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-terracotta-600">
                {t("মোট বিক্রি", "Total Revenue")}
              </span>
              <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-bold text-terracotta-900 mt-2">
              {formatPrice(kpis.totalRevenue)}
            </p>
            <p className="text-xs text-emerald-700 mt-1">
              {t("বাতিল বাদে মোট অর্ডার", "Excludes cancelled orders")}
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-2 rounded-2xl border border-cream-300 shadow-sm">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("products")}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
                activeTab === "products"
                  ? "bg-terracotta-600 text-white shadow-sm"
                  : "text-terracotta-700 hover:bg-cream-100"
              }`}
            >
              <ImageIcon className="w-4 h-4" />
              {t("দই ও ছবি ম্যানেজমেন্ট", "Doi & Image Management")}
              <span
                className={`text-xs px-2 py-0.5 rounded-full ${
                  activeTab === "products"
                    ? "bg-white/20 text-white"
                    : "bg-cream-200 text-terracotta-800"
                }`}
              >
                {fmtNum(adminProducts.length)}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("orders")}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
                activeTab === "orders"
                  ? "bg-terracotta-600 text-white shadow-sm"
                  : "text-terracotta-700 hover:bg-cream-100"
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              {t("অর্ডার ম্যানেজমেন্ট", "Customer Orders")}
              <span
                className={`text-xs px-2 py-0.5 rounded-full ${
                  activeTab === "orders"
                    ? "bg-white/20 text-white"
                    : "bg-cream-200 text-terracotta-800"
                }`}
              >
                {fmtNum(orders.length)}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("members")}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
                activeTab === "members"
                  ? "bg-terracotta-600 text-white shadow-sm"
                  : "text-terracotta-700 hover:bg-cream-100"
              }`}
            >
              <Users className="w-4 h-4" />
              {t("মেম্বার তালিকা", "Members")}
              <span
                className={`text-xs px-2 py-0.5 rounded-full ${
                  activeTab === "members"
                    ? "bg-white/20 text-white"
                    : "bg-cream-200 text-terracotta-800"
                }`}
              >
                {fmtNum(members.length)}
              </span>
            </button>
          </div>

          {activeTab === "products" && (
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-caramel-500 hover:bg-caramel-600 text-white text-sm font-semibold shadow-sm transition"
            >
              <Plus className="w-4 h-4" />
              {t("নতুন দই যোগ করুন", "Add New Doi Product")}
            </button>
          )}
        </div>

        {/* TAB 1: PRODUCT & IMAGE MANAGEMENT */}
        {activeTab === "products" && (
          <div className="space-y-4">
            {/* Quick tip banner + search */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-cream-100 border border-cream-300 rounded-2xl p-4">
              <div className="flex items-start gap-2.5 text-xs sm:text-sm text-terracotta-800">
                <Upload className="w-4 h-4 text-terracotta-600 mt-0.5 shrink-0" />
                <span>
                  {t(
                    'টিপস: প্রতিটি দই কার্ডের "ছবি পরিবর্তন করুন" বাটনে ক্লিক করে সরাসরি আপনার কম্পিউটার থেকে আসল দইয়ের ছবি আপলোড করতে পারবেন।',
                    'Tip: Click "Upload / Change Photo" directly on any Doi card to replace the placeholder SVG with your real Doi photo from your computer.'
                  )}
                </span>
              </div>

              <input
                type="text"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder={t("দই খুঁজুন...", "Search Doi products...")}
                className="w-full md:w-64 px-3.5 py-2 rounded-xl border border-cream-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-terracotta-500"
              />
            </div>

            {loadingData && adminProducts.length === 0 ? (
              <div className="bg-white rounded-2xl border border-cream-300 p-12 text-center">
                <Loader2 className="w-7 h-7 animate-spin text-terracotta-600 mx-auto" />
                <p className="text-sm text-terracotta-700 mt-2">
                  {t("দইয়ের তালিকা লোড হচ্ছে...", "Loading Doi catalog...")}
                </p>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="bg-white rounded-2xl border border-cream-300 p-12 text-center space-y-3">
                <Package className="w-10 h-10 text-terracotta-500 mx-auto opacity-60" />
                <p className="text-sm font-medium text-terracotta-700">
                  {t("কোনো দই পণ্য পাওয়া যায়নি।", "No Doi products found.")}
                </p>
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-terracotta-600 text-white text-sm font-semibold"
                >
                  <Plus className="w-4 h-4" />
                  {t("প্রথম দই যোগ করুন", "Add First Doi Product")}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredProducts.map((product) => {
                  const categoryLabel =
                    CATEGORIES.find((c) => c.value === product.category)
                      ?.label ?? { bn: product.category, en: product.category };
                  const isUploadingPhoto = uploadingProductId === product.id;
                  const isToggling = togglingProductId === product.id;
                  const isDeleting = deletingProductId === product.id;
                  const isConfirmingDelete = confirmDeleteId === product.id;

                  return (
                    <div
                      key={product.id}
                      className={`bg-white rounded-2xl border shadow-sm overflow-hidden transition ${
                        product.active
                          ? "border-cream-300"
                          : "border-cream-300 opacity-75 bg-cream-50/70"
                      }`}
                    >
                      <div className="p-4 sm:p-5 flex flex-col sm:flex-row gap-4">
                        {/* Image & Quick Photo Upload */}
                        <div className="sm:w-36 shrink-0 flex flex-col gap-2">
                          <div className="relative aspect-square rounded-2xl bg-cream-100 border border-cream-200 overflow-hidden flex items-center justify-center">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={product.imageUrl || "/images/doi-mishti.svg"}
                              alt={tr(product.name)}
                              className="w-full h-full object-cover"
                            />
                            {isUploadingPhoto && (
                              <div className="absolute inset-0 bg-terracotta-900/60 flex items-center justify-center">
                                <Loader2 className="w-6 h-6 animate-spin text-white" />
                              </div>
                            )}
                            {!product.active && (
                              <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-terracotta-900/80 text-white text-[10px] font-semibold">
                                {t("লুকানো", "Hidden")}
                              </span>
                            )}
                          </div>

                          <label
                            className={`cursor-pointer w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-terracotta-500/30 bg-cream-100 hover:bg-cream-200 text-terracotta-800 text-xs font-semibold transition ${
                              isUploadingPhoto ? "pointer-events-none opacity-60" : ""
                            }`}
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>
                              {isUploadingPhoto
                                ? t("আপলোড হচ্ছে...", "Uploading...")
                                : t("ছবি পরিবর্তন", "Change Photo")}
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                e.target.value = "";
                                if (file) {
                                  handleQuickImageUpload(product, file);
                                }
                              }}
                            />
                          </label>
                        </div>

                        {/* Product Info & Actions */}
                        <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                              <span className="px-2.5 py-0.5 rounded-full bg-cream-200 text-terracotta-800 text-[11px] font-semibold">
                                {tr(categoryLabel)}
                              </span>
                              {product.badge && (
                                <span className="px-2.5 py-0.5 rounded-full bg-caramel-400/20 text-caramel-600 text-[11px] font-semibold">
                                  {tr(product.badge)}
                                </span>
                              )}
                              {product.featured && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-semibold">
                                  <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                                  {t("ফিচার্ড", "Featured")}
                                </span>
                              )}
                            </div>

                            <h3 className="text-base font-bold text-terracotta-900 leading-snug">
                              {tr(product.name)}
                            </h3>
                            <p className="text-xs text-terracotta-600 mt-0.5">
                              {lang === "bn" ? product.name.en : product.name.bn}
                            </p>
                            <p className="text-xs text-terracotta-700 mt-1.5 line-clamp-2">
                              {tr(product.description)}
                            </p>

                            {/* Variants summary */}
                            <div className="flex flex-wrap gap-1.5 mt-2.5">
                              {product.variants.map((v) => (
                                <span
                                  key={v.id}
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-cream-50 border border-cream-300 text-[11px] text-terracotta-800"
                                >
                                  <span className="font-medium">
                                    {tr(v.label)}
                                  </span>
                                  <span className="text-terracotta-600 font-bold">
                                    {formatPrice(v.price)}
                                  </span>
                                  <span className="text-terracotta-500">
                                    ({t("স্টক", "Qty")}: {fmtNum(v.stock)})
                                  </span>
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* Row Actions */}
                          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-cream-200">
                            <button
                              type="button"
                              onClick={() => handleToggleActive(product)}
                              disabled={isToggling}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                                product.active
                                  ? "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                                  : "bg-gray-100 border-gray-300 text-gray-700 hover:bg-gray-200"
                              }`}
                            >
                              {isToggling ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : product.active ? (
                                <Eye className="w-3.5 h-3.5" />
                              ) : (
                                <EyeOff className="w-3.5 h-3.5" />
                              )}
                              {product.active
                                ? t("সক্রিয়", "Active")
                                : t("লুকানো", "Hidden")}
                            </button>

                            <button
                              type="button"
                              onClick={() => openEditModal(product)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-cream-100 hover:bg-cream-200 text-terracotta-800 border border-cream-300 transition"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              {t("সম্পাদনা", "Edit")}
                            </button>

                            {isConfirmingDelete ? (
                              <div className="inline-flex items-center gap-1.5 ml-auto">
                                <button
                                  type="button"
                                  disabled={isDeleting}
                                  onClick={() => handleDeleteProduct(product)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-red-600 hover:bg-red-700 text-white transition"
                                >
                                  {isDeleting && (
                                    <Loader2 className="w-3 h-3 animate-spin" />
                                  )}
                                  {t("নিশ্চিত মুছুন", "Confirm")}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-cream-100 text-terracotta-700"
                                >
                                  {t("বাতিল", "Cancel")}
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(product.id)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 transition ml-auto"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                {t("মুছুন", "Delete")}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: ORDER MANAGEMENT */}
        {activeTab === "orders" && (
          <div className="space-y-4">
            {/* Status filter pills */}
            <div className="flex flex-wrap items-center gap-2 bg-white p-3 rounded-2xl border border-cream-300 shadow-sm">
              <button
                type="button"
                onClick={() => setOrderStatusFilter("all")}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                  orderStatusFilter === "all"
                    ? "bg-terracotta-600 text-white"
                    : "bg-cream-100 text-terracotta-800 hover:bg-cream-200"
                }`}
              >
                {t("সকল অর্ডার", "All")} ({fmtNum(orderCountsByStatus.all || 0)})
              </button>
              {ORDER_STATUS_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setOrderStatusFilter(opt.value)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                    orderStatusFilter === opt.value
                      ? "bg-terracotta-600 text-white"
                      : "bg-cream-100 text-terracotta-800 hover:bg-cream-200"
                  }`}
                >
                  {tr(opt.label)} ({fmtNum(orderCountsByStatus[opt.value] || 0)})
                </button>
              ))}
            </div>

            {loadingData && orders.length === 0 ? (
              <div className="bg-white rounded-2xl border border-cream-300 p-12 text-center">
                <Loader2 className="w-7 h-7 animate-spin text-terracotta-600 mx-auto" />
                <p className="text-sm text-terracotta-700 mt-2">
                  {t("অর্ডার লোড হচ্ছে...", "Loading customer orders...")}
                </p>
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="bg-white rounded-2xl border border-cream-300 p-12 text-center space-y-2">
                <ShoppingBag className="w-10 h-10 text-terracotta-500 mx-auto opacity-60" />
                <p className="text-sm font-medium text-terracotta-700">
                  {t(
                    "এই ক্যাটাগরিতে কোনো অর্ডার নেই।",
                    "No orders found for this status."
                  )}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order) => {
                  const statusMeta =
                    ORDER_STATUS_OPTIONS.find(
                      (s) => s.value === order.orderStatus
                    ) ?? ORDER_STATUS_OPTIONS[0];
                  const paymentMeta =
                    PAYMENT_STATUS_OPTIONS.find(
                      (p) => p.value === order.paymentStatus
                    ) ?? PAYMENT_STATUS_OPTIONS[0];
                  const isUpdating = updatingOrderId === order.id;

                  return (
                    <div
                      key={order.id}
                      className="bg-white rounded-2xl border border-cream-300 shadow-sm p-4 sm:p-5 space-y-4"
                    >
                      {/* Header */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-cream-200">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-mono text-sm font-bold text-terracotta-900 bg-cream-100 px-3 py-1 rounded-xl border border-cream-300">
                            #{order.orderNumber}
                          </span>
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${statusMeta.badgeClass}`}
                          >
                            {tr(statusMeta.label)}
                          </span>
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${paymentMeta.badgeClass}`}
                          >
                            {tr(paymentMeta.label)}
                          </span>
                        </div>

                        <div className="flex items-center gap-3 text-xs text-terracotta-600">
                          {isUpdating && (
                            <span className="inline-flex items-center gap-1 text-terracotta-700 font-semibold">
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              {t("আপডেট হচ্ছে...", "Updating...")}
                            </span>
                          )}
                          <span>
                            {new Date(order.createdAt).toLocaleString(
                              lang === "bn" ? "bn-BD" : "en-US",
                              {
                                dateStyle: "medium",
                                timeStyle: "short",
                              }
                            )}
                          </span>
                        </div>
                      </div>

                      {/* Body Grid */}
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                        {/* Customer & Delivery */}
                        <div className="space-y-2 text-sm">
                          <p className="font-bold text-terracotta-900">
                            {order.customerName}
                          </p>
                          <p className="flex items-center gap-2 text-xs text-terracotta-700">
                            <Phone className="w-3.5 h-3.5 text-terracotta-500 shrink-0" />
                            <span>{order.customerPhone}</span>
                          </p>
                          <p className="flex items-start gap-2 text-xs text-terracotta-700">
                            <MapPin className="w-3.5 h-3.5 text-terracotta-500 shrink-0 mt-0.5" />
                            <span>
                              {order.deliveryAddress} (
                              {order.deliveryArea === "inside_dhaka"
                                ? t("ঢাকার ভেতরে", "Inside Dhaka")
                                : t("ঢাকার বাইরে", "Outside Dhaka")}
                              )
                            </span>
                          </p>
                          {order.deliveryNote && (
                            <p className="flex items-start gap-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-2">
                              <FileText className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                              <span>{order.deliveryNote}</span>
                            </p>
                          )}
                          <p className="flex items-center gap-2 text-xs text-terracotta-700 pt-1">
                            <CreditCard className="w-3.5 h-3.5 text-terracotta-500 shrink-0" />
                            <span>
                              {tr(
                                PAYMENT_METHOD_LABELS[order.paymentMethod] || {
                                  bn: order.paymentMethod,
                                  en: order.paymentMethod,
                                }
                              )}
                              {order.paymentReference
                                ? ` • ${order.paymentReference}`
                                : ""}
                            </span>
                          </p>
                        </div>

                        {/* Ordered Items */}
                        <div className="bg-cream-50 rounded-xl border border-cream-200 p-3 space-y-2">
                          <p className="text-xs font-bold text-terracotta-800 uppercase tracking-wider">
                            {t("অর্ডারকৃত দই", "Ordered Items")}
                          </p>
                          <div className="space-y-1.5">
                            {order.items.map((item, idx) => (
                              <div
                                key={`${item.productId}-${item.variantId}-${idx}`}
                                className="flex items-center justify-between gap-2 text-xs"
                              >
                                <div className="min-w-0">
                                  <p className="font-semibold text-terracotta-900 truncate">
                                    {tr(item.productName)}
                                  </p>
                                  <p className="text-terracotta-600">
                                    {tr(item.variantLabel)} ×{" "}
                                    {fmtNum(item.quantity)}
                                  </p>
                                </div>
                                <span className="font-bold text-terracotta-900 shrink-0">
                                  {formatPrice(item.unitPrice * item.quantity)}
                                </span>
                              </div>
                            ))}
                          </div>
                          <div className="pt-2 border-t border-cream-200 space-y-1 text-xs">
                            <div className="flex justify-between text-terracotta-700">
                              <span>{t("ডেলিভারি চার্জ", "Delivery Fee")}</span>
                              <span>{formatPrice(order.deliveryFee)}</span>
                            </div>
                            {order.memberDiscount > 0 && (
                              <div className="flex justify-between text-emerald-700">
                                <span>{t("মেম্বার ছাড়", "Member Discount")}</span>
                                <span>-{formatPrice(order.memberDiscount)}</span>
                              </div>
                            )}
                            <div className="flex justify-between text-sm font-bold text-terracotta-900 pt-1">
                              <span>{t("সর্বমোট", "Total")}</span>
                              <span>{formatPrice(order.total)}</span>
                            </div>
                          </div>
                        </div>

                        {/* Status Controls */}
                        <div className="flex flex-col justify-center gap-3 bg-cream-100/70 rounded-xl border border-cream-200 p-3.5">
                          <div>
                            <label className="block text-xs font-semibold text-terracotta-800 mb-1">
                              {t("অর্ডার স্ট্যাটাস", "Order Status")}
                            </label>
                            <select
                              value={order.orderStatus}
                              disabled={isUpdating}
                              onChange={(e) =>
                                handleUpdateOrder(order.id, {
                                  orderStatus: e.target.value as OrderStatus,
                                })
                              }
                              className="w-full px-3 py-2 rounded-xl border border-cream-300 bg-white text-xs font-semibold text-terracotta-900 focus:outline-none focus:ring-2 focus:ring-terracotta-500 disabled:opacity-60"
                            >
                              {ORDER_STATUS_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {tr(opt.label)}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-terracotta-800 mb-1">
                              {t("পেমেন্ট স্ট্যাটাস", "Payment Status")}
                            </label>
                            <select
                              value={order.paymentStatus}
                              disabled={isUpdating}
                              onChange={(e) =>
                                handleUpdateOrder(order.id, {
                                  paymentStatus: e.target.value as PaymentStatus,
                                })
                              }
                              className="w-full px-3 py-2 rounded-xl border border-cream-300 bg-white text-xs font-semibold text-terracotta-900 focus:outline-none focus:ring-2 focus:ring-terracotta-500 disabled:opacity-60"
                            >
                              {PAYMENT_STATUS_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {tr(opt.label)}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: MEMBERS DIRECTORY & DETAILS */}
        {activeTab === "members" && (
          <AdminMembersTab
            members={members}
            orders={orders}
            loading={loadingData}
          />
        )}
      </div>

      {/* ADD / EDIT PRODUCT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-terracotta-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-3xl max-h-[90vh] rounded-3xl shadow-2xl border border-cream-300 flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-cream-100 border-b border-cream-300 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-terracotta-900">
                  {formState.id
                    ? t("দই পণ্য সম্পাদনা করুন", "Edit Doi Product")
                    : t("নতুন দই যোগ করুন", "Add New Doi Product")}
                </h2>
                <p className="text-xs text-terracotta-600">
                  {t(
                    "বাংলা ও ইংরেজি তথ্য, কাস্টম ছবি ও ওজন/মূল্য নির্ধারণ করুন",
                    "Configure bilingual details, custom Doi photo, and size variants"
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-xl hover:bg-cream-200 text-terracotta-700 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form
              onSubmit={handleSaveProduct}
              className="flex-1 overflow-y-auto p-6 space-y-6"
            >
              {modalError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{modalError}</span>
                </div>
              )}

              {/* Bilingual Name */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-terracotta-800 mb-1">
                    {t("দইয়ের নাম (বাংলা) *", "Doi Name (Bangla) *")}
                  </label>
                  <input
                    type="text"
                    value={formState.nameBn}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, nameBn: e.target.value }))
                    }
                    placeholder="যেমন: বগুড়ার ঐতিহ্যবাহী মিষ্টি দই"
                    className="w-full px-3.5 py-2 rounded-xl border border-cream-300 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-terracotta-800 mb-1">
                    {t("দইয়ের নাম (ইংরেজি) *", "Doi Name (English) *")}
                  </label>
                  <input
                    type="text"
                    value={formState.nameEn}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, nameEn: e.target.value }))
                    }
                    placeholder="e.g. Traditional Bogura Mishti Doi"
                    className="w-full px-3.5 py-2 rounded-xl border border-cream-300 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta-500"
                  />
                </div>
              </div>

              {/* Bilingual Description */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-terracotta-800 mb-1">
                    {t("বিবরণ (বাংলা) *", "Description (Bangla) *")}
                  </label>
                  <textarea
                    rows={3}
                    value={formState.descriptionBn}
                    onChange={(e) =>
                      setFormState((p) => ({
                        ...p,
                        descriptionBn: e.target.value,
                      }))
                    }
                    placeholder="খাঁটি গরুর দুধ ও মাটির হাঁড়িতে তৈরি..."
                    className="w-full px-3.5 py-2 rounded-xl border border-cream-300 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-terracotta-800 mb-1">
                    {t("বিবরণ (ইংরেজি) *", "Description (English) *")}
                  </label>
                  <textarea
                    rows={3}
                    value={formState.descriptionEn}
                    onChange={(e) =>
                      setFormState((p) => ({
                        ...p,
                        descriptionEn: e.target.value,
                      }))
                    }
                    placeholder="Prepared with pure cow milk in terracotta pots..."
                    className="w-full px-3.5 py-2 rounded-xl border border-cream-300 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta-500"
                  />
                </div>
              </div>

              {/* Category & Optional Badge */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-terracotta-800 mb-1">
                    {t("ক্যাটাগরি", "Category")}
                  </label>
                  <select
                    value={formState.category}
                    onChange={(e) =>
                      setFormState((p) => ({
                        ...p,
                        category: e.target.value as DoiCategory,
                      }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-cream-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-terracotta-500"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {tr(cat.label)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-terracotta-800 mb-1">
                    {t("ব্যাজ (বাংলা - ঐচ্ছিক)", "Badge (Bangla - Optional)")}
                  </label>
                  <input
                    type="text"
                    value={formState.badgeBn}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, badgeBn: e.target.value }))
                    }
                    placeholder="যেমন: বেস্টসেলার"
                    className="w-full px-3.5 py-2 rounded-xl border border-cream-300 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-terracotta-800 mb-1">
                    {t("ব্যাজ (ইংরেজি - ঐচ্ছিক)", "Badge (English - Optional)")}
                  </label>
                  <input
                    type="text"
                    value={formState.badgeEn}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, badgeEn: e.target.value }))
                    }
                    placeholder="e.g. Bestseller"
                    className="w-full px-3.5 py-2 rounded-xl border border-cream-300 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta-500"
                  />
                </div>
              </div>

              {/* PRODUCT IMAGE SECTION */}
              <div className="p-4 rounded-2xl bg-cream-100 border border-cream-300 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-terracotta-900">
                      {t("দইয়ের ছবি ম্যানেজমেন্ট", "Product Image")}
                    </h3>
                    <p className="text-xs text-terracotta-600">
                      {t(
                        "নিজস্ব ছবি আপলোড করুন, URL দিন অথবা প্রিসেট বেছে নিন",
                        "Upload your own photo, paste an image URL, or pick a preset"
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 items-start">
                  {/* Live preview */}
                  <div className="w-28 h-28 rounded-2xl bg-white border border-cream-300 overflow-hidden shrink-0 flex items-center justify-center relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={formState.imageUrl || "/images/doi-mishti.svg"}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                    {modalUploading && (
                      <div className="absolute inset-0 bg-terracotta-900/60 flex items-center justify-center">
                        <Loader2 className="w-6 h-6 animate-spin text-white" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 w-full space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <label
                        className={`cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-terracotta-600 hover:bg-terracotta-700 text-white text-xs font-semibold shadow-sm transition ${
                          modalUploading ? "pointer-events-none opacity-60" : ""
                        }`}
                      >
                        <Upload className="w-4 h-4" />
                        <span>
                          {modalUploading
                            ? t("আপলোড হচ্ছে...", "Uploading photo...")
                            : t(
                                "কম্পিউটার থেকে ছবি আপলোড করুন",
                                "Upload Photo from Computer"
                              )}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleModalImageUpload}
                        />
                      </label>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-terracotta-700 mb-1">
                        {t("অথবা ছবির URL লিখুন", "Or Image URL")}
                      </label>
                      <input
                        type="text"
                        value={formState.imageUrl}
                        onChange={(e) =>
                          setFormState((p) => ({
                            ...p,
                            imageUrl: e.target.value,
                          }))
                        }
                        placeholder="/uploads/my-doi.jpg"
                        className="w-full px-3 py-1.5 rounded-xl border border-cream-300 bg-white text-xs font-mono focus:outline-none focus:ring-2 focus:ring-terracotta-500"
                      />
                    </div>

                    {/* Quick Preset Buttons */}
                    <div>
                      <span className="block text-[11px] font-semibold text-terracotta-700 mb-1.5">
                        {t("দ্রুত প্রিসেট ছবি:", "Quick Presets:")}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {PRESET_IMAGES.map((preset) => (
                          <button
                            key={preset.url}
                            type="button"
                            onClick={() =>
                              setFormState((p) => ({
                                ...p,
                                imageUrl: preset.url,
                              }))
                            }
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition ${
                              formState.imageUrl === preset.url
                                ? "bg-terracotta-600 text-white border-terracotta-600"
                                : "bg-white text-terracotta-800 border-cream-300 hover:bg-cream-200"
                            }`}
                          >
                            {tr(preset.label)}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* DYNAMIC VARIANTS EDITOR */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-terracotta-900">
                      {t("ওজন ও মূল্য ভ্যারিয়েন্ট *", "Size & Price Variants *")}
                    </h3>
                    <p className="text-xs text-terracotta-600">
                      {t(
                        "যেমন: ২৫০ গ্রাম কাপ, ৫০০ গ্রাম হাঁড়ি, ১ কেজি হাঁড়ি",
                        "e.g. 250g Cup, 500g Clay Hari, 1kg Family Hari"
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddVariant}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cream-100 hover:bg-cream-200 text-terracotta-800 border border-cream-300 text-xs font-semibold transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {t("ভ্যারিয়েন্ট যোগ করুন", "Add Variant")}
                  </button>
                </div>

                <div className="space-y-2.5">
                  {formState.variants.map((variant, idx) => (
                    <div
                      key={variant.id}
                      className="p-3 rounded-2xl bg-cream-50 border border-cream-300 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
                    >
                      <div className="sm:col-span-3">
                        <label className="block text-[11px] font-semibold text-terracotta-700 mb-1">
                          {t("লেবেল (বাংলা)", "Label (BN)")}
                        </label>
                        <input
                          type="text"
                          value={variant.label.bn}
                          onChange={(e) =>
                            handleVariantChange(
                              variant.id,
                              "labelBn",
                              e.target.value
                            )
                          }
                          placeholder="৫০০ গ্রাম হাঁড়ি"
                          className="w-full px-2.5 py-1.5 rounded-lg border border-cream-300 bg-white text-xs"
                        />
                      </div>

                      <div className="sm:col-span-3">
                        <label className="block text-[11px] font-semibold text-terracotta-700 mb-1">
                          {t("লেবেল (ইংরেজি)", "Label (EN)")}
                        </label>
                        <input
                          type="text"
                          value={variant.label.en}
                          onChange={(e) =>
                            handleVariantChange(
                              variant.id,
                              "labelEn",
                              e.target.value
                            )
                          }
                          placeholder="500g Clay Hari"
                          className="w-full px-2.5 py-1.5 rounded-lg border border-cream-300 bg-white text-xs"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-semibold text-terracotta-700 mb-1">
                          {t("ওজন (গ্রাম)", "Weight (g)")}
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={variant.weightGrams}
                          onChange={(e) =>
                            handleVariantChange(
                              variant.id,
                              "weightGrams",
                              e.target.value
                            )
                          }
                          className="w-full px-2.5 py-1.5 rounded-lg border border-cream-300 bg-white text-xs"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-semibold text-terracotta-700 mb-1">
                          {t("মূল্য (৳)", "Price (৳)")}
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={variant.price}
                          onChange={(e) =>
                            handleVariantChange(
                              variant.id,
                              "price",
                              e.target.value
                            )
                          }
                          className="w-full px-2.5 py-1.5 rounded-lg border border-cream-300 bg-white text-xs"
                        />
                      </div>

                      <div className="sm:col-span-1">
                        <label className="block text-[11px] font-semibold text-terracotta-700 mb-1">
                          {t("স্টক", "Stock")}
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={variant.stock}
                          onChange={(e) =>
                            handleVariantChange(
                              variant.id,
                              "stock",
                              e.target.value
                            )
                          }
                          className="w-full px-2 py-1.5 rounded-lg border border-cream-300 bg-white text-xs"
                        />
                      </div>

                      <div className="sm:col-span-1 flex justify-end">
                        <button
                          type="button"
                          disabled={formState.variants.length <= 1}
                          onClick={() => handleRemoveVariant(variant.id)}
                          title={t("মুছুন", `Remove variant ${idx + 1}`)}
                          className="p-2 rounded-lg text-red-600 hover:bg-red-50 disabled:opacity-30 disabled:pointer-events-none"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Featured & Active Checkboxes */}
              <div className="flex flex-wrap items-center gap-6 pt-2">
                <label className="inline-flex items-center gap-2 cursor-pointer text-sm font-medium text-terracotta-900">
                  <input
                    type="checkbox"
                    checked={formState.featured}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, featured: e.target.checked }))
                    }
                    className="w-4 h-4 rounded accent-terracotta-600"
                  />
                  <span>
                    {t(
                      "ফিচার্ড পণ্য হিসেবে দেখান",
                      "Show as Featured Doi"
                    )}
                  </span>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer text-sm font-medium text-terracotta-900">
                  <input
                    type="checkbox"
                    checked={formState.active}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, active: e.target.checked }))
                    }
                    className="w-4 h-4 rounded accent-terracotta-600"
                  />
                  <span>
                    {t(
                      "দোকানে দৃশ্যমান রাখুন (Active)",
                      "Visible in Storefront (Active)"
                    )}
                  </span>
                </label>
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-cream-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-cream-300 text-sm font-semibold text-terracotta-700 hover:bg-cream-100 transition"
                >
                  {t("বাতিল", "Cancel")}
                </button>
                <button
                  type="submit"
                  disabled={modalSaving || modalUploading}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-terracotta-600 hover:bg-terracotta-700 text-white text-sm font-semibold shadow-sm transition disabled:opacity-60"
                >
                  {modalSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {formState.id
                    ? t("পরিবর্তন সংরক্ষণ করুন", "Save Changes")
                    : t("নতুন দই সংরক্ষণ করুন", "Create Doi Product")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
