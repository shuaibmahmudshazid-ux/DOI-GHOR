import crypto from "crypto";
import fs from "fs";
import path from "path";
import { cookies } from "next/headers";
import type { Firestore } from "firebase-admin/firestore";
import { getFirestoreDb } from "@/lib/firebaseAdmin";
import { INITIAL_PRODUCTS, INITIAL_USERS } from "@/lib/seedData";
import type {
  DatabaseSchema,
  Order,
  Product,
  StoredUser,
  User,
  UserRole,
} from "@/types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "db.json");

export const SESSION_COOKIE_NAME = "doighor_session";
export const OAUTH_STATE_COOKIE = "doighor_oauth_state";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function getAuthSecret(): string {
  return process.env.AUTH_SECRET || "doighor-secret-key-2026";
}

export function isAdminEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return false;
  const raw = process.env.ADMIN_EMAILS || "admin@doighor.com";
  const adminEmails = raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return adminEmails.includes(normalized);
}

export function hashPassword(password: string): string {
  return crypto
    .createHash("sha256")
    .update("doighor_salt_" + password)
    .digest("hex");
}

export function toPublicUser(user: StoredUser): User {
  const { passwordHash: _passwordHash, ...publicUser } = user;
  void _passwordHash;
  return publicUser;
}

interface SessionPayload {
  userId: string;
  role: UserRole;
  exp: number;
}

function signData(encodedPayload: string): string {
  return crypto
    .createHmac("sha256", getAuthSecret())
    .update(encodedPayload)
    .digest("base64url");
}

export function createSessionToken(user: Pick<User, "id" | "role">): string {
  const payload: SessionPayload = {
    userId: user.id,
    role: user.role,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const signature = signData(encodedPayload);
  return `${encodedPayload}.${signature}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  if (!token || !token.includes(".")) {
    return null;
  }

  const parts = token.split(".");
  if (parts.length !== 2) {
    return null;
  }

  const [encodedPayload, signature] = parts;
  if (!encodedPayload || !signature) {
    return null;
  }

  const expectedSignature = signData(encodedPayload);
  const sigBuf = Buffer.from(signature, "utf8");
  const expectedBuf = Buffer.from(expectedSignature, "utf8");

  if (
    sigBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8")
    ) as SessionPayload;

    if (
      !decoded ||
      typeof decoded.userId !== "string" ||
      typeof decoded.exp !== "number" ||
      decoded.exp <= Date.now()
    ) {
      return null;
    }

    return decoded;
  } catch {
    return null;
  }
}

export function getSessionCookieOptions(maxAgeSeconds = SESSION_TTL_MS / 1000) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: maxAgeSeconds,
    secure: process.env.COOKIE_SECURE === "true" || Boolean(process.env.VERCEL),
  };
}

function createInitialDatabase(): DatabaseSchema {
  return {
    products: JSON.parse(JSON.stringify(INITIAL_PRODUCTS)),
    users: JSON.parse(JSON.stringify(INITIAL_USERS)),
    orders: [],
  };
}

function ensureLocalDatabaseFile(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const initialData = createInitialDatabase();
    fs.writeFileSync(DB_PATH, JSON.stringify(initialData, null, 2), "utf8");
  }
}

function readLocalDb(): DatabaseSchema {
  ensureLocalDatabaseFile();
  const raw = fs.readFileSync(DB_PATH, "utf8");
  try {
    const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
    return {
      products: Array.isArray(parsed.products) ? parsed.products : [],
      users: Array.isArray(parsed.users) ? parsed.users : [],
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
    };
  } catch {
    const initialData = createInitialDatabase();
    writeLocalDb(initialData);
    return initialData;
  }
}

function writeLocalDb(data: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tempPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tempPath, DB_PATH);
}

function sanitizeDoc<T>(doc: T): T {
  return JSON.parse(JSON.stringify(doc)) as T;
}

async function syncCollection<T extends { id: string }>(
  firestore: Firestore,
  collectionName: string,
  items: T[]
): Promise<void> {
  const colRef = firestore.collection(collectionName);
  const existingSnap = await colRef.get();
  const targetIds = new Set(items.map((item) => item.id));

  const ops: Array<(batch: FirebaseFirestore.WriteBatch) => void> = [];

  for (const docSnap of existingSnap.docs) {
    if (!targetIds.has(docSnap.id)) {
      ops.push((batch) => batch.delete(docSnap.ref));
    }
  }

  for (const item of items) {
    const clean = sanitizeDoc(item);
    ops.push((batch) => batch.set(colRef.doc(item.id), clean));
  }

  // Firestore WriteBatch supports up to 500 operations per batch
  const CHUNK_SIZE = 450;
  for (let i = 0; i < ops.length; i += CHUNK_SIZE) {
    const batch = firestore.batch();
    const chunk = ops.slice(i, i + CHUNK_SIZE);
    for (const apply of chunk) {
      apply(batch);
    }
    await batch.commit();
  }
}

async function readFirestoreDb(firestore: Firestore): Promise<DatabaseSchema> {
  const [productsSnap, usersSnap, ordersSnap] = await Promise.all([
    firestore.collection("products").get(),
    firestore.collection("users").get(),
    firestore.collection("orders").get(),
  ]);

  if (productsSnap.empty && usersSnap.empty) {
    const initialData = createInitialDatabase();
    await writeFirestoreDb(firestore, initialData);
    return initialData;
  }

  const products = productsSnap.docs
    .map((d) => d.data() as Product)
    .sort((a, b) => (a.createdAt || "").localeCompare(b.createdAt || ""));
  const users = usersSnap.docs.map((d) => d.data() as StoredUser);
  const orders = ordersSnap.docs.map((d) => d.data() as Order);

  return { products, users, orders };
}

async function writeFirestoreDb(
  firestore: Firestore,
  data: DatabaseSchema
): Promise<void> {
  await Promise.all([
    syncCollection(firestore, "products", data.products),
    syncCollection(firestore, "users", data.users),
    syncCollection(firestore, "orders", data.orders),
  ]);
}

export async function readDb(): Promise<DatabaseSchema> {
  const firestore = getFirestoreDb();
  if (firestore) {
    return readFirestoreDb(firestore);
  }
  return readLocalDb();
}

export async function writeDb(data: DatabaseSchema): Promise<void> {
  const firestore = getFirestoreDb();
  if (firestore) {
    await writeFirestoreDb(firestore, data);
    return;
  }
  writeLocalDb(data);
}

export async function getCurrentStoredUser(): Promise<StoredUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) {
    return null;
  }

  const payload = verifySessionToken(token);
  if (!payload) {
    return null;
  }

  const db = await readDb();
  const user = db.users.find((u) => u.id === payload.userId);
  return user ?? null;
}

export async function getCurrentUser(): Promise<User | null> {
  const storedUser = await getCurrentStoredUser();
  return storedUser ? toPublicUser(storedUser) : null;
}
