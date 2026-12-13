import { NextResponse } from "next/server";
import { getCurrentUser, readDb, toPublicUser } from "@/lib/db";
import type { User } from "@/types";

export interface AdminMemberSummary extends User {
  orderCount: number;
  totalSpent: number;
}

export async function GET() {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json(
        { error: "Authentication required / লগইন প্রয়োজন" },
        { status: 401 }
      );
    }
    if (currentUser.role !== "admin") {
      return NextResponse.json(
        { error: "Admin access required / অ্যাডমিন অনুমতি প্রয়োজন" },
        { status: 403 }
      );
    }

    const db = await readDb();

    const members: AdminMemberSummary[] = db.users
      .map((storedUser) => {
        const publicUser = toPublicUser(storedUser);
        const userOrders = db.orders.filter(
          (o) =>
            o.userId === publicUser.id ||
            (o.customerEmail &&
              o.customerEmail.toLowerCase() === publicUser.email.toLowerCase())
        );
        const validOrders = userOrders.filter(
          (o) => o.orderStatus !== "cancelled"
        );
        const totalSpent = validOrders.reduce(
          (sum, o) => sum + (o.total || 0),
          0
        );

        return {
          ...publicUser,
          orderCount: userOrders.length,
          totalSpent,
        };
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

    return NextResponse.json({ users: members });
  } catch {
    return NextResponse.json(
      { error: "Failed to load members / মেম্বার তালিকা লোড করতে ব্যর্থ হয়েছে" },
      { status: 500 }
    );
  }
}
