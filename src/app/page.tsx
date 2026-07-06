"use client";
import Link from "next/link";
import { useFetch } from "@/lib/api";
import { useT, useLocale } from "@/lib/i18n";
import { PageHeader, Stat, Badge } from "@/components/ui";
import { fmtMoney, fmtNumber } from "@/lib/format";
import { stages, stageColors, assetTypes, label } from "@/lib/options";

type Stats = {
  pipelineValue: number; totalUnits: number; capitalCommitted: number;
  activeCount: number; totalCount: number;
  byStage: Record<string, number>; byAsset: Record<string, number>;
  ddProgress: number;
  recent: { id: string; name: string; city: string | null; stage: string; assetType: string; estValue: number | null }[];
};

export default function Dashboard() {
  const t = useT();
  const { locale } = useLocale();
  const { data, loading } = useFetch<Stats>("/api/stats");

  if (loading || !data) return <div className="text-sm text-muted-foreground py-12">…</div>;
  const maxStage = Math.max(1, ...Object.values(data.byStage));

  return (
    <div>
      <PageHeader title={t("nav_dashboard")} subtitle={t("tagline")} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Stat label={t("dash_pipeline_value")} value={fmtMoney(data.pipelineValue, locale)} sub={`${data.activeCount} ${t("dash_active_deals").toLowerCase()}`} />
        <Stat label={t("dash_capital_committed")} value={fmtMoney(data.capitalCommitted, locale)} />
        <Stat label={t("dash_total_units")} value={fmtNumber(data.totalUnits, locale)} />
        <Stat label={t("dash_dd_progress")} value={`${data.ddProgress} %`} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <div className="card p-5">
          <h3 className="font-semibold text-foreground mb-4">{t("dash_by_stage")}</h3>
          <div className="space-y-2">
            {Object.entries(data.byStage).map(([s, n]) => (
              <div key={s} className="flex items-center gap-3">
                <div className="w-32 text-xs text-muted-foreground shrink-0">{label(stages, s, locale)}</div>
                <div className="flex-1 bg-muted rounded h-5 overflow-hidden">
                  <div className="h-full bg-primary/80 rounded" style={{ width: `${(n / maxStage) * 100}%` }} />
                </div>
                <div className="w-6 text-right text-xs font-medium text-muted-foreground">{n}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="card p-5">
          <h3 className="font-semibold text-foreground mb-4">{t("dash_by_asset")}</h3>
          <div className="space-y-2">
            {Object.entries(data.byAsset).map(([a, n]) => (
              <div key={a} className="flex items-center gap-3">
                <div className="w-32 text-xs text-muted-foreground shrink-0">{label(assetTypes, a, locale)}</div>
                <div className="flex-1 bg-muted rounded h-5 overflow-hidden">
                  <div className="h-full bg-emerald-500/70 rounded" style={{ width: `${(n / data.totalCount) * 100}%` }} />
                </div>
                <div className="w-6 text-right text-xs font-medium text-muted-foreground">{n}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card p-5">
        <h3 className="font-semibold text-foreground mb-4">{t("dash_recent")}</h3>
        <div className="divide-y divide-border">
          {data.recent.map((o) => (
            <Link key={o.id} href={`/opportunities/${o.id}`} className="flex items-center justify-between py-3 hover:bg-accent/50 -mx-2 px-2 rounded">
              <div>
                <div className="font-medium text-foreground">{o.name}</div>
                <div className="text-xs text-muted-foreground">{o.city ?? ""}</div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm text-muted-foreground">{fmtMoney(o.estValue, locale)}</span>
                <Badge className={stageColors[o.stage]}>{label(stages, o.stage, locale)}</Badge>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
