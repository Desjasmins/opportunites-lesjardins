import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { num, int } from "@/lib/parse";
import { requireSession, unauthorized } from "@/lib/guard";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await requireSession())) return unauthorized();
  const opps = await prisma.opportunity.findMany({
    orderBy: { updatedAt: "desc" },
    include: { _count: { select: { dueDiligence: true, documents: true, commitments: true } } },
  });
  return NextResponse.json(opps);
}

export async function POST(req: Request) {
  if (!(await requireSession())) return unauthorized();
  const b = await req.json();
  const opp = await prisma.opportunity.create({
    data: {
      name: b.name || "Sans titre", address: b.address || null, city: b.city || null,
      province: b.province || "QC", postalCode: b.postalCode || null, assetType: b.assetType || "residential",
      stage: b.stage || "sourcing", status: b.status || "active",
      landAreaSqft: num(b.landAreaSqft), buildableSqft: num(b.buildableSqft), leasableSqft: num(b.leasableSqft),
      suitesTotal: int(b.suitesTotal), units: int(b.units),
      zoning: b.zoning || null, askingPrice: num(b.askingPrice), estCost: num(b.estCost),
      estValue: num(b.estValue), targetIrr: num(b.targetIrr), description: b.description || null,
    },
  });
  return NextResponse.json(opp, { status: 201 });
}
