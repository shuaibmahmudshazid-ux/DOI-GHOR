import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  createSessionToken,
  getSessionCookieOptions,
  hashPassword,
  isAdminEmail,
  readDb,
  SESSION_COOKIE_NAME,
  toPublicUser,
  writeDb,
} from "@/lib/db";
import { getFirebaseAdminAuth } from "@/lib/firebaseAdmin";
import type { StoredUser } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const adminAuth = getFirebaseAdminAuth();
    if (!adminAuth) {
      return NextResponse.json(
        {
          error:
            "Firebase Admin is not configured in .env.local / .env.local ফাইলে Firebase কনফিগার করা নেই",
        },
        { status: 500 }
      );
    }

    const body = (await req.json()) as { idToken?: string };
    const idToken = typeof body.idToken === "string" ? body.idToken.trim() : "";

    if (!idToken) {
      return NextResponse.json(
        { error: "Missing Firebase ID token / টোকেন পাওয়া যায়নি" },
        { status: 400 }
      );
    }

    const decoded = await adminAuth.verifyIdToken(idToken);
    const email = decoded.email?.trim().toLowerCase();

    if (!email) {
      return NextResponse.json(
        { error: "Google account email not found / ইমেইল পাওয়া যায়নি" },
        { status: 400 }
      );
    }

    const db = await readDb();
    let user = db.users.find((u) => u.email.toLowerCase() === email);
    const admin = isAdminEmail(email);

    if (user) {
      if (admin) {
        user.role = "admin";
      }
      if (decoded.picture) {
        user.avatarUrl = decoded.picture;
      }
      user.authProvider = "google";
    } else {
      const newUser: StoredUser = {
        id: `user-${crypto.randomUUID().slice(0, 8)}`,
        name: decoded.name?.trim() || email.split("@")[0],
        email,
        phone: decoded.phone_number || "",
        ...(decoded.picture ? { avatarUrl: decoded.picture } : {}),
        authProvider: "google",
        role: admin ? "admin" : "member",
        membershipTier: admin ? "royal" : "classic",
        discountPercent: admin ? 15 : 10,
        loyaltyPoints: 50,
        passwordHash: hashPassword(crypto.randomBytes(24).toString("hex")),
        createdAt: new Date().toISOString(),
      };
      db.users.push(newUser);
      user = newUser;
    }

    await writeDb(db);

    const publicUser = toPublicUser(user);
    const sessionToken = createSessionToken(publicUser);
    const res = NextResponse.json({ user: publicUser });
    res.cookies.set(
      SESSION_COOKIE_NAME,
      sessionToken,
      getSessionCookieOptions()
    );
    return res;
  } catch {
    return NextResponse.json(
      {
        error:
          "Google sign-in verification failed / গুগল লগইন যাচাই ব্যর্থ হয়েছে",
      },
      { status: 401 }
    );
  }
}
