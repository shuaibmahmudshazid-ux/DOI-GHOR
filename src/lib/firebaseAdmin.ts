import { cert, getApps, initializeApp } from "firebase-admin/app";
import { Auth, getAuth } from "firebase-admin/auth";
import { Firestore, getFirestore } from "firebase-admin/firestore";

let firestoreSettingsApplied = false;

export function isFirestoreConfigured(): boolean {
  return Boolean(
    process.env.FIREBASE_PROJECT_ID?.trim() &&
      process.env.FIREBASE_CLIENT_EMAIL?.trim() &&
      process.env.FIREBASE_PRIVATE_KEY?.trim()
  );
}

function ensureAdminApp(): boolean {
  if (!isFirestoreConfigured()) {
    return false;
  }

  if (getApps().length === 0) {
    const projectId = process.env.FIREBASE_PROJECT_ID!.trim();
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL!.trim();
    const privateKey = process.env.FIREBASE_PRIVATE_KEY!.replace(/\\n/g, "\n");

    initializeApp({
      credential: cert({
        projectId,
        clientEmail,
        privateKey,
      }),
    });
  }

  return true;
}

export function getFirestoreDb(): Firestore | null {
  if (!ensureAdminApp()) {
    return null;
  }

  const db = getFirestore();
  if (!firestoreSettingsApplied) {
    try {
      db.settings({ ignoreUndefinedProperties: true });
    } catch {
      // settings() can only be called once per Firestore instance
    }
    firestoreSettingsApplied = true;
  }

  return db;
}

export function getFirebaseAdminAuth(): Auth | null {
  if (!ensureAdminApp()) {
    return null;
  }
  return getAuth();
}
