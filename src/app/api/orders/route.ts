import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, readDb, writeDb } from "@/lib/db";
import type {
  BilingualText,
  CartItem,
  Order,
  PaymentMethod,
} from "@/types";

const VALID_DELIVERY_AREAS = ["inside_dhaka", "outside_dhaka"] as const;
const VALID_PAYMENT_METHODS: PaymentMethod[] = [
  "cod",
  "bkash",
  "nagad",
  "sslcommerz",
];

function normalizeBilingual(
  value: unknown,
  fallback: string
): BilingualText {
  if (value && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    const bn = typeof obj.bn === "string" ? obj.bn.trim() : "";
    const en = typeof obj.en === "string" ? obj.en.trim() : "";
    if (bn || en) {
      return { bn: bn || en, en: en || bn };
    }
  }
  return { bn: fallback, en: fallback };
}

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Authentication required / লগইন প্রয়োজন" },
        { status: 401 }
      );
    }

    const db = await readDb();
    const filtered =
      user.role === "admin"
        ? db.orders
        : db.orders.filter((o) => o.userId === user.id);

    const orders = [...filtered].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return NextResponse.json({ orders });
  } catch {
    return NextResponse.json(
      { error: "Failed to load orders / অর্ডার লোড করতে ব্যর্থ হয়েছে" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    const body = (await req.json()) as Record<string, unknown>;

    const customerName =
      typeof body.customerName === "string" ? body.customerName.trim() : "";
    const customerPhone =
      typeof body.customerPhone === "string" ? body.customerPhone.trim() : "";
    const customerEmail =
      typeof body.customerEmail === "string" && body.customerEmail.trim()
        ? body.customerEmail.trim()
        : undefined;
    const deliveryAddress =
      typeof body.deliveryAddress === "string"
        ? body.deliveryAddress.trim()
        : "";
    const deliveryArea = body.deliveryArea as
      | "inside_dhaka"
      | "outside_dhaka";
    const deliveryNote =
      typeof body.deliveryNote === "string" && body.deliveryNote.trim()
        ? body.deliveryNote.trim()
        : undefined;
    const paymentMethod = body.paymentMethod as PaymentMethod;
    const rawItems = body.items;

    if (
      !customerName ||
      !customerPhone ||
      !deliveryAddress ||
      !VALID_DELIVERY_AREAS.includes(deliveryArea) ||
      !VALID_PAYMENT_METHODS.includes(paymentMethod) ||
      !Array.isArray(rawItems) ||
      rawItems.length === 0
    ) {
      return NextResponse.json(
        {
          error:
            "Missing or invalid order details / অর্ডারের তথ্য অসম্পূর্ণ বা সঠিক নয়",
        },
        { status: 400 }
      );
    }

    const db = await readDb();
    const normalizedItems: CartItem[] = [];

    for (const raw of rawItems) {
      if (!raw || typeof raw !== "object") {
        return NextResponse.json(
          { error: "Invalid order item" },
          { status: 400 }
        );
      }

      const item = raw as Record<string, unknown>;
      const productId =
        typeof item.productId === "string" ? item.productId : "";
      const variantId =
        typeof item.variantId === "string" ? item.variantId : "";
      const quantity = Math.floor(Number(item.quantity));

      if (!productId || !variantId || !Number.isFinite(quantity) || quantity < 1) {
        return NextResponse.json(
          { error: "Invalid item quantity or identifier" },
          { status: 400 }
        );
      }

      const product = db.products.find((p) => p.id === productId);
      const variant = product?.variants.find((v) => v.id === variantId);

      if (product && variant) {
        variant.stock = Math.max(0, variant.stock - quantity);
        normalizedItems.push({
          productId: product.id,
          variantId: variant.id,
          productName: product.name,
          variantLabel: variant.label,
          imageUrl: product.imageUrl,
          unitPrice: variant.price,
          quantity,
        });
      } else {
        const unitPrice = Number(item.unitPrice);
        if (!Number.isFinite(unitPrice) || unitPrice < 0) {
          return NextResponse.json(
            { error: "Invalid item price" },
            { status: 400 }
          );
        }

        normalizedItems.push({
          productId,
          variantId,
          productName: normalizeBilingual(item.productName, "Artisanal Doi"),
          variantLabel: normalizeBilingual(item.variantLabel, "Standard"),
          imageUrl:
            typeof item.imageUrl === "string" && item.imageUrl.trim()
              ? item.imageUrl.trim()
              : "/images/default-doi.jpg",
          unitPrice: Math.round(unitPrice),
          quantity,
        });
      }
    }

    const subtotal = normalizedItems.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0
    );

    const memberDiscount = currentUser
      ? Math.round((subtotal * currentUser.discountPercent) / 100)
      : 0;
    const deliveryFee = deliveryArea === "inside_dhaka" ? 60 : 120;
    const total = Math.max(0, subtotal - memberDiscount) + deliveryFee;
    const pointsEarned = Math.floor(total / 20);

    if (currentUser) {
      const storedUser = db.users.find((u) => u.id === currentUser.id);
      if (storedUser) {
        storedUser.loyaltyPoints += pointsEarned;
        if (storedUser.loyaltyPoints >= 500) {
          storedUser.membershipTier = "royal";
          storedUser.discountPercent = 15;
        } else if (storedUser.loyaltyPoints >= 200) {
          storedUser.membershipTier = "gold";
          storedUser.discountPercent = 12;
        }
      }
    }

    const order: Order = {
      id: `ord-${crypto.randomUUID().slice(0, 8)}`,
      orderNumber: `DG-${Math.floor(100000 + Math.random() * 900000)}`,
      ...(currentUser ? { userId: currentUser.id } : {}),
      customerName,
      customerPhone,
      ...(customerEmail ? { customerEmail } : {}),
      deliveryAddress,
      deliveryArea,
      ...(deliveryNote ? { deliveryNote } : {}),
      items: normalizedItems,
      subtotal,
      memberDiscount,
      deliveryFee,
      total,
      pointsEarned,
      paymentMethod,
      paymentStatus: paymentMethod === "cod" ? "pending" : "demo_authorized",
      ...(paymentMethod === "cod"
        ? {}
        : { paymentReference: `DEMO-${Date.now().toString().slice(-6)}` }),
      orderStatus: "pending",
      createdAt: new Date().toISOString(),
    };

    db.orders.push(order);
    await writeDb(db);

    return NextResponse.json({ order }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to place order / অর্ডার সম্পন্ন করতে ব্যর্থ হয়েছে" },
      { status: 500 }
    );
  }
}
