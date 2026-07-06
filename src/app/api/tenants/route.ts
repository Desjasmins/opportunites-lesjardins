import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { num, int } from "@/lib/parse";
import { requireSession, unauthorized } from "@/lib/guard";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!(await requireSession())) return unauthorized();
  const b = await req.json();
  const tenant = await prisma.tenant.create({
    data: {
      opportunityId: b.opportunityId,
      name: b.name || "Locataire",
      tenantType: b.tenantType || "office",
      status: b.status || "prospect",
      suite: b.suite || null,
      areaSqft: num(b.areaSqft),
      leaseType: b.leaseType || "net",
      baseRentMonthly: num(b.baseRentMonthly),
      expectedRentMonthly: num(b.expectedRentMonthly),
      waitlistRank: int(b.waitlistRank),
      termStart: b.termStart ? new Date(b.termStart) : null,
      termEnd: b.termEnd ? new Date(b.termEnd) : null,
      deposit: num(b.deposit),
      escalationPct: num(b.escalationPct),
      contactName: b.contactName || null,
      email: b.email || null,
      notes: b.notes || null,
      leaseDocName: b.leaseDocName || null,
      leaseDocUrl: b.leaseDocUrl || null,
    },
  });
  return NextResponse.json(tenant, { status: 201 });
}
