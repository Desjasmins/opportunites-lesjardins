"use client";
import { useState } from "react";
import { useT } from "@/lib/i18n";
import { assetTypes, provinces, stages, statuses } from "@/lib/options";

export function OpportunityForm({ initial, onSubmit, onCancel }: {
  initial?: any; onSubmit: (data: any) => void; onCancel: () => void;
}) {
  const t = useT();
  const [f, setF] = useState({
    name: initial?.name ?? "", city: initial?.city ?? "", address: initial?.address ?? "",
    province: initial?.province ?? "QC", postalCode: initial?.postalCode ?? "",
    assetType: initial?.assetType ?? "residential", stage: initial?.stage ?? "sourcing",
    status: initial?.status ?? "active", zoning: initial?.zoning ?? "",
    units: initial?.units ?? "", landAreaSqft: initial?.landAreaSqft ?? "",
    buildableSqft: initial?.buildableSqft ?? "", leasableSqft: initial?.leasableSqft ?? "",
    suitesTotal: initial?.suitesTotal ?? "", askingPrice: initial?.askingPrice ?? "",
    estCost: initial?.estCost ?? "", estValue: initial?.estValue ?? "",
    targetIrr: initial?.targetIrr ?? "", description: initial?.description ?? "",
  });
  const set = (k: string, v: any) => setF((p) => ({ ...p, [k]: v }));

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(f); }} className="space-y-3">
      <div>
        <label className="label">{t("opp_name")}</label>
        <input className="input" value={f.name} onChange={(e) => set("name", e.target.value)} required />
      </div>
      <div>
        <label className="label">{t("opp_address")}</label>
        <input className="input" value={f.address} onChange={(e) => set("address", e.target.value)} placeholder="123 rue Principale" />
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div><label className="label">{t("opp_city")}</label><input className="input" value={f.city} onChange={(e) => set("city", e.target.value)} /></div>
        <div><label className="label">{t("opp_province")}</label>
          <select className="input" value={f.province} onChange={(e) => set("province", e.target.value)}>
            {Object.entries(provinces).map(([v, l]) => <option key={v} value={v}>{l.fr}</option>)}
          </select></div>
        <div><label className="label">{t("opp_postalCode")}</label>
          <input className="input" value={f.postalCode} maxLength={7} placeholder="H2X 1Y4"
            onChange={(e) => set("postalCode", e.target.value.toUpperCase())} /></div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div><label className="label">{t("opp_assetType")}</label>
          <select className="input" value={f.assetType} onChange={(e) => set("assetType", e.target.value)}>
            {Object.entries(assetTypes).map(([v, l]) => <option key={v} value={v}>{l.fr}</option>)}
          </select></div>
        <div><label className="label">{t("opp_stage")}</label>
          <select className="input" value={f.stage} onChange={(e) => set("stage", e.target.value)}>
            {Object.entries(stages).map(([v, l]) => <option key={v} value={v}>{l.fr}</option>)}
          </select></div>
        <div><label className="label">{t("opp_status")}</label>
          <select className="input" value={f.status} onChange={(e) => set("status", e.target.value)}>
            {Object.entries(statuses).map(([v, l]) => <option key={v} value={v}>{l.fr}</option>)}
          </select></div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div><label className="label">{t("opp_units")}</label><input type="number" className="input" value={f.units} onChange={(e) => set("units", e.target.value)} /></div>
        <div><label className="label">{t("opp_zoning")}</label><input className="input" value={f.zoning} onChange={(e) => set("zoning", e.target.value)} /></div>
        <div><label className="label">{t("opp_targetIrr")} (%)</label><input type="number" step="0.1" className="input" value={f.targetIrr} onChange={(e) => set("targetIrr", e.target.value)} /></div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label">{t("opp_landArea")} (pi²)</label><input type="number" className="input" value={f.landAreaSqft} onChange={(e) => set("landAreaSqft", e.target.value)} /></div>
        <div><label className="label">{t("opp_buildable")} (pi²)</label><input type="number" className="input" value={f.buildableSqft} onChange={(e) => set("buildableSqft", e.target.value)} /></div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label">{t("lease_totalArea")} (pi²)</label><input type="number" className="input" value={f.leasableSqft} onChange={(e) => set("leasableSqft", e.target.value)} /></div>
        <div><label className="label">{t("lease_suites")}</label><input type="number" className="input" value={f.suitesTotal} onChange={(e) => set("suitesTotal", e.target.value)} /></div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div><label className="label">{t("opp_askingPrice")}</label><input type="number" className="input" value={f.askingPrice} onChange={(e) => set("askingPrice", e.target.value)} /></div>
        <div><label className="label">{t("opp_estCost")}</label><input type="number" className="input" value={f.estCost} onChange={(e) => set("estCost", e.target.value)} /></div>
        <div><label className="label">{t("opp_estValue")}</label><input type="number" className="input" value={f.estValue} onChange={(e) => set("estValue", e.target.value)} /></div>
      </div>
      <div>
        <label className="label">{t("opp_description")}</label>
        <textarea className="input" rows={3} value={f.description} onChange={(e) => set("description", e.target.value)} />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" className="btn-ghost" onClick={onCancel}>{t("cancel")}</button>
        <button type="submit" className="btn-primary">{t("save")}</button>
      </div>
    </form>
  );
}
