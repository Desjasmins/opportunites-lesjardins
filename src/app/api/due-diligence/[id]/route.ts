import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession, unauthorized } from "@/lib/guard";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  if (!(await requireSession())) return unauthorized();
  const { id } = await params;
  const b = await req.json();
  const data: any = {};
  for (const k of ["category", "title", "status", "owner", "notes"]) if (k in b) data[k] = b[k];
  if ("dueDate" in b) data.dueDate = b.dueDate ? new Date(b.dueDate) : null;
  const item = await prisma.dueDiligenceItem.update({ where: { id }, data });
  return NextResponse.json(item);
}

export async function DELETE(_req: Request, { params }: Ctx) {
  if (!(await requireSession())) return unauthorized();
  const { id } = await params;
  await prisma.dueDiligenceItem.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
