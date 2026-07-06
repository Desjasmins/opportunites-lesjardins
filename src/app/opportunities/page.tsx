"use client";
import { useState } from "react";
import Link from "next/link";
import { useFetch, api } from "@/lib/api";
import { useT, useLocale } from "@/lib/i18n";
import { PageHeader, Badge, Modal, EmptyState } from "@/components/ui";
import { OpportunityForm } from "@/components/OpportunityForm";
import { fmtMoney, fmtNumber, fmtPct } from "@/lib/format";
import { stages, stageOrder, stageColors, assetTypes, statuses, label } from "@/lib/options";

type Opp = {
  id: string; name: string; city: string | null; assetType: string; stage: string; status: string;
  units: number | null; estValue: number | null; targetIrr: number | null;
  _count: { dueDiligence: number; documents: number; commitments: number };
};

export default function Opportunities() {
  const t = useT();
  const { locale } = useLocale();
  const { data, loading, reload } = useFetch<Opp[]>("/api/opportunities");
  const [view, setView] = useState<"board" | "table">("board");
  const [modal, setModal] = useState(false);
  const [q, setQ] = useState("");
  const [asset, setAsset] = useState("");

  const create = async (d: any) => { await api("/api/opportunities", "POST", d); setModal(false); reload(); };

  const opps = (data ?? []).filter((o) =>
    (!q || o.name.toLowerCase().includes(q.toLowerCase()) || (o.city ?? "").toLowerCase().includes(q.toLowerCase())) &&
    (!asset || o.assetType === asset)
  );

  return (
    <div>
      <PageHeader title={t("nav_opportunities")} action={<button className="btn-primary" onClick={() => setModal(true)}>+ {t("opp_new")}</button>} />

      <div className="flex flex-wrap items-center gap-3 mb-5">
        <input className="input max-w-xs" placeholder={t("search")} value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input max-w-[180px]" value={asset} onChange={(e) => setAsset(e.target.value)}>
          <option value="">{t("all")} — {t("opp_assetType")}</option>
          {Object.entries(assetTypes).map(([v, l]) => <option key={v} value={v}>{l[locale]}</option>)}
        </select>
        <div className="ml-auto flex rounded-lg bg-muted p-1 text-sm">
          {(["board", "table"] as const).map((v) => (
            <button key={v} onClick={() => setView(v)}
              className={`rounded-md px-3 py-1 ${view === v ? "bg-background shadow-sm text-foreground" : "text-muted-foreground"}`}>
              {t(v === "board" ? "opp_board" : "opp_table")}
            </button>
          ))}
        </div>
      </div>

      {loading ? <div className="text-sm text-muted-foreground py-12">…</div> :
        opps.length === 0 ? <EmptyState message={t("noData")} /> :
        view === "board" ? (
          <div className="flex gap-4 overflow-x-auto pb-4">
            {stageOrder.map((st) => {
              const col = opps.filter((o) => o.stage === st);
              return (
                <div key={st} className="w-64 shrink-0">
                  <div className="flex items-center justify-between mb-2 px-1">
                    <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label(stages, st, locale)}</span>
                    <span className="text-xs text-muted-foreground">{col.length}</span>
                  </div>
                  <div className="space-y-2">
                    {col.map((o) => (
                      <Link key={o.id} href={`/opportunities/${o.id}`} className="card block p-3 hover:shadow-md transition">
                        <div className="font-medium text-sm text-foreground">{o.name}</div>
                        <div className="text-xs text-muted-foreground mb-2">{o.city}</div>
                        <div className="flex items-center justify-between">
                          <Badge className="bg-muted text-muted-foreground">{label(assetTypes, o.assetType, locale)}</Badge>
                          <span className="text-xs font-medium text-muted-foreground">{fmtMoney(o.estValue, locale)}</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">{t("opp_name")}</th>
                  <th className="px-4 py-3">{t("opp_assetType")}</th>
                  <th className="px-4 py-3">{t("opp_stage")}</th>
                  <th className="px-4 py-3 text-right">{t("opp_units")}</th>
                  <th className="px-4 py-3 text-right">{t("opp_estValue")}</th>
                  <th className="px-4 py-3 text-right">{t("opp_targetIrr")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {opps.map((o) => (
                  <tr key={o.id} className="hover:bg-accent/50">
                    <td className="px-4 py-3">
                      <Link href={`/opportunities/${o.id}`} className="font-medium text-primary hover:underline">{o.name}</Link>
                      <div className="text-xs text-muted-foreground">{o.city}</div>
                    </td>
                    <td className="px-4 py-3">{label(assetTypes, o.assetType, locale)}</td>
                    <td className="px-4 py-3"><Badge className={stageColors[o.stage]}>{label(stages, o.stage, locale)}</Badge></td>
                    <td className="px-4 py-3 text-right">{fmtNumber(o.units, locale)}</td>
                    <td className="px-4 py-3 text-right">{fmtMoney(o.estValue, locale)}</td>
                    <td className="px-4 py-3 text-right">{fmtPct(o.targetIrr, locale)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      <Modal open={modal} onClose={() => setModal(false)} title={t("opp_new")}>
        <OpportunityForm onSubmit={create} onCancel={() => setModal(false)} />
      </Modal>
    </div>
  );
}
