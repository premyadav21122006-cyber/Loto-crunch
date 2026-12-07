import { useState } from "react";
import { Clock, Expand, Flame, MapPin, Timer } from "lucide-react";
import recipePoster from "@/assets/poster-why-makhana.png.asset.json";
import { Lightbox } from "@/components/Lightbox";
import { playKeyClick } from "@/lib/audio";
import { useOrder } from "@/lib/order-store";

const STEPS = [
  {
    n: "1",
    title: "Open & pour (Already Roasted!)",
    text: "Pour a pouch of pre-roasted Loto Crunch Magic Masala Makhana into a bowl — no pan or roasting needed.",
  },
  {
    n: "2",
    title: "Add onion, tomato & green chilli",
    text: "Toss in finely chopped onion, juicy tomato, and chopped green chilli.",
  },
  {
    n: "3",
    title: "Squeeze lemon & enjoy",
    text: "Squeeze fresh lemon juice on top, mix well, and enjoy your crunchy, chatpata chaat right away!",
  },
];

export function RecipeCard() {
  const { openOrder } = useOrder();
  const [posterOpen, setPosterOpen] = useState(false);

  return (
    <section id="recipe" className="dot-grid bg-cream py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="grid overflow-hidden rounded-[2rem] bg-ivory shadow-[0_30px_60px_-30px_rgba(20,40,30,0.35)] lg:grid-cols-[1fr_1.15fr]">
          {/* Left: the official pack poster */}
          <button
            type="button"
            onClick={() => {
              playKeyClick();
              setPosterOpen(true);
            }}
            aria-label="Open the full Why Makhana? recipe poster"
            className="group relative min-h-[320px] cursor-zoom-in bg-cream"
          >
            <img
              src={recipePoster.url}
              alt="Official Why Makhana? poster with the 2-minute makhana chaat quick recipe"
              className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
              draggable={false}
            />
            <span className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-forest/90 px-3 py-1.5 text-[11px] font-bold text-ivory shadow transition-opacity group-hover:bg-forest">
              <Expand className="h-3.5 w-3.5" /> Tap to zoom
            </span>
          </button>

          {/* Right: steps */}
          <div className="p-6 sm:p-9">
            <h2 className="font-display text-3xl font-extrabold text-forest sm:text-4xl">
              2-Minute Makhana Chaat
            </h2>
            <p className="mt-1 font-hand text-xl text-leaf">Crunchy · Light · Masaledaar</p>

            <ol className="mt-6 space-y-3">
              {STEPS.map((s) => (
                <li key={s.n} className="flex items-start gap-3 rounded-2xl bg-cream p-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-forest font-display text-sm font-extrabold text-amber-soft">
                    {s.n}
                  </span>
                  <div>
                    <p className="font-display text-sm font-extrabold text-forest">{s.title}</p>
                    <p className="text-sm text-forest/70">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-forest/60">
                <Timer className="h-3.5 w-3.5" /> 2 mins
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-forest/60">
                <Flame className="h-3.5 w-3.5" /> 1 pan
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-forest/60">
                <Clock className="h-3.5 w-3.5" /> Anytime snack
              </span>
              <button
                onClick={() => {
                  playKeyClick();
                  openOrder(2);
                }}
                className="ml-auto rounded-full bg-forest px-5 py-2.5 text-sm font-extrabold text-ivory transition-transform hover:scale-[1.03] active:scale-95"
              >
                Grab a pouch →
              </button>
            </div>
            <p className="mt-4 flex items-center gap-1.5 text-[11px] font-semibold text-forest/50">
              <MapPin className="h-3 w-3" /> Also grab-and-go at Arun Tea Stall, Purna Das Road,
              South Kolkata.
            </p>
          </div>
        </div>
      </div>

      <Lightbox
        open={posterOpen}
        onClose={() => setPosterOpen(false)}
        src={recipePoster.url}
        alt="Official Why Makhana? recipe poster — full resolution"
      />
    </section>
  );
}
