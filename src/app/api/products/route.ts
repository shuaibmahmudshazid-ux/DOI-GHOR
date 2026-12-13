import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, readDb, writeDb } from "@/lib/db";
import type {
  BilingualText,
  DoiCategory,
  Product,
  ProductVariant,
} from "@/types";

const VALID_CATEGORIES: DoiCategory[] = [
  "mishti",
  "tok",
  "shahi",
  "diet",
  "cup",
];

function slugify(text: string): string {
  const base = text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || `doi-${Date.now().toString(36)}`;
}

function normalizeBilingual(
  value: unknown,
  fallback = ""
): BilingualText | null {
  if (!value || typeof value !== "object") {
    return null;
  }
  const obj = value as Record<string, unknown>;
  const bn = typeof obj.bn === "string" ? obj.bn.trim() : "";
  const en = typeof obj.en === "string" ? obj.en.trim() : "";
  if (!bn && !en) {
    return fallback ? { bn: fallback, en: fallback } : null;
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
    const stock = v.stock !== undefined ? Number(v.stock) : 20;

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

export async function GET(req: NextRequest) {
  try {
    const showAll = req.nextUrl.searchParams.get("all") === "true";
    const db = await readDb();

    if (showAll) {
      const user = await getCurrentUser();
      if (user?.role === "admin") {
        return NextResponse.json({ products: db.products });
      }
    }

    const products = db.products.filter((p) => p.active !== false);
    return NextResponse.json({ products });
  } catch {
    return NextResponse.json(
      { error: "Failed to load products / পণ্য লোড করতে ব্যর্থ হয়েছে" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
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

    const body = (await req.json()) as Record<string, unknown>;
    const name = normalizeBilingual(body.name);
    const description = normalizeBilingual(body.description);
    const category = body.category as DoiCategory;
    const variants = normalizeVariants(body.variants);
    const imageUrl =
      typeof body.imageUrl === "string" && body.imageUrl.trim()
        ? body.imageUrl.trim()
        : "/images/default-doi.jpg";

    if (!name || !description || !VALID_CATEGORIES.includes(category) || !variants) {
      return NextResponse.json(
        {
          error:
            "Invalid product details. Name, description, valid category, and at least one variant are required.",
        },
        { status: 400 }
      );
    }

    const badge = body.badge ? normalizeBilingual(body.badge) ?? undefined : undefined;
    const db = await readDb();

    const baseSlug =
      typeof body.slug === "string" && body.slug.trim()
        ? slugify(body.slug)
        : slugify(name.en || name.bn);
    let slug = baseSlug;
    let suffix = 2;
    while (db.products.some((p) => p.slug === slug)) {
      slug = `${baseSlug}-${suffix++}`;
    }

    const newProduct: Product = {
      id: `prod-${crypto.randomUUID().slice(0, 8)}`,
      slug,
      name,
      description,
      category,
      ...(badge ? { badge } : {}),
      imageUrl,
      featured: Boolean(body.featured),
      active: body.active === undefined ? true : Boolean(body.active),
      variants,
      createdAt: new Date().toISOString(),
    };

    db.products.push(newProduct);
    await writeDb(db);

    return NextResponse.json({ product: newProduct }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create product / পণ্য তৈরি করতে ব্যর্থ হয়েছে" },
      { status: 500 }
    );
  }
}
