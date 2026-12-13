"use client";

import React, { useState } from "react";
import { ShoppingCart, Check, Minus, Plus } from "lucide-react";
import { BilingualText, DoiCategory, Product } from "@/types";
import { useStore, toBengaliNumber } from "@/context/StoreContext";

interface ProductCardProps {
  product: Product;
}

const CATEGORY_LABELS: Record<DoiCategory, BilingualText> = {
  mishti: { bn: "সরা দই", en: "Shora Doi" },
  tok: { bn: "টক দই", en: "Tok Doi" },
  shahi: { bn: "শাহী দই", en: "Shahi Doi" },
  diet: { bn: "ডায়েট / চিনিমুক্ত", en: "Sugar-Free" },
  cup: { bn: "কাপ দই", en: "Cup Doi" },
};

export default function ProductCard({ product }: ProductCardProps) {
  const { lang, tr, formatPrice, addToCart, user } = useStore();
  const isBn = lang === "bn";

  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    product.variants[0]?.id || ""
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [imageError, setImageError] = useState<boolean>(false);
  const [justAdded, setJustAdded] = useState<boolean>(false);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ||
    product.variants[0];

  if (!selectedVariant) return null;

  const isOutOfStock = selectedVariant.stock <= 0;
  const discountPercent = user ? user.discountPercent : 0;
  const discountedPrice =
    discountPercent > 0
      ? Math.round(selectedVariant.price * (1 - discountPercent / 100))
      : selectedVariant.price;

  const handleVariantSelect = (variantId: string) => {
    setSelectedVariantId(variantId);
    setQuantity(1);
  };

  const handleAdd = () => {
    if (isOutOfStock) return;
    addToCart(product, selectedVariant.id, quantity);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  const categoryLabel = CATEGORY_LABELS[product.category] || {
    bn: product.category,
    en: product.category,
  };

  return (
    <article className="group flex flex-col justify-between rounded-3xl bg-gradient-to-b from-[#FFFDF9] to-[#F7EFE3] border border-[#2B170F]/[0.09] overflow-hidden shadow-[0_6px_24px_-10px_rgba(35,20,12,0.1)] hover:shadow-[0_16px_38px_-14px_rgba(35,20,12,0.18)] hover:border-[#D99B43]/50 transition-all duration-300 hover:-translate-y-0.5">
      {/* Top Image Section */}
      <div>
        <div className="relative h-60 w-full overflow-hidden bg-[#EDE3D4]">
          {product.imageUrl && !imageError ? (
            <img
              src={product.imageUrl}
              alt={tr(product.name)}
              onError={() => setImageError(true)}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-cream-100 text-terracotta-700/70 text-sm font-semibold">
              {tr(product.name)}
            </div>
          )}

          {/* Subtle Warm Bottom Vignette */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#1D1008]/45 to-transparent" />

          {/* Category Tag */}
          <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#1D1008]/75 backdrop-blur-md text-cream-50 text-[11px] font-semibold border border-white/15">
            {tr(categoryLabel)}
          </span>

          {/* Optional Product Badge */}
          {product.badge && (tr(product.badge) || "").trim() !== "" && (
            <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-[#F0B429] text-[#1D1008] text-[11px] font-bold shadow-sm">
              {tr(product.badge)}
            </span>
          )}

          {isOutOfStock && (
            <div className="absolute inset-0 bg-[#1D1008]/55 flex items-center justify-center">
              <span className="px-4 py-1.5 rounded-full bg-cream-50 text-[#1D1008] text-xs font-bold">
                {isBn ? "স্টক শেষ" : "Out of Stock"}
              </span>
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="p-5 pb-4 space-y-3">
          <div>
            <h3 className="text-lg font-extrabold text-[#23140C] leading-snug">
              {tr(product.name)}
            </h3>
            <p className="mt-1.5 text-sm text-[#4A3022]/75 line-clamp-2 leading-relaxed">
              {tr(product.description)}
            </p>
          </div>

          {/* Variant Selector */}
          <div className="pt-1 flex flex-wrap gap-1.5">
            {product.variants.map((variant) => {
              const isSelected = variant.id === selectedVariant.id;
              const variantEmpty = variant.stock <= 0;
              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => handleVariantSelect(variant.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors border ${
                    isSelected
                      ? "bg-[#2C170D] text-[#F0B429] border-[#2C170D]"
                      : variantEmpty
                      ? "bg-stone-100 text-stone-400 border-stone-200 line-through"
                      : "bg-[#FFFDF9] text-[#4A3022] border-[#2B170F]/10 hover:border-[#D99B43]/60"
                  }`}
                >
                  {tr(variant.label)}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Price & Add to Cart */}
      <div className="p-5 pt-4 border-t border-[#2B170F]/[0.07] bg-gradient-to-b from-[#F5ECE0]/60 to-[#EFE3D2]/80 space-y-3">
        <div className="flex items-end justify-between gap-2">
          <div>
            {user && discountPercent > 0 ? (
              <div className="space-y-0.5">
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-extrabold text-[#23140C]">
                    {formatPrice(discountedPrice)}
                  </span>
                  <span className="text-sm font-medium text-[#4A3022]/45 line-through">
                    {formatPrice(selectedVariant.price)}
                  </span>
                </div>
                <p className="text-[11px] font-semibold text-emerald-700">
                  {isBn
                    ? `মেম্বার প্রাইস (${toBengaliNumber(discountPercent)}% ছাড়)`
                    : `Member price (${discountPercent}% off)`}
                </p>
              </div>
            ) : (
              <div className="space-y-0.5">
                <span className="text-xl font-extrabold text-[#23140C] block">
                  {formatPrice(selectedVariant.price)}
                </span>
                <p className="text-[11px] font-semibold text-[#8B471C]">
                  {isBn ? "মেম্বারদের জন্য ১০% ছাড়" : "10% off for members"}
                </p>
              </div>
            )}
          </div>

          {/* Quantity Stepper */}
          {!isOutOfStock && (
            <div className="inline-flex items-center rounded-full bg-[#FFFDF9] border border-[#2B170F]/10 p-0.5">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                className="p-1.5 rounded-full text-[#3B2216] hover:bg-[#EFE3D2] disabled:opacity-40 transition-colors"
                aria-label={isBn ? "পরিমাণ কমান" : "Decrease quantity"}
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="min-w-[26px] text-center text-xs font-bold text-[#23140C]">
                {isBn ? toBengaliNumber(quantity) : quantity}
              </span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) => Math.min(selectedVariant.stock, q + 1))
                }
                disabled={quantity >= selectedVariant.stock}
                className="p-1.5 rounded-full text-[#3B2216] hover:bg-[#EFE3D2] disabled:opacity-40 transition-colors"
                aria-label={isBn ? "পরিমাণ বাড়ান" : "Increase quantity"}
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleAdd}
          disabled={isOutOfStock}
          className={`w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full text-sm font-bold transition-all duration-200 ${
            isOutOfStock
              ? "bg-stone-200 text-stone-500 cursor-not-allowed"
              : justAdded
              ? "bg-emerald-600 text-white"
              : "bg-gradient-to-r from-[#2D170C] to-[#4F2714] hover:from-[#1F0F08] hover:to-[#3E1E0F] text-cream-50 shadow-sm active:scale-[0.98]"
          }`}
        >
          {isOutOfStock ? (
            <span>{isBn ? "স্টক শেষ" : "Out of Stock"}</span>
          ) : justAdded ? (
            <>
              <Check className="w-4 h-4" />
              <span>{isBn ? "কার্টে যোগ হয়েছে" : "Added to Cart"}</span>
            </>
          ) : (
            <>
              <ShoppingCart className="w-4 h-4 text-[#F0B429]" />
              <span>{isBn ? "কার্টে যোগ করুন" : "Add to Cart"}</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}
