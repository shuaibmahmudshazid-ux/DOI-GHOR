import { NextRequest, NextResponse } from "next/server";
import {
  getCurrentUser,
  readDb,
  toPublicUser,
  writeDb,
} from "@/lib/db";

export async function GET() {
  try {
    const user = await getCurrentUser();
    return NextResponse.json({ user: user ?? null });
  } catch {
    return NextResponse.json({ user: null });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json(
        { error: "Authentication required / লগইন প্রয়োজন" },
        { status: 401 }
      );
    }

    const body = (await req.json()) as Record<string, unknown>;
    const db = await readDb();
    const index = db.users.findIndex((u) => u.id === currentUser.id);
    if (index === -1) {
      return NextResponse.json(
        { error: "User not found / ব্যবহারকারী পাওয়া যায়নি" },
        { status: 404 }
      );
    }

    const existing = db.users[index];
    const name =
      typeof body.name === "string" && body.name.trim()
        ? body.name.trim()
        : existing.name;
    const phone =
      typeof body.phone === "string" && body.phone.trim()
        ? body.phone.trim()
        : existing.phone;
    const address =
      body.address === null
        ? undefined
        : typeof body.address === "string"
        ? body.address.trim() || undefined
        : existing.address;

    db.users[index] = {
      ...existing,
      name,
      phone,
      ...(address ? { address } : { address: undefined }),
    };

    if (!address) {
      delete db.users[index].address;
    }

    await writeDb(db);
    return NextResponse.json({ user: toPublicUser(db.users[index]) });
  } catch {
    return NextResponse.json(
      { error: "Failed to update profile / প্রোফাইল আপডেট করতে ব্যর্থ হয়েছে" },
      { status: 500 }
    );
  }
}
