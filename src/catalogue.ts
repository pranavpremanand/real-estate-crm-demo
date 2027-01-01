import { useSyncExternalStore } from "react";
import { useDB, type Property, type Lead } from "./data";

// Only approved listing fields belong in a public response. The demo store
// itself is local and inspectable, so it must contain fictional data only.
export function publicListing(
  {
    id,
    title,
    city,
    type,
    deal,
    price,
    beds,
    baths,
    area,
    land,
    furn,
    description,
    features,
    photos,
    status,
    featured,
  }: Property,
  owner?: Lead,
): Property {
  // Redact contact details inadvertently pasted into the public listing copy.
  function clean(text: string) {
    let copy = text.replace(
      /[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi,
      "[contact removed]",
    );
    if (owner?.name.trim()) {
      const name = owner.name.trim().replace(/[.*+?^\${}()|[\]\\]/g, "\\$&");
      copy = copy.replace(
        new RegExp("(?<![\\p{L}\\p{N}])" + name + "(?![\\p{L}\\p{N}])", "giu"),
        "[owner]",
      );
    }
    const digits = owner?.phone.replace(/\D/g, "").slice(-10);
    if (digits && digits.length >= 7)
      copy = copy.replace(
        new RegExp(digits.split("").join("[ ()+.-]*"), "g"),
        "[contact removed]",
      );
    return copy;
  }
  return {
    id,
    title: clean(title),
    city,
    type,
    deal,
    price,
    beds,
    baths,
    area,
    land,
    furn,
    description: clean(description),
    features: clean(features),
    photos,
    status,
    featured,
  };
}
export function useCatalogue() {
  const { homes, subs, leads } = useDB();
  const owners = new Map(subs.map((s) => [s.property.id, s.lead]));
  const byId = new Map(leads.map((l) => [l.id, l]));
  return homes
    .filter(
      (p) =>
        !p.archived &&
        !p.deleted &&
        ["Published", "Sold", "Rented", "Unavailable"].includes(p.status),
    )
    .map((p) => publicListing(p, byId.get(owners.get(p.id) || "")));
}
const defaults = {
  agency: "Landmark",
  phone: "+91 98765 43210",
  email: "hello@landmark.example",
  website: "Landmark Real Estate",
};
function subscribe(fn: () => void) {
  window.addEventListener("storage", fn);
  return () => window.removeEventListener("storage", fn);
}
export function useAgency() {
  const raw = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem("landmark-agency-settings"),
    () => null,
  );
  try {
    const values = JSON.parse(raw || "{}");
    return {
      agency: values.agency || defaults.agency,
      phone: values.phone || defaults.phone,
      email: values.email || defaults.email,
      website: values.website || defaults.website,
    } as typeof defaults;
  } catch {
    return defaults;
  }
}
export function contactNumber(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return digits.length === 10 ? "91" + digits : digits;
}
export const chatLink = (phone: string, message: string) =>
  "https://wa.me/" +
  contactNumber(phone) +
  "?text=" +
  encodeURIComponent(message);
