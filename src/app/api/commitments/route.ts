import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { num } from "@/lib/parse";
import { requireSession, unauthorized } from "@/lib/guard";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!(await requireSession())) return unauthorized();
  const b = await req.json();
  const c = await prisma.commitment.create({
    data: {
      investorId: b.investorId, opportunityId: b.opportunityId,
      instrument: b.instrument || "equity", amount: num(b.amount) ?? 0, status: b.status || "soft",
    },
  });
  return NextResponse.json(c, { status: 201 });
}
