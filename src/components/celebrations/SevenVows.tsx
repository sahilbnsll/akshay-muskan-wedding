"use client";
import { useRef } from "react";
import { X } from "lucide-react";
import { wedding } from "@/config/wedding";
import { firstLead, leaderOf, vows } from "@/config/weddingEvents";
import { stage } from "@/lib/motion";

const her = wedding.couple.bride.name, him = wedding.couple.groom.name, nameOf = (w: "bride" | "groom") => (w === "bride" ? her : him);

/** All seven pheras to read in peace, for guests who would rather not walk every one of them. */
export function SevenVows() {
  const dialog = useRef<HTMLDialogElement>(null), parts = [vows.slice(0, firstLead.rounds), vows.slice(firstLead.rounds)];
  return (
    <>
      <button type="button" className="textlink" onClick={() => { dialog.current?.showModal(); stage.lenis?.stop(); }} aria-label="Read the seven vows">Seven vows</button>
      <dialog ref={dialog} className="vows" aria-labelledby="vows-title" data-lenis-prevent onClose={() => stage.lenis?.start()} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        <div className="vows-in">
          <button type="button" className="vows-x" onClick={() => dialog.current?.close()} aria-label="Close"><X size={22} aria-hidden /></button>
          <p className="vows-hi" lang="hi">सात फेरे</p>
          <h2 id="vows-title">Seven pheras, seven vows</h2>
          <p>His patka and her chunni are tied together first: the gathbandhan. Then they walk clockwise, with the sacred fire on their right.</p>
          {parts.map((part, i) => { const from = i ? firstLead.rounds : 0; return (
            <section key={i}><h3>{`${nameOf(leaderOf(from + 1))} leads the ${i ? "last" : "first"} ${part.length === 3 ? "three" : "four"}`}</h3>
              <ol start={from + 1}>{part.map((v, k) => <li key={v.name}><i aria-hidden>{from + k + 1}</i><b>{v.name}</b> <em>{v.theme}</em><span>{v.vow}</span></li>)}</ol></section>); })}
          <p>{`Before the pheras ${her} sits at ${him}'s right. After the seventh she sits at his left, as his Vamangi.`}</p>
        </div>
      </dialog>
    </>
  );
}
