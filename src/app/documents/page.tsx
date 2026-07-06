"use client";
import Link from "next/link";
import { useState } from "react";
import { useFetch } from "@/lib/api";
import { useT, useLocale } from "@/lib/i18n";
import { PageHeader, Badge, EmptyState } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { docCategories, label } from "@/lib/options";

export default function Documents() {
  const t = useT();
  const { locale } = useLocale();
  const { data, loading } = useFetch<any[]>("/api/documents");
  const [cat, setCat] = useState("");
  const [q, setQ] = useState("");
  const docs = (data ?? []).filter((d) =>
    (!cat || d.category === cat) && (!q || d.name.toLowerCase().includes(q.toLowerCase())));

  return (
    <div>
      <PageHeader title={t("nav_documents")} />
      <div className="flex flex-wrap items-center gap-3 mb-5">
        <input className="input max-w-xs" placeholder={t("search")} value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input max-w-[180px]" value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="">{t("all")}</option>
          {Object.entries(docCategories).map(([v, l]) => <option key={v} value={v}>{l[locale]}</option>)}
        </select>
      </div>
      {loading ? <div className="text-sm text-muted-foreground py-12">…</div> : docs.length === 0 ? <EmptyState message={t("noData")} /> : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr><th className="px-4 py-2">{t("doc_name")}</th><th className="px-4 py-2">{t("dd_project")}</th><th className="px-4 py-2">{t("doc_category")}</th><th className="px-4 py-2">{t("doc_uploadedBy")}</th><th className="px-4 py-2">{t("doc_date")}</th></tr>
            </thead>
            <tbody className="divide-y divide-border">
              {docs.map((d) => (
                <tr key={d.id} className="hover:bg-accent/50">
                  <td className="px-4 py-2"><a href={d.url || "#"} className="text-primary hover:underline">{d.name}</a></td>
                  <td className="px-4 py-2"><Link href={`/opportunities/${d.opportunity.id}`} className="text-muted-foreground hover:underline">{d.opportunity.name}</Link></td>
                  <td className="px-4 py-2"><Badge className="bg-muted text-muted-foreground">{label(docCategories, d.category, locale)}</Badge></td>
                  <td className="px-4 py-2 text-muted-foreground">{d.uploadedBy ?? "—"}</td>
                  <td className="px-4 py-2 text-muted-foreground">{fmtDate(d.createdAt, locale)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
