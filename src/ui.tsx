"use client";
import { Dropdown, DropdownHost } from "./dropdown";
import { buttonClass } from "./controls";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, X, Phone, MessageCircle, Mail } from "lucide-react";
import { type Photo, type Lead } from "./data";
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
// WhatsApp mark from Simple Icons, https://github.com/simple-icons/simple-icons/blob/develop/icons/whatsapp.svg
export function Actions({
  lead,
  extra,
  phone,
  email,
}: {
  lead?: Lead;
  extra?: ReactNode;
  phone?: string;
  email?: string;
}) {
  const [mode, set] = useState("");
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
          ) : lead ? (
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              fill="currentColor"
              width="17"
              height="17"
            >
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
            </svg>
          ) : (
            <MessageCircle />
          )}
          {!lead && m}
        </button>
      ))}
      {extra}
      {mode && (
        <Modal title={mode + " preview"} close={() => set("")}>
          <h3>{lead?.name || "Landmark • Kerala"}</h3>
          <p>
            {mode === "Email"
              ? lead?.email || email || "No email provided"
              : lead?.phone || phone || "+91 98765 43210"}
          </p>
          {mode !== "Call" && (
            <textarea
              aria-label="Message preview"
              defaultValue={
                lead
                  ? "Hello " +
                    lead.name +
                    ", can we discuss " +
                    lead.interest +
                    " today?"
                  : "Hello Landmark, I would like to discuss " +
                    location.pathname
              }
            />
          )}
          <p>Demo only. No call or message will be sent.</p>
        </Modal>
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
