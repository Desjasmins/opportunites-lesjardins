import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession, unauthorized } from "@/lib/guard";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await requireSession())) return unauthorized();
  const docs = await prisma.document.findMany({
    include: { opportunity: { select: { id: true, name: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(docs);
}

export async function POST(req: Request) {
  if (!(await requireSession())) return unauthorized();
  const b = await req.json();
  const doc = await prisma.document.create({
    data: {
      opportunityId: b.opportunityId, name: b.name || "Document",
      category: b.category || "other", url: b.url || null, uploadedBy: b.uploadedBy || null,
    },
  });
  return NextResponse.json(doc, { status: 201 });
}
