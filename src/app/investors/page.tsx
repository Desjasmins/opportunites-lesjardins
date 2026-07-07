"use client";
import Link from "next/link";
import { useState } from "react";
import { useFetch, api } from "@/lib/api";
import { useT, useLocale } from "@/lib/i18n";
import { PageHeader, Badge, Modal, EmptyState } from "@/components/ui";
import { fmtMoney } from "@/lib/format";
import { investorTypes, instruments, commitmentStatuses, commitmentStatusColors, label } from "@/lib/options";

export default function Investors() {
  const t = useT();
  const { locale } = useLocale();
  const { data, loading, reload } = useFetch<any[]>("/api/investors");
  const emptyF = { name: "", type: "individual", contactName: "", email: "", phone: "", capacity: "", notes: "" };
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [f, setF] = useState(emptyF);

  const openAdd = () => { setEditId(null); setF(emptyF); setOpen(true); };
  const openEdit = (inv: any) => {
    setEditId(inv.id);
    setF({ name: inv.name, type: inv.type, contactName: inv.contactName ?? "", email: inv.email ?? "", phone: inv.phone ?? "", capacity: inv.capacity ?? "", notes: inv.notes ?? "" });
    setOpen(true);
  };
  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editId) await api(`/api/investors/${editId}`, "PATCH", f);
    else await api("/api/investors", "POST", f);
    setF(emptyF); setEditId(null);
    setOpen(false); reload();
  };
  const del = async (id: string) => {
    if (!confirm(t("confirmDelete"))) return;
    await api(`/api/investors/${id}`, "DELETE");
    reload();
  };
  const committed = (inv: any) => inv.commitments.filter((c: any) => c.status === "committed" || c.status === "funded").reduce((s: number, c: any) => s + c.amount, 0);

  return (
    <div>
      <PageHeader title={t("nav_investors")} action={<button className="btn-primary" onClick={openAdd}>+ {t("inv_add")}</button>} />
      {loading ? <div className="text-sm text-muted-foreground py-12">…</div> : (data ?? []).length === 0 ? <EmptyState message={t("noData")} /> : (
        <div className="space-y-3">
          {(data ?? []).map((inv) => (
            <div key={inv.id} className="card overflow-hidden">
              <div role="button" tabIndex={0} onClick={() => setExpanded(expanded === inv.id ? null : inv.id)}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setExpanded(expanded === inv.id ? null : inv.id); } }}
                className="w-full flex items-center justify-between px-5 py-4 hover:bg-accent/50 text-left cursor-pointer">
                <div className="flex items-center gap-3">
                  <span className="text-muted-foreground/50">{expanded === inv.id ? "▾" : "▸"}</span>
                  <div>
                    <div className="font-medium text-foreground">{inv.name}</div>
                    <div className="text-xs text-muted-foreground">{inv.contactName ?? ""} {inv.email ? `· ${inv.email}` : ""}</div>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <Badge className="bg-muted text-muted-foreground">{label(investorTypes, inv.type, locale)}</Badge>
                  <div className="text-right">
                    <div className="text-xs text-muted-foreground">{t("inv_committed")}</div>
                    <div className="text-sm font-semibold text-foreground">{fmtMoney(committed(inv), locale)}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-muted-foreground">{t("inv_capacity")}</div>
                    <div className="text-sm text-muted-foreground">{fmtMoney(inv.capacity, locale)}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="text-muted-foreground/50 hover:text-foreground" onClick={(e) => { e.stopPropagation(); openEdit(inv); }}>✎</button>
                    <button className="text-muted-foreground/50 hover:text-rose-500" onClick={(e) => { e.stopPropagation(); del(inv.id); }}>✕</button>
                  </div>
                </div>
              </div>
              {expanded === inv.id && (
                <div className="border-t border-border px-5 py-3 bg-muted/30">
                  {inv.notes && <p className="text-xs text-muted-foreground mb-3">{inv.notes}</p>}
                  {inv.commitments.length === 0 ? <p className="text-xs text-muted-foreground">{t("noData")}</p> : (
                    <table className="w-full text-sm">
                      <thead className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                        <tr><th className="py-1">{t("dd_project")}</th><th className="py-1">{t("inv_instrument")}</th><th className="py-1 text-right">{t("inv_amount")}</th><th className="py-1">{t("opp_status")}</th></tr>
                      </thead>
                      <tbody>
                        {inv.commitments.map((c: any) => (
                          <tr key={c.id}>
                            <td className="py-1"><Link href={`/opportunities/${c.opportunity.id}`} className="text-primary hover:underline">{c.opportunity.name}</Link></td>
                            <td className="py-1 text-muted-foreground">{label(instruments, c.instrument, locale)}</td>
                            <td className="py-1 text-right">{fmtMoney(c.amount, locale)}</td>
                            <td className="py-1"><Badge className={commitmentStatusColors[c.status]}>{label(commitmentStatuses, c.status, locale)}</Badge></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editId ? t("edit") : t("inv_add")}>
        <form onSubmit={add} className="space-y-3">
          <div><label className="label">{t("inv_name")}</label><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">{t("inv_type")}</label>
              <select className="input" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })}>
                {Object.entries(investorTypes).map(([v, l]) => <option key={v} value={v}>{l[locale]}</option>)}
              </select></div>
            <div><label className="label">{t("inv_capacity")} (CAD)</label><input type="number" className="input" value={f.capacity} onChange={(e) => setF({ ...f, capacity: e.target.value })} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">{t("inv_contact")}</label><input className="input" value={f.contactName} onChange={(e) => setF({ ...f, contactName: e.target.value })} /></div>
            <div><label className="label">{t("inv_phone")}</label><input className="input" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></div>
          </div>
          <div><label className="label">{t("inv_email")}</label><input type="email" className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
          <div><label className="label">{t("dd_notes")}</label><textarea className="input" rows={2} value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} /></div>
          <div className="flex justify-end gap-2 pt-2"><button type="button" className="btn-ghost" onClick={() => setOpen(false)}>{t("cancel")}</button><button className="btn-primary">{t("save")}</button></div>
        </form>
      </Modal>
    </div>
  );
}
