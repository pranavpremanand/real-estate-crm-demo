"use client";
import { useAgency, chatLink } from "./catalogue";
import { outlineClass } from "./controls";
import { Suspense, useState, useEffect, useLayoutEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Menu, Search } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { Logo, Go, Modal, LandmarkMark } from "./ui";
import { cities } from "./data";
import { useMotion } from "./motion";
const links = [
  ["Home", "/"],
  ["Buy", "/properties?deal=Buy"],
  ["Rent", "/properties?deal=Rent"],
  ["Sell", "/sell"],
  ["Services", "/services"],
  ["About", "/about"],
  ["Contact", "/contact"],
];
export default function Public({ children }: { children: React.ReactNode }) {
  const p = usePathname(),
    [open, set] = useState(false);
  const agency = useAgency();
  const whatsappMessage =
    p === "/"
      ? "Hello Landmark, I would like to know more about your real estate services."
      : p.startsWith("/properties/")
        ? `Hello Landmark, I am interested in the property at ${p.replace("/properties/", "").replaceAll("-", " ")} and would like to know more.`
        : `Hello Landmark, I am exploring the ${p === "/properties" ? "properties" : p.replace("/", "")} page and would like to know more.`;
  const header = useRef<HTMLElement>(null);
  useMotion(p);
  useLayoutEffect(() => {
    set(false);
  }, [p]);
  useEffect(() => {
    const el = header.current!;
    let last: boolean | undefined;
    function scroll() {
      const compact = window.scrollY > 8;
      if (compact !== last) {
        el.toggleAttribute("data-compact", compact);
        last = compact;
      }
    }
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    return () => window.removeEventListener("scroll", scroll);
  }, []);
  function renderLinks(deal?: string | null) {
    return links.map(([l, u]) => (
      <Link
        key={l}
        href={u}
        onClick={() => set(false)}
        aria-current={
          p === u || (p === "/properties" && u.includes("?") && deal === l)
            ? "page"
            : undefined
        }
        className="transition-none!"
      >
        {l}
      </Link>
    ));
  }
  const nav =
    p === "/properties" ? (
      <Suspense fallback={renderLinks()}>
        <DealLinks render={renderLinks} />
      </Suspense>
    ) : (
      renderLinks()
    );
  return (
    <>
      <header
        className={`group/header fixed inset-x-0 top-0 z-10 mx-auto flex h-[68px] w-full items-center justify-center border-b px-gutter animate-[enter_.45s] transition-[width,height,padding,translate,background-color,border-color,border-radius,box-shadow,backdrop-filter] duration-[360ms] ease-[cubic-bezier(.22,1,.36,1)] desktop:h-[92px]
          ${p === "/" ? "border-white/35 bg-transparent text-white" : "border-ink/15 bg-paper text-ink"}
          data-compact:translate-y-[calc(env(safe-area-inset-top)+12px)] data-compact:h-[58px] data-compact:w-[min(88vw,90vw)] data-compact:rounded-full data-compact:border-0 data-compact:bg-black/40 data-compact:px-4 data-compact:text-white data-compact:shadow-[0_4px_22px_#141b321c] data-compact:supports-backdrop-filter:bg-black/30 desktop:data-compact:supports-backdrop-filter:bg-black/30 data-compact:backdrop-blur-[16px] data-compact:backdrop-saturate-125
          desktop:data-compact:translate-y-4 desktop:data-compact:h-[68px] desktop:data-compact:w-[clamp(58rem,70vw,65rem)] desktop:data-compact:pl-6 desktop:data-compact:pr-2.5`}
        ref={header}
      >
        <div className="flex w-full items-center justify-between gap-2 desktop:gap-7">
          <Logo />
          <nav className="hidden desktop:flex gap-[clamp(20px,2.65vw,38px)] text-[15px] font-medium [&_a]:relative [&_a]:py-2.5 [&_a]:after:absolute [&_a]:after:inset-x-0 [&_a]:after:bottom-1 [&_a]:after:h-px [&_a]:after:bg-current [&_a]:after:scale-x-0 [&_a]:after:transition-transform [&_a:hover]:after:scale-x-100 [&_a[aria-current]]:after:scale-x-100">
            {nav}
          </nav>
          <Go
            to="/properties"
            className={
              outlineClass +
              " hidden! desktop:inline-flex! shrink-0 group-data-compact/header:rounded-full group-data-compact/header:min-h-12 hover:bg-paper! hover:text-ink!"
            }
          >
            Explore Properties
          </Go>
          <div className="flex items-center desktop:hidden [&_a]:inline-flex [&_a]:size-11 [&_a]:items-center [&_a]:justify-center">
            <Link href="/properties" aria-label="Find properties">
              <Search />
            </Link>
            <button aria-label="Menu" onClick={() => set(true)}>
              <Menu />
            </button>
          </div>
        </div>
      </header>
      {open && (
        <Modal title="Landmark" close={() => set(false)}>
          <nav className="grid gap-2 font-serif text-[32px] leading-normal [&_a]:min-h-11">
            {nav}
            <Go to="/contact">Book a consultation</Go>
          </nav>
        </Modal>
      )}
      {p !== "/" && (
        <div
          aria-hidden="true"
          className="h-[68px] bg-paper desktop:h-[92px]"
        />
      )}
      <main key={p} className={p === "/" ? "" : "animate-[enter_.38s]"}>
        {children}
      </main>
      <a
        href={chatLink(
          agency.phone,
          whatsappMessage.replace("Hello Landmark", "Hello " + agency.agency),
        )}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Landmark on WhatsApp"
        title="Chat on WhatsApp"
        className={
          "fixed right-[clamp(16px,3vw,32px)] z-30 flex size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_8px_24px_rgba(37,211,102,.38)] transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:scale-105 hover:shadow-[0_12px_30px_rgba(37,211,102,.48)] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#25D366] animate-[whatsappFloat_2.8s_ease-in-out_infinite] " +
          (p.startsWith("/properties/")
            ? "bottom-[calc(78px+env(safe-area-inset-bottom))] tablet:bottom-4"
            : "bottom-[calc(16px+env(safe-area-inset-bottom))] tablet:bottom-4")
        }
      >
        <span className="absolute inset-0 -z-10 animate-[whatsappPulse_2.8s_ease-out_infinite] rounded-full bg-[#25D366]" />
        <FaWhatsapp size={35} aria-hidden />
      </a>
      <Footer hasEnquiryBar={p.startsWith("/properties/")} />
    </>
  );
}

