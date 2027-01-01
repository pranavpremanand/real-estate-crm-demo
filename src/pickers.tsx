"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { CalendarDays, Clock3 } from "lucide-react";
import { day } from "./data";
import { Dropdown } from "./dropdown";
import { Modal } from "./ui";
import { dateLabel, timeLabel } from "./dates";

const pad = (n: number) => String(n).padStart(2, "0");
const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const button =
  "min-h-11 px-3 text-sm font-semibold rounded-lg hover:bg-mist/40 focus-visible:outline-2 focus-visible:outline-ink";
const active = "bg-ink text-white hover:bg-ink";
type Selection = { value: string; pick: (value: string) => void };

function Calendar({
  value,
  pick,
  required,
}: Selection & { required: boolean }) {
  const today = day();
  const [cursor, move] = useState(
    () => new Date((value || today) + "T12:00:00"),
  );
  const year = cursor.getFullYear(),
    month = cursor.getMonth();
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const count = new Date(year, month + 1, 0).getDate();
  const grid = useRef<HTMLDivElement>(null);
  function browse(y: number, m: number) {
    const date = new Date(y, m, 1, 12);
    if (date.getFullYear() >= 1000 && date.getFullYear() <= 9999) move(date);
  }
  function navigate(e: KeyboardEvent<HTMLButtonElement>, n: number) {
    const delta: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
    };
    if (!(e.key in delta)) return;
    e.preventDefault();
    const next = new Date(year, month, n + delta[e.key], 12);
    if (next.getFullYear() < 1000 || next.getFullYear() > 9999) return;
    move(next);
    requestAnimationFrame(() =>
      grid.current
        ?.querySelector<HTMLButtonElement>(
          '[data-day="' + next.getDate() + '"]',
        )
        ?.focus(),
    );
  }
  return (
    <>
      <div className="grid grid-cols-[1fr_6.5rem] gap-2">
        <Dropdown
          label="Month"
          options={months}
          value={months[month]}
          onChange={(v) => browse(year, months.indexOf(v))}
        />
        <Dropdown
          label="Year"
          options={Array.from({ length: 41 }, (_, i) =>
            String(Math.min(9959, Math.max(1000, year - 20)) + i),
          )}
          value={String(year)}
          onChange={(v) => browse(Number(v), month)}
        />
      </div>
      <div className="my-1 flex justify-between">
        <button
          className={button}
          type="button"
          aria-label="Previous month"
          onClick={() => browse(year, month - 1)}
        >
          Previous
        </button>
        <button
          className={button}
          type="button"
          aria-label="Next month"
          onClick={() => browse(year, month + 1)}
        >
          Next
        </button>
      </div>
      <div
        className="grid grid-cols-7 text-center tabular-nums"
        ref={grid}
        role="group"
        aria-label={months[month] + " " + year}
      >
        {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => (
          <span className="py-2 text-xs text-ink/70" key={d}>
            {d}
          </span>
        ))}
        {Array.from({ length: count }, (_, i) => {
          const n = i + 1,
            iso = year + "-" + pad(month + 1) + "-" + pad(n);
          return (
            <button
              type="button"
              key={iso}
              data-day={n}
              style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
              className={
                button +
                " min-w-0 px-0! " +
                (iso === value
                  ? active
                  : iso === today
                    ? "ring-1 ring-inset ring-ink/50"
                    : "")
              }
              aria-label={dateLabel(iso)}
              aria-current={iso === today ? "date" : undefined}
              aria-pressed={iso === value}
              tabIndex={n === cursor.getDate() ? 0 : -1}
              onKeyDown={(e) => navigate(e, n)}
              onClick={() => pick(iso)}
            >
              {n}
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex justify-between border-t border-edge pt-2">
        <button type="button" className={button} onClick={() => pick(today)}>
          Today
        </button>
        {!required && (
          <button type="button" className={button} onClick={() => pick("")}>
            Clear date
          </button>
        )}
      </div>
    </>
  );
}

function Clock({ value, pick }: Selection) {
  const [h, m] = value.split(":");
  const [hour, setHour] = useState(pad(+h % 12 || 12)),
    [minute, setMinute] = useState(m),
    [period, setPeriod] = useState(+h >= 12 ? "PM" : "AM");
  const result = pad((+hour % 12) + (period === "PM" ? 12 : 0)) + ":" + minute;
  return (
    <div className="grid gap-5">
      <div className="grid grid-cols-2 gap-3">
        <Dropdown
          variant="field"
          label="Hour"
          options={Array.from({ length: 12 }, (_, i) => pad(i + 1))}
          value={hour}
          onChange={setHour}
        />
        <Dropdown
          variant="field"
          label="Minute"
          options={Array.from({ length: 60 }, (_, i) => pad(i))}
          value={minute}
          onChange={setMinute}
        />
      </div>
      <div className="grid grid-cols-2 rounded-xl bg-mist/30 p-1">
        {["AM", "PM"].map((p) => (
          <button
            type="button"
            key={p}
            className={button + " " + (p === period ? active : "")}
            aria-pressed={p === period}
            onClick={() => setPeriod(p)}
          >
            {p}
          </button>
        ))}
      </div>
      <button
        type="button"
        className={button + " " + active}
        onClick={() => pick(result)}
      >
        Set time · {timeLabel(result)}
      </button>
    </div>
  );
}

export function DateTimeField({
  name,
  label,
  value,
  required = true,
  kind = "date",
}: {
  name: string;
  label: string;
  value: string;
  required?: boolean;
  kind?: "date" | "time";
}) {
  const [current, set] = useState(value),
    [open, show] = useState(false);
  const description = useId();
  const time = kind === "time",
    Icon = time ? Clock3 : CalendarDays;
  function pick(v: string) {
    set(v);
    show(false);
  }
  return (
    <div className="grid content-start gap-[5px] text-sm font-medium">
      <span>
        {label}
        {required ? " *" : ""}
      </span>
      <input type="hidden" name={name} value={current} />
      <button
        type="button"
        aria-label={label}
        aria-describedby={description}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="min-h-11 justify-between rounded-lg border border-ink/20 bg-white px-3 text-left font-normal hover:border-ink/50 focus-visible:outline-2 focus-visible:outline-ink"
        onClick={() => show(true)}
      >
        <span id={description}>
          {current
            ? time
              ? timeLabel(current)
              : dateLabel(current)
            : "Select date"}
        </span>
        <Icon size={17} className="text-ink/70" />
      </button>
      {open && (
        <Modal
          compact
          title={time ? "Select time" : "Select date"}
          close={() => show(false)}
        >
          {time ? (
            <Clock value={current} pick={pick} />
          ) : (
            <Calendar value={current} required={required} pick={pick} />
          )}
        </Modal>
      )}
    </div>
  );
}
