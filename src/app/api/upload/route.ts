import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { createClient } from "@supabase/supabase-js";
import { requireSession, unauthorized } from "@/lib/guard";
export const dynamic = "force-dynamic";

const BUCKET = "documents";

// Avec SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY : stockage Supabase Storage
// (obligatoire sur Vercel, le système de fichiers y est en lecture seule).
// Sinon (dev local) : écriture sous /public/uploads.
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

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (supabaseUrl && serviceKey) {
    const supabase = createClient(supabaseUrl, serviceKey);
    let { error } = await supabase.storage.from(BUCKET).upload(fname, bytes, {
      contentType: file.type || "application/octet-stream",
    });
    if (error && /bucket not found/i.test(error.message)) {
      await supabase.storage.createBucket(BUCKET, { public: true });
      ({ error } = await supabase.storage.from(BUCKET).upload(fname, bytes, {
        contentType: file.type || "application/octet-stream",
      }));
    }
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    const { data } = supabase.storage.from(BUCKET).getPublicUrl(fname);
    return NextResponse.json({ url: data.publicUrl, name: file.name });
  }

  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, fname), bytes);
  return NextResponse.json({ url: `/uploads/${fname}`, name: file.name });
}
