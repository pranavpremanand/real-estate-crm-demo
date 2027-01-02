"use client";
import { Dropdown, DropdownHost } from "./dropdown";
import { buttonClass } from "./controls";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, X, Phone, Mail } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { contactNumber, chatLink, useAgency } from "./catalogue";
import { save, log, type Photo, type Lead } from "./data";
import credits from "./photos.json";
export function LandmarkMark({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="36"
      height="40"
      viewBox="0 0 36 40"
      stroke="currentColor"
      strokeWidth="1.6"
      fill="none"
      aria-hidden
    >
      <path d="M2 36V14L16 5v31M7 36V17l4-3v22M21 36V2l13 9v25M26 36V12l3 2v22M0 36h36" />
    </svg>
  );
}
export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      aria-label="Landmark"
      className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 max-desktop:group-data-compact/header:gap-0 transition-[gap] duration-300 font-serif text-[34px] leading-none tracking-tight desktop:text-[40px] [&_svg]:w-[29px] desktop:[&_svg]:w-9"
      href="/"
    >
      <LandmarkMark />
      <span
        className={
          compact
            ? "hidden"
            : "max-w-40 max-desktop:group-data-compact/header:max-w-0 max-desktop:group-data-compact/header:opacity-0 overflow-clip py-1 whitespace-nowrap transition-[max-width,opacity] duration-300"
        }
      >
        Landmark
      </span>
    </Link>
  );
}
export function DragScroll({
  children,
  className = "",
  desktopOnly = false,
}: {
  children: ReactNode;
  className?: string;
  desktopOnly?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null),
    drag = useRef({
      pointerId: -1,
      startX: 0,
      startScroll: 0,
      moved: false,
    }),
    [overflowing, setOverflowing] = useState(false),
    [dragging, setDragging] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () =>
      setOverflowing(
        getComputedStyle(el).overflowX !== "visible" &&
          el.scrollWidth > el.clientWidth + 1,
      );
    const resize = new ResizeObserver(update);
    resize.observe(el);
    Array.from(el.children).forEach((child) => resize.observe(child));
    const mutations = new MutationObserver(update);
    mutations.observe(el, { childList: true, subtree: true });
    update();
    return () => {
      resize.disconnect();
      mutations.disconnect();
    };
  }, [children]);

  function start(e: React.PointerEvent<HTMLDivElement>) {
    const el = e.currentTarget;
    if (
      e.pointerType !== "mouse" ||
      e.button !== 0 ||
      getComputedStyle(el).overflowX === "visible" ||
      el.scrollWidth <= el.clientWidth + 1 ||
      (e.target instanceof Element &&
        e.target.closest("a,button,input,textarea,select,[role=combobox]"))
    )
      return;
    drag.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startScroll: el.scrollLeft,
      moved: false,
    };
    el.setPointerCapture(e.pointerId);
  }

  function move(e: React.PointerEvent<HTMLDivElement>) {
    const state = drag.current;
    if (state.pointerId !== e.pointerId) return;
    const delta = e.clientX - state.startX;
    if (!state.moved && Math.abs(delta) > 4) {
      state.moved = true;
      setDragging(true);
    }
    if (state.moved) {
      e.preventDefault();
      e.currentTarget.scrollLeft = state.startScroll - delta;
    }
  }

  function end(e: React.PointerEvent<HTMLDivElement>) {
    const state = drag.current;
    if (state.pointerId !== e.pointerId) return;
    state.pointerId = -1;
    setDragging(false);
    if (state.moved) requestAnimationFrame(() => (state.moved = false));
  }

  return (
    <div
      ref={ref}
      className={`${className} ${desktopOnly ? "sidebar:overflow-x-auto sidebar:overscroll-x-contain" : "overflow-x-auto overscroll-x-contain"} ${overflowing ? "sidebar:cursor-grab" : ""} data-dragging:cursor-grabbing data-dragging:select-none`}
      data-dragging={dragging || undefined}
      role={overflowing ? "region" : undefined}
      tabIndex={overflowing ? 0 : undefined}
      aria-label={overflowing ? "Horizontally scrollable content" : undefined}
      title={overflowing ? "Drag or scroll horizontally" : undefined}
      style={{ touchAction: "pan-x pan-y", WebkitOverflowScrolling: "touch" }}
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={end}
      onLostPointerCapture={end}
      onClickCapture={(e) => {
        if (drag.current.moved) {
          e.preventDefault();
          e.stopPropagation();
          drag.current.moved = false;
        }
      }}
    >
      {children}
    </div>
  );
}
export function Pic({
  id,
  hero = false,
  alt = "",
  big = false,
  gridSizes,
}: {
  id: Photo;
  hero?: boolean;
  alt?: string;
  big?: boolean;
  gridSizes?: string;
}) {
  if (id == null || id === "") return null;
  const description = credits.find((c) => c.id === id)?.description || alt;
  if (gridSizes && typeof id === "number") {
    return (
      <Image
        fill
        src={"/photos/" + id + "s.webp"}
        alt={description}
        sizes={gridSizes}
        className="object-cover"
        loading="lazy"
        decoding="async"
      />
    );
  }
  return (
    <img
      decoding="async"
      src={
        typeof id === "number"
          ? "/photos/" + id + (big || hero ? "" : "s") + ".webp"
          : id
      }
      srcSet={
        typeof id === "number" && (big || hero)
          ? "/photos/" + id + "s.webp 760w, /photos/" + id + ".webp 1920w"
          : undefined
      }
      sizes="100vw"
      alt={description}
      loading={hero ? "eager" : "lazy"}
      fetchPriority={hero ? "high" : "auto"}
    />
  );
}
export function Go({
  to,
  children,
  className = buttonClass,
  arrow = true,
}: {
  to: string;
  children: ReactNode;
  className?: string;
  arrow?: boolean;
}) {
  return (
    <Link className={"ui-button " + className} href={to}>
      {children}
      {arrow && <ArrowUpRight size={18} />}
    </Link>
  );
}
export function Modal({
  title,
  close,
  children,
  wide = false,
  compact = false,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
  wide?: boolean;
  compact?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  function dismiss() {
    const d = ref.current!;
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) return close();
    d.animate(
      [
        { opacity: 1, transform: "translateY(0)" },
        { opacity: 0, transform: "translateY(10px)" },
      ],
      { duration: 135, easing: "ease-out" },
    ).finished.then(close);
  }
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={
        "max-w-full max-h-[92dvh] bg-paper text-ink overflow-y-auto overscroll-contain animate-[enter_.23s] backdrop:bg-[#15192e88] " +
        (compact
          ? "w-[calc(100%-24px)] max-w-[410px]! m-auto rounded-xl [&>div]:p-4! sm:[&>div]:p-6! [&>div>div:first-child]:mb-3!"
          : wide
            ? "w-[96vw] m-auto [&_img]:object-contain [&_img]:max-h-[62dvh]"
            : "w-[calc(100%-24px)] max-w-[680px]! mx-auto my-auto rounded-xl xs:w-[min(680px,calc(100%-32px))]")
      }
      data-lenis-prevent
      aria-label={title}
      onCancel={(e) => {
        e.stopPropagation();
        e.preventDefault();
        dismiss();
      }}
      onClick={(e) => {
        if (e.target === ref.current) dismiss();
      }}
    >
      <div className="px-5 pt-6 pb-[calc(28px+env(safe-area-inset-bottom))] xs:p-8 [&>div:first-child]:mb-6 [&>div:first-child]:flex-nowrap [&_h2]:text-[34px] [&_h2]:m-0">
        <div className="flex flex-wrap items-center gap-3 justify-between">
          <h2>{title}</h2>
          <button type="button" aria-label="Close" onClick={dismiss}>
            <X />
          </button>
        </div>
        <DropdownHost.Provider value={ref}>{children}</DropdownHost.Provider>
      </div>
    </dialog>
  );
}
function DemoEmail({
  lead,
  message,
  close,
}: {
  lead: Lead;
  message?: string;
  close: () => void;
}) {
  const [state, set] = useState("idle");
  const agency = useAgency();
  return (
    <Modal title="Demo Email" close={close}>
      {state === "done" ? (
        <div role="status">
          <p>Email simulated and saved to activity. No email was delivered.</p>
          <button className={buttonClass} onClick={close}>
            Done
          </button>
        </div>
      ) : (
        <form
          className="grid gap-4"
          onSubmit={async (e) => {
            e.preventDefault();
            const v = formData(e.currentTarget);
            if (!v.message.trim()) {
              set("blank");
              return;
            }
            set("sending");
            await new Promise((resolve) => setTimeout(resolve, 400));
            const ok = save((d) => {
              const target = d.leads.find((x) => x.id === lead.id);
              if (target)
                log(
                  target,
                  "Demo email to " +
                    v.recipient +
                    " · " +
                    v.subject.trim() +
                    "\n" +
                    v.message.trim(),
                );
            });
            set(ok ? "done" : "error");
          }}
        >
          <small>Simulation only. Nothing will be delivered.</small>
          <Field
            label="Recipient"
            name="recipient"
            type="email"
            required
            value={lead.email}
          />
          <Field
            label="Subject"
            name="subject"
            required
            value={message ? "Property details from " + agency.agency : ""}
          />
          <Field
            label="Message"
            name="message"
            type="area"
            required
            value={message}
          />
          {state === "blank" && <small role="alert">Enter a message.</small>}
          {state === "error" && (
            <small role="alert">
              Could not save email activity. Free some browser storage and
              retry.
            </small>
          )}
          <div className="flex gap-3">
            <button
              className={buttonClass}
              disabled={state === "sending"}
              aria-busy={state === "sending"}
            >
              {state === "sending" ? "Simulating…" : "Send Email"}
            </button>
            <button
              type="button"
              disabled={state === "sending"}
              onClick={close}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
export function Actions({
  lead,
  extra,
  phone,
  email,
  message,
}: {
  lead?: Lead;
  extra?: ReactNode;
  phone?: string;
  email?: string;
  message?: string;
}) {
  const [mode, set] = useState("");
  const agency = useAgency();
  const number = lead?.phone || phone || "+91 98765 43210";
  const preset =
    message ||
    (lead
      ? "Hello " + lead.name + ", can we discuss " + lead.interest + " today?"
      : "Hello Landmark, I would like to discuss a property.");
  return (
    <div
      className={
        lead
          ? "flex w-fit items-center gap-1.5"
          : "flex flex-wrap items-center gap-3 [&_svg]:w-[18px]"
      }
    >
      {["Call", "WhatsApp", ...(lead ? ["Email"] : [])].map((m, i) => (
        <button
          type="button"
          key={m}
          onClick={() => set(m)}
          aria-label={lead ? m + " " + lead.name : undefined}
          title={lead ? m : undefined}
          disabled={lead ? !(i === 2 ? lead.email : lead.phone) : false}
          className={
            lead
              ? "size-11 sm:pointer-fine:size-8 sm:pointer-fine:min-h-8 sm:pointer-fine:min-w-8 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed hover:brightness-95 " +
                [
                  "bg-[#e4effe] text-[#1558ac]",
                  "bg-[#dcf6e8] text-[#0a7640]",
                  "bg-[#f1eafd] text-[#6942a1]",
                ][i]
              : ""
          }
        >
          {i === 0 ? (
            <Phone size={lead ? 17 : 24} />
          ) : i === 2 ? (
            <Mail size={17} />
          ) : (
            <FaWhatsapp size={lead ? 17 : 24} aria-hidden />
          )}
          {!lead && m}
        </button>
      ))}
      {extra}
      {mode === "Email" && lead ? (
        <DemoEmail lead={lead} message={message} close={() => set("")} />
      ) : (
        mode && (
          <Modal title={mode + " preview"} close={() => set("")}>
            <h3>{lead?.name || agency.agency}</h3>
            <p>{number}</p>
            {mode === "WhatsApp" && (
              <p className="whitespace-pre-line wrap-anywhere">{preset}</p>
            )}
            <small className="mb-4">
              Demo preview. No call or message has been sent. Use fictional
              contacts only.
            </small>
            <a
              className={buttonClass}
              href={
                mode === "Call"
                  ? "tel:+" + contactNumber(number)
                  : chatLink(number, preset)
              }
              target="_blank"
              rel="noopener noreferrer"
            >
              {mode === "Call" ? "Open dialler" : "Open WhatsApp"}
            </a>
          </Modal>
        )
      )}
    </div>
  );
}
export function Field({
  label,
  name,
  options,
  value,
  required = false,
  type = "text",
  hint = "",
  min,
  change,
}: {
  label: string;
  name: string;
  options?: string[];
  value?: string | number;
  required?: boolean;
  type?: string;
  hint?: string;
  min?: string | number;
  change?: (v: string) => void;
}) {
  const [error, report] = useState("");
  if (options)
    return (
      <Dropdown
        variant="field"
        label={label}
        name={name}
        options={options}
        required={required}
        defaultValue={value === undefined ? undefined : String(value)}
        onChange={change}
      />
    );
  const props = {
    name,
    required,
    defaultValue: value,
    "aria-invalid": !!error,
    onInvalid: (e: { currentTarget: { validationMessage: string } }) =>
      report(e.currentTarget.validationMessage),
    onChange: (e: { target: { value: string } }) => {
      report("");
      change?.(e.target.value);
    },
  };
  return (
    <label className="grid gap-[6px] text-[13px] font-semibold text-ink [&_input]:min-h-11 [&_input]:rounded-lg [&_input]:border-ink/20 [&_input]:bg-white [&_input]:px-3 [&_textarea]:rounded-lg [&_textarea]:border-ink/20 [&_textarea]:bg-white [&_textarea]:px-3 [&_input:focus]:border-ink [&_textarea:focus]:border-ink [&_[aria-invalid=true]]:border-[#872d1f]">
      {label}
      {required ? " *" : ""}
      {type === "area" ? (
        <textarea {...props} />
      ) : (
        <input
          {...props}
          placeholder={hint}
          type={type}
          min={min ?? (type === "number" ? 0 : undefined)}
          step={type === "number" && name === "land" ? "any" : undefined}
          pattern={
            type === "tel"
              ? "(?=(?:[^0-9]*[0-9]){7})[+0-9 ]{7,19}"
              : type === "text" && required
                ? ".*\\S.*"
                : undefined
          }
          title={
            type === "tel"
              ? "Enter 7 to 19 characters using digits, spaces and +"
              : undefined
          }
        />
      )}
      {error && <small role="alert">{error}</small>}
    </label>
  );
}
export function Upload({
  photos,
  update,
}: {
  photos: Photo[];
  update: (p: Photo[]) => void;
}) {
  const [busy, set] = useState(false);
  return (
    <div>
      <label>
        Photos · up to 5
        <input
          type="file"
          multiple
          accept="image/*"
          disabled={busy}
          onChange={async (e) => {
            let files = Array.from(e.target.files || []);
            e.target.value = "";
            set(true);
            try {
              const items = await Promise.all(
                files.slice(0, 5 - photos.length).map(async (f) => {
                  const im = await createImageBitmap(f),
                    c = document.createElement("canvas"),
                    s = Math.min(1, 1100 / Math.max(im.width, im.height));
                  c.width = im.width * s;
                  c.height = im.height * s;
                  c.getContext("2d")!.drawImage(im, 0, 0, c.width, c.height);
                  im.close();
                  return c.toDataURL("image/webp", 0.74);
                }),
              );
              update([...photos, ...items]);
            } catch {
              alert("Choose a supported photo such as JPEG or PNG.");
            } finally {
              set(false);
            }
          }}
        />
      </label>
      {busy && (
        <input
          required
          aria-label="Processing images"
          placeholder="Processing images…"
        />
      )}
      <div className="flex flex-wrap items-center gap-3">
        {photos.map((id, i) => (
          <button
            type="button"
            key={i}
            aria-label={"Remove photo " + (i + 1)}
            onClick={() => update(photos.filter((_, j) => i !== j))}
          >
            <Pic id={id} alt="Uploaded property" />
            <X />
          </button>
        ))}
      </div>
    </div>
  );
}
export const formData = (f: HTMLFormElement) =>
  Object.fromEntries(new FormData(f)) as Record<string, string>;
