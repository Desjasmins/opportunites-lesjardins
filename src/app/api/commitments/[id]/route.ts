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
  for (const k of ["instrument", "status"]) if (k in b) data[k] = b[k];
  if ("amount" in b) data.amount = num(b.amount) ?? 0;
  const c = await prisma.commitment.update({ where: { id }, data });
  return NextResponse.json(c);
}

export async function DELETE(_req: Request, { params }: Ctx) {
  if (!(await requireSession())) return unauthorized();
  const { id } = await params;
  await prisma.commitment.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
