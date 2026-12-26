/** The oil lamps along the palace steps: how far each stands from the middle of the gate. */
const LAMPS = [84, 118, 152, 200, 260, 330];

/**
 * A front view of the imagined palace in fine gold line: a domed gate, two wings of cusped arches
 * and a pavilion at each end. Decorative: not a picture of either venue.
 * The drawing is a file of its own; only the lamps that flicker are part of the page.
 */
export const PalaceLine = ({ className = "" }: { className?: string }) => (
  <span className={`pline ${className}`} aria-hidden>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src="/assets/ui/palace-line.svg" alt="" width={1440} height={306} loading="lazy" decoding="async" draggable={false} />
    <svg viewBox="0 0 1440 306" preserveAspectRatio="xMidYMax slice" fill="#ffd98a">
      {[-1, 1].flatMap((s) => LAMPS.map((d, i) => <path key={s * d} className="pl-lamp" style={{ animationDelay: `${((i * 7 + (s > 0 ? 3 : 0)) % 5) * -0.9}s` }} transform={`translate(${720 + s * d} 298)`} d="M0-9C2.6-6 2.6-3.5 0-2.5-2.6-3.5-2.6-6 0-9ZM-4.5-1.8H4.5L2.5 1H-2.5Z" />))}
    </svg>
  </span>
);
