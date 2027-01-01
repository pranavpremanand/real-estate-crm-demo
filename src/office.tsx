"use client";
import { useState, useEffect, type ReactNode } from "react";
import { Popover } from "@base-ui/react/popover";
import { Ellipsis, Search, Plus, Check } from "lucide-react";
import Link from "next/link";
import { Dropdown } from "./dropdown";
import type { Lead } from "./data";

const base =
  "inline-flex flex-row flex-nowrap items-center justify-center gap-2 whitespace-nowrap rounded-lg border px-3.5 min-h-11 pointer-fine:min-h-10 text-sm font-semibold transition-colors duration-150 active:scale-[.98] disabled:opacity-50 disabled:cursor-not-allowed aria-busy:cursor-progress aria-busy:opacity-60 [&_svg]:size-[17px] [&_svg]:shrink-0 ";
export const primary =
    base + "bg-ink text-white border-transparent hover:bg-[#20263d]",
  outline = base + "border-ink/20 bg-white hover:bg-paper",
  secondary = base + "border-transparent bg-mist/40 hover:bg-mist/65",
  ghost = base + "border-transparent hover:bg-mist/30",
  danger = base + "border-red-200 text-red-800 bg-red-50 hover:bg-red-100",
  icon = ghost + " px-0! size-11 pointer-fine:size-10 pointer-fine:min-w-10";
export const panel = "bg-white border border-ink/12 rounded-xl",
  line = "border-t border-ink/10",
  muted = "text-[13px] text-[#626a7a]",
  toolbar =
    "grid grid-cols-2 gap-2 mb-4 sm:flex sm:flex-wrap sm:items-center sm:[&>button]:w-auto sm:[&>button]:min-w-36 [&>input[type=hidden]]:hidden";
