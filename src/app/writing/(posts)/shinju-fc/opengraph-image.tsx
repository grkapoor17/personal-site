import { ImageResponse } from "next/og";

// Link-preview card for X / LinkedIn / iMessage
export const alt = "I analyzed 20,000 messages from my football group chat. I'm the worst gloater in it.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Messages in the 3 hours after a Man City game, vs normal: City lost (teal) vs City won (orange).
const rows = [
  { name: "Me", lost: 10.9, won: 2.0 },
  { name: "Harrison", lost: 4.7, won: 2.7 },
  { name: "Mickey", lost: 4.1, won: 1.6 },
];
const MAX = 11.5;

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#fafaf9",
          color: "#1c1917",
          padding: "60px 72px",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 26, color: "#57534e" }}>Shinju FC, 20,501 messages · gautamkapoor.com</div>
          <div style={{ fontSize: 52, fontWeight: 700, lineHeight: 1.12, marginTop: 18 }}>
            I analyzed my football group chat. I&apos;m the worst gloater in it.
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {rows.map((r) => (
            <div key={r.name} style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 26 }}>
              <div style={{ width: 150, display: "flex", fontWeight: r.name === "Me" ? 700 : 400 }}>{r.name}</div>
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: `${(r.lost / MAX) * 100}%`, height: 18, background: "#0d9488", borderRadius: 4 }} />
                  <div style={{ display: "flex", fontSize: 22 }}>{r.lost.toFixed(1)}×</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: `${(r.won / MAX) * 100}%`, height: 18, background: "#ea580c", borderRadius: 4 }} />
                  <div style={{ display: "flex", fontSize: 22 }}>{r.won.toFixed(1)}×</div>
                </div>
              </div>
            </div>
          ))}
          <div style={{ fontSize: 22, color: "#57534e", marginTop: 4, display: "flex" }}>
            Messages after a Man City game vs normal: teal = City lost, orange = City won.
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
