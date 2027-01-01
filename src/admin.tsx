"use client";
import { MatchingBuyers } from "./matches";
export { default, Overview } from "./dashboard";
import { useState, useEffect } from "react";
import { Popover } from "@base-ui/react/popover";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Pencil } from "lucide-react";
import { Actions, Modal, Pic, formData } from "./ui";
import {
  useDB,
  save,
  log,
  types,
  cities,
  empty,
  states,
  type Property,
  type Photo,
} from "./data";
import { PropertyFields, parseHome } from "./forms";
import { price } from "./home";
import {
  Heading,
  Add,
  More,
  Pages,
  Badge,
  Empty,
  Find,
  Filter,
  Tabs,
  primary,
  outline,
  secondary,
  danger,
  muted,
  toolbar,
  panel,
  line,
  dateLabel,
  notify,
} from "./office";
function specs(p: Property) {
  return [
    p.beds && p.beds + " beds",
    p.baths && p.baths + " baths",
    p.area && p.area + " sq ft",
    p.land && p.land + " cents",
  ]
    .filter(Boolean)
    .join(" · ");
}
export function Inventory() {
  const { homes } = useDB(),
    [filters, set] = useState<Record<string, string>>(() => ({
      status: new URLSearchParams(location.search).get("status") || "",
    })),
    [start, goto] = useState(0);
  const list = homes.filter(
    (h) =>
      [h.title, h.city, h.type]
        .join(" ")
        .toLowerCase()
        .includes(filters.q?.toLowerCase() || "") &&
      (["status", "type", "city"] as const).every(
        (k) => !filters[k] || filters[k] === h[k],
      ),
  );
  function filter(k: string, v: string) {
    set({ ...filters, [k]: v });
    goto(0);
  }
  function patch(p: Property, v: Partial<Property>) {
    if (
      save((d) => {
        Object.assign(
          d.homes.find((h) => h.id === p.id)!,
          v,
        );
      })
    )
      notify("Property updated");
  }
  const page = Math.min(start, Math.max(0, Math.ceil(list.length / 12) - 1));
  return (
    <>
      <Heading title="Properties">
        <Add name="Add property" href="/admin/properties/new" />
      </Heading>
      <div className={toolbar}>
        <Find
          label="Search properties"
          value={filters.q || ""}
          change={(q) => filter("q", q)}
        />
        {[states, types, cities].map((items, i) => {
          const k = ["status", "type", "city"][i];
          return (
            <Filter
              key={k}
              label={["All statuses", "All types", "All locations"][i]}
              items={items}
              value={filters[k]}
              change={(v) => filter(k, v)}
            />
          );
        })}
      </div>
      {!list.length && <Empty>No matching properties.</Empty>}
      <div className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(min(100%,306px),1fr))] 2xl:gap-5">
        {list.slice(page * 12, page * 12 + 12).map((p) => (
          <article
            key={p.id}
            className={
              panel +
              " flex flex-col overflow-hidden transition-colors hover:border-ink/35"
            }
          >
            <div className="relative overflow-hidden aspect-[1.85] [&_img]:absolute [&_img]:inset-0 bg-mist/30 [&_img]:h-full">
              {p.photos.length ? (
                <Pic id={p.photos[0]} alt={p.title} />
              ) : (
                <Empty>No photo</Empty>
              )}
              <div className="absolute left-3 top-3">
                <Badge value={p.status} />
              </div>
            </div>
            <div className="p-4 flex-1">
              <h2>{p.title}</h2>
              <div className={muted + " mt-1"}>
                {p.type} · {p.city}
              </div>
              <div className="font-semibold mt-3 text-base">{price(p)}</div>
              <div className={muted}>{specs(p)}</div>
            </div>
            <div className={line + " flex gap-2 items-center p-3"}>
              <Link
                href={"/admin/properties/" + p.id + "/edit"}
                className={outline + " flex-1"}
              >
                <Pencil />
                Edit
              </Link>
              <More name={p.title}>
                {states
                  .filter((status) => status !== p.status)
                  .map((status) => (
                    <Popover.Close
                      key={status}
                      onClick={() => patch(p, { status })}
                    >
                      {status === "Published"
                        ? "Publish"
                        : status === "Draft"
                          ? "Move to draft"
                          : "Mark " + status.toLowerCase()}
                    </Popover.Close>
                  ))}
                <Popover.Close
                  onClick={() => patch(p, { featured: !p.featured })}
                >
                  {p.featured ? "Remove from featured" : "Feature property"}
                </Popover.Close>
                <Popover.Close
                  className="text-red-800"
                  onClick={() => {
                    if (
                      confirm("Delete " + p.title + "?") &&
                      save((d) => {
                        d.homes = d.homes.filter((h) => h.id !== p.id);
                        for (const l of d.leads)
                          if (l.shortlist)
                            l.shortlist = l.shortlist.filter(
                              (id) => id !== p.id,
                            );
                      })
                    )
                      notify("Property deleted");
                  }}
                >
                  Delete
                </Popover.Close>
              </More>
            </div>
          </article>
        ))}
      </div>
      <Pages page={page} total={list.length} size={12} change={goto} />
    </>
  );
}
export function Editor({ id }: { id: string }) {
  const { homes } = useDB(),
    nav = useRouter(),
    [p] = useState(() =>
      id === "new" ? empty() : homes.find((h) => h.id === id),
    ),
    [photos, set] = useState<Photo[]>(p?.photos || []);
  if (!p) return <>Property removed</>;
  return (
    <>
      <Heading title={id === "new" ? "Add property" : "Edit property"} />
      {homes
        .filter((h) => h.id === id)
        .map((h) => (
          <MatchingBuyers key={h.id} property={h} />
        ))}
      <form
        className="grid gap-5 max-w-[1130px]"
        onSubmit={(e) => {
          e.preventDefault();
          let v = parseHome(p, formData(e.currentTarget), photos);
          const publish =
            (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") ===
            "publish";
          if (publish) v.status = "Published";
          if (
            save((d) => {
              if (id === "new") d.homes.unshift(v);
              else d.homes[d.homes.findIndex((h) => h.id === id)] = v;
            })
          ) {
            notify(publish ? "Property published" : "Property saved");
            nav.push("/admin/properties");
          }
        }}
      >
        <PropertyFields admin p={p} photos={photos} set={set} />
        <div className="sticky bottom-0 bg-paper py-3 flex justify-end gap-2 border-t border-ink/15">
          <button className={secondary}>
            {id === "new" ? "Save property" : "Save changes"}
          </button>
          <button className={primary} value="publish">
            Publish property
          </button>
        </div>
      </form>
    </>
  );
}
export function Reviews() {
  const { leads, subs, homes } = useDB(),
    [tab, change] = useState(
      () => new URLSearchParams(location.search).get("tab") || "All",
    ),
    [q, set] = useState(""),
    [id, open] = useState(
      () => new URLSearchParams(location.search).get("review") || "",
    );
  const rows = subs.filter(
    (s) =>
      (tab === "All" || s.review === tab) &&
      [
        s.property.title,
        s.property.city,
        leads.find((l) => l.id === s.lead)?.name,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  const selected = subs.find((s) => s.lead === id),
    p = selected?.property,
    l = leads.find((l) => l.id === id);
  function review(status: string) {
    if (!p || !l || selected?.review === "Approved") return;
    if (
      save((d) => {
        const original = d.subs.find((x) => x.lead === l.id);
        if (
          !original ||
          original.review === "Approved" ||
          d.homes.some((h) => h.id === p.id)
        )
          return;
        original.review = status;
        const lead = d.leads.find((x) => x.id === l.id)!;
        log(lead, status + " · " + p.title);
        if (status === "Approved") {
          d.homes.unshift({ ...structuredClone(p), status: "Draft" });
          lead.property = p.id;
          lead.status = "Property verification";
        }
      })
    ) {
      notify(status === "Approved" ? "Draft created" : "Submission rejected");
      open("");
    }
  }
  return (
    <>
      <Heading title="Property Submissions" />
      <Tabs
        items={["All", "Pending", "Approved", "Rejected"]}
        value={tab}
        change={change}
      />
      <div className="mb-4 max-w-md">
        <Find label="Search submissions" value={q} change={set} />
      </div>
      <div className={panel + " divide-y divide-ink/10"}>
        {!rows.length && <Empty>No submissions here.</Empty>}
        {rows.map((s) => {
          const home = s.property,
            seller = leads.find((a) => a.id === s.lead)!;
          return (
            <div
              key={s.lead}
              className="grid grid-cols-2 items-center gap-3 p-3 sm:p-4 min-[1120px]:grid-cols-[1.4fr_1fr_.8fr_100px_auto_auto]"
            >
              <div className="flex items-center gap-3 col-span-full min-[1120px]:col-auto [&_img]:size-14 [&_img]:rounded-lg">
                {home.photos.length > 0 && (
                  <Pic id={home.photos[0]} alt={home.title} />
                )}
                <div>
                  <strong>{home.title}</strong>
                  <small className={muted}>{home.city}</small>
                </div>
              </div>
              <div>
                <Link
                  className="hover:underline"
                  href={"/admin/leads/" + seller.id}
                >
                  {seller.name}
                </Link>
                <small className={muted}>{dateLabel(seller.created)}</small>
              </div>
              <span>{price(home)}</span>
              <Badge value={s.review} />
              <Actions lead={seller} />
              <button
                className={outline + " col-span-full min-[1120px]:col-auto"}
                onClick={() => open(s.lead)}
              >
                Review
              </button>
            </div>
          );
        })}
      </div>
      {selected && l && p && (
        <Modal title={p.title} close={() => open("")}>
          <div className="grid gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <b>{l.name}</b>
                <small>{l.phone}</small>
                {l.email}
              </div>
              <Actions lead={l} />
            </div>
            <div>
              <Badge value={selected.review} /> · {dateLabel(l.created)}
            </div>
            <div>
              <h3>{price(p)}</h3>
              {p.type} · {p.city}
              <small>{specs(p)}</small>
            </div>
            <div>{p.description}</div>
            <div>{p.features}</div>
            <div>{selected.notes}</div>
            <div className="grid gap-3 [&_img]:rounded-lg">
              {p.photos.map((photo, i) => (
                <Pic key={i} id={photo} alt={p.title} />
              ))}
              {!p.photos.length && "No images submitted"}
            </div>
            <div className="sticky bottom-0 bg-white flex gap-2 flex-wrap py-3">
              {selected.review === "Approved" ? (
                homes.some((h) => h.id === p.id) ? (
                  <Link
                    className={primary}
                    href={"/admin/properties/" + p.id + "/edit"}
                  >
                    Edit listing
                  </Link>
                ) : (
                  "Listing removed"
                )
              ) : (
                <>
                  <button
                    className={primary}
                    onClick={() => review("Approved")}
                  >
                    Approve & create draft
                  </button>
                  {selected.review === "Pending" && (
                    <button
                      className={danger}
                      onClick={() => review("Rejected")}
                    >
                      Reject
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
export function SettingsPage() {
  const [values, setValues] = useState({
    agency: "Landmark",
    phone: "+91 98765 43210",
    email: "hello@landmark.example",
    reminderEmail: "advisor@landmark.example",
    website: "Landmark Real Estate",
  });
  useEffect(() => {
    const stored = localStorage.getItem("landmark-agency-settings");
    if (stored) {
      try {
        setValues((current) => ({ ...current, ...JSON.parse(stored) }));
      } catch {
        localStorage.removeItem("landmark-agency-settings");
      }
    }
  }, []);
  return (
    <>
      <Heading title="Settings" />
      <div className="grid gap-5 items-start max-w-[1080px] min-[1100px]:grid-cols-[1.7fr_1fr]">
        <form
          className="grid gap-4 rounded-xl border border-ink/12 bg-white p-5 sm:grid-cols-2 [&_h2]:col-span-full [&>button]:justify-self-start [&>button]:col-span-full"
          onSubmit={(event) => {
            event.preventDefault();
            localStorage.setItem(
              "landmark-agency-settings",
              JSON.stringify(values),
            );
            notify("Agency settings saved.");
          }}
        >
          <h2>Agency details</h2>
          {[
            ["agency", "Agency name"],
            ["phone", "Phone number"],
            ["email", "Public email address"],
            ["reminderEmail", "Reminder email address"],
            ["website", "Website name"],
          ].map(([key, label]) => (
            <label key={key}>
              {label}
              <input
                required
                name={key}
                pattern={
                  key === "phone"
                    ? "(?=(?:[^0-9]*[0-9]){7})[+0-9 ]{7,19}"
                    : undefined
                }
                type={
                  key === "email" || key === "reminderEmail" ? "email" : "text"
                }
                value={values[key as keyof typeof values]}
                onChange={(event) =>
                  setValues((current) => ({
                    ...current,
                    [key]: event.target.value,
                  }))
                }
              />
            </label>
          ))}
          <button className={primary}>Save settings</button>
        </form>
        <div className="rounded-xl border border-ink/12 bg-white p-5">
          <h2>Demo data</h2>
          <p className="mt-1 text-[13px] text-ink/60">
            Reset restores the original properties, leads and follow-ups in this
            browser.
          </p>
          <button
            className={danger}
            onClick={() => {
              if (
                confirm("Replace all changes with fresh sample records?") &&
                save()
              )
                notify("Demo data reset.");
            }}
          >
            Reset Demo Data
          </button>
        </div>
      </div>
    </>
  );
}
