import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { requireSession, unauthorized } from "@/lib/guard";
export const dynamic = "force-dynamic";

// Stores an uploaded file under /public/uploads and returns its public URL.
// For production, swap this for object storage (S3, GCS, Supabase Storage, etc.).
export async function POST(req: Request) {
  if (!(await requireSession())) return unauthorized();
  const form = await req.formData();
  const file = form.get("file");
  if (!file || typeof file === "string") {
    return NextResponse.json({ error: "no file" }, { status: 400 });
  }
  const bytes = Buffer.from(await file.arrayBuffer());
  const safe = (file.name || "fichier").replace(/[^a-zA-Z0-9._-]/g, "_");
  const fname = `${Date.now()}-${safe}`;
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, fname), bytes);
  return NextResponse.json({ url: `/uploads/${fname}`, name: file.name });
}
