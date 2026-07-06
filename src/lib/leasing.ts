// Shared rent-roll / occupancy math used by the leasing tab and portfolio page.

export type Tenant = {
  id: string;
  name: string;
  tenantType: string;
  status: string;
  suite?: string | null;
  areaSqft?: number | null;
  leaseType?: string | null;
  baseRentMonthly?: number | null;
  expectedRentMonthly?: number | null;
  waitlistRank?: number | null;
  termStart?: string | Date | null;
  termEnd?: string | Date | null;
  deposit?: number | null;
  escalationPct?: number | null;
  contactName?: string | null;
  email?: string | null;
  notes?: string | null;
  leaseDocName?: string | null;
  leaseDocUrl?: string | null;
};

export type LeasableSite = {
  leasableSqft?: number | null;
  suitesTotal?: number | null;
  tenants?: Tenant[];
};

export const LEASED_STATUSES = ["active", "signed"];
export const WAITLIST_STATUSES = ["prospect", "waitlist", "applicant"];

function yearsTo(d?: string | Date | null): number {
  if (!d) return 0;
  const y = (new Date(d).getTime() - Date.now()) / (365.25 * 86400000);
  return y > 0 ? y : 0;
}

export type LeasingMetrics = {
  leasable: number;
  leasedArea: number;
  vacant: number | null;
  occPct: number | null;
  suitesTotal: number | null;
  suitesOcc: number;
  inPlaceMo: number;
  inPlaceYr: number;
  avgPsf: number | null;
  walt: number | null;
  waitCount: number;
  waitMo: number;
  leasedTenants: Tenant[];
  waitlist: Tenant[];
};

export function computeLeasing(site: LeasableSite): LeasingMetrics {
  const ts = site.tenants ?? [];
  const leased = ts.filter((x) => LEASED_STATUSES.includes(x.status));
  const wait = ts
    .filter((x) => WAITLIST_STATUSES.includes(x.status))
    .sort((a, b) => (a.waitlistRank ?? 99) - (b.waitlistRank ?? 99));
  const leasedArea = leased.reduce((s, x) => s + (x.areaSqft ?? 0), 0);
  const leasable = site.leasableSqft ?? 0;
  const occPct = leasable > 0 ? Math.round((leasedArea / leasable) * 100) : null;
  const inPlaceMo = leased.reduce((s, x) => s + (x.baseRentMonthly ?? 0), 0);
  const inPlaceYr = inPlaceMo * 12;
  const avgPsf = leasedArea > 0 ? inPlaceYr / leasedArea : null;
  const wArea = leasedArea;
  const walt = wArea > 0
    ? leased.reduce((s, x) => s + (x.areaSqft ?? 0) * yearsTo(x.termEnd), 0) / wArea
    : null;
  const waitMo = wait.reduce((s, x) => s + (x.expectedRentMonthly ?? 0), 0);
  return {
    leasable, leasedArea,
    vacant: leasable > 0 ? Math.max(0, leasable - leasedArea) : null,
    occPct, suitesTotal: site.suitesTotal ?? null, suitesOcc: leased.length,
    inPlaceMo, inPlaceYr, avgPsf, walt,
    waitCount: wait.length, waitMo, leasedTenants: leased, waitlist: wait,
  };
}
