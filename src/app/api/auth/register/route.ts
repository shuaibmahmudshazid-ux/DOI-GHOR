import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  createSessionToken,
  getSessionCookieOptions,
  hashPassword,
  readDb,
  SESSION_COOKIE_NAME,
  toPublicUser,
  writeDb,
} from "@/lib/db";
import type { StoredUser } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const address =
      typeof body.address === "string" && body.address.trim()
        ? body.address.trim()
        : undefined;

    if (!name || !email || !phone || !password) {
      return NextResponse.json(
        {
          error:
            "Name, email, phone, and password are required / নাম, ইমেইল, ফোন ও পাসওয়ার্ড আবশ্যক",
        },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        {
          error:
            "Password must be at least 6 characters / পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে",
        },
        { status: 400 }
      );
    }

    const db = await readDb();
    const exists = db.users.some((u) => u.email.toLowerCase() === email);
    if (exists) {
      return NextResponse.json(
        {
          error:
            "An account with this email already exists / এই ইমেইল দিয়ে ইতিমধ্যেই অ্যাকাউন্ট রয়েছে",
        },
        { status: 409 }
      );
    }

    const newUser: StoredUser = {
      id: `user-${crypto.randomUUID().slice(0, 8)}`,
      name,
      email,
      phone,
      ...(address ? { address } : {}),
      role: "member",
      membershipTier: "classic",
      discountPercent: 10,
      loyaltyPoints: 50,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };

    db.users.push(newUser);
    await writeDb(db);

    const publicUser = toPublicUser(newUser);
    const token = createSessionToken(publicUser);
    const res = NextResponse.json({ user: publicUser }, { status: 201 });
    res.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());

    return res;
  } catch {
    return NextResponse.json(
      { error: "Registration failed / নিবন্ধন ব্যর্থ হয়েছে" },
      { status: 500 }
    );
  }
}
