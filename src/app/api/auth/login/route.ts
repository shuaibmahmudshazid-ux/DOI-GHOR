import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  createSessionToken,
  getSessionCookieOptions,
  hashPassword,
  readDb,
  SESSION_COOKIE_NAME,
  toPublicUser,
} from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!email || !password) {
      return NextResponse.json(
        {
          error:
            "Email and password are required / ইমেইল ও পাসওয়ার্ড প্রয়োজন",
        },
        { status: 400 }
      );
    }

    const db = await readDb();
    const user = db.users.find((u) => u.email.toLowerCase() === email);
    if (!user) {
      return NextResponse.json(
        {
          error:
            "Invalid email or password / ইমেইল অথবা পাসওয়ার্ড সঠিক নয়",
        },
        { status: 401 }
      );
    }

    const candidateHash = hashPassword(password);
    const candidateBuf = Buffer.from(candidateHash, "utf8");
    const storedBuf = Buffer.from(user.passwordHash, "utf8");

    const isValid =
      candidateBuf.length === storedBuf.length &&
      crypto.timingSafeEqual(candidateBuf, storedBuf);

    if (!isValid) {
      return NextResponse.json(
        {
          error:
            "Invalid email or password / ইমেইল অথবা পাসওয়ার্ড সঠিক নয়",
        },
        { status: 401 }
      );
    }

    const publicUser = toPublicUser(user);
    const token = createSessionToken(publicUser);
    const res = NextResponse.json({ user: publicUser });
    res.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());

    return res;
  } catch {
    return NextResponse.json(
      { error: "Login failed / লগইন ব্যর্থ হয়েছে" },
      { status: 500 }
    );
  }
}
