import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { requireAdmin } from "@/lib/auth";
import { MAX_SOURCE_IMAGE_BYTES } from "@/lib/image";

export const runtime = "nodejs";

function safeName(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "image";
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ ok: false, error: "Unauthorized." }, { status: 401 });
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json(
      { ok: false, error: "Image storage is not configured. Add BLOB_READ_WRITE_TOKEN in Vercel." },
      { status: 500 },
    );
  }

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ ok: false, error: "Choose an image file." }, { status: 400 });
  }
  if (!/^image\/(jpeg|jpg|png|webp|heic|heif)$/i.test(file.type)) {
    return NextResponse.json({ ok: false, error: "Choose a JPG, PNG, WebP, or HEIC image." }, { status: 400 });
  }
  if (file.size > MAX_SOURCE_IMAGE_BYTES) {
    return NextResponse.json({ ok: false, error: "Image is too large. Use a photo up to 20 MB." }, { status: 400 });
  }

  const ext = (file.name.split(".").pop() || "bin").toLowerCase();
  const pathname = `olasco/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeName(file.name.replace(/\.[^.]+$/, ""))}.${ext}`;

  const blob = await put(pathname, file, {
    access: "public",
    contentType: file.type,
    addRandomSuffix: false,
  });

  return NextResponse.json({ ok: true, url: blob.url });
}
