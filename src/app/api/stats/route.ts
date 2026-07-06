import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession, unauthorized } from "@/lib/guard";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await requireSession())) return unauthorized();
  const opps = await prisma.opportunity.findMany({
    include: { dueDiligence: true, commitments: true },
  });
  const active = opps.filter((o: any) => o.status === "active");
  const pipelineValue = active.reduce((s: number, o: any) => s + (o.estValue ?? 0), 0);
  const totalUnits = active.reduce((s: number, o: any) => s + (o.units ?? 0), 0);
  const commitments = await prisma.commitment.findMany();
  const capitalCommitted = commitments
    .filter((c: any) => c.status === "committed" || c.status === "funded")
    .reduce((s: number, c: any) => s + c.amount, 0);

  const byStage: Record<string, number> = {};
  const byAsset: Record<string, number> = {};
  for (const o of opps as any[]) {
    byStage[o.stage] = (byStage[o.stage] ?? 0) + 1;
    byAsset[o.assetType] = (byAsset[o.assetType] ?? 0) + 1;
  }
  const ddAll = (opps as any[]).flatMap((o) => o.dueDiligence);
  const ddDone = ddAll.filter((d: any) => d.status === "complete" || d.status === "na").length;

  return NextResponse.json({
    pipelineValue, totalUnits, capitalCommitted,
    activeCount: active.length, totalCount: opps.length,
    byStage, byAsset,
    ddProgress: ddAll.length ? Math.round((ddDone / ddAll.length) * 100) : 0,
    recent: opps.slice(0, 6),
  });
}
