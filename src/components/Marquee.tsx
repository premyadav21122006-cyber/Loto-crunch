const TICKER_ITEMS = [
  "🌱 Golden Lotus Seed hidden inside lucky packs — Scan to Plant",
  "🔥 Slow roasted in small iron kadhais, never factory-fried",
  "🚚 Free delivery on 10+ packets (₹500+) · Flat ₹40 below",
  "✨ 100% Jumbo Phool Makhana from Mithila, Bihar",
  "🎧 Watch the 4-stage planting video tutorial",
  "🧂 Zero palm oil · Zero maida · Zero chemical tastemakers",
];

export function Marquee() {
  const row = [...TICKER_ITEMS, ...TICKER_ITEMS];
  return (
    <div
      className="overflow-hidden border-y border-forest/10 bg-forest py-2.5 text-ivory"
      aria-hidden="true"
    >
      <div className="marquee-track flex w-max items-center gap-10 whitespace-nowrap">
        {row.map((item, i) => (
          <span key={i} className="text-[13px] font-semibold tracking-wide">
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
