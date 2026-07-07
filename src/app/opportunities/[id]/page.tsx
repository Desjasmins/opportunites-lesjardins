"use client";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useFetch, api, uploadFile } from "@/lib/api";
import { useT, useLocale } from "@/lib/i18n";
import { Badge, Modal } from "@/components/ui";
import { OpportunityForm } from "@/components/OpportunityForm";
import { fmtMoney, fmtNumber, fmtPct, fmtDate } from "@/lib/format";
import { computeLeasing } from "@/lib/leasing";
import {
  stages, stageColors, assetTypes, statuses, label,
  ddCategories, ddStatuses, ddStatusColors, docCategories,
  instruments, commitmentStatuses, commitmentStatusColors,
  tenantTypes, leaseTypes, tenantStatuses, tenantStatusColors,
} from "@/lib/options";

export default function OpportunityDetail() {
  const t = useT();
  const { locale } = useLocale();
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: opp, loading, reload } = useFetch<any>(`/api/opportunities/${id}`);
  const { data: investors } = useFetch<any[]>("/api/investors");
  const [tab, setTab] = useState<"overview" | "leasing" | "dd" | "docs" | "inv">("overview");
  const [editOpen, setEditOpen] = useState(false);

  if (loading || !opp) return <div className="text-sm text-muted-foreground py-12">…</div>;

  const remove = async () => {
    if (!confirm(t("confirmDelete"))) return;
    await api(`/api/opportunities/${id}`, "DELETE");
    router.push("/opportunities");
  };
  const saveEdit = async (d: any) => { await api(`/api/opportunities/${id}`, "PATCH", d); setEditOpen(false); reload(); };

  const tabs = [
    { k: "overview", label: t("tab_overview") },
    { k: "leasing", label: `${t("tab_leasing")} (${opp.tenants.length})` },
    { k: "dd", label: `${t("tab_dueDiligence")} (${opp.dueDiligence.length})` },
    { k: "docs", label: `${t("tab_documents")} (${opp.documents.length})` },
    { k: "inv", label: `${t("tab_investors")} (${opp.commitments.length})` },
  ] as const;

  return (
    <div>
      <Link href="/opportunities" className="text-sm text-muted-foreground hover:text-foreground">← {t("back")}</Link>
      <div className="flex items-start justify-between mt-2 mb-1">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{opp.name}</h1>
          <p className="text-sm text-muted-foreground">{[opp.address, opp.city, [opp.province, opp.postalCode].filter(Boolean).join(" ")].filter(Boolean).join(", ")}</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-ghost" onClick={() => setEditOpen(true)}>{t("edit")}</button>
          <button className="btn-danger" onClick={remove}>{t("delete")}</button>
        </div>
      </div>
      <div className="flex items-center gap-2 mb-5">
        <Badge className={stageColors[opp.stage]}>{label(stages, opp.stage, locale)}</Badge>
        <Badge className="bg-muted text-muted-foreground">{label(assetTypes, opp.assetType, locale)}</Badge>
        <Badge className="bg-muted text-muted-foreground">{label(statuses, opp.status, locale)}</Badge>
      </div>

      <div className="flex gap-1 border-b border-border mb-5 overflow-x-auto">
        {tabs.map((x) => (
          <button key={x.k} onClick={() => setTab(x.k as any)}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px whitespace-nowrap ${
              tab === x.k ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
            {x.label}
          </button>
        ))}
      </div>

      {tab === "overview" && <Overview opp={opp} />}
      {tab === "leasing" && <LeasingTab opp={opp} reload={reload} />}
      {tab === "dd" && <DDTab opp={opp} reload={reload} />}
      {tab === "docs" && <DocsTab opp={opp} reload={reload} />}
      {tab === "inv" && <InvTab opp={opp} investors={investors ?? []} reload={reload} />}

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title={t("edit")}>
        <OpportunityForm initial={opp} onSubmit={saveEdit} onCancel={() => setEditOpen(false)} />
      </Modal>
    </div>
  );
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex justify-between py-2 border-b border-border last:border-0">
      <span className="text-sm text-muted-foreground">{k}</span>
      <span className="text-sm font-medium text-foreground">{v}</span>
    </div>
  );
}

