import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { num } from "@/lib/parse";
import { requireSession, unauthorized } from "@/lib/guard";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  if (!(await requireSession())) return unauthorized();
  const { id } = await params;
  const b = await req.json();
  const data: any = {};
  for (const k of ["name", "type", "contactName", "email", "phone", "notes"]) if (k in b) data[k] = b[k];
  if ("capacity" in b) data.capacity = num(b.capacity);
  const inv = await prisma.investor.update({ where: { id }, data });
  return NextResponse.json(inv);
}

export async function DELETE(_req: Request, { params }: Ctx) {
  if (!(await requireSession())) return unauthorized();
  const { id } = await params;
  await prisma.investor.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
