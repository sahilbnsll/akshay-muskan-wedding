"use client";

/** The last resort, when not even the frame of the page can be drawn. */
export default function Lost({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en"><body style={{ margin: 0, minHeight: "100vh", display: "grid", placeContent: "center", gap: 16, textAlign: "center", padding: 24, font: "18px/1.6 Georgia, serif", color: "#4a0a17", background: "#fdf3dc" }}>
      <h1 style={{ margin: 0, fontWeight: 400 }}>Akshay &amp; Muskan</h1><p style={{ margin: 0 }}>16 February 2027<br />Krishna Resort, Bari, Dholpur, Rajasthan</p>
      <p style={{ margin: 0 }}><button type="button" onClick={() => retry()} style={{ font: "inherit", padding: "12px 24px", minHeight: 48, color: "#fff6e4", background: "#7a1f2e", border: 0, borderRadius: 4 }}>Open it again</button></p>
    </body></html>
  );
}
