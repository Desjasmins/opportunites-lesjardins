import { Locale } from "./i18n";

type L = { fr: string; en: string };

export const assetTypes: Record<string, L> = {
  residential: { fr: "Résidentiel", en: "Residential" },
  mixed: { fr: "Mixte", en: "Mixed-use" },
  commercial: { fr: "Commercial", en: "Commercial" },
  industrial: { fr: "Industriel", en: "Industrial" },
  land: { fr: "Terrain", en: "Land" },
  agricultural: { fr: "Agricole", en: "Agricultural" },
};

export const provinces: Record<string, L> = {
  QC: { fr: "Québec", en: "Quebec" },
  ON: { fr: "Ontario", en: "Ontario" },
  BC: { fr: "Colombie-Britannique", en: "British Columbia" },
  AB: { fr: "Alberta", en: "Alberta" },
  MB: { fr: "Manitoba", en: "Manitoba" },
  SK: { fr: "Saskatchewan", en: "Saskatchewan" },
  NS: { fr: "Nouvelle-Écosse", en: "Nova Scotia" },
  NB: { fr: "Nouveau-Brunswick", en: "New Brunswick" },
  NL: { fr: "Terre-Neuve-et-Labrador", en: "Newfoundland and Labrador" },
  PE: { fr: "Île-du-Prince-Édouard", en: "Prince Edward Island" },
  YT: { fr: "Yukon", en: "Yukon" },
  NT: { fr: "Territoires du Nord-Ouest", en: "Northwest Territories" },
  NU: { fr: "Nunavut", en: "Nunavut" },
};

export const stages: Record<string, L> = {
  sourcing: { fr: "Prospection", en: "Sourcing" },
  underwriting: { fr: "Analyse", en: "Underwriting" },
  due_diligence: { fr: "Vérification diligente", en: "Due diligence" },
  committed: { fr: "Engagé", en: "Committed" },
  construction: { fr: "Construction", en: "Construction" },
  closed: { fr: "Clôturé", en: "Closed" },
  passed: { fr: "Abandonné", en: "Passed" },
};

export const stageOrder = ["sourcing", "underwriting", "due_diligence", "committed", "construction", "closed", "passed"];

export const stageColors: Record<string, string> = {
  sourcing: "bg-muted text-foreground border-border",
  underwriting: "bg-amber-100 text-amber-800 border-amber-200",
  due_diligence: "bg-blue-100 text-blue-800 border-blue-200",
  committed: "bg-indigo-100 text-indigo-800 border-indigo-200",
  construction: "bg-purple-100 text-purple-800 border-purple-200",
  closed: "bg-emerald-100 text-emerald-800 border-emerald-200",
  passed: "bg-rose-100 text-rose-700 border-rose-200",
};

export const statuses: Record<string, L> = {
  active: { fr: "Actif", en: "Active" },
  on_hold: { fr: "En attente", en: "On hold" },
  dead: { fr: "Abandonné", en: "Dead" },
  won: { fr: "Gagné", en: "Won" },
};

export const ddCategories: Record<string, L> = {
  legal: { fr: "Juridique", en: "Legal" },
  environmental: { fr: "Environnemental", en: "Environmental" },
  zoning: { fr: "Zonage", en: "Zoning" },
  financial: { fr: "Financier", en: "Financial" },
  technical: { fr: "Technique", en: "Technical" },
  market: { fr: "Commercial", en: "Commercial" },
};

export const ddStatuses: Record<string, L> = {
  pending: { fr: "À faire", en: "Pending" },
  in_progress: { fr: "En cours", en: "In progress" },
  complete: { fr: "Complété", en: "Complete" },
  flagged: { fr: "Signalé", en: "Flagged" },
  na: { fr: "S.O.", en: "N/A" },
};

export const ddStatusColors: Record<string, string> = {
  pending: "bg-muted text-muted-foreground",
  in_progress: "bg-amber-100 text-amber-800",
  complete: "bg-emerald-100 text-emerald-800",
  flagged: "bg-rose-100 text-rose-800",
  na: "bg-muted/50 text-muted-foreground",
};

export const docCategories: Record<string, L> = {
  plan: { fr: "Plan", en: "Plan" },
  contract: { fr: "Contrat", en: "Contract" },
  study: { fr: "Étude", en: "Study" },
  financial: { fr: "Financier", en: "Financial" },
  permit: { fr: "Permis", en: "Permit" },
  other: { fr: "Autre", en: "Other" },
};

export const investorTypes: Record<string, L> = {
  individual: { fr: "Particulier", en: "Individual" },
  company: { fr: "Entreprise", en: "Company" },
  nonprofit: { fr: "OSBL", en: "Non-profit" },
  fund: { fr: "Fonds", en: "Fund" },
  family_office: { fr: "Family office", en: "Family office" },
  institutional: { fr: "Institutionnel", en: "Institutional" },
  lender: { fr: "Prêteur", en: "Lender" },
};

export const instruments: Record<string, L> = {
  equity: { fr: "Capitaux propres", en: "Equity" },
  debt: { fr: "Dette", en: "Debt" },
  mezzanine: { fr: "Mezzanine", en: "Mezzanine" },
  preferred: { fr: "Privilégié", en: "Preferred" },
};

export const commitmentStatuses: Record<string, L> = {
  soft: { fr: "Préliminaire", en: "Soft" },
  committed: { fr: "Engagé", en: "Committed" },
  funded: { fr: "Financé", en: "Funded" },
  declined: { fr: "Refusé", en: "Declined" },
};

export const commitmentStatusColors: Record<string, string> = {
  soft: "bg-muted text-muted-foreground",
  committed: "bg-blue-100 text-blue-800",
  funded: "bg-emerald-100 text-emerald-800",
  declined: "bg-rose-100 text-rose-700",
};

export const tenantTypes: Record<string, L> = {
  residential: { fr: "Résidentiel", en: "Residential" },
  retail: { fr: "Commerce de détail", en: "Retail" },
  office: { fr: "Bureau", en: "Office" },
  industrial: { fr: "Industriel", en: "Industrial" },
  agricultural: { fr: "Agricole", en: "Agricultural" },
  anchor: { fr: "Locataire phare", en: "Anchor" },
};

export const leaseTypes: Record<string, L> = {
  residential: { fr: "Résidentiel", en: "Residential" },
  gross: { fr: "Brut", en: "Gross" },
  net: { fr: "Net", en: "Net" },
  nnn: { fr: "Triple net (NNN)", en: "Triple net (NNN)" },
  percentage: { fr: "Pourcentage", en: "Percentage" },
};

export const tenantStatuses: Record<string, L> = {
  prospect: { fr: "Prospect", en: "Prospect" },
  waitlist: { fr: "Liste d'attente", en: "Waitlist" },
  applicant: { fr: "Candidature", en: "Applicant" },
  signed: { fr: "Bail signé", en: "Signed" },
  active: { fr: "Actif", en: "Active" },
  notice: { fr: "Préavis", en: "Notice" },
  vacated: { fr: "Libéré", en: "Vacated" },
};

export const tenantStatusColors: Record<string, string> = {
  prospect: "bg-muted text-muted-foreground",
  waitlist: "bg-amber-100 text-amber-800",
  applicant: "bg-blue-100 text-blue-800",
  signed: "bg-indigo-100 text-indigo-800",
  active: "bg-emerald-100 text-emerald-800",
  notice: "bg-amber-100 text-amber-800",
  vacated: "bg-rose-100 text-rose-700",
};

export function label(map: Record<string, L>, key: string | null | undefined, locale: Locale): string {
  if (!key) return "—";
  return map[key]?.[locale] ?? key;
}
