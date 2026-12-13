import { NextResponse } from "next/server";
import { isFirestoreConfigured } from "@/lib/firebaseAdmin";
import { isR2Configured } from "@/lib/r2";

export async function GET() {
  const firebaseAuthConfigured = Boolean(
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim() &&
      process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN?.trim() &&
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim()
  );

  return NextResponse.json({
    google: firebaseAuthConfigured,
    authMode: "firebase_auth",
    database: isFirestoreConfigured() ? "firestore" : "local_json",
    storage: isR2Configured() ? "cloudflare_r2" : "local",
  });
}
