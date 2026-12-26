import type { ReactNode, SVGProps } from "react";

/**
 * The wedding's own icons: gold line drawings on one 32-unit grid with one 1.5 stroke.
 * They take the colour of the text around them. Use <WeddingIcon name="diya" /> or <DiyaIcon />.
 */
const f = (n: number) => +n.toFixed(2);
/** A ring of petals seen from above, as on a marigold. */
const petals = (n: number, r: number, bump: number, turn = 0) =>
  Array.from({ length: n }, (_, i) => { const at = (k: number) => { const a = ((k + turn) / n) * Math.PI * 2; return `${f(16 + r * Math.sin(a))} ${f(16 - r * Math.cos(a))}`; }; return `${i ? "" : `M${at(0)}`}A${bump} ${bump} 0 0 1 ${at(i + 1)}`; }).join("") + "Z";
const both = (d: string) => <><path d={d} /><path d={d} transform="matrix(-1 0 0 1 32 0)" /></>;
const dots = (...c: [number, number, number?][]) => c.map(([x, y, r = 0.95]) => <circle key={`${x},${y}`} cx={x} cy={y} r={r} fill="currentColor" stroke="none" />);

const DRAWN = {
  diya: <><path d="M16 3.6C19.9 8.4 20.3 11.2 19.2 13.5 18.5 15 17.3 15.9 16 15.9S13.5 15 12.8 13.5C11.7 11.2 12.1 8.4 16 3.6Z" /><path d="M3.7 18.2C9.5 21 22.5 21 28.3 18.2 26.5 24.8 22 27.4 16 27.4S5.5 24.8 3.7 18.2Z" /><path d="M16 15.9V20M9.2 22.9C11 24.6 13.3 23.9 16 23.9S21 24.6 22.8 22.9" />{dots([16, 11.9, 1.05])}</>,
  kalash: <><path d="M12.3 14.4C6.9 16.3 5.9 21 8.3 24.3 9.8 26.4 12.4 27.2 16 27.2S22.2 26.4 23.7 24.3C26.1 21 25.1 16.3 19.7 14.4" /><path d="M10.7 11.9H21.3C21.3 13.4 20.6 14.4 19.7 14.4H12.3C11.4 14.4 10.7 13.4 10.7 11.9ZM11.8 29.6H20.2M7.2 19.8C11.5 22 20.5 22 24.8 19.8" /><path d="M13.7 11.9C12.7 8.2 13.5 5.5 16 3 18.5 5.5 19.3 8.2 18.3 11.9" />{both("M12.4 9.3C10.8 6.9 8.7 5.7 6 5.7 6.5 8.9 8.2 11 10.7 11.9")}</>,
  lotus: <><path d="M16 5.2C20.3 10.6 20.6 17.2 16 24.2 11.4 17.2 11.7 10.6 16 5.2Z" />{both("M12.2 13.3C10.9 11.2 9.3 9.8 7.3 9 6.2 15.9 9.4 21.8 16 24.2")}{both("M6.9 14.3C5.4 14 4 14.2 2.7 14.9 4.3 21.3 9 24.7 16 24.2")}<path d="M8.5 28.3C11 27.2 13.5 27.2 16 28.3S21 29.4 23.5 28.3" /></>,
  marigold: <><path d={petals(12, 11.3, 3.45)} /><path d={petals(9, 6.9, 2.75, 0.5)} /><circle cx="16" cy="16" r="2.7" /></>,
  bell: <><circle cx="16" cy="4.7" r="1.9" /><path d="M16 6.6C11.6 6.9 10.9 10.5 10.6 14.3 10.3 18.5 9.2 20.8 6.5 23H25.5C22.8 20.8 21.7 18.5 21.4 14.3 21.1 10.5 20.4 6.9 16 6.6ZM10.8 12.5H21.2M10 17.7H22" /><path d="M13.9 23C13.9 24.6 14.7 25.6 16 25.6S18.1 24.6 18.1 23" /><circle cx="16" cy="27.5" r="1.9" /></>,
  paisley: <><path d="M23.3 3.5C25.5 6.4 21.3 8.6 23.9 13.2 28.1 20.7 22.8 28.5 15.2 28.5 9 28.5 5 24.1 5 18.7 5 10.2 15.6 11.6 23.3 3.5Z" /><path d="M20 11.5C22.7 18.2 20.5 24.4 15.3 24.4 11.7 24.4 9.3 21.9 9.3 18.9 9.3 14.3 15.5 14.6 20 11.5Z" /><path d="M15.2 21.7C13.5 20.3 13.5 18.4 15.9 16.8 17.4 18.7 17 20.7 15.2 21.7Z" /></>,
  hand: <><path d="M12.1 29.5V26.3C12.1 24.3 10.4 23.3 9 21.1L6 16.3C4.9 14.5 7 13 8.4 14.5L11.2 17.6V7.7C11.2 5.5 14 5.5 14 7.7V4.7C14 2.5 16.9 2.5 16.9 4.7V5.7C16.9 3.5 19.7 3.5 19.7 5.7V9.2C19.7 7.2 22.3 7.2 22.3 9.2V18.3C22.3 22.3 20.7 23.7 20.7 26.3V29.5" /><path d="M14 7.7V14.3M16.9 5.7V14.3M19.7 9.2V14.6M12.1 27H20.7" /><circle cx="16.9" cy="20" r="2.2" />{dots([16.9, 20, 0.7], [16.9, 16.6, 0.65], [16.9, 23.4, 0.65], [13.5, 20, 0.65], [20.2, 20, 0.65])}</>,
  haldi: <><path d="M4.3 16.8H27.7C27.7 23.3 23 26.9 16 26.9S4.3 23.3 4.3 16.8ZM11.7 29.5H20.3" /><path d="M7.3 16.8C8.8 12.5 11.8 9.9 16 9.9S23.2 12.5 24.7 16.8M12.3 14.3C13.2 13.3 14.2 12.8 15.4 12.7" /><path d="M6.4 21.5C9 20.2 10.2 23 12.8 21.9S16.6 20.2 19.2 21.9 23 22.7 25.6 21.5" />{dots([16, 6.3], [11.2, 7.2], [20.8, 7.2], [16, 2.9, 0.8], [7.6, 9.8, 0.8], [24.4, 9.8, 0.8])}</>,
  thali: <><path d="M10.9 16.9C6.3 17.5 3 19.1 3 21 3 23.5 8.8 25.4 16 25.4S29 23.5 29 21C29 19.1 25.7 17.5 21.1 16.9M3 21C3 25.7 8.8 28.4 16 28.4S29 25.7 29 21" /><path d="M10.9 16.9C13 18 19 18 21.1 16.9 20.7 20.4 18.9 21.9 16 21.9S11.3 20.4 10.9 16.9Z" /><path d="M16 5.3C19.1 9.1 19.3 11.2 18.5 12.9 17.9 14 17 14.6 16 14.6S14.1 14 13.5 12.9C12.7 11.2 12.9 9.1 16 5.3ZM16 14.6V17.6" />{dots([7.3, 20.9, 1.15], [24.7, 20.9, 1.15])}</>,
  fire: <><path d="M16.4 2.8C20.9 7 22.9 10.8 21.7 14.7 20.9 17.4 18.7 19.1 16 19.1S11.1 17.4 10.3 14.7C9.5 12 10.7 10 12.5 8.3 12.7 10 13.2 10.9 14.2 11.4 13.8 7.9 14.4 5.2 16.4 2.8Z" /><path d="M16.2 13C18.2 14.8 18.5 16.3 17.9 17.5 17.5 18.5 16.8 19.1 16 19.1S14.5 18.5 14.1 17.5C13.6 16.2 14.4 14.9 16.2 13Z" /><path d="M6 21.6H26L24.2 25.5H7.8ZM4.3 28.8H27.7M7.8 25.5V28.8M24.2 25.5V28.8" /></>,
  chandelier: <><path d="M16 2.5V19.5" /><circle cx="16" cy="7.3" r="1.7" />{both("M16 20.3C10.2 20.3 5.9 18.8 5.9 14.7M16 20.3C13.2 19.4 11.2 17.2 11.2 13.2M4 14.7H7.8M9.3 13.2H13.1")}{both("M5.9 9.1C7.2 10.9 7.1 12.5 5.9 12.5S4.6 10.9 5.9 9.1ZM11.2 7.6C12.5 9.4 12.4 11 11.2 11S9.9 9.4 11.2 7.6Z")}<path d="M13.3 20.3C13.3 23.3 14.2 24.8 16 24.8S18.7 23.3 18.7 20.3M16 24.8V26.5" />{dots([16, 28.2, 1.1], [8.5, 22.1], [23.5, 22.1])}</>,
  calendar: <><path d="M4.5 9.5C4.5 8.2 5.3 7.5 6.5 7.5H25.5C26.7 7.5 27.5 8.2 27.5 9.5V25.5C27.5 26.8 26.7 27.5 25.5 27.5H6.5C5.3 27.5 4.5 26.8 4.5 25.5ZM4.5 12.8H27.5M10.5 4.5V9.8M21.5 4.5V9.8" /><path d="M16 15.4C18.1 18 18.2 20.9 16 24 13.8 20.9 13.9 18 16 15.4Z" />{both("M13.9 19C12.9 18 11.8 17.5 10.5 17.4 10.7 21.3 12.5 23.6 16 24")}</>,
  pin: <><path d="M16 29.3C9.7 23 6.2 17.6 6.2 12.9 6.2 7.3 10.5 3.2 16 3.2S25.8 7.3 25.8 12.9C25.8 17.6 22.3 23 16 29.3Z" /><path d="M12.1 17.3V13.3C12.1 12.3 12.5 11.6 13.3 11.4 13.3 10.2 14 9.6 14.9 9.6 15 8.7 15.4 8 16 7.3 16.6 8 17 8.7 17.1 9.6 18 9.6 18.7 10.2 18.7 11.4 19.5 11.6 19.9 12.3 19.9 13.3V17.3Z" /></>,
  letter: <><path d="M3.5 9C3.5 8 4.2 7.3 5.2 7.3H26.8C27.8 7.3 28.5 8 28.5 9V23.8C28.5 24.8 27.8 25.5 26.8 25.5H5.2C4.2 25.5 3.5 24.8 3.5 23.8Z" /><path d="M4 8L13.6 15.6M28 8L18.4 15.6M4.2 25L12.7 18.6M27.8 25L19.3 18.6" /><circle cx="16" cy="17.2" r="3.3" />{dots([16, 17.2, 1.05])}</>,
  train: <><path d="M8 8C8 5.4 11 3.7 16 3.7S24 5.4 24 8V19.2C24 21.3 22.6 22.7 20.5 22.7H11.5C9.4 22.7 8 21.3 8 19.2ZM8 14.3H24M16 7.5V14.3M8 8.5C10 7.7 12.5 7.5 16 7.5S22 7.7 24 8.5" /><circle cx="12" cy="18.5" r="1.3" /><circle cx="20" cy="18.5" r="1.3" /><path d="M11.7 22.7L8 29M20.3 22.7L24 29M9.9 25.9H22.1" /></>,
  car: <><path d="M6.1 22.3H4.9C3.8 22.3 3.2 21.7 3.2 20.7V17.9C3.2 16.2 4.1 15.4 5.9 15.1L9.4 14.5 12.5 10C13 9.3 13.7 9 14.6 9H19.9C20.8 9 21.5 9.3 22.1 10L25.3 14.2C27.7 14.6 28.8 15.7 28.8 17.9V20.7C28.8 21.7 28.2 22.3 27.1 22.3H25.9M12.7 22.3H19.3" /><circle cx="9.4" cy="22.3" r="3.3" /><circle cx="22.6" cy="22.3" r="3.3" /><path d="M9.4 14.5H25.3M17 9V14.5M12.7 17.5C13.7 19 15.2 19 16 17.5 16.8 19 18.3 19 19.3 17.5" /></>,
  bed: <><path d="M5.7 16.3V10.3C5.7 8.9 6.7 8.2 8 8.2 8.3 6.7 9.6 6.1 11.3 6.2 12.3 4.9 14 4.9 16 3.4 18 4.9 19.7 4.9 20.7 6.2 22.4 6.1 23.7 6.7 24 8.2 25.3 8.2 26.3 8.9 26.3 10.3V16.3" /><path d="M3.7 25V20C3.7 17.5 5 16.3 7.3 16.3H24.7C27 16.3 28.3 17.5 28.3 20V25ZM3.7 21.2H28.3M6.3 25V28.3M25.7 25V28.3" /><path d="M8.5 16.3V14.7C8.5 13.5 9.2 12.8 10.4 12.8H13.3C14.5 12.8 15.2 13.5 15.2 14.7V16.3M16.8 16.3V14.7C16.8 13.5 17.5 12.8 18.7 12.8H21.6C22.8 12.8 23.5 13.5 23.5 14.7V16.3" /></>,
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof DRAWN;
export const ICON_NAMES = Object.keys(DRAWN) as IconName[];
type Props = Omit<SVGProps<SVGSVGElement>, "name"> & { size?: number };

/** Decorative by default. Give it an aria-label when it stands alone. */
export const WeddingIcon = ({ name, size = 28, className = "", ...rest }: Props & { name: IconName }) => (
  <svg viewBox="0 0 32 32" width={size} height={size} className={`wicon ${className}`} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden={rest["aria-label"] ? undefined : true} role={rest["aria-label"] ? "img" : undefined} {...rest}>{DRAWN[name]}</svg>
);
const named = (name: IconName) => { const I = (p: Props) => <WeddingIcon name={name} {...p} />; I.displayName = `${name}Icon`; return I; };
export const DiyaIcon = named("diya"), KalashIcon = named("kalash"), LotusIcon = named("lotus"), MarigoldIcon = named("marigold"), BellIcon = named("bell"), PaisleyIcon = named("paisley"), MehndiHandIcon = named("hand"), HaldiBowlIcon = named("haldi"), ThaliIcon = named("thali"), SacredFireIcon = named("fire"), ChandelierIcon = named("chandelier"), CalendarIcon = named("calendar"), MapPinIcon = named("pin"), LetterIcon = named("letter"), TrainIcon = named("train"), CarIcon = named("car"), BedIcon = named("bed");
