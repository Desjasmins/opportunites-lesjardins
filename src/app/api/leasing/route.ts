import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession, unauthorized } from "@/lib/guard";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await requireSession())) return unauthorized();
  const sites = await prisma.opportunity.findMany({
    where: { status: { not: "dead" } },
    orderBy: { name: "asc" },
    include: { tenants: true },
  });
  return NextResponse.json(sites);
}