const footerGroups = [
  {
    title: "Properties",
    items: [
      links[1],
      links[2],
      links[3],
      ["Explore properties", "/properties"],
    ],
  },
  {
    title: "Landmark",
    items: [
      links[5],
      ["Services", "/services"],
      links[6],
      ["Privacy policy", "/privacy-policy"],
    ],
  },
];

function Footer({ hasEnquiryBar }: { hasEnquiryBar: boolean }) {
  const agency = useAgency();
  return (
    <footer
      className={
        "relative isolate overflow-hidden bg-ink pt-[clamp(58px,4.5vw,90px)] text-paper [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-4 [&_a:focus-visible]:outline-mist " +
        (hasEnquiryBar
          ? "pb-[calc(67px+env(safe-area-inset-bottom))] tablet:pb-0"
          : "pb-0")
      }
    >
      <div className="flex justify-between tablet:min-h-[22vw]">
        <Link
          href="/"
          aria-label="Landmark home"
          className="absolute top-16 -right-[min(31vw,10.5rem)] -z-10 text-white transition-colors hover:text-mist/60 tablet:static tablet:z-auto tablet:h-fit"
        >
          <LandmarkMark className="h-auto w-[min(74vw,22rem)] tablet:w-[clamp(96px,9vw,190px)]" />
          <span className="font-serif text-[34px] leading-none tracking-tight desktop:text-[40px] max-w-40 overflow-clip py-1 whitespace-nowrap transition-[max-width,opacity] duration-300">
            Landmark
          </span>
        </Link>
        <nav
          aria-label="Footer"
          className="grid gap-8 tablet:grid-cols-[auto_auto] tablet:gap-[5vw]"
        >
          {footerGroups.map(({ title, items }) => (
            <div key={title}>
              <h2 className="mb-2 font-sans text-xs font-medium uppercase tracking-[.1em] text-mist">
                {title}
              </h2>
              {items.map(([label, href]) => (
                <Link
                  key={href}
                  href={href}
                  className="flex min-h-11 w-fit items-center text-[clamp(19px,1.5vw,28px)] leading-tight tracking-tight hover:underline underline-offset-4"
                >
                  {label}
                </Link>
              ))}
            </div>
          ))}
        </nav>
      </div>
      <div className="mt-12 flex flex-col items-center justify-between gap-4 text-center text-[14px] text-paper tablet:mt-6 desktop:flex-row desktop:gap-8">
        <nav
          aria-label="Service locations"
          className="flex flex-wrap justify-center gap-x-5 tablet:gap-x-7"
        >
          {cities.map((city) => (
            <Link
              key={city}
              href={"/properties?city=" + city}
              prefetch={false}
              className="inline-flex min-h-11 items-center hover:underline underline-offset-4"
            >
              {city}
            </Link>
          ))}
        </nav>
        <div className="flex flex-wrap justify-center gap-x-5 gap-y-1">
          <span>{agency.email}</span>
          <span>{agency.phone}</span>
        </div>
      </div>
      <div className="mt-6 flex flex-col items-center justify-between gap-1 border-t border-mist/25 pt-4 text-center text-[13px] text-mist tablet:mt-3 tablet:flex-row tablet:gap-6 tablet:pt-1 tablet:text-left">
        {/* <small className="max-w-[44ch] tablet:max-w-none">
          CodeCrest Studio demonstration · Listings, photos, contacts and
          business details are illustrative. Data stays in this browser.
        </small> */}
        <Link
          href="/admin"
          prefetch={false}
          className="inline-flex min-h-11 shrink-0 items-center hover:text-paper"
        >
          Open demo CRM ↗
        </Link>
      </div>
      <svg
        aria-hidden="true"
        viewBox="0 0 1000 162"
        className="mt-7 block w-full fill-mist/25 font-serif tablet:mt-4"
      >
        <text
          x="-4"
          y="170"
          fontSize="238"
          textLength="1008"
          lengthAdjust="spacingAndGlyphs"
        >
          LANDMARK
        </text>
      </svg>
    </footer>
  );
}

function DealLinks({
  render,
}: {
  render: (deal: string | null) => React.ReactNode;
}) {
  return render(useSearchParams().get("deal"));
}
