import type { Requirements } from "./matching";
import { useSyncExternalStore } from "react";
export const cities = [
    "Malappuram",
    "Perinthalmanna",
    "Manjeri",
    "Kozhikode",
    "Kochi",
  ],
  types = [
    "Apartment",
    "Villa",
    "Independent house",
    "Residential plot",
    "Commercial",
  ],
  furnishing = ["Unfurnished", "Semi-furnished", "Furnished"],
  states = ["Published", "Draft", "Sold", "Rented", "Unavailable"],
  pipelines = {
    Buyer: [
      "New enquiry",
      "Contacted",
      "Requirements collected",
      "Property shortlisted",
      "Site visit scheduled",
      "Negotiation",
      "Converted",
      "Lost",
    ],
    Seller: [
      "New submission",
      "Contacted",
      "Property verification",
      "Agreement with agency",
      "Property published",
      "Negotiation",
      "Converted",
      "Lost",
    ],
  };
export const day = (n = 0) => {
  let d = new Date();
  d.setDate(d.getDate() + n);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
};
export const money = (n: number) =>
  "₹" +
  (n >= 1e7
    ? +(n / 1e7).toFixed(2) + " Crore"
    : n >= 1e5
      ? +(n / 1e5).toFixed(2) + " Lakh"
      : n.toLocaleString("en-IN"));
export const uid = () => Math.random().toString(36).slice(2, 10);
export type Photo = number | string;
export type Property = {
  id: string;
  title: string;
  city: string;
  type: string;
  deal: string;
  price: number;
  beds: number;
  baths: number;
  area: number;
  land: number;
  furn: string;
  description: string;
  features: string;
  photos: Photo[];
  status: string;
  featured: boolean;
  archived?: boolean;
  deleted?: boolean;
};
export type Lead = {
  id: string;
  name: string;
  phone: string;
  email: string;
  kind: keyof typeof pipelines;
  interest: string;
  budget: string;
  city: string;
  source: string;
  status: string;
  created: string;
  last: string;
  history: string[];
  archived?: boolean;
  property?: string;
  requirements?: Requirements;
  shortlist?: string[];
};
export type Task = {
  id: string;
  lead: string;
  date: string;
  time: string;
  purpose: string;
  notes: string;
  state: string;
};
export type Submission = {
  lead: string;
  property: Property;
  review: string;
  notes: string;
};
export type DB = {
  homes: Property[];
  leads: Lead[];
  tasks: Task[];
  subs: Submission[];
};
export const group = (t: Task) =>
  t.state ||
  (t.date === day() ? "Today" : t.date < day() ? "Overdue" : "Upcoming");