function Overview({ opp }: { opp: any }) {
  const t = useT();
  const { locale } = useLocale();
  const profit = (opp.estValue ?? 0) - (opp.estCost ?? 0);
  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="card p-5">
        <h3 className="font-semibold text-foreground mb-2">{t("opp_characteristics")}</h3>
        <Row k={t("opp_units")} v={fmtNumber(opp.units, locale)} />
        <Row k={t("opp_zoning")} v={opp.zoning ?? "—"} />
        <Row k={t("opp_landArea")} v={opp.landAreaSqft ? `${fmtNumber(opp.landAreaSqft, locale)} pi²` : "—"} />
        <Row k={t("opp_buildable")} v={opp.buildableSqft ? `${fmtNumber(opp.buildableSqft, locale)} pi²` : "—"} />
      </div>
      <div className="card p-5">
        <h3 className="font-semibold text-foreground mb-2">{t("opp_financials")}</h3>
        <Row k={t("opp_askingPrice")} v={fmtMoney(opp.askingPrice, locale)} />
        <Row k={t("opp_estCost")} v={fmtMoney(opp.estCost, locale)} />
        <Row k={t("opp_estValue")} v={fmtMoney(opp.estValue, locale)} />
        <Row k="Marge brute / Gross margin" v={<span className={profit >= 0 ? "text-emerald-600" : "text-rose-600"}>{fmtMoney(profit, locale)}</span>} />
        <Row k={t("opp_targetIrr")} v={fmtPct(opp.targetIrr, locale)} />
      </div>
      {opp.description && (
        <div className="card p-5 lg:col-span-2">
          <h3 className="font-semibold text-foreground mb-2">{t("opp_description")}</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">{opp.description}</p>
        </div>
      )}
    </div>
  );
}

function Kpi({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="card p-4">
      <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="text-xl font-bold text-foreground mt-1">{value}</div>
      {sub && <div className="text-xs text-muted-foreground mt-1">{sub}</div>}
    </div>
  );
}

