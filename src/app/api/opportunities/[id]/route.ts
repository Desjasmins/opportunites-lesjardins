import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { num, int } from "@/lib/parse";
import { requireSession, unauthorized } from "@/lib/guard";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  if (!(await requireSession())) return unauthorized();
  const { id } = await params;
  const opp = await prisma.opportunity.findUnique({
    where: { id },
    include: {
      dueDiligence: { orderBy: { category: "asc" } },
      documents: { orderBy: { createdAt: "desc" } },
      commitments: { include: { investor: true } },
      tenants: { orderBy: [{ status: "asc" }, { waitlistRank: "asc" }] },
    },
  });
  if (!opp) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json(opp);
}

export async function PATCH(req: Request, { params }: Ctx) {
  if (!(await requireSession())) return unauthorized();
  const { id } = await params;
  const b = await req.json();
  const data: any = {};
  for (const k of ["name", "address", "city", "province", "postalCode", "assetType", "stage", "status", "zoning", "description"]) {
    if (k in b) data[k] = b[k];
  }
  for (const k of ["landAreaSqft", "buildableSqft", "leasableSqft", "askingPrice", "estCost", "estValue", "targetIrr"]) {
    if (k in b) data[k] = num(b[k]);
  }
  if ("units" in b) data.units = int(b.units);
  if ("suitesTotal" in b) data.suitesTotal = int(b.suitesTotal);
  const opp = await prisma.opportunity.update({ where: { id }, data });
  return NextResponse.json(opp);
}

export async function DELETE(_req: Request, { params }: Ctx) {
  if (!(await requireSession())) return unauthorized();
  const { id } = await params;
  await prisma.opportunity.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
