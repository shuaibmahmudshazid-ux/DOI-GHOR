import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  createSessionToken,
  getSessionCookieOptions,
  hashPassword,
  isAdminEmail,
  OAUTH_STATE_COOKIE,
  readDb,
  SESSION_COOKIE_NAME,
  toPublicUser,
  writeDb,
} from "@/lib/db";
import type { StoredUser } from "@/types";

function sanitizeNextPath(raw: string | undefined): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return "/membership";
  }
  return raw;
}

export async function GET(req: NextRequest) {
  const origin =
    process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/+$/, "") ||
    req.nextUrl.origin;

  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const stateCookieRaw = req.cookies.get(OAUTH_STATE_COOKIE)?.value;

  let expectedState = "";
  let nextPath = "/membership";

  if (stateCookieRaw) {
    try {
      const parsed = JSON.parse(stateCookieRaw) as {
        state?: string;
        next?: string;
      };
      expectedState = parsed.state || "";
      nextPath = sanitizeNextPath(parsed.next);
    } catch {
      expectedState = "";
    }
  }

  const redirectWithError = (errorCode: string) => {
    const errUrl = new URL(nextPath, origin);
    errUrl.searchParams.set("oauth_error", errorCode);
    const res = NextResponse.redirect(errUrl);
    res.cookies.delete(OAUTH_STATE_COOKIE);
    return res;
  };

  if (!code || !state || !expectedState || state !== expectedState) {
    return redirectWithError("failed");
  }

  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) {
    return redirectWithError("not_configured");
  }

  const redirectUri =
    process.env.GOOGLE_REDIRECT_URI?.trim() ||
    `${origin}/api/auth/oauth/google/callback`;

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }).toString(),
    });

    if (!tokenRes.ok) {
      return redirectWithError("failed");
    }

    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) {
      return redirectWithError("failed");
    }

    const userInfoRes = await fetch(
      "https://www.googleapis.com/oauth2/v2/userinfo",
      {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      }
    );

    if (!userInfoRes.ok) {
      return redirectWithError("failed");
    }

    const profile = (await userInfoRes.json()) as {
      email?: string;
      name?: string;
      picture?: string;
    };

    const email = profile.email?.trim().toLowerCase();
    if (!email) {
      return redirectWithError("failed");
    }

    const db = await readDb();
    let user = db.users.find((u) => u.email.toLowerCase() === email);
    const admin = isAdminEmail(email);

    if (user) {
      if (admin) {
        user.role = "admin";
      }
      if (profile.picture) {
        user.avatarUrl = profile.picture;
      }
      user.authProvider = "google";
    } else {
      const newUser: StoredUser = {
        id: `user-${crypto.randomUUID().slice(0, 8)}`,
        name: profile.name?.trim() || email.split("@")[0],
        email,
        phone: "",
        ...(profile.picture ? { avatarUrl: profile.picture } : {}),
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
    const targetUrl = new URL(nextPath, origin);
    const res = NextResponse.redirect(targetUrl);
    res.cookies.set(
      SESSION_COOKIE_NAME,
      sessionToken,
      getSessionCookieOptions()
    );
    res.cookies.delete(OAUTH_STATE_COOKIE);
    return res;
  } catch {
    return redirectWithError("failed");
  }
}
