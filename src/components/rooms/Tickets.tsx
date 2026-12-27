import { ArrowUpRight } from "lucide-react";
import { wedding } from "@/config/wedding";
import { planLink } from "@/lib/calendar";

const line = { fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
/** Small engravings for the stub of each ticket. */
const ENGRAVING: Record<string, React.ReactNode> = {
  driving: <><path d="M8 74C26 70 34 62 30 52S44 38 50 34" /><path d="M58 74C62 62 56 56 54 50S58 38 56 34" /><path d="M36 70l4-6M43 57l2-5M49 45l1-4" /><path d="M34 34H72M40 34V25H66V34M42 25C42 15 49 14 53 6C57 14 64 15 64 25M48 34V30a5 5 0 0 1 10 0V34M53 6V2" /><path d="M8 34h12M14 34V28c0-5-6-5-6 0" /></>,
  transit: <><path d="M20 58V24C20 12 28 8 40 8S60 12 60 24V58C60 62 57 64 54 64H26C23 64 20 62 20 58Z" /><path d="M26 22H54V38H26ZM40 22V38M34 14H46M20 46H60" /><circle cx="29" cy="54" r="3" /><circle cx="51" cy="54" r="3" /><path d="M28 64L18 76M52 64L62 76M23 71H57" /></>,
  stay: <><circle cx="26" cy="26" r="15" /><path d="M26 17C20 23 20 28 26 35C32 28 32 23 26 17Z" /><path d="M37 37L64 64M54 54L61 47M60 60L68 52" /><path d="M16 38C8 46 12 54 8 60M8 60l-3 12h9l-3-12" /></>,
  note: <><path d="M14 14H66V56H36L24 68V56H14Z" /><path d="M24 26H56M24 35H56M24 44H44" /></>,
};
function Stub({ of }: { of: string }) { return <span className="ticket-stub" aria-hidden><svg viewBox="0 0 80 80" {...line}>{ENGRAVING[of]}</svg></span>; }

/** The three ways to plan the trip, as tickets. Parking and pickup join them once they are set in wedding.ts. */
export function Tickets() {
  const extra = [["Parking", wedding.parking], ["Pickup", wedding.pickup]].filter((x): x is [string, string] => !!x[1]);
  return (
    <ul role="list" className="tickets">
      {wedding.travel.map((t) => (
        <li key={t.id} className={`ticket ticket-${t.mode}`}><a href={planLink(t.mode)} target="_blank" rel="noopener noreferrer">
          <Stub of={t.mode} />
          <span className="ticket-body"><b>{t.title}</b><span>{t.text}</span><em>{t.link}<ArrowUpRight size={18} aria-hidden /></em></span>
        </a></li>
      ))}
      {extra.map(([title, text]) => <li key={title} className="ticket"><div><Stub of="note" /><span className="ticket-body"><b>{title}</b><span>{text}</span></span></div></li>)}
    </ul>
  );
}
