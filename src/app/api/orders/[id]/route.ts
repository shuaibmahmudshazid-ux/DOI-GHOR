import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, readDb, writeDb } from "@/lib/db";
import type { OrderStatus, PaymentStatus } from "@/types";

const VALID_ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "preparing",
  "out_for_delivery",
  "delivered",
  "cancelled",
];

const VALID_PAYMENT_STATUSES: PaymentStatus[] = [
  "pending",
  "demo_authorized",
  "paid",
];

export async function PATCH(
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
    const index = db.orders.findIndex((o) => o.id === id);

    if (index === -1) {
      return NextResponse.json(
        { error: "Order not found / অর্ডার পাওয়া যায়নি" },
        { status: 404 }
      );
    }

    const body = (await req.json()) as Record<string, unknown>;
    const existing = db.orders[index];

    let orderStatus = existing.orderStatus;
    if (body.orderStatus !== undefined) {
      if (!VALID_ORDER_STATUSES.includes(body.orderStatus as OrderStatus)) {
        return NextResponse.json(
          { error: "Invalid order status" },
          { status: 400 }
        );
      }
      orderStatus = body.orderStatus as OrderStatus;
    }

    let paymentStatus = existing.paymentStatus;
    if (body.paymentStatus !== undefined) {
      if (
        !VALID_PAYMENT_STATUSES.includes(body.paymentStatus as PaymentStatus)
      ) {
        return NextResponse.json(
          { error: "Invalid payment status" },
          { status: 400 }
        );
      }
      paymentStatus = body.paymentStatus as PaymentStatus;
    }

    const updatedOrder = {
      ...existing,
      orderStatus,
      paymentStatus,
    };

    db.orders[index] = updatedOrder;
    await writeDb(db);

    return NextResponse.json({ order: updatedOrder });
  } catch {
    return NextResponse.json(
      { error: "Failed to update order / অর্ডার আপডেট করতে ব্যর্থ হয়েছে" },
      { status: 500 }
    );
  }
}
