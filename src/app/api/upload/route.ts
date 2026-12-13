import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/db";
import { isR2Configured, uploadToR2 } from "@/lib/r2";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

function sanitizeFilename(originalName: string): string {
  const baseName = path.basename(originalName || "image.png");
  const sanitized = baseName.replace(/[^a-zA-Z0-9._-]/g, "_");
  return sanitized || `image-${Date.now()}.png`;
}

export async function POST(req: NextRequest) {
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

    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "No image file provided / কোনো ছবি ফাইল পাওয়া যায়নি" },
        { status: 400 }
      );
    }

    if (!ALLOWED_IMAGE_TYPES.has(file.type.toLowerCase())) {
      return NextResponse.json(
        {
          error:
            "Unsupported image type. Use JPEG, PNG, WebP, GIF, or AVIF / সমর্থিত ছবির ফরম্যাট নয়",
        },
        { status: 400 }
      );
    }

    if (file.size <= 0 || file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        {
          error:
            "File size must be between 1 byte and 10MB / ফাইলের আকার ১০ মেগাবাইটের মধ্যে হতে হবে",
        },
        { status: 400 }
      );
    }

    const sanitizedName = sanitizeFilename(file.name);
    const fileName = `${Date.now()}-${sanitizedName}`;
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (isR2Configured()) {
      const key = `uploads/${fileName}`;
      const imageUrl = await uploadToR2(key, buffer, file.type);
      return NextResponse.json({ imageUrl, storage: "cloudflare_r2" });
    }

    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await fs.promises.mkdir(uploadsDir, { recursive: true });
    const targetPath = path.join(uploadsDir, fileName);
    await fs.promises.writeFile(targetPath, buffer);

    return NextResponse.json({
      imageUrl: `/uploads/${fileName}`,
      storage: "local",
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to upload image / ছবি আপলোড করতে ব্যর্থ হয়েছে" },
      { status: 500 }
    );
  }
}
