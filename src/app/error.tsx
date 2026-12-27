"use client";
import { useEffect } from "react";
import { wedding } from "@/config/wedding";
import { mapsDirections } from "@/lib/calendar";

/** If anything on the page ever breaks, a guest still gets the invitation: who, when, where and the way there. */
export default function Broken({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => { console.error(error); document.documentElement.classList.remove("locked"); }, [error]);
  const { couple, venue, dateLabel } = wedding;
  return (
    <main id="main" className="broken">
      <p lang="hi">॥ श्री गणेशाय नमः ॥</p>
      <h1>{couple.groom.name} &amp; {couple.bride.name}</h1>
      <p><b>{dateLabel}</b><br />{venue.name}<br />{venue.address}</p>
      <p>Something on this page did not open. The invitation still stands.</p>
      <p className="broken-ways"><button type="button" onClick={() => retry()}>Open it again</button><a href={mapsDirections}>Get directions</a></p>
    </main>
  );
}