export function log(l: Lead, note: string) {
  l.history.unshift(new Date().toLocaleString("en-IN") + " · " + note);
}
export function empty(): Property {
  return {
    id: uid(),
    title: "",
    city: cities[0],
    type: types[0],
    deal: "Buy",
    price: 0,
    beds: 0,
    baths: 0,
    area: 0,
    land: 0,
    furn: furnishing[0],
    description: "",
    features: "",
    photos: [],
    status: "Draft",
    featured: false,
  };
}
function seed(): DB {
  const rows: [
    string,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number[],
    string,
    string,
  ][] = [
    [
      "The Courtyard Residence",
      2,
      1,
      9200000,
      3,
      3,
      2240,
      9,
      [1, 39],
      "A shaded entrance opens onto a planted courtyard. Sliding doors connect the dining room to a quiet garden behind the house.",
      "Private garden, Two-car porch, Solar hot water",
    ],
    [
      "Olive Grove Villa",
      1,
      1,
      12500000,
      4,
      4,
      2950,
      12,
      [18, 17, 15],
      "A deep porch shelters the main entrance. Upstairs, a family lounge looks over the front lawn and rows of palms.",
      "Covered parking, Family lounge, Pantry",
    ],
    [
      "Cedar Heights",
      3,
      0,
      7800000,
      3,
      2,
      1510,
      0,
      [40, 41, 24],
      "A corner apartment with cross ventilation, a west-facing balcony and a separate utility room beside the kitchen.",
      "Lift, Backup power, Covered parking",
    ],
    [
      "The Garden House",
      0,
      2,
      6800000,
      3,
      2,
      1680,
      8,
      [4, 42],
      "Timber shutters open to treetops in this two-storey family house set back from the main road.",
      "Garden, Balcony, Well water",
    ],
    [
      "Marina View",
      4,
      0,
      14500000,
      3,
      3,
      1860,
      0,
      [26, 43, 62],
      "An upper-floor home with a long balcony facing the harbour and room for a study off the main bedroom.",
      "Gym, Concierge, Two lifts",
    ],
    [
      "Greenfield Plot",
      2,
      3,
      3200000,
      0,
      0,
      0,
      10,
      [76, 83],
      "A level residential parcel beside a quiet lane. The long boundary faces east with road access at the north end.",
      "Road frontage, Power nearby, Survey markers",
    ],
    [
      "Urban Avenue",
      3,
      4,
      8500000,
      0,
      2,
      1340,
      0,
      [37, 38],
      "A flexible office floor near the commercial centre with a shared reception and visitor parking.",
      "Lift, Fibre connection, Backup power",
    ],
    [
      "Palm Court",
      4,
      1,
      65000,
      4,
      4,
      3160,
      14,
      [10, 23, 43],
      "A private pool and generous terraces wrap around this family villa. The ground floor includes a guest suite.",
      "Pool, Caretaker, Gated entry",
    ],
    [
      "Rain Tree House",
      1,
      2,
      24000,
      3,
      2,
      1550,
      7,
      [51, 6],
      "An established garden shades the verandah of this single-level rental, a short ride from the hospital district.",
      "Verandah, Car porch, Store room",
    ],
    [
      "West Hill Flats",
      3,
      0,
      28000,
      2,
      2,
      1190,
      0,
      [24, 42],
      "A compact apartment with morning light in both bedrooms and a sheltered laundry balcony.",
      "Lift, Security, Bike parking",
    ],
    [
      "Market Square",
      0,
      4,
      42000,
      0,
      1,
      970,
      0,
      [38, 37],
      "Street-facing studio space with full-height glazing, an open work floor and a small rear pantry.",
      "Signage space, Pantry, Visitor parking",
    ],
    [
      "Canopy Villa",
      0,
      1,
      11200000,
      4,
      3,
      2610,
      11,
      [16, 39],
      "A timber-screened stair connects four bedrooms across two floors. The front terrace overlooks mature trees.",
      "Terrace, Garden, Utility room",
    ],
    [
      "Harbour Lane",
      4,
      0,
      36000,
      2,
      2,
      1260,
      0,
      [43, 27],
      "An airy furnished flat close to the waterfront with built-in wardrobes and a separate dining nook.",
      "Security, Lift, Furnished kitchen",
    ],
  ];
  const homes = rows.map(
    (
      [
        title,
        c,
        t,
        price,
        beds,
        baths,
        area,
        land,
        photos,
        description,
        features,
      ],
      i,
    ) => ({
      ...empty(),
      id: title.toLowerCase().replaceAll(" ", "-"),
      title,
      city: cities[c],
      type: types[t],
      deal: price < 100000 ? "Rent" : "Buy",
      price,
      beds,
      baths,
      area,
      land,
      photos,
      features,
      description,
      furn: furnishing[land && !beds ? 0 : i % 3],
      featured: i < 3,
      status: "Published",
    }),
  );
  homes[4].status = "Unavailable";
  const preferences: Record<number, Requirements> = {
    0: {
      deal: "Buy",
      types: ["Villa", "Independent house"],
      cities: ["Manjeri", "Malappuram", "Perinthalmanna"],
      max: 13000000,
      beds: 3,
      area: 1500,
    },
    2: {
      deal: "Buy",
      types: ["Apartment"],
      cities: ["Kozhikode", "Kochi"],
      max: 15000000,
      beds: 3,
    },
    3: {
      deal: "Buy",
      types: ["Villa", "Independent house"],
      cities: ["Manjeri"],
      max: 9000000,
      beds: 3,
    },
    5: {
      deal: "Buy",
      types: ["Residential plot"],
      cities: ["Manjeri"],
      max: 3500000,
      land: 8,
    },
    8: {
      deal: "Rent",
      types: ["Independent house", "Apartment"],
      cities: ["Perinthalmanna", "Kozhikode"],
      max: 30000,
      beds: 2,
    },
    9: {
      deal: "Rent",
      types: ["Apartment"],
      cities: ["Kozhikode"],
      max: 30000,
    },
    11: {
      deal: "Buy",
      types: ["Villa"],
      cities: ["Perinthalmanna", "Malappuram"],
      max: 13500000,
      beds: 3,
    },
  };
  preferences[6] = {
    deal: "Buy",
    types: ["Commercial"],
    cities: [],
    max: 9000000,
  };

  const leads: Lead[] = [
    "Maya Nair",
    "Nihal Ali",
    "Anusha Menon",
    "Faisal Rahman",
    "Deepa Joseph",
    "Sameer K",
    "Neena Thomas",
    "Ravi Kumar",
    "Riya George",
    "Junaid P",
    "Meera Varma",
    "Anil Das",
  ].map((name, i) => {
    let kind: Lead["kind"] = i % 3 === 1 ? "Seller" : "Buyer",
      h = homes[i],
      status = pipelines[kind][[0, 0, 4, 1, 2, 3, 6, 5, 2, 7, 6, 1][i]];
    return {
      id: "l" + i,
      requirements: preferences[i],
      name,
      phone: "+91 00000 100" + String(i).padStart(2, "0"),
      email: name.split(" ")[0].toLowerCase() + "@example.com",
      kind,
      status,
      interest:
        kind === "Seller"
          ? [
              "",
              "Orchid House",
              "",
              "",
              "Sea Breeze Flat",
              "",
              "",
              "Vyttila Villa",
              "",
              "",
              "Town Centre Office",
            ][i]
          : h.title,
      property: kind === "Buyer" ? h.id : undefined,
      budget: money(h.price),
      city: h.city,
      source: kind === "Seller" ? "Seller form" : "Property enquiry",
      created: day(-i),
      last: i > 1 ? day(1 - i) : "",
      history: [
        day(-i) +
          " · " +
          (i % 2
            ? "Prefers a morning call."
            : "Discuss road access and parking."),
      ],
    };
  });
  return {
    homes,
    leads,
    tasks: leads.slice(0, 6).map((l, i) => ({
      id: uid(),
      lead: l.id,
      date: day([0, 1, -1, 0, 3, -2][i]),
      time: 10 + i + ":30",
      purpose: [
        "Phone call",
        "WhatsApp",
        "Site visit",
        "Property discussion",
        "Email",
        "Phone call",
      ][i],
      notes: l.history[0].split(" · ")[1],
      state: i === 5 ? "Completed" : "",
    })),
    subs: [1, 4].map((i) => ({
      lead: leads[i].id,
      property: {
        ...homes[i],
        id: uid(),
        status: "Draft",
        title: leads[i].interest,
        featured: false,
        photos: i === 1 ? [6, 39] : [27, 42],
      },
      review: "Pending",
      notes: "Available for a walkthrough on Saturday.",
    })),
  };
}
const key = "landmark-v1";
function read(): DB {
  const s = localStorage.getItem(key);
  if (s) {
    const d = JSON.parse(s) as DB;
    for (const home of d.homes) {
      if (home.title === "The Courtyard Residence") {
        home.photos = [1, 39];
      }
    }
    localStorage.setItem(key, JSON.stringify(d));
    return d;
  }
  const d = seed();
  localStorage.setItem(key, JSON.stringify(d));
  return d;
}
const serverSeed = seed();
let db = typeof window === "undefined" ? serverSeed : read();
const listeners = new Set<() => void>();
function emit() {
  listeners.forEach((f) => f());
}
if (typeof window !== "undefined")
  window.addEventListener("storage", (e) => {
    if (e.key === key) {
      db = read();
      emit();
    }
  });
export const useDB = () =>
  useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
    () => db,
    () => serverSeed,
  );
export function save(change?: (d: DB) => void) {
  const d = change ? structuredClone(db) : seed();
  change?.(d);
  try {
    localStorage.setItem(key, JSON.stringify(d));
  } catch {
    alert("Browser storage is full. Remove some images before saving.");
    return false;
  }
  db = d;
  emit();
  return true;
}
