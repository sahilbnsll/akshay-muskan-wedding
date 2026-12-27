import type { NextConfig } from "next";

/** The website used to have a page for each of these. They are now places on the one long page, and old links still work. */
const PLACES = ["story", "family", "celebrations", "venue", "gallery", "guide", "wishes", "wall"];

const config: NextConfig = {
  poweredByHeader: false, turbopack: { root: import.meta.dirname }, images: { formats: ["image/avif", "image/webp"] },
  /** Pictures keep their names when they are repainted, so they are kept for a day and then checked again. */
  headers: async () => [{ source: "/assets/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] }],
  redirects: async () => PLACES.map((p) => ({ source: `/${p}`, destination: `/#${p}`, permanent: false })).concat({ source: "/rsvp", destination: "/#wishes", permanent: false }),
};
export default config;
