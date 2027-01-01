"use client";
import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { Popover } from "@base-ui/react/popover";
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  Building2,
  Inbox,
  Settings,
  PanelLeft,
  UserRound,
  LogOut,
} from "lucide-react";
import { Logo, Actions, Pic } from "./ui";
import { OfficeMode } from "./dropdown";
import { available } from "./matching";
import { useDB, day, group } from "./data";
import { price } from "./home";
import { TaskList } from "./crm";
import {
  Heading,
  Toast,
  Block,
  Empty,
  Customer,
  Badge,
  muted,
  line,
  panel,
  dateLabel,
  icon,
  tone,
  outline,
} from "./office";

const pages = [
  ["", "Dashboard", LayoutDashboard],
  ["leads", "Leads", Users],
  ["follow-ups", "Follow-ups", CalendarDays],
  ["properties", "Properties", Building2],
  ["submissions", "Property Submissions", Inbox],
  ["settings", "Settings", Settings],
] as const;
export default function Admin({ children }: { children: ReactNode }) {
  const [compact, collapse] = useState(false),
    [ready, hydrate] = useState(false),
    pathname = usePathname(),
    path = pathname.split("/")[2] || "",
    router = useRouter();
  useEffect(() => {
    hydrate(true);
    document.title = "Landmark CRM · " + pages.find(([p]) => p === path)?.[1];
  }, [path, pathname]);
  function nav(small = false) {
    return (
      <nav aria-label="Admin" className="grid gap-1.5">
        {pages.map(([slug, title, Icon]) => (
          <Link
            key={slug}
            title={small ? title : undefined}
            aria-label={title}
            href={"/admin" + (slug ? "/" + slug : "")}
            aria-current={path === slug ? "page" : undefined}
            className="flex h-11 items-center gap-2 overflow-hidden whitespace-nowrap rounded-lg pl-[15px] pr-1 text-[14px] font-medium hover:bg-mist/20 aria-[current=page]:bg-paper aria-[current=page]:text-ink aria-[current=page]:font-semibold"
          >
            <Icon size={18} />
            <span className="shrink-0">{title}</span>
          </Link>
        ))}
      </nav>
    );
  }
  return (
    <OfficeMode.Provider value>
      <div className="admin min-h-dvh sidebar:flex">
        <aside
          data-compact={compact || undefined}
          className={
            "sticky top-0 z-30 shrink-0 bg-ink px-3 text-paper backdrop-blur-xl backdrop-saturate-125 flex items-center justify-between h-15 sidebar:bg-ink sidebar:h-dvh sidebar:block sidebar:overflow-y-auto sidebar:overflow-x-hidden sidebar:transition-[width] duration-200 ease-out [&_span]:transition-opacity [&_span]:duration-100 sidebar:data-compact:[&_span]:opacity-0 " +
            (compact ? "sidebar:w-[72px]" : "sidebar:w-[218px]")
          }
        >
          <div className="flex items-center justify-between sidebar:flex-col sidebar:items-start sidebar:py-5 sidebar:mb-3 [&_a]:text-[29px] [&_a_svg]:w-[26px]">
            <div className="sidebar:hidden">
              <Logo />
            </div>
            <div className="hidden w-full overflow-clip sidebar:block [&_a]:w-full [&_a]:justify-start [&_a]:pl-[11px] [&_a]:focus-visible:-outline-offset-2 [&_span]:shrink-0">
              <Logo />
            </div>
          </div>
          <Popover.Root>
            <Popover.Trigger
              aria-label="Open profile menu"
              className="size-11 shrink-0 rounded-full border border-white/20 bg-white/10 p-0 text-white hover:bg-white/20 sidebar:hidden"
            >
              <UserRound size={20} />
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Positioner
                align="end"
                sideOffset={8}
                collisionPadding={12}
                className="z-[70]"
              >
                <Popover.Popup className="grid w-52 max-w-[calc(100vw-24px)] rounded-xl border border-ink/10 bg-white p-2 text-ink shadow-[0_10px_32px_#1c243533] [&>a]:justify-start [&>a]:px-3 [&>button]:justify-start [&>button]:px-3 [&>a:hover]:bg-mist/25 [&>button:hover]:bg-mist/25">
                  <Popover.Close
                    render={
                      <Link
                        href="/admin/settings"
                        className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-[14px] font-medium"
                      >
                        <Settings size={18} />
                        Settings
                      </Link>
                    }
                  />
                  <Popover.Close
                    className="min-h-11 justify-start gap-2 px-3 text-[14px] font-medium text-red-700"
                    onClick={() => router.push("/")}
                  >
                    <LogOut size={18} />
                    Logout
                  </Popover.Close>
                </Popover.Popup>
              </Popover.Positioner>
            </Popover.Portal>
          </Popover.Root>
          <div className="hidden sidebar:block">
            {nav(compact)}
            <button
              className="mt-6 w-full overflow-hidden border-t border-white/15 rounded-none justify-start pl-[15px] pr-1 text-paper/80 hover:text-white"
              aria-label={compact ? "Expand navigation" : "Collapse navigation"}
              title={compact ? "Expand navigation" : "Collapse navigation"}
              aria-expanded={!compact}
              onClick={() => collapse((current) => !current)}
            >
              <PanelLeft size={18} />
              <span className="shrink-0">Collapse</span>
            </button>
          </div>
        </aside>
        <nav
          aria-label="Admin"
          className="admin-bottom-tabs fixed inset-x-2 bottom-[max(8px,env(safe-area-inset-bottom))] z-50 grid h-[64px] items-center rounded-2xl border border-ink/10 bg-white/95 px-1.5 shadow-[0_8px_32px_#31385122] backdrop-blur-xl sidebar:hidden"
          style={{
            gridTemplateColumns: "repeat(6, minmax(0, 1fr))",
          }}
        >
          {pages.map(([slug, title, Icon]) => {
            const active = path === slug;
            return (
              <Link
                key={slug}
                href={"/admin" + (slug ? "/" + slug : "")}
                aria-label={title}
                aria-current={active ? "page" : undefined}
                className={
                  "relative flex h-12 min-w-0 flex-col items-center justify-center gap-0.5 overflow-hidden rounded-xl px-0.5 text-[9px] leading-tight font-semibold transition-[background-color,color] duration-300 ease-[cubic-bezier(.22,1,.36,1)] " +
                  (active ? "bg-ink text-white" : "text-ink/55")
                }
              >
                <Icon
                  size={18}
                  strokeWidth={active ? 2 : 1.7}
                  className="shrink-0 transition-transform duration-300"
                />
                <span className="block w-full truncate text-center">
                  {title === "Property Submissions" ? "Submissions" : title}
                </span>
              </Link>
            );
          })}
        </nav>
        <main
          key={pathname}
          className="admin-page mx-auto w-full max-w-[1630px] px-4 pt-5 pb-24 sm:p-6 sidebar:pb-10 xl:px-8 xl:pt-7 2xl:px-10"
        >
          {ready ? (
            children
          ) : (
            <div
              role="status"
              aria-label="Loading records"
              className="grid gap-4 animate-pulse"
            >
              <div className="w-40 h-8 rounded bg-mist/50" />
              <div className="h-24 bg-white rounded-xl" />
              <div className="h-72 bg-white rounded-xl" />
            </div>
          )}
        </main>
        <Toast />
      </div>
    </OfficeMode.Provider>
  );
}
function All({ to, label = "View all" }: { to: string; label?: string }) {
  return (
    <Link
      className="shrink-0 py-2 text-[13px] font-semibold text-[#425d82] hover:underline"
      href={"/admin/" + to}
    >
      {label}
    </Link>
  );
}
export function Overview() {
  const { homes, leads, tasks, subs } = useDB(),
    active = leads.filter((l) => !l.archived),
    n = active.length,
    buyers = active.filter((l) => l.kind === "Buyer").length,
    pending = subs.filter((s) => s.review === "Pending"),
    due = tasks.filter((t) => ["Today", "Overdue"].includes(group(t))),
    status = [...new Set(active.map((l) => l.status))]
      .map((label) => ({
        label,
        count: active.filter((l) => l.status === label).length,
      }))
      .sort((a, b) => b.count - a.count);
  const stats = [
    ["Total leads", n, "leads"],
    [
      "New enquiries",
      active.filter((l) => l.status.startsWith("New")).length,
      "leads?status=new",
    ],
    [
      "Active properties",
      homes.filter(available).length,
      "properties?status=Published",
    ],
    [
      "Today's follow-ups",
      tasks.filter((t) => group(t) === "Today").length,
      "follow-ups?tab=Today",
    ],
    ["Pending submissions", pending.length, "submissions?tab=Pending"],
    [
      "Conversion rate",
      Math.round(
        (active.filter((l) => l.status === "Converted").length * 100) /
          (n || 1),
      ) + "%",
      "leads?status=Converted",
    ],
  ] as const;
  return (
    <>
      <Heading title="Dashboard">
        <span className={muted}>{dateLabel(day())}</span>
      </Heading>
      <div
        className={
          panel +
          " metrics grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 overflow-hidden mb-5"
        }
      >
        {stats.map(([label, value, path]) => (
          <Link
            key={label}
            className="grid content-between gap-2 px-4 py-4 outline-1 -outline-offset-0 outline-ink/10 hover:bg-mist/20 focus-visible:-outline-offset-2! 2xl:px-5"
            href={"/admin/" + path}
          >
            <span className="text-[13px] text-ink/80 font-medium">{label}</span>
            <b className="text-[27px] leading-none tracking-tight font-semibold tabular-nums">
              {value}
            </b>
          </Link>
        ))}
      </div>
      <div className="grid gap-5 min-[73.75rem]:grid-cols-[minmax(0,1fr)_max(312px,31%)] items-start">
        <div className="grid gap-5">
          <Block
            name={
              "Follow-ups due · " +
              due.filter((t) => group(t) === "Overdue").length +
              " overdue"
            }
            action={<All to="follow-ups" />}
          >
            <TaskList rows={due} compact />
          </Block>
          <Block
            name="Recent enquiries"
            action={<All to="leads" label="All leads" />}
          >
            {!n && <Empty>No active enquiries</Empty>}
            {active.slice(0, 5).map((l) => (
              <div
                key={l.id}
                className={
                  line +
                  " grid grid-cols-2 items-center gap-2 px-3 min-[390px]:px-4 py-3 sm:grid-cols-[1fr_1.15fr_1.1fr_auto] sm:px-5"
                }
              >
                <Customer lead={l} />
                <div>
                  {l.interest}
                  <small className={muted}>{l.city}</small>
                </div>
                <div>
                  <Badge value={l.status} />
                  <small className={muted + " mt-1"}>
                    {dateLabel(l.created)}
                  </small>
                </div>
                <Actions lead={l} />
              </div>
            ))}
          </Block>
        </div>
        <div className="grid gap-5 sm:max-[73.75rem]:grid-cols-2">
          <Block name="Lead overview">
            <div className={line + " p-4 sm:px-5"}>
              <div className="flex justify-between font-medium">
                <span>Buyers · {buyers}</span>
                <span>Sellers · {n - buyers}</span>
              </div>
              <div className="mt-2 mb-5 h-2 rounded-sm bg-mist overflow-hidden">
                <div
                  className="h-full bg-ink"
                  style={{ width: (buyers * 100) / (n || 1) + "%" }}
                />
              </div>
              {status.map(({ label, count }) => (
                <Link
                  href={"/admin/leads?status=" + encodeURIComponent(label)}
                  key={label}
                  className="grid grid-cols-[1fr_22%_20px] items-center gap-2 py-1.5 text-[13px] hover:underline"
                >
                  <span>{label}</span>
                  <span className={"rounded-sm " + tone(label)}>
                    <span
                      className="block h-1.5 rounded-sm bg-current"
                      style={{ width: (count / status[0].count) * 100 + "%" }}
                    />
                  </span>
                  <b className="text-right font-medium">{count}</b>
                </Link>
              ))}
            </div>
          </Block>
          <Block
            name="Pending submissions"
            action={<All to="submissions?tab=Pending" />}
          >
            {!pending.length && <Empty>All submissions reviewed</Empty>}
            {pending.slice(0, 3).map((s) => (
              <div key={s.lead} className={line + " p-4 sm:px-5"}>
                <div className="flex items-center gap-3 [&_img]:size-14 [&_img]:rounded-md">
                  {s.property.photos.length > 0 && (
                    <Pic id={s.property.photos[0]} alt={s.property.title} />
                  )}
                  <div>
                    <strong>{s.property.title}</strong>
                    <small className={muted}>{s.property.city}</small>
                    <small>{leads.find((l) => l.id === s.lead)?.name}</small>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span>{price(s.property)}</span>
                  <Link
                    className={outline}
                    href={"/admin/submissions?review=" + s.lead}
                  >
                    Review
                  </Link>
                </div>
              </div>
            ))}
          </Block>
        </div>
      </div>
    </>
  );
}
