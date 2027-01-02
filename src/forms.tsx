"use client";
import { RequirementFields, requirements, budget } from "./requirements";
import { buttonClass, linkClass } from "./controls";
import { useState } from "react";
import {
  cities,
  types,
  furnishing,
  states,
  day,
  pipelines,
  empty,
  uid,
  log,
  save,
  money,
  type Property,
  type Lead,
  type Photo,
} from "./data";
import { Field, Upload, formData, Go } from "./ui";
export function ContactFields({ lead }: { lead?: Lead }) {
  return (
    <>
      <Field label="Full name" name="name" required value={lead?.name} />
      <Field
        label="Phone number"
        name="phone"
        type="tel"
        required
        value={lead?.phone}
      />
      <Field
        label="Email address"
        name="email"
        type="email"
        value={lead?.email}
      />
    </>
  );
}
export function PropertyFields({
  p,
  admin = false,
  photos,
  set,
}: {
  p: Property;
  admin?: boolean;
  photos: Photo[];
  set: (a: Photo[]) => void;
}) {
  const [type, choose] = useState(p.type);
  if (admin)
    return (
      <div className="grid gap-5 items-start min-[1100px]:grid-cols-[1.55fr_1fr] [&_fieldset]:grid [&_fieldset]:gap-4 [&_fieldset]:p-5 [&_fieldset]:bg-white [&_fieldset]:rounded-xl [&_fieldset]:border [&_fieldset]:border-ink/12 [&_h2]:col-span-full">
        <div className="grid gap-5">
          <fieldset className="sm:grid-cols-2 [&>label:first-of-type]:col-span-full">
            <h2>Basic information</h2>
            <Field
              name="title"
              label="Property title"
              required
              value={p.title}
            />
            <Field
              name="type"
              options={types}
              label="Property type"
              value={type}
              change={choose}
            />
            <Field
              name="deal"
              label="Buy or rent"
              options={["Buy", "Rent"]}
              value={p.deal}
            />
            <Field
              name="price"
              type="number"
              label="Price or monthly rent (₹)"
              min={1}
              required
              value={p.price || ""}
            />
            <Field
              name="city"
              label="Location"
              options={cities}
              value={p.city}
            />
          </fieldset>
          <fieldset className="sm:grid-cols-2">
            <h2>Specifications</h2>
            <Specifications p={p} type={type} />
          </fieldset>
          <fieldset>
            <h2>Description and amenities</h2>
            <Field
              name="description"
              type="area"
              label="Property description"
              required
              value={p.description}
            />
            <Field
              name="features"
              label="Features and amenities"
              value={p.features}
            />
          </fieldset>
        </div>
        <div className="grid gap-5">
          <fieldset className="[&_button]:mt-2 [&_button]:border [&_button]:border-ink/15 [&_img]:rounded-md [&_img]:w-20! [&_img]:h-20!">
            <h2>Property photos</h2>
            <Upload photos={photos} update={set} />
          </fieldset>
          <fieldset>
            <h2>Publishing</h2>
            <Field
              name="status"
              label="Status"
              options={states}
              value={p.status}
            />
            <small>
              Save to keep the selected status. Publish makes the listing
              visible on the website.
            </small>
          </fieldset>
        </div>
      </div>
    );
  return (
    <>
      <small>
        Only include public listing details and photos. Keep contact information
        and private documents out of the listing.
      </small>
      <Field name="title" label="Property title" required value={p.title} />
      <div className="grid gap-4 grid-cols-[repeat(auto-fit,minmax(min(172px,100%),1fr))] table:grid-cols-3">
        <Field
          name="type"
          options={types}
          change={choose}
          label="Property type"
          value={type}
        />
        <Field name="city" label="Location" options={cities} value={p.city} />
        <Field
          name="price"
          type="number"
          label={"Expected selling price (₹)"}
          min={1}
          required
          value={p.price || ""}
        />
        <Specifications p={p} type={type} />{" "}
      </div>
      <Field
        name="description"
        type="area"
        label="Property description"
        required
        value={p.description}
      />
      <Field
        name="features"
        label="Features and amenities"
        value={p.features}
      />
      <Upload photos={photos} update={set} />
    </>
  );
}
export function parseHome(
  p: Property,
  v: Record<string, string>,
  photos: Photo[],
): Property {
  const keptPhotos =
    v.title === "The Courtyard Residence" ? ([1, 39] as Photo[]) : photos;
  return {
    ...p,
    title: v.title,
    city: v.city,
    type: v.type,
    deal: v.deal || p.deal,
    status: v.status || p.status,
    price: +v.price,
    area: +v.area || 0,
    land: +v.land || 0,
    beds: +v.beds || 0,
    baths: +v.baths || 0,
    furn: v.furn || "Not applicable",
    features: v.features,
    description: v.description,
    photos: keptPhotos,
  };
}
export function Enquiry({ p, sell = false }: { p?: Property; sell?: boolean }) {
  const [kindChoice, choose] = useState("Buyer"),
    general = !p && !sell && kindChoice === "Buyer",
    [step, setStep] = useState(0),
    [photos, set] = useState<Photo[]>([]),
    [base] = useState(empty);
  if (step === 2)
    return (
      <div role="status">
        <h3>{sell ? "Property submitted for review" : "Enquiry received"}</h3>
        <p>Saved in this browser’s demo CRM. No message was sent.</p>
        <Go to="/admin/leads" className={linkClass}>
          View demo leads
        </Go>
      </div>
    );
  return (
    <form
      className="grid gap-[17px]"
      onSubmit={(e) => {
        e.preventDefault();
        if (sell && !step) {
          setStep(1);
          return;
        }
        const v = formData(e.currentTarget),
          kind: Lead["kind"] = sell || v.kind === "Seller" ? "Seller" : "Buyer";
        const l: Lead = {
          id: uid(),
          name: v.name,
          phone: v.phone,
          email: v.email,
          kind,
          created: day(),
          last: "",
          city: p?.city || v.city,
          interest: p?.title || v.title || v.interest || "Consultation",
          property: p?.id,
          budget: sell
            ? money(+v.price)
            : v.budget || (p ? money(p.price) : ""),
          status: pipelines[kind][0],
          source: sell
            ? "Seller form"
            : p
              ? "Property enquiry"
              : "Consultation",
          history: [],
        };
        if (general) {
          const r = requirements(e.currentTarget);
          l.requirements = r;
          l.city = r.cities.join(", ") || "Any location";
          l.interest =
            v.interest?.trim() ||
            r.deal + " · " + (r.types.join(", ") || "Any property");
          l.budget = budget(r);
          l.source = "Buyer requirements";
        }
        log(l, l.source + " · " + (v.notes || v.preferences || "Received"));
        if (
          save((d) => {
            d.leads.unshift(l);
            if (sell)
              d.subs.unshift({
                lead: l.id,
                property: parseHome(base, v, photos),
                notes: v.notes,
                review: "Pending",
              });
          })
        )
          setStep(2);
      }}
    >
      {sell && (
        <strong>
          Step {step + 1} of 2 · {step ? "Property details" : "Owner details"}
        </strong>
      )}
      {!p && !sell && (
        <Field
          label="Enquiry type"
          name="kind"
          change={choose}
          options={["Buyer", "Seller"]}
        />
      )}
      <div hidden={!!step} className="grid gap-[17px]">
        <ContactFields />
      </div>
      {sell && (
        <fieldset hidden={!step} disabled={!step} className="grid gap-[17px]">
          <PropertyFields p={base} photos={photos} set={set} />
        </fieldset>
      )}
      {!p && !sell && (
        <>
          {general ? (
            <RequirementFields />
          ) : (
            <Field label="Preferred location" name="city" options={cities} />
          )}
          <Field name="interest" label="Property or service" />
        </>
      )}
      {!sell && !general && (
        <Field
          name="budget"
          label="Budget or expected price"
          hint="e.g. ₹80 Lakh"
        />
      )}
      <div hidden={general || (sell && !step)}>
        <Field
          name="notes"
          type="area"
          label={sell ? "Additional notes" : "Message"}
        />
      </div>
      <small>
        Demo only. Use fictional details. Fields marked * are required.
      </small>
      <div className="flex flex-wrap items-center gap-3">
        {!!step && (
          <button type="button" onClick={() => setStep(0)}>
            Back
          </button>
        )}
        <button className={buttonClass}>
          {sell ? (step ? "Submit property" : "Continue") : "Send enquiry"}
        </button>
      </div>
    </form>
  );
}

function Specifications({ p, type }: { p: Property; type: string }) {
  return (
    <>
      {" "}
      {type !== types[3] && (
        <>
          <Field
            name="area"
            type="number"
            label="Built-up area (sq ft)"
            value={p.area || ""}
            required
            min={1}
          />
          {type !== types[4] && (
            <Field name="beds" type="number" label="Bedrooms" value={p.beds} />
          )}
          <Field name="baths" type="number" label="Bathrooms" value={p.baths} />
          <Field
            name="furn"
            options={furnishing}
            label="Furnishing"
            value={p.furn}
          />
        </>
      )}
      <Field
        name="land"
        type="number"
        label="Land area (cents)"
        value={p.land || ""}
        required={type === types[3]}
        min={type === types[3] ? 0.01 : 0}
      />
    </>
  );
}
