"use client";
import Link from "next/link";
import { useFetch } from "@/lib/api";
import { useT, useLocale } from "@/lib/i18n";
import { PageHeader, Stat, EmptyState } from "@/components/ui";
import { fmtMoney, fmtNumber } from "@/lib/format";
import { assetTypes, label } from "@/lib/options";
import { computeLeasing } from "@/lib/leasing";

export default function Leasing() {
  const t = useT();
  const { locale } = useLocale();
  const { data, loading } = useFetch<any[]>("/api/leasing");

  if (loading) return <div className="text-sm text-muted-foreground py-12">…</div>;
  const sites = data ?? [];

  let totLeasable = 0, totLeased = 0, totRentYr = 0, totWait = 0, leasableForOcc = 0;
  const rows = sites.map((o) => {
    const k = computeLeasing(o);
    totLeasable += k.leasable || 0; totLeased += k.leasedArea || 0;
    totRentYr += k.inPlaceYr || 0; totWait += k.waitCount;
    if (k.leasable > 0) leasableForOcc += k.leasable;
    return { o, k };
  });
  const overall = leasableForOcc > 0 ? Math.round((totLeased / leasableForOcc) * 100) : null;

  return (
    <div>
      <PageHeader title={t("nav_leasing")} subtitle={t("lease_portfolio")} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Stat label={t("lease_occupancy")} value={overall == null ? "—" : `${overall} %`} sub={`${fmtNumber(totLeased, locale)} / ${fmtNumber(leasableForOcc, locale)} pi²`} />
        <Stat label={t("lease_annualRent")} value={fmtMoney(totRentYr, locale)} />
        <Stat label={t("lease_totalArea")} value={`${fmtNumber(totLeasable, locale)} pi²`} />
        <Stat label={t("lease_waitCount")} value={fmtNumber(totWait, locale)} />
      </div>

      {sites.length === 0 ? <EmptyState message={t("noData")} /> : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">{t("lease_site")}</th><th className="px-4 py-3">{t("opp_assetType")}</th>
                  <th className="px-4 py-3 text-right">{t("lease_area")} (pi²)</th><th className="px-4 py-3 text-right">{t("lease_occupancy")}</th>
                  <th className="px-4 py-3 text-right">{t("lease_annualRent")}</th><th className="px-4 py-3 text-right">{t("lease_psf")}</th>
                  <th className="px-4 py-3 text-right">WALT</th><th className="px-4 py-3 text-right">{t("lease_waitCount")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map(({ o, k }) => (
                  <tr key={o.id} className="hover:bg-accent/50">
                    <td className="px-4 py-3">
                      <Link href={`/opportunities/${o.id}`} className="font-medium text-primary hover:underline">{o.name}</Link>
                      <div className="text-xs text-muted-foreground">{o.city}</div>
                    </td>
                    <td className="px-4 py-3">{label(assetTypes, o.assetType, locale)}</td>
                    <td className="px-4 py-3 text-right">{k.leasable ? fmtNumber(k.leasable, locale) : "—"}</td>
                    <td className="px-4 py-3 text-right">{k.occPct == null ? "—" : `${k.occPct} %`}</td>
                    <td className="px-4 py-3 text-right">{fmtMoney(k.inPlaceYr, locale)}</td>
                    <td className="px-4 py-3 text-right">{k.avgPsf != null ? `${k.avgPsf.toFixed(2)} $` : "—"}</td>
                    <td className="px-4 py-3 text-right">{k.walt != null ? k.walt.toFixed(1) : "—"}</td>
                    <td className="px-4 py-3 text-right">{k.waitCount || "—"}</td>
                  </tr>
                ))}
                <tr className="bg-muted/50 font-semibold">
                  <td className="px-4 py-3">Total</td><td></td>
                  <td className="px-4 py-3 text-right">{fmtNumber(totLeasable, locale)}</td>
                  <td className="px-4 py-3 text-right">{overall == null ? "—" : `${overall} %`}</td>
                  <td className="px-4 py-3 text-right">{fmtMoney(totRentYr, locale)}</td>
                  <td></td><td></td>
                  <td className="px-4 py-3 text-right">{totWait}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
