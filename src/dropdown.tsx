"use client";

import { Select } from "@base-ui/react/select";
import { Check, ChevronDown, ListFilter } from "lucide-react";
import { createContext, useContext, type RefObject } from "react";

// Native dialogs make the rest of the document inert, including body portals.
export const OfficeMode = createContext(false);
export const DropdownHost =
  createContext<RefObject<HTMLDialogElement | null> | null>(null);

type Option = string | { value: string; label: string };
type Props = {
  label: string;
  options: Option[];
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  required?: boolean;
  disabled?: boolean;
  variant?: "field" | "finder" | "toolbar";
};

export function Dropdown({
  label,
  options,
  name,
  value,
  defaultValue,
  onChange,
  required,
  disabled,
  variant = "toolbar",
}: Props) {
  const office = useContext(OfficeMode);
  const host = useContext(DropdownHost);
  const items = options.map((o) =>
    typeof o === "string" ? { label: o, value: o } : o,
  );
  const initial = items.find((item) => item.value === defaultValue) ?? items[0];
  const finder = variant === "finder";

  const control = (
    <Select.Root<string>
      modal={false}
      name={name}
      items={items}
      disabled={disabled || !items.length}
      required={required}
      value={value}
      defaultValue={initial?.value}
      onValueChange={(next) => {
        if (next !== null) onChange?.(next);
      }}
    >
      <Select.Trigger
        aria-label={label}
        className={
          "group/pick min-w-0 w-full justify-between text-left text-ink disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink " +
          (finder
            ? "min-h-11 gap-1 bg-transparent p-0 font-semibold tablet:text-[16px]"
            : "min-h-11 rounded-lg border border-ink/20 bg-white px-3 py-2 font-medium shadow-[0_1px_2px_#31385108] hover:border-ink/40 aria-expanded:border-ink aria-expanded:ring-2 aria-expanded:ring-ink/10")
        }
      >
        <span className="min-w-0 flex-1">
          {finder && (
            <span className="block text-[12px] text-[#606475] font-medium tablet:text-[13px]">
              {label}
            </span>
          )}
          <Select.Value
            className={office ? "block whitespace-normal" : "block truncate"}
            placeholder={items.length ? undefined : "No options"}
          />
        </span>
        <Select.Icon className="text-ink/70 transition-transform duration-200 group-aria-expanded/pick:rotate-180">
          {office ? <ListFilter size={15} /> : <ChevronDown size={16} />}
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal container={host ?? undefined}>
        <Select.Positioner
          alignItemWithTrigger={false}
          align="start"
          sideOffset={6}
          collisionPadding={10}
          positionMethod="fixed"
          className="z-[80] outline-none"
        >
          <Select.Popup
            data-lenis-prevent
            className="w-[max(var(--anchor-width),13rem)] max-w-[var(--available-width)] origin-[var(--transform-origin)] overflow-hidden rounded-lg border border-ink/15 bg-paper text-ink shadow-[0_12px_32px_#19233b20] outline-none transition-[opacity,scale] duration-150 data-starting-style:opacity-0 data-ending-style:opacity-0 data-starting-style:scale-95 data-ending-style:scale-95"
          >
            <Select.List className="max-h-[min(19rem,var(--available-height))] overflow-y-auto overscroll-contain p-1.5">
              {items.map(({ value, label }) => (
                <Select.Item
                  key={value}
                  value={value}
                  className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-[14px] leading-snug outline-none select-none data-selected:bg-mist/50 data-selected:font-semibold data-highlighted:bg-ink! data-highlighted:text-paper"
                >
                  <Select.ItemText>{label}</Select.ItemText>
                  <Select.ItemIndicator>
                    <Check size={16} />
                  </Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );

  return variant === "field" ? (
    <div className="grid content-start gap-[5px] text-[14px] font-[550]">
      <span>
        {label}
        {required ? " *" : ""}
      </span>
      {control}
    </div>
  ) : (
    control
  );
}
