"use client";
import { useState } from "react";
import { cities, types, furnishing, money } from "./data";
import { applicable, type Requirements } from "./matching";
import { Field } from "./ui";

export function budget(r: Requirements) {
  const range =
    r.min && r.max
      ? money(r.min) + " – " + money(r.max)
      : r.max
        ? "Up to " + money(r.max)
        : r.min
          ? "From " + money(r.min)
          : "Any budget";
  return range + (r.deal === "Rent" && (r.max || r.min) ? " / month" : "");
}
export function summary(r: Requirements) {
  return [
    r.deal,
    r.types.join(", ") || "Any type",
    r.cities.join(", ") || "Any location",
    budget(r),
    r.beds && r.beds + "+ beds",
    r.baths && r.baths + "+ baths",
    r.area && r.area.toLocaleString("en-IN") + "+ sq ft",
    r.land && r.land + "+ cents",
    r.furn,
  ]
    .filter(Boolean)
    .join(" · ");
}
export function requirements(form: HTMLFormElement): Requirements {
  const data = new FormData(form);
  const number = (k: string) => Number(data.get(k)) || undefined;
  return {
    deal: data.get("purpose") === "Rent" ? "Rent" : "Buy",
    types: data.getAll("preferredType").map(String),
    cities: data.getAll("preferredCity").map(String),
    min: number("min"),
    max: number("max"),
    beds: number("beds"),
    baths: number("baths"),
    area: number("area"),
    land: number("land"),
    furn: furnishing.find((f) => f === data.get("furn")),
    notes: String(data.get("preferences") || "").trim(),
  };
}

function Choices({
  label,
  name,
  options,
  selected = [],
  change,
}: {
  label: string;
  name: string;
  options: string[];
  selected?: string[];
  change?: (v: string[]) => void;
}) {
  const [values, set] = useState(selected);
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">{label}</legend>
      <div className="flex flex-wrap gap-1.5">
        {options.map((o) => (
          <label className="cursor-pointer" key={o}>
            <input
              className="peer sr-only min-h-0! w-px! p-0! border-0!"
              type="checkbox"
              name={name}
              value={o}
              checked={values.includes(o)}
              onChange={(e) => {
                const next = e.target.checked
                  ? [...values, o]
                  : values.filter((v) => v !== o);
                set(next);
                change?.(next);
              }}
            />
            <span className="inline-flex items-center min-h-11 sm:pointer-fine:min-h-9 px-3 rounded-lg border border-ink/20 bg-white text-[13px] font-medium peer-focus-visible:outline-2 peer-checked:border-ink peer-checked:bg-ink peer-checked:text-white">
              {o}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
export function RequirementFields({ initial: r }: { initial?: Requirements }) {
  const [selected, set] = useState(r?.types || []),
    [deal, choose] = useState<string>(r?.deal || "Buy"),
    [min, limit] = useState(r?.min || 0);
  const show = (key: keyof ReturnType<typeof applicable>) =>
    (selected.length ? selected : types).some((t) => applicable(t)[key]);
  return (
    <div className="grid gap-4">
      <Field
        name="purpose"
        label="Purpose"
        options={["Buy", "Rent"]}
        value={deal}
        change={choose}
      />
      <small>
        Choose as many as you like. Leave a preference blank to accept any.
      </small>
      <Choices
        name="preferredType"
        label="Property types"
        options={types}
        selected={selected}
        change={set}
      />
      <Choices
        name="preferredCity"
        label="Preferred locations"
        options={cities}
        selected={r?.cities}
      />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(168px,100%),1fr))] gap-3">
        <Field
          name="min"
          type="number"
          label={deal === "Rent" ? "Min rent (₹/month)" : "Min budget (₹)"}
          value={r?.min}
          change={(v) => limit(+v)}
        />
        <Field
          name="max"
          type="number"
          label={deal === "Rent" ? "Max rent (₹/month)" : "Max budget (₹)"}
          value={r?.max}
          min={Math.max(1, min)}
        />
        {show("beds") && (
          <Field
            name="beds"
            type="number"
            label="Min bedrooms"
            value={r?.beds}
          />
        )}
        {show("baths") && (
          <Field
            name="baths"
            type="number"
            label="Min bathrooms"
            value={r?.baths}
          />
        )}
        {show("area") && (
          <Field
            name="area"
            type="number"
            label="Min built-up area (sq ft)"
            value={r?.area}
          />
        )}
        {show("land") && (
          <Field
            name="land"
            type="number"
            label="Min land (cents)"
            value={r?.land}
          />
        )}
        {show("furn") && (
          <Field
            name="furn"
            label="Furnishing"
            options={["Any furnishing", ...furnishing]}
            value={r?.furn}
          />
        )}
      </div>
      <Field
        type="area"
        name="preferences"
        label="Additional requirements"
        value={r?.notes}
      />
    </div>
  );
}
