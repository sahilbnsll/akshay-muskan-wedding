"use client";
import { useEffect, useState } from "react";
import { wedding } from "@/config/wedding";

const target = Date.parse(wedding.date);
export function Countdown() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const first = setTimeout(() => setNow(Date.now()), 0);
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => { clearTimeout(first); clearInterval(id); };
  }, []);
  const left = now === null ? null : target - now;
  if (left !== null && left <= 0)
    return <p className="countdown-done">{left > -864e5 ? "Today is the day!" : "We are married. Thank you for celebrating with us."}</p>;
  const s = left === null ? null : Math.floor(left / 1000);
  const cells: [string, number | null][] = [
    ["Days", s && Math.floor(s / 86400)], ["Hours", s === null ? null : Math.floor(s / 3600) % 24],
    ["Minutes", s === null ? null : Math.floor(s / 60) % 60], ["Seconds", s === null ? null : s % 60],
  ];
  return (
    <dl className="countdown" role="timer" aria-label={`Countdown to ${wedding.dateLabel}`}>
      {cells.map(([label, v]) => (
        <div key={label}><dt>{label}</dt><dd>{v === null ? "··" : String(v).padStart(2, "0")}</dd></div>
      ))}
    </dl>
  );
}