function LeasingTab({ opp, reload }: { opp: any; reload: () => void }) {
  const t = useT();
  const { locale } = useLocale();
  const [open, setOpen] = useState(false);
  const [editTenant, setEditTenant] = useState<any>(null);
  const k = computeLeasing(opp);
  const psf = (x: any) => x.areaSqft ? `${((x.baseRentMonthly ?? 0) * 12 / x.areaSqft).toFixed(2)} $` : "—";

  const setStatus = async (tid: string, status: string) => { await api(`/api/tenants/${tid}`, "PATCH", { status }); reload(); };
  const del = async (tid: string) => { if (!confirm(t("confirmDelete"))) return; await api(`/api/tenants/${tid}`, "DELETE"); reload(); };

  const StatusSel = ({ x }: { x: any }) => (
    <select value={x.status} onChange={(e) => setStatus(x.id, e.target.value)}
      className={`badge border-0 cursor-pointer ${tenantStatusColors[x.status]}`}>
      {Object.entries(tenantStatuses).map(([v, l]) => <option key={v} value={v}>{l[locale]}</option>)}
    </select>
  );

  return (
    <div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <Kpi label={t("lease_occupancy")} value={k.occPct == null ? "—" : `${k.occPct} %`}
          sub={!opp.leasableSqft ? t("lease_noLeasable") : `${fmtNumber(k.leasedArea, locale)} / ${fmtNumber(k.leasable, locale)} pi²`} />
        <Kpi label={t("lease_annualRent")} value={fmtMoney(k.inPlaceYr, locale)}
          sub={k.avgPsf != null ? `${k.avgPsf.toFixed(2)} ${t("lease_psf")}` : undefined} />
        <Kpi label={t("lease_walt")} value={k.walt != null ? `${k.walt.toFixed(1)} ${t("lease_yrs")}` : "—"}
          sub={k.suitesTotal ? `${t("lease_suites")}: ${k.suitesOcc} / ${k.suitesTotal}` : undefined} />
        <Kpi label={t("lease_waitCount")} value={String(k.waitCount)}
          sub={k.waitMo ? `${fmtMoney(k.waitMo, locale)} ${t("lease_perMonth")}` : undefined} />
      </div>

      <div className="card overflow-hidden mb-5">
        <div className="flex justify-between items-center px-4 py-3 border-b border-border">
          <h3 className="font-semibold text-foreground">{t("lease_rentRoll")}</h3>
          <button className="btn-primary" onClick={() => setOpen(true)}>+ {t("lease_addTenant")}</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-2">{t("lease_tenant")}</th><th className="px-4 py-2">{t("lease_suite")}</th>
                <th className="px-4 py-2 text-right">{t("lease_area")} (pi²)</th><th className="px-4 py-2">{t("lease_type")}</th>
                <th className="px-4 py-2 text-right">{t("lease_rent")}</th><th className="px-4 py-2 text-right">{t("lease_psf")}</th>
                <th className="px-4 py-2">{t("lease_start")} → {t("lease_end")}</th><th className="px-4 py-2">{t("lease_status")}</th>
                <th className="px-4 py-2">{t("lease_doc")}</th><th className="px-4 py-2"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {k.leasedTenants.length === 0 ? (
                <tr><td colSpan={10} className="text-center text-sm text-muted-foreground py-8">{t("noData")}</td></tr>
              ) : k.leasedTenants.map((x: any) => (
                <tr key={x.id} className="hover:bg-accent/50">
                  <td className="px-4 py-2"><div className="font-medium text-foreground">{x.name}</div><div className="text-xs text-muted-foreground">{label(tenantTypes, x.tenantType, locale)}</div></td>
                  <td className="px-4 py-2 text-muted-foreground">{x.suite ?? "—"}</td>
                  <td className="px-4 py-2 text-right">{fmtNumber(x.areaSqft, locale)}</td>
                  <td className="px-4 py-2 text-muted-foreground">{label(leaseTypes, x.leaseType, locale)}</td>
                  <td className="px-4 py-2 text-right">{fmtMoney(x.baseRentMonthly, locale)}</td>
                  <td className="px-4 py-2 text-right">{psf(x)}</td>
                  <td className="px-4 py-2 text-xs text-muted-foreground whitespace-nowrap">{fmtDate(x.termStart, locale)} → {fmtDate(x.termEnd, locale)}</td>
                  <td className="px-4 py-2"><StatusSel x={x} /></td>
                  <td className="px-4 py-2">{x.leaseDocUrl ? <a className="text-primary hover:underline" href={x.leaseDocUrl}>📎 {x.leaseDocName}</a> : <span className="text-muted-foreground/50">—</span>}</td>
                  <td className="px-4 py-2 text-right whitespace-nowrap">
                    <button className="text-muted-foreground/50 hover:text-foreground mr-2" onClick={() => setEditTenant(x)}>✎</button>
                    <button className="text-muted-foreground/50 hover:text-rose-500" onClick={() => del(x.id)}>✕</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="px-4 py-3 border-b border-border"><h3 className="font-semibold text-foreground">{t("lease_waitlist")} <span className="text-muted-foreground">· {k.waitCount}</span></h3></div>
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr><th className="px-4 py-2 text-right">{t("lease_rank")}</th><th className="px-4 py-2">{t("lease_tenant")}</th><th className="px-4 py-2 text-right">{t("lease_area")} (pi²)</th><th className="px-4 py-2 text-right">{t("lease_expected")}</th><th className="px-4 py-2">{t("lease_contact")}</th><th className="px-4 py-2">{t("lease_status")}</th><th className="px-4 py-2"></th></tr>
          </thead>
          <tbody className="divide-y divide-border">
            {k.waitlist.length === 0 ? (
              <tr><td colSpan={7} className="text-center text-sm text-muted-foreground py-8">{t("noData")}</td></tr>
            ) : k.waitlist.map((x: any) => (
              <tr key={x.id} className="hover:bg-accent/50">
                <td className="px-4 py-2 text-right font-semibold text-muted-foreground">{x.waitlistRank ?? "—"}</td>
                <td className="px-4 py-2"><div className="font-medium text-foreground">{x.name}</div><div className="text-xs text-muted-foreground">{label(tenantTypes, x.tenantType, locale)}</div></td>
                <td className="px-4 py-2 text-right">{fmtNumber(x.areaSqft, locale)}</td>
                <td className="px-4 py-2 text-right">{fmtMoney(x.expectedRentMonthly, locale)}</td>
                <td className="px-4 py-2 text-muted-foreground">{x.contactName ?? x.email ?? "—"}</td>
                <td className="px-4 py-2"><StatusSel x={x} /></td>
                <td className="px-4 py-2 text-right whitespace-nowrap">
                  <button className="text-muted-foreground/50 hover:text-foreground mr-2" onClick={() => setEditTenant(x)}>✎</button>
                  <button className="text-muted-foreground/50 hover:text-rose-500" onClick={() => del(x.id)}>✕</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={t("lease_addTenant")}>
        <TenantForm oppId={opp.id} onDone={() => { setOpen(false); reload(); }} onCancel={() => setOpen(false)} />
      </Modal>
      <Modal open={!!editTenant} onClose={() => setEditTenant(null)} title={t("edit")}>
        {editTenant && <TenantForm key={editTenant.id} oppId={opp.id} initial={editTenant} onDone={() => { setEditTenant(null); reload(); }} onCancel={() => setEditTenant(null)} />}
      </Modal>
    </div>
  );
}

function TenantForm({ oppId, initial, onDone, onCancel }: { oppId: string; initial?: any; onDone: () => void; onCancel: () => void }) {
  const t = useT();
  const { locale } = useLocale();
  const [f, setF] = useState<any>({
    name: initial?.name ?? "", tenantType: initial?.tenantType ?? "office", status: initial?.status ?? "prospect",
    suite: initial?.suite ?? "", areaSqft: initial?.areaSqft ?? "", leaseType: initial?.leaseType ?? "net",
    baseRentMonthly: initial?.baseRentMonthly ?? "", expectedRentMonthly: initial?.expectedRentMonthly ?? "",
    waitlistRank: initial?.waitlistRank ?? "", termStart: initial?.termStart?.slice(0, 10) ?? "", termEnd: initial?.termEnd?.slice(0, 10) ?? "",
    deposit: initial?.deposit ?? "", escalationPct: initial?.escalationPct ?? "",
    contactName: initial?.contactName ?? "", email: initial?.email ?? "", notes: initial?.notes ?? "",
  });
  const [file, setFile] = useState<File | null>(null);
  const set = (k: string, v: any) => setF((p: any) => ({ ...p, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    let doc: any = {};
    if (file) { const up = await uploadFile(file); doc = { leaseDocUrl: up.url, leaseDocName: up.name }; }
    if (initial?.id) await api(`/api/tenants/${initial.id}`, "PATCH", { ...f, ...doc });
    else await api("/api/tenants", "POST", { ...f, ...doc, opportunityId: oppId });
    onDone();
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <div><label className="label">{t("lease_tenant")}</label><input className="input" value={f.name} onChange={(e) => set("name", e.target.value)} required /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label">{t("lease_tenantType")}</label><select className="input" value={f.tenantType} onChange={(e) => set("tenantType", e.target.value)}>{Object.entries(tenantTypes).map(([v, l]) => <option key={v} value={v}>{l[locale]}</option>)}</select></div>
        <div><label className="label">{t("lease_status")}</label><select className="input" value={f.status} onChange={(e) => set("status", e.target.value)}>{Object.entries(tenantStatuses).map(([v, l]) => <option key={v} value={v}>{l[locale]}</option>)}</select></div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div><label className="label">{t("lease_suite")}</label><input className="input" value={f.suite} onChange={(e) => set("suite", e.target.value)} /></div>
        <div><label className="label">{t("lease_area")} (pi²)</label><input type="number" className="input" value={f.areaSqft} onChange={(e) => set("areaSqft", e.target.value)} /></div>
        <div><label className="label">{t("lease_type")}</label><select className="input" value={f.leaseType} onChange={(e) => set("leaseType", e.target.value)}>{Object.entries(leaseTypes).map(([v, l]) => <option key={v} value={v}>{l[locale]}</option>)}</select></div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div><label className="label">{t("lease_rent")} (CAD)</label><input type="number" className="input" value={f.baseRentMonthly} onChange={(e) => set("baseRentMonthly", e.target.value)} /></div>
        <div><label className="label">{t("lease_expected")} (CAD)</label><input type="number" className="input" value={f.expectedRentMonthly} onChange={(e) => set("expectedRentMonthly", e.target.value)} /></div>
        <div><label className="label">{t("lease_rank")}</label><input type="number" className="input" value={f.waitlistRank} onChange={(e) => set("waitlistRank", e.target.value)} /></div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label">{t("lease_start")}</label><input type="date" className="input" value={f.termStart} onChange={(e) => set("termStart", e.target.value)} /></div>
        <div><label className="label">{t("lease_end")}</label><input type="date" className="input" value={f.termEnd} onChange={(e) => set("termEnd", e.target.value)} /></div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label">{t("lease_deposit")}</label><input type="number" className="input" value={f.deposit} onChange={(e) => set("deposit", e.target.value)} /></div>
        <div><label className="label">{t("lease_escalation")}</label><input type="number" step="0.1" className="input" value={f.escalationPct} onChange={(e) => set("escalationPct", e.target.value)} /></div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label">{t("lease_contact")}</label><input className="input" value={f.contactName} onChange={(e) => set("contactName", e.target.value)} /></div>
        <div><label className="label">{t("inv_email")}</label><input className="input" value={f.email} onChange={(e) => set("email", e.target.value)} /></div>
      </div>
      <div><label className="label">{t("lease_doc")}</label><input type="file" className="input" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></div>
      <div className="flex justify-end gap-2 pt-2"><button type="button" className="btn-ghost" onClick={onCancel}>{t("cancel")}</button><button type="submit" className="btn-primary">{t("save")}</button></div>
    </form>
  );
}

function DDTab({ opp, reload }: { opp: any; reload: () => void }) {
  const t = useT();
  const { locale } = useLocale();
  const emptyF = { category: "legal", title: "", owner: "", dueDate: "", status: "pending" };
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [f, setF] = useState(emptyF);

  const openAdd = () => { setEditId(null); setF(emptyF); setOpen(true); };
  const openEdit = (d: any) => {
    setEditId(d.id);
    setF({ category: d.category, title: d.title, owner: d.owner ?? "", dueDate: d.dueDate ? d.dueDate.slice(0, 10) : "", status: d.status });
    setOpen(true);
  };
  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editId) await api(`/api/due-diligence/${editId}`, "PATCH", f);
    else await api("/api/due-diligence", "POST", { ...f, opportunityId: opp.id });
    setF(emptyF); setEditId(null);
    setOpen(false); reload();
  };
  const setStatus = async (itemId: string, status: string) => { await api(`/api/due-diligence/${itemId}`, "PATCH", { status }); reload(); };
  const del = async (itemId: string) => { if (!confirm(t("confirmDelete"))) return; await api(`/api/due-diligence/${itemId}`, "DELETE"); reload(); };

  return (
    <div className="card overflow-hidden">
      <div className="flex justify-between items-center px-4 py-3 border-b border-border">
        <h3 className="font-semibold text-foreground">{t("tab_dueDiligence")}</h3>
        <button className="btn-primary" onClick={openAdd}>+ {t("dd_add")}</button>
      </div>
      <table className="w-full text-sm">
        <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
          <tr>
            <th className="px-4 py-2">{t("dd_category")}</th><th className="px-4 py-2">{t("dd_title")}</th>
            <th className="px-4 py-2">{t("dd_owner")}</th><th className="px-4 py-2">{t("dd_dueDate")}</th>
            <th className="px-4 py-2">{t("opp_status")}</th><th className="px-4 py-2"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {opp.dueDiligence.map((d: any) => (
            <tr key={d.id} className="hover:bg-accent/50">
              <td className="px-4 py-2 text-muted-foreground">{label(ddCategories, d.category, locale)}</td>
              <td className="px-4 py-2 text-foreground">{d.title}</td>
              <td className="px-4 py-2 text-muted-foreground">{d.owner ?? "—"}</td>
              <td className="px-4 py-2 text-muted-foreground">{fmtDate(d.dueDate, locale)}</td>
              <td className="px-4 py-2">
                <select value={d.status} onChange={(e) => setStatus(d.id, e.target.value)}
                  className={`badge border-0 cursor-pointer ${ddStatusColors[d.status]}`}>
                  {Object.entries(ddStatuses).map(([v, l]) => <option key={v} value={v}>{l[locale]}</option>)}
                </select>
              </td>
              <td className="px-4 py-2 text-right whitespace-nowrap">
                <button className="text-muted-foreground/50 hover:text-foreground mr-2" onClick={() => openEdit(d)}>✎</button>
                <button className="text-muted-foreground/50 hover:text-rose-500" onClick={() => del(d.id)}>✕</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <Modal open={open} onClose={() => setOpen(false)} title={editId ? t("edit") : t("dd_add")}>
        <form onSubmit={add} className="space-y-3">
          <div><label className="label">{t("dd_title")}</label><input className="input" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} required /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">{t("dd_category")}</label>
              <select className="input" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>
                {Object.entries(ddCategories).map(([v, l]) => <option key={v} value={v}>{l[locale]}</option>)}
              </select></div>
            <div><label className="label">{t("opp_status")}</label>
              <select className="input" value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })}>
                {Object.entries(ddStatuses).map(([v, l]) => <option key={v} value={v}>{l[locale]}</option>)}
              </select></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">{t("dd_owner")}</label><input className="input" value={f.owner} onChange={(e) => setF({ ...f, owner: e.target.value })} /></div>
            <div><label className="label">{t("dd_dueDate")}</label><input type="date" className="input" value={f.dueDate} onChange={(e) => setF({ ...f, dueDate: e.target.value })} /></div>
          </div>
          <div className="flex justify-end gap-2 pt-2"><button type="button" className="btn-ghost" onClick={() => setOpen(false)}>{t("cancel")}</button><button className="btn-primary">{t("save")}</button></div>
        </form>
      </Modal>
    </div>
  );
}

function DocsTab({ opp, reload }: { opp: any; reload: () => void }) {
  const t = useT();
  const { locale } = useLocale();
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState("plan");
  const [uploadedBy, setUploadedBy] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const up = await uploadFile(file);
      await api("/api/documents", "POST", { opportunityId: opp.id, name: up.name, category, uploadedBy, url: up.url });
      setCategory("plan"); setUploadedBy(""); setFile(null); setOpen(false); reload();
    } catch (err: any) {
      setError(err?.message ?? "Erreur lors de l'enregistrement");
    } finally { setBusy(false); }
  };
  const del = async (docId: string) => { if (!confirm(t("confirmDelete"))) return; await api(`/api/documents/${docId}`, "DELETE"); reload(); };

  const [edit, setEdit] = useState<any>(null);
  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    await api(`/api/documents/${edit.id}`, "PATCH", { name: edit.name, category: edit.category, uploadedBy: edit.uploadedBy || null });
    setEdit(null); reload();
  };

  return (
    <div className="card overflow-hidden">
      <div className="flex justify-between items-center px-4 py-3 border-b border-border">
        <h3 className="font-semibold text-foreground">{t("tab_documents")}</h3>
        <button className="btn-primary" onClick={() => setOpen(true)}>+ {t("doc_add")}</button>
      </div>
      <table className="w-full text-sm">
        <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
          <tr><th className="px-4 py-2">{t("doc_name")}</th><th className="px-4 py-2">{t("doc_category")}</th><th className="px-4 py-2">{t("doc_uploadedBy")}</th><th className="px-4 py-2">{t("doc_date")}</th><th></th></tr>
        </thead>
        <tbody className="divide-y divide-border">
          {opp.documents.map((d: any) => (
            <tr key={d.id} className="hover:bg-accent/50">
              <td className="px-4 py-2"><a href={d.url || "#"} target="_blank" rel="noreferrer" className="text-primary hover:underline">{d.name}</a></td>
              <td className="px-4 py-2"><Badge className="bg-muted text-muted-foreground">{label(docCategories, d.category, locale)}</Badge></td>
              <td className="px-4 py-2 text-muted-foreground">{d.uploadedBy ?? "—"}</td>
              <td className="px-4 py-2 text-muted-foreground">{fmtDate(d.createdAt, locale)}</td>
              <td className="px-4 py-2 text-right whitespace-nowrap">
                <button className="text-muted-foreground/50 hover:text-foreground mr-2" onClick={() => setEdit({ id: d.id, name: d.name, category: d.category, uploadedBy: d.uploadedBy ?? "" })}>✎</button>
                <button className="text-muted-foreground/50 hover:text-rose-500" onClick={() => del(d.id)}>✕</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={t("edit")}>
        {edit && (
          <form onSubmit={saveEdit} className="space-y-3">
            <div><label className="label">{t("doc_name")}</label><input className="input" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} required /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label">{t("doc_category")}</label>
                <select className="input" value={edit.category} onChange={(e) => setEdit({ ...edit, category: e.target.value })}>
                  {Object.entries(docCategories).map(([v, l]) => <option key={v} value={v}>{l[locale]}</option>)}
                </select></div>
              <div><label className="label">{t("doc_uploadedBy")}</label><input className="input" value={edit.uploadedBy} onChange={(e) => setEdit({ ...edit, uploadedBy: e.target.value })} /></div>
            </div>
            <div className="flex justify-end gap-2 pt-2"><button type="button" className="btn-ghost" onClick={() => setEdit(null)}>{t("cancel")}</button><button className="btn-primary">{t("save")}</button></div>
          </form>
        )}
      </Modal>
      <Modal open={open} onClose={() => setOpen(false)} title={t("doc_add")}>
        <form onSubmit={add} className="space-y-3">
          <div><label className="label">{t("doc_file")}</label><input type="file" className="input" onChange={(e) => setFile(e.target.files?.[0] ?? null)} required /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">{t("doc_category")}</label>
              <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
                {Object.entries(docCategories).map(([v, l]) => <option key={v} value={v}>{l[locale]}</option>)}
              </select></div>
            <div><label className="label">{t("doc_uploadedBy")}</label><input className="input" value={uploadedBy} onChange={(e) => setUploadedBy(e.target.value)} /></div>
          </div>
          {error && <p className="text-sm text-rose-600">{error}</p>}
          <div className="flex justify-end gap-2 pt-2"><button type="button" className="btn-ghost" onClick={() => setOpen(false)}>{t("cancel")}</button><button className="btn-primary" disabled={busy}>{busy ? "…" : t("save")}</button></div>
        </form>
      </Modal>
    </div>
  );
}

function InvTab({ opp, investors, reload }: { opp: any; investors: any[]; reload: () => void }) {
  const t = useT();
  const { locale } = useLocale();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ investorId: "", instrument: "equity", amount: "", status: "soft" });
  const total = opp.commitments.reduce((s: number, c: any) => s + c.amount, 0);
  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.investorId) return;
    await api("/api/commitments", "POST", { ...f, opportunityId: opp.id });
    setF({ investorId: "", instrument: "equity", amount: "", status: "soft" }); setOpen(false); reload();
  };
  const del = async (cid: string) => { if (!confirm(t("confirmDelete"))) return; await api(`/api/commitments/${cid}`, "DELETE"); reload(); };

  const [edit, setEdit] = useState<any>(null);
  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    await api(`/api/commitments/${edit.id}`, "PATCH", { instrument: edit.instrument, amount: edit.amount, status: edit.status });
    setEdit(null); reload();
  };

  return (
    <div className="card overflow-hidden">
      <div className="flex justify-between items-center px-4 py-3 border-b border-border">
        <h3 className="font-semibold text-foreground">{t("inv_commitments")} · <span className="text-muted-foreground">{fmtMoney(total, locale)}</span></h3>
        <button className="btn-primary" onClick={() => setOpen(true)}>+ {t("inv_addCommitment")}</button>
      </div>
      <table className="w-full text-sm">
        <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
          <tr><th className="px-4 py-2">{t("inv_name")}</th><th className="px-4 py-2">{t("inv_instrument")}</th><th className="px-4 py-2 text-right">{t("inv_amount")}</th><th className="px-4 py-2">{t("opp_status")}</th><th></th></tr>
        </thead>
        <tbody className="divide-y divide-border">
          {opp.commitments.map((c: any) => (
            <tr key={c.id} className="hover:bg-accent/50">
              <td className="px-4 py-2 font-medium text-foreground">{c.investor.name}</td>
              <td className="px-4 py-2 text-muted-foreground">{label(instruments, c.instrument, locale)}</td>
              <td className="px-4 py-2 text-right">{fmtMoney(c.amount, locale)}</td>
              <td className="px-4 py-2"><Badge className={commitmentStatusColors[c.status]}>{label(commitmentStatuses, c.status, locale)}</Badge></td>
              <td className="px-4 py-2 text-right whitespace-nowrap">
                <button className="text-muted-foreground/50 hover:text-foreground mr-2" onClick={() => setEdit({ id: c.id, investorName: c.investor.name, instrument: c.instrument, amount: c.amount, status: c.status })}>✎</button>
                <button className="text-muted-foreground/50 hover:text-rose-500" onClick={() => del(c.id)}>✕</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={t("edit")}>
        {edit && (
          <form onSubmit={saveEdit} className="space-y-3">
            <div><label className="label">{t("inv_name")}</label><input className="input" value={edit.investorName} disabled /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label">{t("inv_instrument")}</label>
                <select className="input" value={edit.instrument} onChange={(e) => setEdit({ ...edit, instrument: e.target.value })}>
                  {Object.entries(instruments).map(([v, l]) => <option key={v} value={v}>{l[locale]}</option>)}
                </select></div>
              <div><label className="label">{t("opp_status")}</label>
                <select className="input" value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value })}>
                  {Object.entries(commitmentStatuses).map(([v, l]) => <option key={v} value={v}>{l[locale]}</option>)}
                </select></div>
            </div>
            <div><label className="label">{t("inv_amount")} (CAD)</label><input type="number" className="input" value={edit.amount} onChange={(e) => setEdit({ ...edit, amount: e.target.value })} required /></div>
            <div className="flex justify-end gap-2 pt-2"><button type="button" className="btn-ghost" onClick={() => setEdit(null)}>{t("cancel")}</button><button className="btn-primary">{t("save")}</button></div>
          </form>
        )}
      </Modal>
      <Modal open={open} onClose={() => setOpen(false)} title={t("inv_addCommitment")}>
        <form onSubmit={add} className="space-y-3">
          <div><label className="label">{t("inv_name")}</label>
            <select className="input" value={f.investorId} onChange={(e) => setF({ ...f, investorId: e.target.value })} required>
              <option value="">—</option>
              {investors.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
            </select></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">{t("inv_instrument")}</label>
              <select className="input" value={f.instrument} onChange={(e) => setF({ ...f, instrument: e.target.value })}>
                {Object.entries(instruments).map(([v, l]) => <option key={v} value={v}>{l[locale]}</option>)}
              </select></div>
            <div><label className="label">{t("opp_status")}</label>
              <select className="input" value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })}>
                {Object.entries(commitmentStatuses).map(([v, l]) => <option key={v} value={v}>{l[locale]}</option>)}
              </select></div>
          </div>
          <div><label className="label">{t("inv_amount")} (CAD)</label><input type="number" className="input" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} required /></div>
          <div className="flex justify-end gap-2 pt-2"><button type="button" className="btn-ghost" onClick={() => setOpen(false)}>{t("cancel")}</button><button className="btn-primary">{t("save")}</button></div>
        </form>
      </Modal>
    </div>
  );
}
