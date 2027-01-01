import type { Lead, Property } from "./data";

// All amounts are rupees (monthly for rentals), areas are sq ft and cents.
export type Requirements = {
  deal: "Buy" | "Rent";
  types: string[];
  cities: string[];
  min?: number;
  max?: number;
  beds?: number;
  baths?: number;
  area?: number;
  land?: number;
  furn?: string;
  notes?: string;
};
const key = (s?: string) =>
  s
    ?.normalize("NFKC")
    .toLowerCase()
    .replace(/[\s_-]+/g, "") || "";
const accepts = (choices: string[], value: string) =>
  !choices.length || choices.some((item) => key(item) === key(value));
export function applicable(type: string) {
  const t = key(type),
    plot = t === "residentialplot",
    home = ["apartment", "villa", "independenthouse"].includes(t);
  return {
    beds: home,
    baths: !plot,
    area: !plot,
    land: t !== "apartment",
    furn: home,
  };
}
export function available(p: Property) {
  return p.status === "Published" && !p.archived && !p.deleted;
}
export function matches(r: Requirements | undefined, p: Property) {
  if (
    !r ||
    !available(p) ||
    !["Buy", "Rent"].includes(r.deal) ||
    key(r.deal) !== key(p.deal) ||
    !key(p.type) ||
    !key(p.city) ||
    !Number.isFinite(p.price) ||
    p.price <= 0
  )
    return false;
  if (!accepts(r.types, p.type) || !accepts(r.cities, p.city)) return false;
  if (
    (r.min != null && !(p.price >= r.min)) ||
    (r.max != null && !(p.price <= r.max))
  )
    return false;
  const fields = applicable(p.type);
  if (fields.furn && r.furn && key(r.furn) !== key(p.furn)) return false;
  return (["beds", "baths", "area", "land"] as const).every(
    (k) =>
      !fields[k] || r[k] == null || (Number.isFinite(p[k]) && p[k] >= r[k]!),
  );
}
export const propertiesFor = (l: Lead, homes: Property[]) =>
  l.kind === "Buyer" ? homes.filter((p) => matches(l.requirements, p)) : [];
export const buyersFor = (p: Property, leads: Lead[]) =>
  leads.filter(
    (l) =>
      l.kind === "Buyer" &&
      !l.archived &&
      !["Converted", "Lost"].includes(l.status) &&
      matches(l.requirements, p),
  );
export function shortlist(l: Lead, id: string, add: boolean) {
  const ids = new Set(l.shortlist);
  if (add) ids.add(id);
  else ids.delete(id);
  l.shortlist = [...ids];
}
