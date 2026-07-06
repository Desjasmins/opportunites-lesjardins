import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession, unauthorized } from "@/lib/guard";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await requireSession())) return unauthorized();
  const items = await prisma.dueDiligenceItem.findMany({
    include: { opportunity: { select: { id: true, name: true } } },
    orderBy: [{ status: "asc" }, { dueDate: "asc" }],
  });
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  if (!(await requireSession())) return unauthorized();
  const b = await req.json();
  const item = await prisma.dueDiligenceItem.create({
    data: {
      opportunityId: b.opportunityId, category: b.category || "legal",
      title: b.title || "Sans titre", status: b.status || "pending",
      owner: b.owner || null, notes: b.notes || null,
      dueDate: b.dueDate ? new Date(b.dueDate) : null,
    },
  });
  return NextResponse.json(item, { status: 201 });
}
