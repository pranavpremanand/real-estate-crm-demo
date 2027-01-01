import test from "node:test";
import assert from "node:assert/strict";
import {
  matches,
  propertiesFor,
  buyersFor,
  shortlist,
} from "./src/matching.ts";
const p = {
  id: "p",
  status: "Published",
  deal: "Buy",
  type: "Villa",
  city: "Manjeri",
  price: 9000000,
  beds: 3,
  baths: 2,
  land: 5,
  area: 1500,
  furn: "Semi-furnished",
};
const r = {
  deal: "Buy",
  types: ["Apartment", " villa "],
  cities: ["MANJERI", "Kochi"],
  min: 6000000,
  max: 9000000,
  beds: 3,
  baths: 2,
  area: 1500,
  land: 5,
  furn: "Semi furnished",
};
const l = { kind: "Buyer", status: "Contacted", requirements: r };
test("Inclusive prices and normalized exact preferences", () => {
  for (const price of [6000000, 8500000, 9000000])
    assert.ok(matches(r, { ...p, price }));
  assert.ok(matches({ types: [], cities: [], deal: "Buy" }, p));
  assert.ok(
    matches(
      { ...r, deal: "Rent", min: 10000, max: 25000 },
      { ...p, deal: "Rent", price: 25000 },
    ),
  );
});
for (const [k, v] of Object.entries({
  price: 5999999,
  deal: "Rent",
  city: "Malappuram",
  type: "Commercial",
  beds: 2,
  baths: 1,
  land: 4.99,
  area: 1499,
  furn: "Furnished",
})) {
  test("Reject mismatch or missing " + k, () => {
    for (const value of [v, undefined])
      assert.equal(matches(r, { ...p, [k]: value }), false);
  });
}
test("Over budget and non-numeric prices fail", () => {
  for (const price of [9000001, "₹85 Lakh", NaN])
    assert.equal(matches(r, { ...p, price }), false);
});
test("Type-specific fields", () => {
  for (const [type, ignore] of [
    ["Residential plot", { area: 0, beds: 0, baths: 0, furn: "" }],
    ["Commercial", { beds: 0, furn: "" }],
    ["Apartment", { land: 0 }],
  ]) {
    assert.ok(matches({ ...r, types: [] }, { ...p, type, ...ignore }));
  }
});
test("Availability in both directions", () => {
  for (const change of [
    ...["Draft", "Sold", "Rented", "Unavailable", "Unpublished"].map(
      (status) => ({ status }),
    ),
    { deleted: true },
    { archived: true },
  ]) {
    const home = { ...p, ...change };
    assert.deepEqual(propertiesFor(l, [home]), []);
    assert.deepEqual(buyersFor(home, [l]), []);
  }
});
test("Only active buyers in reverse, old leads have no assumed preferences", () => {
  const legacy = { kind: "Buyer", property: p.id };
  assert.deepEqual(propertiesFor(legacy, [p]), []);
  assert.deepEqual(
    buyersFor(p, [
      legacy,
      l,
      ...[
        { kind: "Seller" },
        { archived: true },
        { status: "Converted" },
        { status: "Lost" },
      ].map((x) => ({ ...l, ...x })),
    ]),
    [l],
  );
});
test("Stable shortlist, no stage change", () => {
  const lead = { ...l };
  shortlist(lead, p.id, true);
  shortlist(lead, p.id, true);
  assert.deepEqual(lead.shortlist, ["p"]);
  assert.equal(lead.status, "Contacted");
  shortlist(lead, p.id, false);
  assert.deepEqual(lead.shortlist, []);
});