export function Heading({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <h1>{title}</h1>
      {children}
    </header>
  );
}
export function Add({
  name,
  click,
  href,
}: {
  name: string;
  click?: () => void;
  href?: string;
}) {
  const body = (
    <>
      <Plus />
      {name}
    </>
  );
  return href ? (
    <Link className={primary} href={href}>
      {body}
    </Link>
  ) : (
    <button className={primary} onClick={click}>
      {body}
    </button>
  );
}
export function Block({
  name,
  children,
  action,
}: {
  name: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className={panel}>
      <div className="flex min-h-14 items-center justify-between gap-3 px-4 py-2 sm:px-5">
        <h2>{name}</h2>
        {action}
      </div>
      {children}
    </div>
  );
}
export function Empty({ children }: { children: ReactNode }) {
  return <div className={muted + " p-6 text-center"}>{children}</div>;
}
export function Find({
  label,
  value,
  change,
}: {
  label: string;
  value: string;
  change: (s: string) => void;
}) {
  return (
    <div className="relative col-span-full flex-1 sm:min-w-48">
      <Search
        className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/60"
        size={17}
      />
      <input
        type="search"
        className="pl-10!"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(e) => change(e.target.value)}
      />
    </div>
  );
}
export function Filter({
  label,
  items,
  value = "",
  change,
}: {
  label: string;
  items: string[];
  value?: string;
  change: (s: string) => void;
}) {
  return (
    <Dropdown
      label={label}
      options={[{ label, value: "" }, ...items]}
      value={value}
      onChange={change}
    />
  );
}
export function Tabs({
  items,
  value,
  change,
}: {
  items: string[];
  value: string;
  change: (s: string) => void;
}) {
  return (
    <div className="mb-4 flex flex-wrap gap-x-4 border-b border-ink/15 sm:gap-x-6">
      {items.map((s) => (
        <button
          key={s}
          className="rounded-none border-b-2 border-transparent px-0 text-ink/70 hover:text-ink aria-pressed:border-ink aria-pressed:font-semibold aria-pressed:text-ink"
          aria-pressed={s === value}
          onClick={() => change(s)}
        >
          {s}
        </button>
      ))}
    </div>
  );
}
export function More({
  name,
  children,
}: {
  name: string;
  children: ReactNode;
}) {
  return (
    <Popover.Root>
      <Popover.Trigger aria-label={"Actions for " + name} className={icon}>
        <Ellipsis />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner align="end" sideOffset={4} className="z-50">
          <Popover.Popup className="grid w-56 max-w-[90vw] max-h-[var(--available-height)] overflow-auto rounded-xl bg-white p-2 text-ink shadow-[0_6px_32px_#1c243533] transition-opacity duration-150 data-starting-style:opacity-0 data-ending-style:opacity-0 [&>button]:justify-start [&>button]:px-3 [&>button:hover]:bg-mist/25 [&>button:focus-visible]:outline-ink">
            {children}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
export function Pages({
  page,
  total,
  size,
  change,
}: {
  page: number;
  total: number;
  size: number;
  change: (n: number) => void;
}) {
  if (total <= size) return null;
  return (
    <div className="mt-4 flex items-center justify-between gap-1">
      <span className={muted}>
        {page * size + 1}–{Math.min(total, (page + 1) * size)} of {total}
      </span>
      <div className="flex gap-1">
        <button
          className={outline}
          disabled={!page}
          onClick={() => change(page - 1)}
        >
          Previous
        </button>
        <button
          className={outline}
          disabled={(page + 1) * size >= total}
          onClick={() => change(page + 1)}
        >
          Next page
        </button>
      </div>
    </div>
  );
}
const tones = [
  [
    "bg-[#e5efff] text-[#21579e]",
    "New enquiry",
    "New submission",
    "Today",
    "Sold",
  ],
  ["bg-[#f0eafa] text-[#684296]", "Contacted", "Upcoming", "Rented"],
  [
    "bg-[#def4ee] text-[#16665c]",
    "Requirements collected",
    "Property verification",
    "Interested",
  ],
  [
    "bg-indigo-50 text-indigo-800",
    "Property shortlisted",
    "Agreement with agency",
  ],
  [
    "bg-[#fff1d5] text-[#865105]",
    "Site visit scheduled",
    "Pending",
    "Site visit requested",
  ],
  ["bg-orange-100 text-orange-900", "Negotiation"],
  [
    "bg-[#dcf4e3] text-[#19633c]",
    "Converted",
    "Approved",
    "Published",
    "Property published",
    "Completed",
  ],
  ["bg-[#fce8e6] text-[#a03331]", "Lost", "Rejected", "Overdue", "Unavailable"],
];
export const tone = (s: string) =>
  tones.find((t) => t.includes(s))?.[0] || "bg-slate-100 text-slate-700";
export function Badge({ value }: { value: string }) {
  return (
    <span
      className={
        "inline-flex w-fit items-center rounded-md px-2 py-1 text-xs font-semibold leading-4 " +
        tone(value)
      }
    >
      {value}
    </span>
  );
}
export function Customer({ lead, sub }: { lead: Lead; sub?: string }) {
  return (
    <div>
      <Link
        className="font-semibold hover:underline underline-offset-4"
        href={"/admin/leads/" + lead.id}
      >
        {lead.name}
      </Link>
      <small className={muted}>{sub ?? lead.kind}</small>
    </div>
  );
}
export { dateLabel, timeLabel, stamp } from "./dates";
import { dateLabel, stamp } from "./dates";
export function activity(s: string) {
  return s
    .replace(
      /(\d{1,2})[\/-](\d{1,2})[\/-](\d{4}),?\s+(\d{1,2}):(\d\d)(?::\d\d)?\s*(am|pm)?/gi,
      (_, d, m, y, h, min, period) =>
        stamp(
          [y, m, d].join("-"),
          (period ? (+h % 12) + (period.toLowerCase() === "pm" ? 12 : 0) : h) +
            ":" +
            min,
        ),
    )
    .replace(/(\d{4}-\d\d-\d\d)(?: (\d\d:\d\d))?/g, (_, d, t) =>
      t ? stamp(d, t) : dateLabel(d),
    );
}
export function notify(message: string) {
  window.dispatchEvent(new CustomEvent("office-notice", { detail: message }));
}
export function Toast() {
  const [message, set] = useState("");
  useEffect(() => {
    let timer: number;
    function receive(e: Event) {
      set((e as CustomEvent).detail);
      clearTimeout(timer);
      timer = window.setTimeout(() => set(""), 2300);
    }
    window.addEventListener("office-notice", receive);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("office-notice", receive);
    };
  }, []);
  return (
    <div
      role="status"
      className={
        "fixed z-50 bottom-5 inset-x-4 mx-auto w-fit pointer-events-none flex items-center gap-2 bg-ink text-white px-4 py-3 rounded-lg transition duration-150 " +
        (message ? "" : "opacity-0 translate-y-2")
      }
    >
      <Check size={16} />
      {message}
    </div>
  );
}
