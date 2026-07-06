import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { num } from "@/lib/parse";
import { requireSession, unauthorized } from "@/lib/guard";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await requireSession())) return unauthorized();
  const investors = await prisma.investor.findMany({
    orderBy: { name: "asc" },
    include: { commitments: { include: { opportunity: { select: { id: true, name: true } } } } },
  });
  return NextResponse.json(investors);
}

export async function POST(req: Request) {
  if (!(await requireSession())) return unauthorized();
  const b = await req.json();
  const investor = await prisma.investor.create({
    data: {
      name: b.name || "Sans nom", type: b.type || "individual",
      contactName: b.contactName || null, email: b.email || null, phone: b.phone || null,
      capacity: num(b.capacity), notes: b.notes || null,
    },
  });
  return NextResponse.json(investor, { status: 201 });
}
