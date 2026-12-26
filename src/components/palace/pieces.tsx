import type { ComponentProps, ReactNode } from "react";
import { Flourish } from "../ornaments";

/* ───────── buttons ───────── */
type Look = "gold" | "maroon" | "line";
const cls = (look: Look, extra = "") => `rbtn rbtn-${look} ${extra}`;
/** The struck metal behind the words: a gilt rim, an enamel face, an engraved rule and the light that crosses it. */
const Plate = () => <span className="rbtn-plate" aria-hidden><i /></span>;

/** Buttons cut like the cartouches above a palace door. `busy` shows work under way and ignores further taps. */
export const PalaceButton = ({ look = "gold", busy = false, className, children, disabled, ...rest }: ComponentProps<"button"> & { look?: Look; busy?: boolean }) => (
  <button type="button" className={cls(look, className)} aria-busy={busy || undefined} disabled={disabled || busy} {...rest}><Plate />{children}</button>
);
/** A link to another place on this page. The stage carries the guest there. */
export const PalaceLink = ({ look = "gold", className, children, ...rest }: ComponentProps<"a"> & { look?: Look }) => <a className={cls(look, className)} {...rest}><Plate />{children}</a>;
/** A link that leaves the invitation and opens beside it. */
export const PalaceAnchor = ({ look = "gold", className, children, ...rest }: ComponentProps<"a"> & { look?: Look }) => <a className={cls(look, className)} target="_blank" rel="noopener noreferrer" {...rest}><Plate />{children}</a>;

/* ───────── cards ───────── */
export type CardTone = "ivory" | "maroon" | "emerald" | "night" | "rose";
/** An invitation panel with scooped corners, a double gold rule and a lotus in each corner. Ivory is laid paper, the rest are brocade. */
export const OrnamentalCard = ({ tone = "ivory", className = "", children, ...rest }: ComponentProps<"div"> & { tone?: CardTone }) => <div className={`ocard ocard-${tone} ${tone === "ivory" ? "" : "ocard-woven"} ${className}`} {...rest}>{children}</div>;

/* ───────── words ───────── */
export function Heading({ id, title, children, as: Tag = "h2", hindi }: { id?: string; title: ReactNode; children?: ReactNode; as?: "h1" | "h2"; hindi?: string }) {
  return (
    <header className="heading">
      {hindi && <p className="heading-hindi" lang="hi">{hindi}</p>}
      <Tag id={id}>{title}</Tag>
      <Flourish />
      {children && <div className="heading-text">{children}</div>}
    </header>
  );
}

/* ───────── things that hang on a wall ───────── */
/** A photograph (or anything else) inside a carved palace frame. */
export const PalaceGalleryFrame = ({ shape, children, className = "" }: { shape: "tall" | "wide" | "square"; children: ReactNode; className?: string }) => (
  <span className={`pframe pframe-${shape} ${className}`}><span className="pframe-in">{children}</span></span>
);

export const Lantern = ({ className = "" }: { className?: string }) => <span className={`lantern ${className}`} aria-hidden />;
export const Chandelier = ({ className = "" }: { className?: string }) => <span className={`chandelier ${className}`} aria-hidden />;
