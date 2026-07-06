export function num(v: any): number | null {
  if (v === "" || v === null || v === undefined) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}
export function int(v: any): number | null {
  const n = num(v);
  return n == null ? null : Math.round(n);
}
