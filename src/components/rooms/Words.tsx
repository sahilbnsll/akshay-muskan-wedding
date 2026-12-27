"use client";
import { say, useLang } from "@/lib/speak";
/** A sentence, one span for each word, so that they can light up one after another. Said in the language of the page as a whole, not word by word. */
export function Words({ children }: { children: string }) { const hi = useLang() === "hi" ? say(children) : null; return <span translate="no">{(hi ?? children).split(" ").map((w, i) => <span key={i}>{i > 0 && " "}<span className="w">{w}</span></span>)}</span>; }
