"use client";
import { Dropdown } from "./dropdown";
import { buttonClass, outlineClass, linkClass } from "./controls";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useRef } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  SlidersHorizontal,
  Expand,
} from "lucide-react";
import {
  useDB,
  types,
  cities,
  furnishing,
  states,
  type Property,
} from "./data";
import { Actions, Go, Modal, Pic, formData } from "./ui";
import { Enquiry } from "./forms";
import { Card, Journey, budgets, rents, areas, Specs, price } from "./home";
export function Listings() {
  const params = useSearchParams(),
    router = useRouter(),
    f = Object.fromEntries(params),
    [open, set] = useState(false),
    [count, more] = useState(6);
  function apply(v: Record<string, string>) {
    const query = new URLSearchParams(
      Object.entries(v).filter(([, s]) => s),
    ).toString();
    router.push(query ? "/properties?" + query : "/properties", {
      scroll: false,
    });
    more(6);
    set(false);
  }
  const rows = useDB().homes.filter((p) => {
    let b = (p.deal === "Rent" ? rents : budgets).indexOf(f.budget),
      [a, z] = p.deal === "Rent" ? [25000, 50000] : [5e6, 1e7];
    return (
      p.status !== "Draft" &&
      (f.status ? p.status === f.status : p.status === "Published") &&
      (!f.q ||
        [p.title, p.city, p.type, p.description]
          .join(" ")
          .toLowerCase()
          .includes(f.q.toLowerCase())) &&
      (["city", "deal", "type", "furn"] as const).every(
        (k) => !f[k] || p[k] === f[k],
      ) &&
      (["beds", "baths", "area", "land"] as const).every(
        (k) => !f[k] || p[k] >= +f[k],
      ) &&
      (!f.min || p.price >= +f.min) &&
      (!f.max || p.price <= +f.max) &&
      (!f.budget || b === (p.price < a ? 0 : p.price < z ? 1 : 2))
    );
  });
  if (f.sort)
    rows.sort((a, b) => (a.price - b.price) * (f.sort === "asc" ? 1 : -1));
  const options = [
    ["deal", "Buy or rent", "Buy", "Rent"],
    ["city", "Location", ...cities],
    ["type", "Property type", ...types],
    ["budget", "Budget", ...budgets, ...rents],
    ["furn", "Furnishing", ...furnishing],
    ["status", "Availability", ...states.filter((s) => s !== "Draft")],
  ];
  const limits = {
    min: "Min price ₹",
    max: "Max price ₹",
    beds: "Min bedrooms",
    baths: "Min bathrooms",
    area: "Min sq ft",
    land: "Min cents",
  };
  return (
    <section>
      <div className="mb-5 flex items-center gap-3.5 text-[11px] font-semibold uppercase tracking-[.19em] before:h-px before:w-9 before:bg-current desktop:text-[12px]">
        Properties collection
      </div>
      <h1>
        Explore <em>properties</em>
      </h1>
      <p>Browse homes, plots and workspaces for sale or rent.</p>
      <form
        className="flex flex-wrap items-center gap-3 [&>*]:flex-auto [&>*]:w-auto [&_svg]:w-[18px] [&_input]:basis-[55%] tablet:[&_input]:basis-[28%]"
        key={params.toString()}
        onSubmit={(e) => {
          e.preventDefault();
          apply({ ...f, ...formData(e.currentTarget) });
        }}
      >
        <input
          type="search"
          aria-label="Search properties"
          placeholder="Property or locality"
          name="q"
          defaultValue={f.q}
        />
        <button className={buttonClass}>Search</button>
        <button
          type="button"
          className={outlineClass}
          onClick={() => set(true)}
        >
          <SlidersHorizontal /> Filters
        </button>
        <Dropdown
          label="Sort results"
          value={f.sort || ""}
          onChange={(sort) => apply({ ...f, sort })}
          options={[
            { label: "Most recent", value: "" },
            { label: "Price low to high", value: "asc" },
            { label: "Price high to low", value: "desc" },
          ]}
        />
      </form>
      {open && (
        <Modal title="Filter properties" close={() => set(false)}>
          <form
            className="grid gap-[17px]"
            onSubmit={(e) => {
              e.preventDefault();
              apply({ ...f, ...formData(e.currentTarget) });
            }}
          >
            <div className="grid gap-4 grid-cols-[repeat(auto-fit,minmax(min(172px,100%),1fr))]">
              {options.map(([k, label, ...opts]) => (
                <Dropdown
                  key={k}
                  variant="field"
                  name={k}
                  label={label}
                  defaultValue={f[k]}
                  options={[
                    { value: "", label: k === "status" ? "Available" : "Any" },
                    ...opts,
                  ]}
                />
              ))}
              {Object.entries(limits).map(([k, l]) => (
                <label key={k}>
                  {l}
                  <input
                    name={k}
                    type="number"
                    min={0}
                    step="any"
                    defaultValue={f[k]}
                  />
                </label>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button className={buttonClass}>Apply filters</button>
              <button type="button" onClick={() => apply({})}>
                Clear filters
              </button>
            </div>
          </form>
        </Modal>
      )}
      <div className="flex flex-wrap items-center gap-3 my-[18px] [&_button]:bg-[#dde1e3] [&_button]:px-3">
        <strong>{rows.length} matches</strong>
        {Object.entries(f).map(([k, v]) => (
          <button key={k} onClick={() => apply({ ...f, [k]: "" })}>
            {k === "sort"
              ? v === "asc"
                ? "Price low to high"
                : "Price high to low"
              : k in limits
                ? limits[k as keyof typeof limits] + " " + v
                : v}{" "}
            ×
          </button>
        ))}
        {!!params.size && (
          <button onClick={() => apply({})}>Clear filters</button>
        )}
      </div>
      <div className="my-8 grid gap-7 xs:grid-cols-2 desktop:grid-cols-3 desktop:gap-y-[52px]">
        {rows.slice(0, count).map((p) => (
          <Card
            p={p}
            key={p.id}
            gridSizes="(min-width: 960px) 30vw, (min-width: 520px) 44vw, 89vw"
          />
        ))}
      </div>
      {!rows.length && (
        <p>No properties match. Try another area or clear your filters.</p>
      )}
      {count < rows.length && (
        <button className={buttonClass} onClick={() => more(count + 6)}>
          Load more
        </button>
      )}
    </section>
  );
}
function Gallery({ p, wide = false }: { p: Property; wide?: boolean }) {
  const [i, set] = useState(0),
    [open, toggle] = useState(false),
    start = useRef(0),
    photos = p.photos.length ? p.photos : [0],
    n = photos.length;
  const step = (d: number) => set((i + n + d) % n);
  return (
    <div className="mb-[34px]">
      <div
        className="relative h-[clamp(275px,51vw,680px)] overflow-hidden [&_img]:h-full [&_img]:animate-[photo_.38s] [&_button]:absolute [&_button]:bottom-4 [&_button]:right-4 [&_button]:bg-white"
        onTouchStart={(e) => (start.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          let d = start.current - e.changedTouches[0].clientX;
          if (Math.abs(d) > 42) step(Math.sign(d));
        }}
      >
        <Pic key={i} id={photos[i]} alt={p.title} hero />
        {!wide && (
          <button aria-label="Fullscreen gallery" onClick={() => toggle(true)}>
            <Expand />
          </button>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-3 justify-between">
        <small>
          {typeof photos[i] === "number"
            ? "Illustrative photography"
            : "Uploaded photograph"}{" "}
          · {i + 1}/{n}
        </small>
        {n > 1 && (
          <div className="flex flex-wrap items-center gap-3">
            <button aria-label="Previous photo" onClick={() => step(-1)}>
              <ArrowLeft />
            </button>
            <button aria-label="Next photo" onClick={() => step(1)}>
              <ArrowRight />
            </button>
          </div>
        )}
      </div>
      {open && (
        <Modal wide title={p.title} close={() => toggle(false)}>
          <Gallery
            p={{ ...p, photos: photos.slice(i).concat(photos.slice(0, i)) }}
            wide
          />
        </Modal>
      )}
    </div>
  );
}
export function Detail({ slug }: { slug: string }) {
  const homes = useDB().homes,
    p = homes.find((x) => x.id === slug && x.status !== "Draft"),
    [mode, set] = useState("");
  if (!p)
    return (
      <section>
        <h2>Listing unavailable</h2>
        <Go to="/properties">Explore properties</Go>
      </section>
    );
  let related = homes
    .filter((x) => x.status === "Published" && x !== p)
    .sort(
      (a, b) =>
        Number(b.city === p.city || b.type === p.type) -
        Number(a.city === p.city || a.type === p.type),
    );
  return (
    <section className="[&>div:has(.spec)]:mb-[60px]">
      <div className="flex flex-wrap items-center gap-3 justify-between">
        <Link href="/properties">← All properties</Link>
      </div>
      <h1>{p.title}</h1>
      <p>
        {p.city}, Kerala ·{" "}
        {p.status === "Published"
          ? p.deal === "Buy"
            ? "For sale"
            : "For rent"
          : p.status}{" "}
        · LM-{p.id.toUpperCase()}
      </p>
      <Gallery p={p} />
      <div className="grid items-start gap-7 tablet:grid-cols-2 tablet:gap-[5vw] [&>img]:h-[clamp(240px,35vw,560px)] [&>div>img]:h-[clamp(240px,35vw,560px)] mb-5">
        <div>
          <h2>{price(p)}</h2>
          <Specs p={p} />
          <p>{p.description}</p>
          <p>
            {p.land ? p.land + " cents · " : ""}
            {p.type === types[3] ? "Residential land" : p.furn}
          </p>
          <strong>{p.features}</strong>
          <h3>In the neighbourhood</h3>
          <p>
            {areas[cities.indexOf(p.city)]} Nearby facilities include a
            pharmacy, grocery shops and local buses.
          </p>
        </div>
        <div className="bg-[#e6e8e8] py-6 px-[18px] xs:p-8">
          <div className="mb-5 flex items-center gap-3.5 text-[11px] font-semibold uppercase tracking-[.19em] before:h-px before:w-9 before:bg-current desktop:text-[12px]">
            Your advisor
          </div>
          <h3>Asha Menon</h3>
          <div className="fixed bottom-0 left-0 z-5 w-full border-t border-edge bg-paper px-1.5 pt-2 pb-[calc(8px+env(safe-area-inset-bottom))] tablet:static tablet:mt-[22px] tablet:bg-transparent [&>div]:justify-evenly [&>div]:gap-0.5 [&_button]:text-[13px] [&_button]:px-[5px] [&_button:last-child]:px-3">
            <Actions
              message={`Hello Landmark, I am interested in ${p.title} (LM-${p.id.toUpperCase()}) in ${p.city}.`}
              extra={
                <button className={buttonClass} onClick={() => set("Enquire")}>
                  Enquire
                </button>
              }
            />
          </div>
        </div>
      </div>
      {mode && (
        <Modal title={mode} close={() => set("")}>
          <p>
            {p.title} · {price(p)}
          </p>
          <Enquiry p={p} />
        </Modal>
      )}
      <h2>Related properties</h2>
      <div className="my-8 grid gap-7 xs:grid-cols-2 desktop:grid-cols-3 desktop:gap-y-[52px]">
        {related.slice(0, 3).map((h) => (
          <Card p={h} key={h.id} />
        ))}
      </div>
    </section>
  );
}
const services = [
  "Residential sales|Plan a sale around your move and compare similar homes.",
  "Commercial sales|Review access, frontage and fit-out needs for your business.",
  "Property rentals|Compare monthly rent, deposits and tenancy dates.",
  "Buyer assistance|Narrow the search by commute, layout and monthly costs.",
  "Property marketing|Prepare a photo brief and organise viewings with interested buyers.",
  "Seller consultation|Decide which repairs and documents to prioritise before listing.",
  "Valuation enquiry|Discuss an indicative range based on comparable local listings.",
  "Documentation assistance|Organise a checklist of documents for professional review.",
];
function agencySettings() {
  if (typeof window === "undefined") {
    return {
      agency: "Landmark",
      phone: "+91 98765 43210",
      email: "hello@landmark.example",
      website: "Landmark Real Estate",
    };
  }
  try {
    return {
      agency: "Landmark",
      phone: "+91 98765 43210",
      email: "hello@landmark.example",
      website: "Landmark Real Estate",
      ...JSON.parse(localStorage.getItem("landmark-agency-settings") || "{}"),
    };
  } catch {
    localStorage.removeItem("landmark-agency-settings");
    return {
      agency: "Landmark",
      phone: "+91 98765 43210",
      email: "hello@landmark.example",
      website: "Landmark Real Estate",
    };
  }
}
export function Info({ path }: { path: string }) {
  if (path === "/sell")
    return (
      <section className="grid items-start gap-7 tablet:grid-cols-2 tablet:gap-[5vw] [&>img]:h-[clamp(240px,35vw,560px)] [&>div>img]:h-[clamp(240px,35vw,560px)]">
        <div>
          <h1>
            Your property deserves <em>the right buyer.</em>
          </h1>
          <Pic id={15} />
          <p>
            Share your details for a private review. An advisor discusses
            pricing and photography with you before publishing.
          </p>
          {[
            "What can I list?|Apartments, villas, houses, residential plots and commercial spaces.",
            "Does my listing go live immediately?|No. The agency reviews each submission and prepares a draft first.",
            "Do I need photos?|You can add up to five now or arrange photography later.",
          ].map((v) => (
            <details key={v}>
              <summary>{v.split("|")[0]}</summary>
              {v.split("|")[1]}
            </details>
          ))}
          <Go to="/contact" className={linkClass}>
            Request a consultation
          </Go>
        </div>
        <div className="bg-[#e6e8e8] py-6 px-[18px] xs:p-8">
          <h3>List your property</h3>
          <Enquiry sell />
        </div>
      </section>
    );
  if (path === "/contact")
    {
      const settings = agencySettings();
    return (
      <section className="grid items-start gap-7 tablet:grid-cols-2 tablet:gap-[5vw] [&>img]:h-[clamp(240px,35vw,560px)] [&>div>img]:h-[clamp(240px,35vw,560px)]">
        <div>
          <h1>
            Let’s <em>talk.</em>
          </h1>
          <p>
            Mon – Sat · 9 am – 6 pm IST
            <br />
            {settings.email} · {settings.phone}
          </p>
          <Actions
            phone={settings.phone}
            email={settings.email}
            message="Hello Landmark, I would like to discuss a property enquiry."
          />
          <p>{cities.join(" · ")}</p>
          <iframe
            title="Example service area, Malappuram"
            loading="lazy"
            src="https://www.google.com/maps?q=Malappuram%2C%20Kerala&z=12&output=embed"
          />
          <small>Example service area · Fictional agency and contacts</small>
        </div>
        <div className="bg-[#e6e8e8] py-6 px-[18px] xs:p-8">
          <h3>Book a consultation</h3>
          <Enquiry />
        </div>
      </section>
    );
    }
  if (path === "/services")
    return (
      <section>
        <h1>
          Our <em>services</em>
        </h1>
        <div className="my-8 grid gap-7 xs:grid-cols-2 desktop:grid-cols-3 desktop:gap-y-[52px]">
          {services.map((s) => (
            <div key={s}>
              <h3>{s.split("|")[0]}</h3>
              <p>{s.split("|")[1]}</p>
            </div>
          ))}
        </div>
        <Go to="/contact">Consult an advisor</Go>
      </section>
    );
  if (path === "/about")
    return (
      <>
        <section className="grid items-start gap-7 tablet:grid-cols-2 tablet:gap-[5vw] [&>img]:h-[clamp(240px,35vw,560px)] [&>div>img]:h-[clamp(240px,35vw,560px)]">
          <Pic id={43} />
          <div>
            <h1>
              About <em>Landmark</em>
            </h1>
            <p>
              Landmark began with a question families ask when they move across
              Kerala. What is it actually like to live on this street? We look
              at school runs, monsoon access and market days alongside square
              footage.
            </p>
            <p>
              Our local advisor helps buyers understand properties and helps
              owners prepare listings and compare prices.
            </p>
            <Go to="/contact">Meet an advisor</Go>
          </div>
        </section>
        <Journey />
      </>
    );
  return (
    <section>
      <h1>Privacy policy</h1>
      <p>
        This illustrative demo stores enquiries, notes and uploaded images in
        this browser. Anyone using this profile can access the CRM. Use
        fictional information only. Reset demo data in settings to remove your
        entries.
      </p>
      <p>
        The contact map loads from Google and may share browser and network
        details with that provider. No email or phone service is connected.
      </p>
    </section>
  );
}
