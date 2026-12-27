import { useSyncExternalStore } from "react";
import { HINDI, NAMES } from "@/config/hindi";
/**
 * The page in two languages. The components are written in English; this reads what stands on the page and says it in Hindi, down to the
 * labels for screen readers, and keeps doing so while the page changes. What guests write themselves is never touched.
 */
export type Lang = "en" | "hi";
export const KEEP = "palace:lang";
let lang: Lang = "en"; const ears = new Set<() => void>();
const MONTHS: Record<string, string> = { January: "जनवरी", February: "फ़रवरी", March: "मार्च", April: "अप्रैल", May: "मई", June: "जून", July: "जुलाई", August: "अगस्त", September: "सितंबर", October: "अक्टूबर", November: "नवंबर", December: "दिसंबर", Jan: "जन.", Feb: "फ़र.", Mar: "मार्च", Apr: "अप्रैल", Jun: "जून", Jul: "जुल.", Aug: "अग.", Sep: "सित.", Oct: "अक्टू.", Nov: "नवं.", Dec: "दिसं." };
const WEEK: Record<string, string> = { Monday: "सोमवार", Tuesday: "मंगलवार", Wednesday: "बुधवार", Thursday: "गुरुवार", Friday: "शुक्रवार", Saturday: "शनिवार", Sunday: "रविवार" };
const months = Object.keys(MONTHS).join("|"), week = Object.keys(WEEK).join("|"), people = Object.keys(NAMES).sort((a, b) => b.length - a.length).join("|"), only = new RegExp(`^(?:(?:${people})(?:, and | and |, | & |,? |$))+$`);
/** Names and lists of names: "Lagan, Phere and Reception", "Pawan Bansal", "Krishna Resort, Bari". */
const names = (s: string) => (only.test(s) ? s.replace(new RegExp(people, "g"), (n) => NAMES[n]).replace(/,? and /g, " और ").replace(/ & /g, " एवं ") : null);
const some = (s: string) => say(s) ?? s;
/** Sentences with something in them that changes. */
const RULES: [RegExp, (m: RegExpMatchArray) => string][] = [
  [/^(Phera \d of 7 · .+ leads|Seven pheras complete)\. ([^.]+)\. (.+)$/, (m) => `${some(m[1])}। ${m[2].split(", ").map(some).join(", ")}। ${some(m[3])}`],
  [new RegExp(`^(\\d{1,2})(?: (${months}))( \\d{4})?$`), (m) => `${m[1]} ${MONTHS[m[2]]}${m[3] ?? ""}`], [new RegExp(`^(${months}) (\\d{4})$`), (m) => `${MONTHS[m[1]]} ${m[2]}`], [new RegExp(`^(${week})$`), (m) => WEEK[m[1]]], [new RegExp(`^(${week}),? (.+)$`), (m) => `${WEEK[m[1]]}, ${some(m[2])}`],
  [/^Most likely (.+)$/, (m) => `संभवतः ${some(m[1])}`], [/^Likely (.+)$/, (m) => `संभवतः ${some(m[1])}`], [/^(.+), and most likely (.+)$/, (m) => `${some(m[1])}, और संभवतः ${some(m[2])}`],
  [/^(\d{1,2}):(\d\d) (am|pm)(?: to (.+))?$/, (m) => { const h = +m[1] % 12, part = m[3] === "am" ? (h < 4 ? "रात" : "सुबह") : h < 4 ? "दोपहर" : h < 8 ? "शाम" : "रात"; return `${part} ${m[1]}:${m[2]}${m[4] ? ` से ${some(m[4])} तक` : " बजे"}`; }],
  [/^(.+) most likely too$/, (m) => `संभवतः ${some(m[1])} भी`], [/^and the (.+), its place to be announced$/, (m) => `और ${some(m[1])}, स्थान शीघ्र घोषित होगा`], [/^at (.+)$/, (m) => `${some(m[1])} में`], [/^At (.+?)(?:, (.+))?$/, (m) => `${some(m[1])} में${m[2] ? `, ${some(m[2])}` : ""}`], [/^Here at (.+)$/, (m) => `यहाँ, ${some(m[1])} में`],
  [/^(.+) are held here\.$/, (m) => `${some(m[1])} यहीं होंगे।`], [/^(.+), are at (.+)\.$/, (m) => `${some(m[1])}, ${some(m[2])} में होंगे।`], [/^Getting to (.+)$/, (m) => `${some(m[1])} कैसे पहुँचें`],
  [/^For the (.+), ask for (.+)\. On (.+), we are at (.+)\.$/, (m) => `${some(m[1])} के लिए ${some(m[2])} का रास्ता पूछिए। ${some(m[3])} को हम ${some(m[4])} में मिलेंगे।`], [/^For the (.+), ask for (.+)\.$/, (m) => `${some(m[1])} के लिए ${some(m[2])} का रास्ता पूछिए।`],
  [/^Phera (\d) of 7 · (.+) leads$/, (m) => `फेरा ${m[1]} / 7 · आगे ${some(m[2])}`], [/^Phera (\d) of 7$/, (m) => `फेरा ${m[1]} / 7`], [/^(.+) now sits at (.+)'s left\.$/, (m) => `${some(m[1])} अब ${some(m[2])} के बाईं ओर बैठती हैं।`],
  [/^(.+) leads the (first|last) (three|four)$/, (m) => `${m[2] === "first" ? "पहले" : "अंतिम"} ${m[3] === "three" ? "तीन" : "चार"} फेरों में आगे ${some(m[1])}`], [/^Before the pheras (.+) sits at (.+)'s right\. After the seventh she sits at his left, as his Vamangi\.$/, (m) => `फेरों से पहले ${some(m[1])}, ${some(m[2])} के दाईं ओर बैठती हैं। सातवें फेरे के बाद वे बाईं ओर बैठती हैं, उनकी वामांगी बनकर।`],
  [/^Did you find them\? (.+)’s mehendi hides an (.), and (.+)’s an (.)\.$/, (m) => `क्या आपको मिले? ${some(m[1])} की मेहंदी में ${m[2]} छिपा है, और ${some(m[3])} की मेहंदी में ${m[4]}।`],
  [/^Thank you, (.+)$/, (m) => `धन्यवाद, ${m[1]}`], [/^(\d+) characters? left$/, (m) => `${m[1]} अक्षर शेष`], [/^(?:Page (\d+) of (\d+), )?(\d+) wish(?:es)? so far$/, (m) => `${m[1] ? `पन्ना ${m[1]} / ${m[2]}, ` : ""}अब तक ${m[3]} ${m[3] === "1" ? "शुभकामना" : "शुभकामनाएँ"}`], [/^Page (\d+)$/, (m) => `पन्ना ${m[1]}`],
  [/^Open (.+) photo, (\d+) of (\d+)$/, (m) => `तस्वीर खोलें: ${some(m[1])}, ${m[2]} / ${m[3]}`], [/^(.+), animated$/, (m) => `${some(m[1])}, चलचित्र में`],
  [/^(.+) ([\d]+) of ([\d]+)$/, (m) => `${m[1] === "Photo" ? "तस्वीर" : "चित्र"} ${m[2]} / ${m[3]}`], [/^Open the painted portrait: (.+)$/, (m) => `चित्र खोलें: ${some(m[1])}`], [/^Painted portrait of (.+?)(?:, dressed for the (.+))?$/, (m) => `${some(m[1])} का चित्र${m[2] ? `, ${some(m[2])} की पोशाक में` : ""}`],
  [/^(.+), wearing (.+)$/, (m) => `${some(m[1])}, ${some(m[2])} में`], [/^(.+) is wearing (.+)\. (.+) is wearing (.+)\.$/, (m) => `${some(m[1])} ${some(m[2])} में हैं। ${some(m[3])} ${some(m[4])} में हैं।`], [/^(.+), illustrated in wedding clothes$/, (m) => `${some(m[1])}, विवाह की पोशाक में`], [/^A flight over the trees to (.+), across its lawn and under the lit entrance porch, up to the doors$/, (m) => `पेड़ों के ऊपर से ${some(m[1])} तक की उड़ान, लॉन पार करके, रोशन बरामदे से होते हुए द्वार तक`],
  [/^(.+): ask them to dance$/, (m) => `${some(m[1])}: नृत्य देखने के लिए छुएँ`], [/^(.+), back to the start$/, (m) => `${some(m[1])}, शुरुआत पर लौटें`], [/^Countdown to (.+)$/, (m) => `${some(m[1])} तक का समय`], [/^Google map: (.+)$/, (m) => `गूगल नक्शा: ${some(m[1])}`],
];
const known = new Map<string, string | null>();
/** The Hindi for a whole text, or null if there is none. */
export function say(s: string): string | null {
  let v = known.get(s); if (v !== undefined) return v; v = HINDI[s] ?? NAMES[s] ?? names(s); if (v == null && /^[a-z]/.test(s)) v = HINDI[s[0].toUpperCase() + s.slice(1)] ?? null;
  if (v == null) for (const [r, f] of RULES) { const m = s.match(r); if (m) { v = f(m); break; } }
  if (known.size > 3000) known.clear(); known.set(s, v ?? null); return v ?? null;
}
const LABELS = ["aria-label", "title", "alt", "placeholder"], OFF = "script,style,textarea,[translate=no],[data-raw],.wish-text,.wish footer b,.mono,.crest,.hp";
type Said = { en: string; hi: string }; const texts = new WeakMap<Text, Said>(), labels = new WeakMap<Element, Record<string, Said>>();
const hindi = (raw: string) => { const t = raw.trim(); if (!/[A-Za-z&]/.test(t)) return null; const v = t === "&" ? "संग" : say(t.replace(/\s+/g, " ")); return v === null ? null : raw.replace(t, () => v); };
function word(n: Text) { const was = texts.get(n); if (was && n.data === was.hi) return; if (n.parentElement?.closest(OFF)) return; const hi = hindi(n.data); if (hi === null) { texts.delete(n); return; } texts.set(n, { en: n.data, hi }); n.data = hi; }
function label(e: Element) { for (const k of LABELS) { const v = e.getAttribute(k); if (!v) continue; const all = labels.get(e) ?? {}, was = all[k]; if (was && was.hi === v) continue; const hi = hindi(v); if (hi === null) continue; all[k] = { en: v, hi }; labels.set(e, all); e.setAttribute(k, hi); } }
const each = (root: Node, onText: (t: Text) => void, onTag: (e: Element) => void) => { if (root.nodeType === 3) { onText(root as Text); return; } if (root.nodeType !== 1) return; onTag(root as Element); const w = document.createTreeWalker(root, 5); while (w.nextNode()) if (w.currentNode.nodeType === 3) onText(w.currentNode as Text); else onTag(w.currentNode as Element); };
let watch: MutationObserver | null = null;
function speak() {
  document.documentElement.lang = lang; const body = document.body;
  if (lang === "hi") {
    each(body, word, label);
    watch ??= new MutationObserver((list) => { for (const m of list) if (m.type === "characterData") word(m.target as Text); else if (m.type === "attributes") label(m.target as Element); else m.addedNodes.forEach((n) => each(n, word, label)); });
    watch.observe(body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: LABELS });
  } else { watch?.disconnect(); each(body, (t) => { const s = texts.get(t); if (s && t.data === s.hi) t.data = s.en; texts.delete(t); }, (e) => { const all = labels.get(e); if (!all) return; for (const k in all) if (e.getAttribute(k) === all[k].hi) e.setAttribute(k, all[k].en); labels.delete(e); }); }
}
export function setLang(to: Lang, keep = true) { if (to === lang) return; lang = to; if (keep) try { localStorage.setItem(KEEP, to); } catch { /* private window */ } speak(); ears.forEach((f) => f()); dispatchEvent(new Event("resize")); }
/** The language a guest chose earlier, or the one a link asks for with ?lang=hi. */
export function firstLang(): Lang { const asked = new URLSearchParams(location.search).get("lang"); if (asked === "hi" || asked === "en") return asked; try { return localStorage.getItem(KEEP) === "hi" ? "hi" : "en"; } catch { return "en"; } }
export const useLang = () => useSyncExternalStore((f) => { ears.add(f); return () => ears.delete(f); }, () => lang, () => "en" as Lang);
