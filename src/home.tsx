"use client";
import { Dropdown } from "./dropdown";
import { buttonClass, linkClass, heroButton } from "./controls";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  MapPin,
  Building2,
  Wallet,
  Search,
  KeyRound,
  BedDouble,
  Bath,
  Maximize,
} from "lucide-react";
import { useCatalogue } from "./catalogue";
import { cities, types, money, type Property } from "./data";
import { Pic, Go, formData } from "./ui";
export const budgets = [
    "Under ₹50 Lakh",
    "₹50 Lakh – ₹1 Crore",
    "₹1 Crore and above",
  ],
  rents = ["Under ₹25,000", "₹25,000 – ₹50,000", "₹50,000 and above"];
function Finder() {
  const nav = useRouter(),
    [rent, set] = useState(false);
  return (
    <form
      className="relative mx-gutter -mt-[30px] grid grid-cols-2 gap-x-2.5 gap-y-4 border border-ink/8 bg-paper p-3.5 shadow-[0_10px_30px_#18203712] animate-[enter_.52s_.36s_backwards] tablet:-mt-[54px] tablet:grid-cols-[1fr_1.2fr_1.2fr_1.1fr_auto] tablet:gap-0 tablet:px-5 tablet:py-[26px] desktop:-mt-[59px] desktop:px-8 desktop:py-[30px]"
      onSubmit={(e) => {
        e.preventDefault();
        const v = formData(e.currentTarget);
        nav.push(
          "/properties?" +
            new URLSearchParams(Object.entries(v).filter((a) => a[1])),
        );
      }}
    >
      {[
        ["deal", "Looking to", "Buy", "Rent"],
        ["city", "Location", "All locations", ...cities],
        ["type", "Property type", "All types", ...types],
        ["budget", "Budget", "Any budget", ...(rent ? rents : budgets)],
      ].map(([name, label, ...options], i) => {
        const Icon = [KeyRound, MapPin, Building2, Wallet][i];
        return (
          <div
            key={name}
            className="relative flex min-h-11 items-center gap-1.5 text-[12px] text-[#606475] tablet:border-l tablet:border-edge tablet:px-3.5 tablet:text-[13px] tablet:first:border-0 tablet:first:pl-0 desktop:px-6 roomy:gap-4 roomy:px-[2.2vw]"
          >
            <Icon className="hidden xs:block tablet:hidden roomy:block roomy:w-[22px]" />
            <Dropdown
              variant="finder"
              label={label}
              key={i === 3 ? String(rent) : name}
              name={name}
              options={options.map((option, j) => ({
                label: option,
                value: i && !j ? "" : option,
              }))}
              onChange={i === 0 ? (v) => set(v === "Rent") : undefined}
            />
          </div>
        );
      })}
      <button
        className={
          buttonClass +
          " col-span-full tablet:col-auto tablet:min-h-[58px] desktop:px-8 desktop:text-[16px] roomy:min-w-[172px] [&_svg]:w-[19px]"
        }
      >
        <Search /> Search
      </button>
    </form>
  );
}
export const price = (p: Property) =>
  money(p.price) + (p.deal === "Rent" ? " / month" : "");
