"use client";
import { DateTimeField } from "./pickers";
import { BuyerMatches } from "./matches";
import { summary, budget } from "./requirements";
import { Dropdown } from "./dropdown";
import { Popover } from "@base-ui/react/popover";
import {
  Heading,
  Add,
  Customer,
  Badge,
  Block,
  Empty,
  Filter,
  Find,
  Pages,
  More,
  Tabs,
  primary,
  outline,
  ghost,
  toolbar,
  panel,
  line,
  muted,
  dateLabel,
  timeLabel,
  stamp,
  activity,
  notify,
  tone,
} from "./office";
import { useEffect, useState } from "react";
import { MailClock } from "lucide-react";
import Link from "next/link";
import {
  useDB,
  save,
  group,
  day,
  uid,
  log,
  cities,
  pipelines,
  type Task,
  type Lead,
} from "./data";
import { Field, Modal, Actions, formData } from "./ui";
import { ContactFields } from "./forms";
const groups = ["Today", "Overdue", "Upcoming", "Completed"];
function Status({ l }: { l: Lead }) {
  return (
    <div
      className={
        "w-fit rounded-md [&_button]:bg-transparent! [&_button]:border-0! [&_button]:text-inherit! [&_button]:text-[13px]! [&_button]:font-semibold! [&_button]:px-2! [&_button]:py-1! pointer-fine:[&_button]:min-h-8! [&_button]:shadow-none! " +
        tone(l.status)
      }
    >
      <Dropdown
        label={"Status for " + l.name}
        value={l.status}
        onChange={(status) =>
          save((d) => {
            let x = d.leads.find((a) => a.id === l.id)!;
            x.status = status;
            if (x.status === "Contacted") x.last = day();
            log(x, "Status changed to " + x.status);
          }) && notify("Status updated")
        }
        options={pipelines[l.kind]}
      />
    </div>
  );
}
function Edit({ l, close }: { l?: Lead; close: () => void }) {
  const [kind, set] = useState<Lead["kind"]>(l?.kind || "Buyer");
  return (
    <Modal title={l ? "Edit details" : "Add lead"} close={close}>
      <form
        className="grid gap-4 sm:grid-cols-2 [&>button]:col-span-full [&>label:has(textarea)]:col-span-full"
        onSubmit={(e) => {
          e.preventDefault();
          let v = formData(e.currentTarget);
          if (
            save((d) => {
              const x: Lead = l
                ? d.leads.find((a) => a.id === l.id)!
                : {
                    id: uid(),
                    kind,
                    name: "",
                    phone: "",
                    email: "",
                    city: "",
                    budget: "",
                    interest: "",
                    source: "Manual",
                    created: day(),
                    history: [],
                    last: "",
                    status: pipelines[kind][0],
                  };
              Object.assign(x, v);
              log(x, l ? "Details updated" : "Added manually");
              if (!l) d.leads.unshift(x);
            })
          )
            close();
        }}
      >
        {!l && (
          <Field
            name="kind"
            label="Lead type"
            options={["Buyer", "Seller"]}
            change={(s) => set(s as Lead["kind"])}
          />
        )}
        <ContactFields lead={l} />
        <Field
          name="interest"
          label="Property or requirements"
          required
          value={l?.interest}
        />
        <Field name="budget" label="Budget or asking price" value={l?.budget} />
        <Field
          name="city"
          label="Location"
          options={
            l?.city && !cities.includes(l.city) ? [l.city, ...cities] : cities
          }
          value={l?.city}
        />
        <DateTimeField
          name="last"
          label="Last contacted"
          value={l?.last || ""}
          required={false}
        />
        <button className={primary}>Save lead</button>
      </form>
    </Modal>
  );
}
export function Leads() {
  const { leads, tasks } = useDB(),
    [f, set] = useState<Record<string, string>>(() => ({
      status: new URLSearchParams(location.search).get("status") || "",
    })),
    [edit, show] = useState<Lead | "new">(),
    [schedule, plan] = useState<string>(),
    [start, goto] = useState(0);
  function filter(k: string, v: string) {
    set({ ...f, [k]: v });
    goto(0);
  }
  const rows = leads.filter(
    (l) =>
      !!l.archived === (f.kind === "Archived") &&
      (!f.kind || f.kind === "Archived" || l.kind + "s" === f.kind) &&
      (!f.status ||
        (f.status === "new"
          ? l.status.startsWith("New")
          : l.status === f.status)) &&
      (!f.task || tasks.some((t) => t.lead === l.id && group(t) === f.task)) &&
      [
        l.name,
        l.phone,
        l.email,
        l.interest,
        l.city,
        l.requirements ? summary(l.requirements) : "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(f.q?.toLowerCase() || ""),
  );
  const page = Math.min(start, Math.max(0, Math.ceil(rows.length / 8) - 1));
  return (
    <>
      <Heading title="Leads">
        <Add name="Add lead" click={() => show("new")} />
      </Heading>
      <Tabs
        items={[
          "All leads",
          "Buyers",
          "Sellers",
          ...(leads.some((l) => l.archived) || f.kind === "Archived"
            ? ["Archived"]
            : []),
        ]}
        value={f.kind || "All leads"}
        change={(v) => filter("kind", v === "All leads" ? "" : v)}
      />
      <div className={toolbar}>
        <Find
          label="Search leads"
          value={f.q || ""}
          change={(v) => filter("q", v)}
        />
        <Dropdown
          label="Status filter"
          value={f.status || ""}
          options={[
            { label: "All statuses", value: "" },
            { label: "New enquiries", value: "new" },
            ...new Set([...pipelines.Buyer, ...pipelines.Seller]),
          ]}
          onChange={(v) => filter("status", v)}
        />
        <Filter
          label="All follow-ups"
          items={groups}
          value={f.task}
          change={(v) => filter("task", v)}
        />
      </div>
      <div className="min-[70rem]:bg-white min-[70rem]:rounded-xl min-[70rem]:border border-ink/12 min-[70rem]:overflow-clip">
        <table className="max-[70rem]:block">
          <thead className="hidden min-[70rem]:table-header-group">
            <tr>
              <th className="w-[19%]">Customer</th>
              <th className="w-[10%]">Lead type</th>
              <th>Property / requirement</th>
              <th className="w-[19%]">Status</th>
              <th className="w-[15%]">Next follow-up</th>
              <th className="w-[140px] pointer-coarse:w-[164px]">Contact</th>
              <th className="w-14">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="grid sm:grid-cols-2 gap-3 min-[70rem]:table-row-group">
            {rows.slice(page * 8, page * 8 + 8).map((l) => {
              const next = tasks
                .filter((t) => t.lead === l.id && !t.state)
                .sort(byTime)[0];
              return (
                <tr
                  key={l.id}
                  className="grid grid-cols-[1fr_auto] items-center gap-3 rounded-xl border border-ink/10 bg-white p-4 min-[70rem]:table-row min-[70rem]:border-x-0 min-[70rem]:border-b-0 min-[70rem]:p-0 max-[70rem]:[&_td]:p-0!"
                >
                  <td>
                    <Customer lead={l} sub={l.phone} />
                  </td>
                  <td className="max-[70rem]:text-right">{l.kind}</td>
                  <td className="col-span-2">
                    {l.interest}
                    <small className={muted}>
                      {l.requirements
                        ? [
                            l.requirements.cities.join(", ") || "Any location",
                            budget(l.requirements),
                          ].join(" · ")
                        : [l.city, l.budget].filter(Boolean).join(" · ")}
                    </small>
                  </td>
                  <td className="col-span-2">
                    <Status l={l} />
                  </td>
                  <td className="col-span-2">
                    <span className="min-[70rem]:hidden">
                      Next follow-up ·{" "}
                    </span>
                    {next ? (
                      <span
                        className={
                          group(next) === "Overdue" ? "text-red-700" : ""
                        }
                      >
                        {dateLabel(next.date)}
                        <small>{timeLabel(next.time)}</small>
                      </span>
                    ) : (
                      <span className={muted}>Unscheduled</span>
                    )}
                  </td>
                  <td>
                    <Actions lead={l} />
                  </td>
                  <td className="pl-0!">
                    <More name={l.name}>
                      <Popover.Close onClick={() => show(l)}>
                        Edit details
                      </Popover.Close>
                      <Popover.Close onClick={() => plan(l.id)}>
                        Schedule follow-up
                      </Popover.Close>
                      <Popover.Close onClick={() => archive(l)}>
                        {l.archived ? "Restore" : "Archive lead"}
                      </Popover.Close>
                    </More>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!rows.length && <Empty>No leads match these filters.</Empty>}
      </div>
      <Pages page={page} size={8} total={rows.length} change={goto} />
      {edit && (
        <Edit
          l={edit === "new" ? undefined : edit}
          close={() => show(undefined)}
        />
      )}
      {schedule && <Schedule id={schedule} close={() => plan(undefined)} />}
    </>
  );
}
function archive(l: Lead) {
  if (
    save((d) => {
      let a = d.leads.find((x) => x.id === l.id)!;
      a.archived = !a.archived;
      log(a, a.archived ? "Archived" : "Restored");
    })
  )
    notify(l.archived ? "Lead restored" : "Lead archived");
}
export function Profile({ id }: { id: string }) {
  const { leads, tasks, homes, subs } = useDB(),
    l = leads.find((l) => l.id === id),
    [mode, set] = useState("");
  if (!l) return <Empty>Lead unavailable</Empty>;
  const p = homes.find((h) => h.id === l.property),
    sub = subs.find((s) => s.lead === id);
  return (
    <>
      <Heading title={l.name}>
        <Add name="Schedule follow-up" click={() => set("task")} />
      </Heading>
      <div className={panel + " mb-5 flex flex-wrap items-center gap-4 p-5"}>
        <div className="flex-1 min-w-40">
          <b>
            {l.kind}
            {l.archived ? " · Archived" : ""}
          </b>
          <div>{l.phone}</div>
          {l.email}
        </div>
        <Actions lead={l} />
        <Status l={l} />
        <button className={outline} onClick={() => set("edit")}>
          Edit details
        </button>
        <button className={ghost} onClick={() => archive(l)}>
          {l.archived ? "Restore" : "Archive lead"}
        </button>
      </div>
      {l.kind === "Buyer" && <BuyerMatches lead={l} />}
      <div className="grid gap-5 items-start min-[1100px]:grid-cols-[.85fr_1.15fr]">
        <div className="grid gap-5">
          <Block
            name={l.kind === "Buyer" ? "Original enquiry" : "Selling details"}
          >
            <dl className={line + " grid grid-cols-[2fr_3fr] gap-3 p-5"}>
              {[
                [l.kind === "Buyer" ? "Requirement" : "Property", l.interest],
                ["Type", (p || sub?.property)?.type],
                ["Location", l.city],
                [l.kind === "Buyer" ? "Budget" : "Expected price", l.budget],
                ["Source", l.source],
                ["Received", dateLabel(l.created)],
                ["Last contacted", dateLabel(l.last)],
                ["Submission", sub?.review],
              ].map(([key, val]) =>
                val ? (
                  <div className="contents" key={key}>
                    <dt className={muted}>{key}</dt>
                    <dd>{val}</dd>
                  </div>
                ) : null,
              )}
            </dl>
            {(p || sub) && (
              <div className="flex flex-wrap px-5 pb-4 gap-2">
                {p && (
                  <Link
                    className={outline}
                    href={"/admin/properties/" + p.id + "/edit"}
                  >
                    Associated listing
                  </Link>
                )}
                {sub && (
                  <Link
                    className={outline}
                    href={"/admin/submissions?review=" + id}
                  >
                    Review submission
                  </Link>
                )}
              </div>
            )}
          </Block>
          <Block name="Follow-ups">
            <TaskList profile rows={tasks.filter((t) => t.lead === id)} />
          </Block>
        </div>
        <Block name="Notes and activity">
          <form
            className={line + " grid gap-3 p-5"}
            onSubmit={(e) => {
              e.preventDefault();
              let v = formData(e.currentTarget);
              if (
                v.notes.trim() &&
                save((d) =>
                  log(
                    d.leads.find((a) => a.id === id)!,
                    "Note · " + v.notes,
                  ),
                )
              ) {
                e.currentTarget.reset();
                notify("Note added");
              }
            }}
          >
            <Field name="notes" label="New note" type="area" required />
            <button className={primary + " justify-self-end"}>Add note</button>
          </form>
          {l.history.map((s, i) => {
            const [when, ...rest] = s.split(" · ");
            return (
              <div key={i} className={line + " px-5 py-3 whitespace-pre-line"}>
                <small className={muted + " mb-1"}>{activity(when)}</small>
                {rest[0] === "Note"
                  ? rest.join(" · ")
                  : activity(rest.join(" · "))}
              </div>
            );
          })}
        </Block>
      </div>
      {mode === "edit" && <Edit l={l} close={() => set("")} />}
      {mode === "task" && <Schedule id={id} close={() => set("")} />}
    </>
  );
}
function Schedule({
  id,
  t,
  close,
  date,
}: {
  id?: string;
  t?: Task;
  close: () => void;
  date?: string;
}) {
  const { leads } = useDB();
  const available = leads.filter((l) => !l.archived || l.id === id);
  return (
    <Modal title={t ? "Reschedule" : "Schedule follow-up"} close={close}>
      <form
        className="grid gap-4 sm:grid-cols-2 [&>button]:col-span-full [&>label:has(textarea)]:col-span-full"
        onSubmit={(e) => {
          e.preventDefault();
          const v = formData(e.currentTarget),
            a: Task = {
              lead: id || v.lead,
              id: t?.id || uid(),
              date: v.date,
              time: v.time,
              purpose: v.purpose,
              notes: v.notes,
              state: "",
            };
          if (
            a.lead &&
            save((d) => {
              if (t) d.tasks[d.tasks.findIndex((x) => x.id === a.id)] = a;
              else d.tasks.push(a);
              log(
                d.leads.find((l) => l.id === a.lead)!,
                (t ? "Rescheduled" : "Scheduled") +
                  " · " +
                  a.purpose +
                  " " +
                  a.date +
                  " " +
                  a.time,
              );
            })
          )
            close();
        }}
      >
        <Dropdown
          variant="field"
          label="Lead"
          name="lead"
          disabled={!!id}
          required
          defaultValue={id}
          options={available.map((l) => ({ value: l.id, label: l.name }))}
        />
        <DateTimeField
          name="date"
          label="Date"
          value={t?.date || date || day()}
        />
        <DateTimeField
          kind="time"
          name="time"
          label="Time"
          value={t?.time || "10:00"}
        />
        <Field
          name="purpose"
          label="Purpose"
          options={[
            "Phone call",
            "WhatsApp",
            "Email",
            "Property discussion",
            "Site visit",
          ]}
          value={t?.purpose}
        />
        <Field name="notes" type="area" label="Notes" value={t?.notes} />
        <button disabled={!available.length} className={primary}>
          Save follow-up
        </button>
      </form>
    </Modal>
  );
}
const byTime = (a: Task, b: Task) =>
  (a.date + a.time).localeCompare(b.date + b.time);
export function TaskList({
  rows,
  compact,
  profile,
}: {
  rows: Task[];
  compact?: boolean;
  profile?: boolean;
}) {
  const { leads } = useDB(),
    [edit, set] = useState<Task>(),
    [mail, preview] = useState<Task>();
  const [now, tick] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => tick(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  const reminder = (t: Task) =>
    new Date(t.date + "T" + t.time).getTime() <= now
      ? "Reminder simulated"
      : "Reminder scheduled · Demo";
  const recipient = leads.find((l) => l.id === mail?.lead);
  let reminderEmail = "advisor@landmark.example";
  if (typeof window !== "undefined") {
    try {
      reminderEmail =
        JSON.parse(localStorage.getItem("landmark-agency-settings") || "{}")
          .reminderEmail || reminderEmail;
    } catch {
      localStorage.removeItem("landmark-agency-settings");
    }
  }
  function finish(t: Task, state: string) {
    if (
      save((d) => {
        d.tasks.find((x) => x.id === t.id)!.state = state;
        let l = d.leads.find((x) => x.id === t.lead)!;
        if (state === "Completed") l.last = day();
        log(l, state + " · " + t.purpose + " " + t.date + " " + t.time);
      })
    )
      notify("Follow-up completed");
  }
  return (
    <>
      {!rows.length && <Empty>No follow-ups here.</Empty>}
      {[...rows]
        .sort((a, b) => Number(!!a.state) - Number(!!b.state) || byTime(a, b))
        .map((t) => {
          const l = leads.find((a) => a.id === t.lead)!;
          return (
            <div
              className={
                line +
                " @container px-3 py-3 min-[390px]:px-4 sm:px-5 " +
                (group(t) === "Overdue" ? "bg-[#fff7f4]" : "")
              }
              key={t.id}
            >
              <div
                className={
                  "grid gap-3 items-center " +
                  (profile
                    ? ""
                    : compact
                      ? "grid-cols-2 @min-[540px]:grid-cols-[1fr_1.2fr_auto_auto] [&>div:last-child]:justify-end"
                      : "grid-cols-2 @max-[780px]:[&>div:last-child]:col-span-full @min-[780px]:grid-cols-[1fr_1fr_1.25fr_auto_252px]")
                }
              >
                {!profile && <Customer lead={l} />}
                <div>
                  <div className="font-medium">{t.purpose}</div>
                  <small className={muted}>{stamp(t.date, t.time)}</small>
                  {compact && group(t) === "Overdue" && (
                    <Badge value="Overdue" />
                  )}
                </div>
                {!compact && (
                  <div>
                    <Badge value={group(t)} />
                    <small className={muted + " mt-1"}>{t.notes}</small>
                    {!t.state && <small className={muted}>{reminder(t)}</small>}
                  </div>
                )}
                {!profile && <Actions lead={l} />}
                {!t.state && (
                  <div className="flex flex-wrap gap-1 items-center [&>button]:px-3">
                    <button
                      className={outline}
                      onClick={() => finish(t, "Completed")}
                    >
                      Complete
                    </button>
                    {!compact && (
                      <>
                        <button className={ghost} onClick={() => set(t)}>
                          Reschedule
                        </button>
                        <button
                          title="Preview reminder"
                          aria-label="Preview reminder"
                          className={ghost + " px-2!"}
                          onClick={() => preview(t)}
                        >
                          <MailClock />
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
              {compact && t.notes && (
                <small className={muted + " mt-1"}>{t.notes}</small>
              )}
            </div>
          );
        })}
      {edit && (
        <Schedule t={edit} id={edit.lead} close={() => set(undefined)} />
      )}
      {mail && recipient && (
        <Modal title="Email reminder preview" close={() => preview(undefined)}>
          <small>Simulated email · {reminder(mail)} · No email sent</small>
          <p>To · {reminderEmail}</p>
          <h3>
            {mail.purpose} with {recipient.name}
          </h3>
          <p>
            {stamp(mail.date, mail.time)} · {recipient.kind}
            <br />
            {recipient.interest}
            <br />
            {recipient.phone} · {recipient.email}
          </p>
          <p>{mail.notes || "No additional notes"}</p>
        </Modal>
      )}
    </>
  );
}
export function Followups() {
  const { tasks } = useDB(),
    [open, set] = useState(false),
    [filter, choose] = useState(
      () => new URLSearchParams(location.search).get("tab") || "All",
    );
  return (
    <>
      <Heading title="Follow-ups">
        <Add name="Schedule follow-up" click={() => set(true)} />
      </Heading>
      <Tabs
        items={["All", "Today", "Upcoming", "Overdue", "Completed"]}
        value={filter}
        change={choose}
      />
      <div className={panel + " overflow-hidden [&>div:first-child]:border-0"}>
        <TaskList
          rows={tasks.filter((t) => filter === "All" || group(t) === filter)}
        />
      </div>
      {open && <Schedule close={() => set(false)} />}
    </>
  );
}
