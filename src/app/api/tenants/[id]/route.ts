import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { num, int } from "@/lib/parse";
import { requireSession, unauthorized } from "@/lib/guard";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  if (!(await requireSession())) return unauthorized();
  const { id } = await params;
  const b = await req.json();
  const data: any = {};
  for (const k of ["name", "tenantType", "status", "suite", "leaseType", "contactName", "email", "notes", "leaseDocName", "leaseDocUrl"]) {
    if (k in b) data[k] = b[k];
  }
  for (const k of ["areaSqft", "baseRentMonthly", "expectedRentMonthly", "deposit", "escalationPct"]) {
    if (k in b) data[k] = num(b[k]);
  }
  if ("waitlistRank" in b) data.waitlistRank = int(b.waitlistRank);
  if ("termStart" in b) data.termStart = b.termStart ? new Date(b.termStart) : null;
  if ("termEnd" in b) data.termEnd = b.termEnd ? new Date(b.termEnd) : null;
  const tenant = await prisma.tenant.update({ where: { id }, data });
  return NextResponse.json(tenant);
}

export async function DELETE(_req: Request, { params }: Ctx) {
  if (!(await requireSession())) return unauthorized();
  const { id } = await params;
  await prisma.tenant.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
