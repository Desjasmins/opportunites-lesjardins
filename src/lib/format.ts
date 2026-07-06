import { Locale } from "./i18n";

const locales: Record<Locale, string> = { fr: "fr-CA", en: "en-CA" };

export function fmtMoney(v: number | null | undefined, locale: Locale, compact = true): string {
  if (v == null) return "—";
  return new Intl.NumberFormat(locales[locale], {
    style: "currency", currency: "CAD", maximumFractionDigits: 0,
    notation: compact && Math.abs(v) >= 1000000 ? "compact" : "standard",
  }).format(v);
}

export function fmtNumber(v: number | null | undefined, locale: Locale): string {
  if (v == null) return "—";
  return new Intl.NumberFormat(locales[locale]).format(v);
}

export function fmtPct(v: number | null | undefined, locale: Locale): string {
  if (v == null) return "—";
  return new Intl.NumberFormat(locales[locale], { maximumFractionDigits: 1 }).format(v) + " %";
}

export function fmtDate(v: string | Date | null | undefined, locale: Locale): string {
  if (!v) return "—";
  const d = typeof v === "string" ? new Date(v) : v;
  return new Intl.DateTimeFormat(locales[locale], { year: "numeric", month: "short", day: "numeric" }).format(d);
}
