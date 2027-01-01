"use client";
import { useState } from "react";
import Link from "next/link";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { useDB, save, log, type Lead, type Property } from "./data";
import {
  available,
  propertiesFor,
  buyersFor,
  shortlist,
  matches,
} from "./matching";
import { RequirementFields, requirements, summary } from "./requirements";
import {
  Block,
  Badge,
  Customer,
  Empty,
  primary,
  outline,
  line,
  muted,
  notify,
  stamp,
} from "./office";
import { Actions, Modal, Pic } from "./ui";
import { useCatalogue } from "./catalogue";
import { price } from "./home";

function specs(p: Property) {
  return [
    p.type,
    p.city,
    p.beds && p.beds + " beds",
    p.baths && p.baths + " baths",
    p.area && p.area + " sq ft",
    p.land && p.land + " cents",
  ]
    .filter(Boolean)
    .join(" · ");
}
function message(l: Lead, p: Property) {
  return (
    "Hello " +
    l.name +
    ", here are the details for " +
    p.title +
    ".\n" +
    specs(p) +
    " · " +
    price(p) +
    "\n" +
    location.origin +
    "/properties/" +
    encodeURIComponent(p.id)
  );
}
export function BuyerMatches({ lead: l }: { lead: Lead }) {
  const catalogue = useCatalogue();
  const { homes } = useDB(),
    [edit, setEdit] = useState(false),
    [savedOnly, setSaved] = useState(false);
  const r = l.requirements,
    exact = propertiesFor(l, homes),
    saved = homes.filter((p) => l.shortlist?.includes(p.id) && !p.deleted),
    rows = savedOnly ? saved : exact;
  function toggle(p: Property, add: boolean) {
    if (
      save((d) => {
        const buyer = d.leads.find((b) => b.id === l.id)!;
        shortlist(buyer, p.id, add);
        log(
          buyer,
          (add ? "Shortlisted " : "Removed from shortlist · ") + p.title,
        );
      })
    )
      notify(add ? "Property shortlisted" : "Removed from shortlist");
  }
  return (
    <div className="mb-5 grid gap-4">
      <Block
        name="Buyer Requirements"
        action={
          <button
            className={outline + " max-sm:px-2! max-sm:text-xs!"}
            onClick={() => setEdit(true)}
          >
            Edit requirements
          </button>
        }
      >
        <div className={line + " px-4 py-3 sm:px-5"}>
          {r ? (
            <>
              <div>{summary(r)}</div>
              {r.notes && (
                <small className={muted + " mt-1 whitespace-pre-line"}>
                  {r.notes}
                </small>
              )}
            </>
          ) : (
            "Add the buyer's property requirements to find matching properties."
          )}
        </div>
      </Block>
      <Block
        name={
          savedOnly
            ? "Shortlist (" + saved.length + ")"
            : "Matching Properties (" + exact.length + ")"
        }
        action={
          <button
            className="text-[13px] hover:underline"
            onClick={() => setSaved(!savedOnly)}
          >
            {savedOnly ? "Show matches" : "Shortlist (" + saved.length + ")"}
          </button>
        }
      >
        {!rows.length && (
          <Empty>
            {savedOnly
              ? "No shortlisted properties yet."
              : r
                ? "No available properties currently match these requirements."
                : "Confirm preferences to see exact matches."}
          </Empty>
        )}
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,355px),1fr))] gap-4 px-4 pb-4 sm:px-5">
          {rows.map((p) => {
            const saved = !!l.shortlist?.includes(p.id),
              Icon = saved ? BookmarkCheck : Bookmark;
            return (
              <article
                key={p.id}
                className={line + " flex flex-col gap-3 pt-4"}
              >
                <div className="flex gap-3 items-start [&_img]:size-20 [&_img]:shrink-0 [&_img]:rounded-lg">
                  {p.photos.length > 0 && (
                    <Pic id={p.photos[0]} alt={p.title} />
                  )}
                  <div className="flex-1">
                    {available(p) ? (
                      <Link
                        aria-label={"View property " + p.title}
                        href={"/properties/" + p.id}
                        className="font-semibold underline underline-offset-4"
                      >
                        {p.title}
                      </Link>
                    ) : (
                      <strong>{p.title}</strong>
                    )}
                    <small className={muted + " mt-1"}>{specs(p)}</small>
                    <div className="mt-1 font-semibold">{price(p)}</div>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-1 mt-auto">
                  {matches(r, p) ? (
                    <span className="text-xs font-semibold text-emerald-800">
                      Full match
                    </span>
                  ) : available(p) ? (
                    <span className="text-xs text-amber-900">
                      Outside preferences
                    </span>
                  ) : (
                    <Badge value={p.archived ? "Archived" : p.status} />
                  )}
                  <div className="flex items-center gap-1">
                    {available(p) && (
                      <Actions
                        lead={l}
                        message={message(
                          l,
                          catalogue.find((h) => h.id === p.id) ?? p,
                        )}
                      />
                    )}
                    <button
                      type="button"
                      aria-label={
                        (saved ? "Remove from shortlist " : "Shortlist ") +
                        p.title
                      }
                      aria-pressed={saved}
                      title={saved ? "Remove from shortlist" : "Shortlist"}
                      className="hover:bg-mist/30 aria-pressed:bg-ink aria-pressed:text-white"
                      onClick={() => toggle(p, !saved)}
                    >
                      <Icon size={18} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </Block>
      {edit && (
        <Modal title="Edit requirements" close={() => setEdit(false)}>
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              const next = requirements(e.currentTarget);
              if (
                save((d) => {
                  const buyer = d.leads.find((x) => x.id === l.id)!;
                  buyer.requirements = next;
                  log(buyer, "Requirements updated · " + summary(next));
                })
              ) {
                setEdit(false);
                setSaved(false);
                notify("Requirements saved");
              }
            }}
          >
            <RequirementFields initial={r} />
            <button className={primary}>Save requirements</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

export function MatchingBuyers({ property: p }: { property: Property }) {
  const catalogue = useCatalogue();
  const { leads, tasks } = useDB();
  if (!available(p)) return null;
  const buyers = buyersFor(p, leads);
  return (
    <div className="max-w-[1130px] mb-5">
      <Block name={"Matching Buyers (" + buyers.length + ")"}>
        {!buyers.length ? (
          <Empty>No active buyers match this listing yet.</Empty>
        ) : (
          <table className="max-lg:block">
            <thead className="hidden lg:table-header-group">
              <tr>
                <th className="w-[18%]">Buyer</th>
                <th>Requirements</th>
                <th className="w-[17%]">Status</th>
                <th className="w-[16%]">Next follow-up</th>
                <th className="w-[168px]">Contact</th>
              </tr>
            </thead>
            <tbody className="grid sm:grid-cols-2 lg:table-row-group">
              {buyers.map((l) => {
                const t = tasks
                  .filter((t) => t.lead === l.id && !t.state)
                  .sort((a, b) =>
                    (a.date + a.time).localeCompare(b.date + b.time),
                  )[0];
                return (
                  <tr
                    key={l.id}
                    className="grid gap-2 p-4 lg:table-row max-lg:[&_td]:p-0!"
                  >
                    <td>
                      <Customer lead={l} />
                    </td>
                    <td>{summary(l.requirements!)}</td>
                    <td>
                      <Badge value={l.status} />
                    </td>
                    <td>
                      <span className="lg:hidden">Next follow-up · </span>
                      {t ? stamp(t.date, t.time) : "Unscheduled"}
                    </td>
                    <td>
                      <Actions
                        lead={l}
                        message={message(
                          l,
                          catalogue.find((h) => h.id === p.id) ?? p,
                        )}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Block>
    </div>
  );
}
