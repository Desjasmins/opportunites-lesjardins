"use client";
import Link from "next/link";
import { useState } from "react";
import { useFetch, api } from "@/lib/api";
import { useT, useLocale } from "@/lib/i18n";
import { PageHeader, Badge, EmptyState } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { ddCategories, ddStatuses, ddStatusColors, label } from "@/lib/options";

export default function DueDiligence() {
  const t = useT();
  const { locale } = useLocale();
  const { data, loading, reload } = useFetch<any[]>("/api/due-diligence");
  const [status, setStatus] = useState("");

  const setItem = async (id: string, s: string) => { await api(`/api/due-diligence/${id}`, "PATCH", { status: s }); reload(); };
  const items = (data ?? []).filter((d) => !status || d.status === status);

  const counts: Record<string, number> = {};
  (data ?? []).forEach((d) => { counts[d.status] = (counts[d.status] ?? 0) + 1; });

  return (
    <div>
      <PageHeader title={t("nav_dueDiligence")} subtitle={t("tagline")} />
      <div className="flex flex-wrap gap-2 mb-5">
        <button onClick={() => setStatus("")} className={`badge cursor-pointer ${status === "" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{t("all")} ({data?.length ?? 0})</button>
        {Object.entries(ddStatuses).map(([v, l]) => (
          <button key={v} onClick={() => setStatus(v)} className={`badge cursor-pointer ${status === v ? "bg-primary text-primary-foreground" : ddStatusColors[v]}`}>{l[locale]} ({counts[v] ?? 0})</button>
        ))}
      </div>
      {loading ? <div className="text-sm text-muted-foreground py-12">…</div> : items.length === 0 ? <EmptyState message={t("noData")} /> : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr><th className="px-4 py-2">{t("dd_project")}</th><th className="px-4 py-2">{t("dd_category")}</th><th className="px-4 py-2">{t("dd_title")}</th><th className="px-4 py-2">{t("dd_owner")}</th><th className="px-4 py-2">{t("dd_dueDate")}</th><th className="px-4 py-2">{t("opp_status")}</th></tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.map((d) => (
                <tr key={d.id} className="hover:bg-accent/50">
                  <td className="px-4 py-2"><Link href={`/opportunities/${d.opportunity.id}`} className="text-primary hover:underline">{d.opportunity.name}</Link></td>
                  <td className="px-4 py-2 text-muted-foreground">{label(ddCategories, d.category, locale)}</td>
                  <td className="px-4 py-2 text-foreground">{d.title}</td>
                  <td className="px-4 py-2 text-muted-foreground">{d.owner ?? "—"}</td>
                  <td className="px-4 py-2 text-muted-foreground">{fmtDate(d.dueDate, locale)}</td>
                  <td className="px-4 py-2">
                    <select value={d.status} onChange={(e) => setItem(d.id, e.target.value)} className={`badge border-0 cursor-pointer ${ddStatusColors[d.status]}`}>
                      {Object.entries(ddStatuses).map(([v, l]) => <option key={v} value={v}>{l[locale]}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
