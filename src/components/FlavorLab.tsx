import { Clock, Leaf, ShieldCheck } from "lucide-react";
import { PRODUCTS, SOURCING, type Product } from "@/lib/brand";
import { playKeyClick } from "@/lib/audio";
import { useOrder } from "@/lib/order-store";
import logo from "@/assets/logo.png.asset.json";

function ComingSoonCard({ product }: { product: Product }) {
  return (
    <div className="glass-card relative grid gap-4 overflow-hidden rounded-3xl p-6 sm:grid-cols-[auto_1fr_auto] sm:items-center sm:p-8">
      <div className="flex items-center gap-4">
        <img
          src={logo.url}
          alt="Loto Crunch logo"
          className="h-16 w-16 rounded-2xl bg-white/80 object-contain p-2"
        />
        <div>
          <span className="inline-flex items-center gap-1 rounded-full bg-forest/90 px-3 py-1 text-[10px] font-extrabold uppercase tracking-widest text-amber-soft">
            Next Batch in Prep
          </span>
          <h3 className="mt-1 font-display text-2xl font-extrabold text-forest sm:text-3xl">
            {product.emoji} {product.name}
          </h3>
        </div>
      </div>
      <div>
        <p className="text-sm leading-relaxed text-forest/75">{product.blurb}</p>
        <p className="mt-2 text-xs font-bold uppercase tracking-wider text-leaf">
          {product.spices}
        </p>
      </div>
      <div className="sm:text-right">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-forest/20 bg-white/75 px-4 py-2 text-xs font-bold text-forest/80">
          <Clock className="h-3.5 w-3.5" /> Joining the Flavor Lab soon
        </span>
      </div>
    </div>
  );
}

export function FlavorLab() {
  const { openOrder } = useOrder();
  const live = PRODUCTS.filter((p) => p.status === "live");
  const soon = PRODUCTS.filter((p) => p.status === "soon");

  return (
    <section
      id="flavor-lab"
      className="relative w-full overflow-hidden bg-forest py-16 text-ivory sm:py-20"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 30%, #F59E0B 0, transparent 40%), radial-gradient(circle at 80% 70%, #8A9E85 0, transparent 45%)",
        }}
      />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-ivory/25 px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest text-amber-soft">
              🧪 The Flavor Lab
            </span>
            <h2 className="mt-3 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
              Three live flavors.
              <br className="hidden sm:block" /> One in the roastery queue.
            </h2>
          </div>
          <ul className="space-y-1 text-sm font-medium text-ivory/75">
            {SOURCING.map((s) => (
              <li key={s} className="flex items-center gap-2">
                <Leaf className="h-3.5 w-3.5 text-amber-soft" /> {s}
              </li>
            ))}
          </ul>
        </div>

        {/* Live flavors */}
        {live.map((p) => (
          <div
            key={p.id}
            className="mt-6 grid gap-6 rounded-3xl bg-ivory p-6 text-forest shadow-2xl sm:grid-cols-[auto_1fr_auto] sm:items-center sm:p-8"
          >
            <div className="flex items-center gap-4">
              <img
                src={logo.url}
                alt="Loto Crunch logo"
                className="h-16 w-16 rounded-2xl bg-cream object-contain p-2"
              />
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-leaf px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-widest text-ivory">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-soft" />{" "}
                  Signature · Live
                </span>
                <h3 className="mt-1 font-display text-3xl font-extrabold">
                  {p.emoji} {p.name}
                </h3>
              </div>
            </div>
            <div>
              <p className="text-sm leading-relaxed text-forest/70">{p.blurb}</p>
              <p className="mt-2 text-xs font-bold uppercase tracking-wider text-leaf">
                {p.spices}
              </p>
              <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-bold">
                <span className="rounded-full bg-cream px-2.5 py-1">{p.netWeight} pouch</span>
                <span className="rounded-full bg-cream px-2.5 py-1">Naturally gluten-free</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-cream px-2.5 py-1">
                  <ShieldCheck className="h-3 w-3" /> Zero trans fat
                </span>
              </div>
            </div>
            <div className="text-center sm:text-right">
              <p className="font-display text-4xl font-extrabold text-forest">
                ₹{p.price}
                <span className="text-sm font-bold text-forest/50"> / {p.netWeight}</span>
              </p>
              <button
                onClick={() => {
                  playKeyClick();
                  openOrder(4, "cart", p.id);
                }}
                className="mt-3 w-full rounded-full bg-amber px-6 py-3 font-display font-extrabold text-forest shadow-md transition-transform hover:scale-[1.03] active:scale-95 sm:w-auto"
              >
                Order on WhatsApp
              </button>
            </div>
          </div>
        ))}

        {/* Coming soon — full width card matching live cards */}
        <div className="mt-6 grid grid-cols-1 gap-5">
          {soon.map((p) => (
            <ComingSoonCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </section>
  );
}
