import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, readDb, writeDb } from "@/lib/db";
import type { BilingualText, DoiCategory, ProductVariant } from "@/types";

const VALID_CATEGORIES: DoiCategory[] = [
  "mishti",
  "tok",
  "shahi",
  "diet",
  "cup",
];

function normalizeBilingual(value: unknown): BilingualText | null {
  if (!value || typeof value !== "object") {
    return null;
  }
  const obj = value as Record<string, unknown>;
  const bn = typeof obj.bn === "string" ? obj.bn.trim() : "";
  const en = typeof obj.en === "string" ? obj.en.trim() : "";
  if (!bn && !en) {
    return null;
  }
  return {
    bn: bn || en,
    en: en || bn,
  };
}

function normalizeVariants(rawVariants: unknown): ProductVariant[] | null {
  if (!Array.isArray(rawVariants) || rawVariants.length === 0) {
    return null;
  }

  const normalized: ProductVariant[] = [];
  for (const item of rawVariants) {
    if (!item || typeof item !== "object") {
      return null;
    }
    const v = item as Record<string, unknown>;
    const label = normalizeBilingual(v.label);
    const weightGrams = Number(v.weightGrams);
    const price = Number(v.price);
    const stock = v.stock !== undefined ? Number(v.stock) : 0;

    if (
      !label ||
      !Number.isFinite(weightGrams) ||
      weightGrams <= 0 ||
      !Number.isFinite(price) ||
      price < 0 ||
      !Number.isFinite(stock) ||
      stock < 0
    ) {
      return null;
    }

    normalized.push({
      id:
        typeof v.id === "string" && v.id.trim()
          ? v.id.trim()
          : `var-${crypto.randomUUID().slice(0, 8)}`,
      label,
      weightGrams: Math.round(weightGrams),
      price: Math.round(price),
      stock: Math.round(stock),
    });
  }

  return normalized;
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Authentication required / লগইন প্রয়োজন" },
        { status: 401 }
      );
    }
    if (user.role !== "admin") {
      return NextResponse.json(
        { error: "Admin access required / অ্যাডমিন অনুমতি প্রয়োজন" },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const db = await readDb();
    const index = db.products.findIndex((p) => p.id === id);

    if (index === -1) {
      return NextResponse.json(
        { error: "Product not found / পণ্য পাওয়া যায়নি" },
        { status: 404 }
      );
    }

    const body = (await req.json()) as Record<string, unknown>;
    const existing = db.products[index];

    const updatedName =
      body.name !== undefined ? normalizeBilingual(body.name) : existing.name;
    const updatedDescription =
      body.description !== undefined
        ? normalizeBilingual(body.description)
        : existing.description;

    if (!updatedName || !updatedDescription) {
      return NextResponse.json(
        { error: "Invalid name or description" },
        { status: 400 }
      );
    }

    let updatedCategory = existing.category;
    if (body.category !== undefined) {
      if (!VALID_CATEGORIES.includes(body.category as DoiCategory)) {
        return NextResponse.json(
          { error: "Invalid category" },
          { status: 400 }
        );
      }
      updatedCategory = body.category as DoiCategory;
    }

    let updatedVariants = existing.variants;
    if (body.variants !== undefined) {
      const normalized = normalizeVariants(body.variants);
      if (!normalized) {
        return NextResponse.json(
          { error: "Invalid product variants" },
          { status: 400 }
        );
      }
      updatedVariants = normalized;
    }

    let updatedBadge = existing.badge;
    if (body.badge === null) {
      updatedBadge = undefined;
    } else if (body.badge !== undefined) {
      const normalizedBadge = normalizeBilingual(body.badge);
      updatedBadge = normalizedBadge ?? undefined;
    }

    const updatedImageUrl =
      typeof body.imageUrl === "string" && body.imageUrl.trim()
        ? body.imageUrl.trim()
        : existing.imageUrl;

    const updatedProduct = {
      ...existing,
      name: updatedName,
      description: updatedDescription,
      category: updatedCategory,
      badge: updatedBadge,
      imageUrl: updatedImageUrl,
      featured:
        body.featured !== undefined ? Boolean(body.featured) : existing.featured,
      active: body.active !== undefined ? Boolean(body.active) : existing.active,
      variants: updatedVariants,
    };

    db.products[index] = updatedProduct;
    await writeDb(db);

    return NextResponse.json({ product: updatedProduct });
  } catch {
    return NextResponse.json(
      { error: "Failed to update product / পণ্য আপডেট করতে ব্যর্থ হয়েছে" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Authentication required / লগইন প্রয়োজন" },
        { status: 401 }
      );
    }
    if (user.role !== "admin") {
      return NextResponse.json(
        { error: "Admin access required / অ্যাডমিন অনুমতি প্রয়োজন" },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const db = await readDb();
    const index = db.products.findIndex((p) => p.id === id);

    if (index === -1) {
      return NextResponse.json(
        { error: "Product not found / পণ্য পাওয়া যায়নি" },
        { status: 404 }
      );
    }

    db.products.splice(index, 1);
    await writeDb(db);

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to delete product / পণ্য মুছে ফেলতে ব্যর্থ হয়েছে" },
      { status: 500 }
    );
  }
}