export function Specs({ p }: { p: Property }) {
  return (
    <div className="mt-3.5 flex items-center flex-wrap gap-3.5 border-t border-edge pt-3 text-[13px] [&_span]:flex [&_span]:items-center [&_span]:gap-1.5 [&_svg]:w-[18px]">
      {!!p.beds && (
        <span>
          <BedDouble />
          {p.beds} Beds
        </span>
      )}
      {!!p.baths && (
        <span>
          <Bath />
          {p.baths} Baths
        </span>
      )}
      <span>
        <Maximize />
        {p.area ? p.area + " sq ft" : p.land + " cents"}
      </span>
    </div>
  );
}
export function Card({ p, gridSizes }: { p: Property; gridSizes?: string }) {
  return (
    <Link
      prefetch={false}
      className="card group/card block [&_h3]:my-[5px] [&_small]:absolute [&_small]:top-3.5 [&_small]:left-3.5 [&_small]:bg-paper [&_small]:px-3 [&_small]:py-1.5"
      href={"/properties/" + p.id}
    >
      <div className="crop relative block overflow-hidden aspect-[1.4] [contain:paint] [&_img]:h-full [&_img]:transition-transform [&_img]:duration-[650ms] group-hover/card:[&_img]:scale-[1.045]">
        <Pic id={p.photos[0] ?? 0} alt={p.title} gridSizes={gridSizes} />
        <small>
          {p.status === "Published"
            ? p.deal === "Buy"
              ? "For sale"
              : "For rent"
            : p.status}
        </small>
      </div>
      <div>
        <div className="flex justify-between items-center mt-3.5 text-[14px]">
          <span>{p.city}, Kerala</span>
          <ArrowUpRight />
        </div>
        <h3>{p.title}</h3>
        <strong>{price(p)}</strong>
        <Specs p={p} />
      </div>
    </Link>
  );
}
export const areas = [
  "Leafy hillside neighbourhoods near the town centre.",
  "Family homes around the medical district.",
  "Garden plots and homes near schools and markets.",
  "City apartments between the coast and West Hill.",
  "Waterfront living and the metro corridor.",
];
export function Journey() {
  return (
    <section className="bg-ink text-paper">
      <div className="mb-5 flex items-center gap-3.5 text-[11px] font-semibold uppercase tracking-[.19em] before:h-px before:w-9 before:bg-current desktop:text-[12px]">
        Our approach
      </div>
      <h2>
        From first conversation <em>to keys.</em>
      </h2>
      <div className="journey relative [&_svg]:absolute [&_svg]:top-0 [&_svg]:left-0 [&_svg]:h-full [&_svg]:w-[22px] tablet:[&_svg]:left-[40%] tablet:[&_svg]:w-1/5">
        <svg viewBox="0 0 100 400" preserveAspectRatio="none" aria-hidden>
          {["guide", "draw"].map((c) => (
            <path
              key={c}
              className={c === "guide" ? "opacity-25" : "draw"}
              vectorEffect="non-scaling-stroke"
              d="M3 0V50 H84 V150 H3 V250 H84 V350 H3 V400"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            />
          ))}
        </svg>
        {[
          "Understand your requirements",
          "Discover the possibilities",
          "Experience the property",
          "Make the right move",
        ].map((s, i) => (
          <article
            key={s}
            className="stage relative grid h-[465px] items-center gap-3 py-6 pl-[42px] before:absolute before:top-[calc(50%-6px)] before:left-[13px] before:size-[11px] before:rounded-full before:bg-paper even:before:-left-[5px] [&_small]:text-mist [&_p]:text-[15px] [&_img]:h-[148px] tablet:h-[380px] tablet:grid-cols-[40%_40%] tablet:justify-between tablet:py-8 tablet:pl-0 tablet:[&_img]:h-[290px] tablet:even:[&_img]:col-start-1 tablet:even:[&_img]:row-start-1 tablet:before:left-[calc(56.8%-6px)] tablet:even:before:left-[calc(40.6%-6px)]"
          >
            <div>
              <small>0{i + 1}</small>
              <h3>{s}</h3>
              <p>
                {
                  [
                    "Tell us about your commute, your budget and what a good day at home looks like.",
                    "Compare a short list of streets and floor areas, with the trade-offs clearly explained.",
                    "Walk through each room and explore the neighbourhood at your own pace.",
                    "Review the offer, paperwork and handover dates with one advisor.",
                  ][i]
                }
              </p>
            </div>
            <Pic id={[39, 5, 15, 4][i]} />
          </article>
        ))}
      </div>
    </section>
  );
}
export function Home() {
  let homes = useCatalogue().filter((h) => h.status === "Published"),
    featured = homes.filter((h) => h.featured),
    [frame, set] = useState(0);
  let slides = [1, 4, 18];
  return (
    <>
      <div className="hero relative isolate flex h-[clamp(545px,74svh,700px)] items-center overflow-hidden bg-[#222b26] px-gutter pt-[68px] pb-[88px] text-white tablet:h-[clamp(640px,82svh,930px)] tablet:pb-[76px] desktop:h-[clamp(640px,95svh,1040px)]">
        <div className="back absolute inset-0 -z-10 animate-[unmask_.75s_cubic-bezier(.2,.7,.2,1)] [&_img]:h-full [&_img]:object-[59%_50%] [&_img]:animate-[photo_.65s_backwards] tablet:[&_img]:object-[42%_65%] desktop:[&_img]:w-[116%] desktop:[&_img]:object-[left_67%] after:absolute after:inset-0 after:bg-[linear-gradient(0deg,#081511bd,transparent_75%),linear-gradient(90deg,#091614b5,#08151130),linear-gradient(#0a171780,transparent_32%)] desktop:after:bg-[linear-gradient(90deg,#0a1514b8,transparent_70%),linear-gradient(#0b1b2470,transparent_35%,transparent_70%,#0a151469)]">
          <Pic key={frame} id={slides[frame]} hero />
        </div>
        <div className="relative">
          <div className="mb-5 flex items-center gap-3.5 text-[11px] font-semibold uppercase tracking-[.19em] before:h-px before:w-9 before:bg-current desktop:text-[12px]">
            Real estate in Kerala
          </div>
          <h1 className="m-0 text-[12.6vw] leading-[1.02] tracking-[-.018em] xs:text-[clamp(58px,8.2vw,112px)] desktop:text-[clamp(76px,7.15vw,140px)] min-[112.5rem]:text-[122px] [&_span]:block [&_span]:animate-[line_.74s_.1s_backwards_cubic-bezier(.18,.68,.22,1)] [&_span:last-child]:[animation-delay:.18s]">
            <span>Beyond properties.</span>
            <span>
              Places to <em>belong.</em>
            </span>
          </h1>
          <p className="max-w-[27em] text-[15px] animate-[enter_.55s_.26s_backwards] tablet:text-[18px] tablet:mt-6 tablet:mb-8">
            Discover thoughtfully selected homes, land and commercial spaces
            across Kerala.
          </p>
          <div className="flex flex-wrap items-center gap-[4vw] xs:gap-7 animate-[enter_.5s_.32s_backwards]">
            <Go to="/properties" className={heroButton}>
              Explore Properties
            </Go>
            <Link
              href="/sell"
              className={
                linkClass +
                " min-h-11! text-[clamp(12px,3.35vw,15px)]! gap-[5px]! desktop:gap-2.5! [&_svg]:w-[15px]"
              }
            >
              Sell Your Property <ArrowUpRight />
            </Link>
          </div>
        </div>
        <div className="absolute right-gutter bottom-[49px] flex items-center gap-2.5 text-[13px] animate-[enter_.45s_.4s_backwards] tablet:bottom-[86px] [&_button]:rounded-full [&_button]:border [&_button]:border-white/75 [&_button:first-of-type]:ml-[9px] [&_button:hover]:bg-paper [&_button:hover]:text-ink [&_svg]:w-[19px] desktop:[&_button]:size-12">
          <span aria-live="polite">0{frame + 1}</span>
          <i className="h-px w-[55px] bg-white/40 desktop:w-[92px]">
            <b
              className="block h-px origin-left bg-white transition-transform duration-300"
              style={{ transform: "scaleX(" + (frame + 1) / 3 + ")" }}
            />
          </i>
          03
          <button
            aria-label="Previous photograph"
            onClick={() => set((frame + 2) % 3)}
          >
            <ArrowLeft />
          </button>
          <button
            aria-label="Next photograph"
            onClick={() => set((frame + 1) % 3)}
          >
            <ArrowRight />
          </button>
        </div>
      </div>
      <Finder />
      <section className="reveal">
        <div className="mb-5 flex items-center gap-3.5 text-[11px] font-semibold uppercase tracking-[.19em] before:h-px before:w-9 before:bg-current desktop:text-[12px]">
          The collection
        </div>
        <div className="flex flex-wrap items-center gap-3 justify-between">
          <h2>
            {featured.length ? "Featured" : "Available"} <em>properties</em>
          </h2>
          <Go to="/properties" className={linkClass}>
            View all properties
          </Go>
        </div>
        <div className="featured my-8 grid gap-7 xs:grid-cols-2 xs:[&>a:first-child]:col-span-full desktop:grid-cols-[1.15fr_1fr] desktop:gap-8 desktop:[&>a:first-child]:col-span-1 desktop:[&>a:first-child]:row-span-2 desktop:[&>a:first-child>div:first-child]:aspect-[1.55] desktop:[&>a:not(:first-child)]:grid desktop:[&>a:not(:first-child)]:grid-cols-[40%_1fr] desktop:[&>a:not(:first-child)]:gap-[22px] desktop:[&>a:not(:first-child)]:items-center desktop:[&>a:not(:first-child)>div:first-child]:h-full desktop:[&>a:not(:first-child)>div:first-child]:aspect-auto desktop:[&>a:not(:first-child)_h3]:text-[30px]">
          {(featured.length ? featured : homes).slice(0, 3).map((p) => (
            <Card key={p.id} p={p} />
          ))}
        </div>
      </section>
      <section className="reveal bg-[#dce1e4]">
        <h2>
          Explore by <em>property type</em>
        </h2>
        <div className="my-8 grid grid-cols-2 gap-7 tablet:grid-cols-4 desktop:gap-8 [&>a]:aspect-[.82] [&>a:first-child]:col-span-full [&>a:first-child]:aspect-[2] tablet:[&>a:first-child]:col-span-2 tablet:[&>a:first-child]:row-span-2 tablet:[&>a:first-child]:aspect-auto">
          {types.map((t, i) => (
            <Link
              prefetch={false}
              className="crop relative block overflow-hidden [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover [&_img]:transition-transform [&_img]:duration-[650ms] hover:[&_img]:scale-[1.045]"
              key={t}
              href={"/properties?type=" + t}
            >
              <Pic id={[26, 15, 51, 76, 37][i]} />
              <span className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-[linear-gradient(transparent,#101820df)] px-2.5 pt-[50px] pb-3 font-serif text-[clamp(20px,3vw,32px)] leading-none text-white tablet:px-[18px] tablet:pt-[65px] tablet:pb-5">
                {t}
                <ArrowUpRight />
              </span>
            </Link>
          ))}
        </div>
      </section>
      <section className="reveal">
        <h2>
          Where in <em>Kerala?</em>
        </h2>
        {cities.map((c, i) => {
          let list = homes.filter((h) => h.city === c);
          return (
            <Link
              prefetch={false}
              className="flex items-center gap-2 border-t border-edge py-4 tablet:gap-[26px] [&_img]:h-16 [&_img]:w-[17%] tablet:[&_img]:w-32 tablet:[&_img]:h-[90px] [&_h3]:mr-auto [&_h3]:text-[clamp(20px,5.6vw,38px)] [&_span]:text-[12px] tablet:[&_span]:text-[16px] [&_p]:hidden desktop:[&_p]:block desktop:[&_p]:w-[36%] [&_svg]:w-4"
              key={c}
              href={"/properties?city=" + c}
            >
              <Pic id={list[0]?.photos[0] ?? 5} alt={c + " listing"} />
              <h3>{c}</h3>
              <p>{areas[i]}</p>
              <span>
                {list.length} {list.length === 1 ? "property" : "properties"}
              </span>
              <ArrowUpRight />
            </Link>
          );
        })}
        <small>Images illustrate local listings.</small>
      </section>
      <div className="reveal grid items-start gap-7 tablet:grid-cols-2 tablet:gap-[5vw] [&>img]:h-[clamp(240px,35vw,560px)] [&>div>img]:h-[clamp(240px,35vw,560px)] tablet:has-[>section]:gap-0 tablet:has-[>section]:items-stretch tablet:has-[>img]:items-center">
        <section className="bg-[#dce1e4]">
          <h2>
            Find a place that feels <em>like yours.</em>
          </h2>
          <Go to="/properties">Browse properties</Go>
        </section>
        <section>
          <h2>
            Give your property the attention <em>it deserves.</em>
          </h2>
          <Go to="/sell">List your property</Go>
        </section>
      </div>
      <Journey />
      <section className="reveal grid items-start gap-7 tablet:grid-cols-2 tablet:gap-[5vw] [&>img]:h-[clamp(240px,35vw,560px)] [&>div>img]:h-[clamp(240px,35vw,560px)] tablet:has-[>section]:gap-0 tablet:has-[>section]:items-stretch tablet:has-[>img]:items-center">
        <Pic id={40} />
        <div>
          <div className="mb-5 flex items-center gap-3.5 text-[11px] font-semibold uppercase tracking-[.19em] before:h-px before:w-9 before:bg-current desktop:text-[12px]">
            About Landmark
          </div>
          <h2>
            Local knowledge, <em>personal advice.</em>
          </h2>
          <p>
            Finding the right home starts with understanding the people who will
            live there. Our advisors help you compare neighbourhoods, arrange
            visits and work through the details of an offer.
          </p>
          <Go to="/about" className={linkClass}>
            Meet Landmark
          </Go>
        </div>
      </section>
      <section className="reveal bg-[#dce1e4]">
        <div className="mb-5 flex items-center gap-3.5 text-[11px] font-semibold uppercase tracking-[.19em] before:h-px before:w-9 before:bg-current desktop:text-[12px]">
          Client stories · Illustrative
        </div>
        <div className="grid items-start gap-7 tablet:grid-cols-2 tablet:gap-[5vw] [&>img]:h-[clamp(240px,35vw,560px)] [&>div>img]:h-[clamp(240px,35vw,560px)]">
          <blockquote>
            “We went back at school pick-up time. That second visit told us more
            about the street than any brochure could.”
            <small>Renu Mathew · Buyer, Manjeri</small>
          </blockquote>
          <blockquote>
            “I was selling from abroad. One update after every viewing meant I
            could follow the offers without chasing anyone.”
            <small>Arun Nair · Seller, Kochi</small>
          </blockquote>
        </div>
      </section>
      <section className="reveal">
        <h2>
          Your next chapter <em>starts somewhere.</em>
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <Go to="/properties">Find a property</Go>
          <Go to="/sell" className={linkClass}>
            List your property
          </Go>
          <Go to="/contact" className={linkClass}>
            Speak to an advisor
          </Go>
        </div>
      </section>
    </>
  );
}
