"use client";
import { useEffect, useState } from "react";
import { wedding } from "@/config/wedding";

const target = Date.parse(wedding.date);
/** Days, hours, minutes and seconds on four small pennants. It hangs over a painting, so it carries its own dark cloth. */
export function PalaceCountdown() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const first = setTimeout(() => setNow(Date.now()), 0), id = setInterval(() => setNow(Date.now()), 1000);
    return () => { clearTimeout(first); clearInterval(id); };
  }, []);
  const left = now === null ? null : target - now;
  if (left !== null && left <= 0) return <p className="countdown-done">{left > -864e5 ? "Today is the day!" : "We are married. Thank you for celebrating with us."}</p>;
  const s = left === null ? null : Math.floor(left / 1000);
  const cells: [string, number | null][] = [["Days", s === null ? null : Math.floor(s / 86400)], ["Hours", s === null ? null : Math.floor(s / 3600) % 24], ["Minutes", s === null ? null : Math.floor(s / 60) % 60], ["Seconds", s === null ? null : s % 60]];
  return (
    <dl className="countdown" role="timer" aria-label={`Countdown to ${wedding.dateLabel}`}>
      {cells.map(([label, v]) => { const n = v === null ? "··" : String(v).padStart(2, "0"); return <div key={label}><dt>{label}</dt><dd><span key={n}>{n}</span></dd></div>; })}
    </dl>
  );
}
