import { wedding } from "@/config/wedding";

export type Rsvp = { name: string; attending: "yes" | "no"; guests: number; phone: string; message: string };
export type RsvpErrors = Partial<Record<keyof Rsvp, string>>;

/** Shared by the form and the server, so both always agree. */
export function validateRsvp(raw: Record<string, unknown>): { data: Rsvp; errors: RsvpErrors } {
  const str = (k: string, max: number) => (typeof raw[k] === "string" || typeof raw[k] === "number" ? String(raw[k]).trim().slice(0, max) : "");
  const attending = raw.attending === "yes" ? "yes" : "no";
  const data: Rsvp = { name: str("name", 100), attending, guests: attending === "yes" ? Number(str("guests", 6) || NaN) : 0, phone: str("phone", 24), message: str("message", 1000) };
  const errors: RsvpErrors = {};
  if (data.name.length < 2) errors.name = "Please enter your name.";
  if (raw.attending !== "yes" && raw.attending !== "no") errors.attending = "Please let us know if you can come.";
  if (attending === "yes" && (!Number.isInteger(data.guests) || data.guests < 1 || data.guests > wedding.rsvp.maxGuests)) errors.guests = `Please choose between 1 and ${wedding.rsvp.maxGuests} guests.`;
  const digits = data.phone.replace(/\D/g, "");
  if (!/^\+?[\d\s()-]+$/.test(data.phone) || digits.length < 10 || digits.length > 15) errors.phone = "Please enter a phone number with at least 10 digits.";
  return { data, errors };
}
