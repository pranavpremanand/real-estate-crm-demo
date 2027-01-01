const buttonBase =
  "ui-button rounded-lg inline-flex flex-row flex-nowrap items-center justify-center whitespace-nowrap min-w-11 max-w-full font-[600] text-[14px] [&_svg]:shrink-0 [&_svg]:transition-transform [&_svg]:duration-150 hover:[&_svg]:translate-x-0.25 hover:[&_svg]:-translate-y-0.25 active:scale-[.98] gap-2 border transition-[background-color,border-color,color,transform,box-shadow] duration-150";
export const buttonClass =
  buttonBase +
  " min-h-11 px-4 border-transparent bg-ink text-white shadow-[0_2px_8px_#31385118] hover:bg-[#252b40] hover:text-white disabled:cursor-not-allowed disabled:opacity-50";
export const outlineClass =
  buttonBase +
  " min-h-11 px-4 border-ink/25 bg-white/70 text-ink hover:border-ink/50 hover:bg-paper disabled:cursor-not-allowed disabled:opacity-50";
export const ghostClass =
  buttonBase +
  " min-h-11 px-3 border-transparent bg-transparent text-ink hover:border-ink/10 hover:bg-ink/5";
export const destructiveClass =
  buttonBase +
  " min-h-11 px-4 border-transparent bg-[#9b3d32] text-white hover:bg-[#7f3028] disabled:cursor-not-allowed disabled:opacity-50";
export const heroButton =
  buttonBase +
  " border-transparent bg-paper text-ink min-h-[50px] px-[3vw] xs:px-[22px] desktop:min-h-14 gap-[5px]! desktop:gap-3.5! text-[clamp(12px,3.35vw,15px)]!";
export const linkClass =
  "ui-button inline-flex flex-row flex-nowrap items-center justify-center whitespace-nowrap min-w-11 max-w-full font-[550] text-[14px] [&_svg]:shrink-0 [&_svg]:transition-transform [&_svg]:duration-[240ms] hover:[&_svg]:translate-x-0.5 hover:[&_svg]:-translate-y-0.5 gap-2 min-h-10 rounded-none border-b px-0 pb-0.5";
