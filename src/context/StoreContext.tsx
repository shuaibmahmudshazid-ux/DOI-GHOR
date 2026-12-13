"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { BilingualText, CartItem, Language, Product, User } from "@/types";

interface StoreContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  tr: (text: BilingualText) => string;
  formatPrice: (amount: number) => string;
  products: Product[];
  loadingProducts: boolean;
  refreshProducts: () => Promise<void>;
  cart: CartItem[];
  addToCart: (product: Product, variantId: string, quantity?: number) => void;
  updateCartQty: (productId: string, variantId: string, quantity: number) => void;
  removeFromCart: (productId: string, variantId: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  user: User | null;
  loadingAuth: boolean;
  setUser: (user: User | null) => void;
  logout: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const BENGALI_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function toBengaliNumber(num: number | string): string {
  return String(num).replace(/\d/g, (d) => BENGALI_DIGITS[Number(d)]);
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>("bn");
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState<boolean>(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [user, setUser] = useState<User | null>(null);
  const [loadingAuth, setLoadingAuth] = useState<boolean>(true);

  useEffect(() => {
    const savedLang = localStorage.getItem("doighor_lang") as Language | null;
    if (savedLang === "bn" || savedLang === "en") {
      setLangState(savedLang);
    }
    const savedCart = localStorage.getItem("doighor_cart");
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch {
        setCart([]);
      }
    }
  }, []);

  const setLang = (newLang: Language) => {
    setLangState(newLang);
    localStorage.setItem("doighor_lang", newLang);
  };

  useEffect(() => {
    localStorage.setItem("doighor_cart", JSON.stringify(cart));
  }, [cart]);

  const refreshProducts = useCallback(async () => {
    setLoadingProducts(true);
    try {
      const res = await fetch("/api/products", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products || []);
      }
    } catch (err) {
      console.error("Failed to fetch products:", err);
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  useEffect(() => {
    refreshProducts();
  }, [refreshProducts]);

  useEffect(() => {
    async function loadSession() {
      setLoadingAuth(true);
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          setUser(data.user || null);
        }
      } catch {
        setUser(null);
      } finally {
        setLoadingAuth(false);
      }
    }
    loadSession();
  }, []);

  const tr = useCallback(
    (text: BilingualText) => {
      if (!text) return "";
      return lang === "bn" ? text.bn || text.en : text.en || text.bn;
    },
    [lang]
  );

  const formatPrice = useCallback(
    (amount: number) => {
      const rounded = Math.round(amount);
      if (lang === "bn") {
        return `৳${toBengaliNumber(rounded.toLocaleString("en-IN"))}`;
      }
      return `৳${rounded.toLocaleString("en-IN")}`;
    },
    [lang]
  );

  const addToCart = (product: Product, variantId: string, quantity = 1) => {
    const variant = product.variants.find((v) => v.id === variantId) || product.variants[0];
    if (!variant) return;

    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.productId === product.id && item.variantId === variant.id
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity,
        };
        return updated;
      }
      return [
        ...prev,
        {
          productId: product.id,
          variantId: variant.id,
          productName: product.name,
          variantLabel: variant.label,
          imageUrl: product.imageUrl,
          unitPrice: variant.price,
          quantity,
        },
      ];
    });
    setIsCartOpen(true);
  };

  const updateCartQty = (productId: string, variantId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId, variantId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId && item.variantId === variantId
          ? { ...item, quantity }
          : item
      )
    );
  };

  const removeFromCart = (productId: string, variantId: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.variantId === variantId))
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const logout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // ignore
    }
    setUser(null);
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        lang,
        setLang,
        tr,
        formatPrice,
        products,
        loadingProducts,
        refreshProducts,
        cart,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        cartCount,
        cartSubtotal,
        isCartOpen,
        setIsCartOpen,
        user,
        loadingAuth,
        setUser,
        logout,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
