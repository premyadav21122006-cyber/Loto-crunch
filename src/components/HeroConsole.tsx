import { useCallback, useEffect, useRef, useState } from "react";
import { Expand, Keyboard, MousePointerClick, Sparkles } from "lucide-react";
import { playCrunch, playKeyClick } from "@/lib/audio";
import { useOrder } from "@/lib/order-store";
import { NUTRITION, SOURCING, PACK_INGREDIENTS, PACK_ALLERGENS } from "@/lib/brand";
import { Lightbox } from "@/components/Lightbox";
import pouchFront from "@/assets/pouch-front.jpg.asset.json";
import packLabel from "@/assets/pack-label-v7.webp.asset.json";
import nutritionLabel from "@/assets/nutrition-label.png.asset.json";
import fssaiBadge from "@/assets/fssai-badge.png.asset.json";
import { Button } from "@/components/ui/button";
import bowlImg from "@/assets/makhana-bowl-cutout.webp.asset.json";
import whyChoosePoster from "@/assets/poster-why-choose.png.asset.json";

type ViewId = 1 | 2 | 3 | 4;

const VIEWS: { id: ViewId; label: string; hint: string }[] = [
  { id: 1, label: "Front Pouch", hint: "The official 21g Magic Masala pack" },
  { id: 2, label: "Why Choose Our Makhana", hint: "The official packaging poster" },
  { id: 3, label: "Why Makhana Benefits", hint: "Superfood health panel" },
  { id: 4, label: "Nutrition & Back Label", hint: "78.6 kcal / 20g · FSSAI info" },
];

const CRUNCH_BADGES = ["⚡ CRUNCH!", "💥 POPPED!", "✨ CRISP"];

type FloatingBadge = { id: number; text: string; x: number; tilt: number };

export function HeroConsole() {
  const [view, setView] = useState<ViewId>(1);
  const [crunches, setCrunches] = useState(0);
  const [badges, setBadges] = useState<FloatingBadge[]>([]);
  const [shaking, setShaking] = useState(false);
  const [lightbox, setLightbox] = useState<{ open: boolean; src?: string; alt?: string }>({
    open: false,
  });
  const [heroVisible, setHeroVisible] = useState(true);
  const sectionRef = useRef<HTMLElement>(null);
  const badgeId = useRef(0);
  const { openOrder } = useOrder();

  useEffect(() => {
    const saved = Number(localStorage.getItem("loto-crunch-counter") ?? 0);
    if (saved) setCrunches(saved);
  }, []);

  useEffect(() => {
    if (crunches > 0) localStorage.setItem("loto-crunch-counter", String(crunches));
  }, [crunches]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => setHeroVisible(entries[0]?.isIntersecting ?? false),
      {
        threshold: 0.15,
      },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const crunch = useCallback(() => {
    playCrunch();
    setShaking(true);
    window.setTimeout(() => setShaking(false), 430);
    setCrunches((c) => c + 1);
    const id = ++badgeId.current;
    const text = CRUNCH_BADGES[id % CRUNCH_BADGES.length] as string;
    const x = 8 + Math.random() * 70;
    const tilt = -14 + Math.random() * 28;
    setBadges((b) => [...b, { id, text, x, tilt }]);
    window.setTimeout(() => setBadges((b) => b.filter((badge) => badge.id !== id)), 1200);
  }, []);

  const switchView = useCallback((id: ViewId) => {
    playKeyClick();
    setView(id);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        !heroVisible ||
        (target &&
          (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) || target.isContentEditable))
      ) {
        return;
      }
      if (e.key === " ") {
        e.preventDefault();
        crunch();
      } else if (["1", "2", "3", "4"].includes(e.key)) {
        e.preventDefault();
        switchView(Number(e.key) as ViewId);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [heroVisible, crunch, switchView]);

  return (
    <section
      ref={sectionRef}
      id="top"
      className="dot-grid relative overflow-hidden bg-ivory pb-16 pt-10 sm:pt-14"
    >
      <div className="pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full bg-sage/25 blur-3xl" />
      <div className="pointer-events-none absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-amber/15 blur-3xl" />

      <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:items-center">
        {/* Copy column */}
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-leaf/25 bg-cream px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest text-leaf">
            <Sparkles className="h-3.5 w-3.5" /> Small batch · Roasted weekly
          </span>
          <h1 className="mt-4 font-display text-5xl font-extrabold leading-[0.98] tracking-tight text-forest sm:text-6xl">
            Pure Lotus,
            <br />
            <span className="text-leaf">Pure Crunch.</span>
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-forest/75 sm:text-lg">
            Freshly roasted makhana, made in small batches. 100% Jumbo Phool Makhana from Mithila,
            Bihar — slow roasted in iron kadhais, never factory fried.
          </p>

          <ul className="mt-5 grid grid-cols-1 gap-1.5 text-sm font-medium text-forest/80 sm:grid-cols-2">
            {SOURCING.map((s) => (
              <li key={s} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber" />
                {s}
              </li>
            ))}
          </ul>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                playKeyClick();
                openOrder(4);
              }}
              className="rounded-full bg-amber px-6 py-3 font-display text-base font-extrabold text-forest shadow-[0_10px_25px_-10px_rgba(245,158,11,0.8)] transition-transform hover:scale-[1.04] active:scale-95"
            >
              Order Magic Masala · ₹50
            </button>
            <a
              href="#seed-hunt"
              onClick={playKeyClick}
              className="rounded-full border-2 border-forest px-6 py-3 font-display text-base font-extrabold text-forest transition-colors hover:bg-forest hover:text-ivory"
            >
              🌱 Join the Seed Hunt
            </a>
          </div>

          <div className="mt-7 hidden items-center gap-2 lg:inline-flex rounded-2xl bg-cream px-4 py-2.5 text-sm font-semibold text-forest/70">
            <Keyboard className="h-4 w-4" />
            Tap{" "}
            <kbd className="rounded-md bg-forest px-1.5 py-0.5 font-mono text-xs text-ivory">1</kbd>
            <kbd className="rounded-md bg-forest px-1.5 py-0.5 font-mono text-xs text-ivory">2</kbd>
            <kbd className="rounded-md bg-forest px-1.5 py-0.5 font-mono text-xs text-ivory">3</kbd>
            <kbd className="rounded-md bg-forest px-1.5 py-0.5 font-mono text-xs text-ivory">
              4
            </kbd>{" "}
            to switch views ·
            <kbd className="rounded-md bg-forest px-1.5 py-0.5 font-mono text-xs text-ivory">
              Space
            </kbd>{" "}
            to crunch
          </div>
        </div>

        {/* Console column */}
        <div className="relative">
          <div className="rounded-[2rem] border border-forest/12 bg-cream/80 p-4 shadow-[0_30px_60px_-30px_rgba(20,40,30,0.45)] sm:p-6">
            {/* View stage */}
            <div
              className="relative min-h-[430px] cursor-pointer select-none overflow-hidden rounded-3xl bg-ivory"
              onClick={view === 1 ? crunch : undefined}
              role="button"
              tabIndex={0}
              aria-label={view === 1 ? "Crunch the makhana" : undefined}
            >
              {view === 1 && (
                <div className="relative flex h-full min-h-[430px] flex-col items-center justify-center p-4">
                  {/* Macro HUD tags */}
                  <div className="pointer-events-none absolute left-3 top-4 z-10 rounded-xl bg-forest/92 px-3 py-1.5 text-[11px] font-bold text-ivory shadow-lg">
                    Calories: {NUTRITION.calories}{" "}
                    <span className="font-medium opacity-70">/ {NUTRITION.serving}</span>
                  </div>
                  <div className="pointer-events-none absolute right-3 top-16 z-10 rounded-xl bg-leaf px-3 py-1.5 text-[11px] font-bold text-ivory shadow-lg">
                    Protein: {NUTRITION.protein}
                  </div>
                  <div className="pointer-events-none absolute bottom-5 right-4 z-10 rounded-xl bg-amber px-3 py-1.5 text-[11px] font-bold text-forest shadow-lg">
                    Net Wt: 21g
                  </div>

                  <img
                    src={pouchFront.url}
                    alt="Loto Crunch Magic Masala 21g front pouch"
                    className={`pouch-float w-44 rounded-xl shadow-xl transition-shadow hover:shadow-2xl sm:w-52 ${
                      shaking ? "pouch-crunch" : ""
                    }`}
                    draggable={false}
                  />
                  <p className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-forest/60">
                    <MousePointerClick className="h-3.5 w-3.5" /> Tap the pouch or press Space to
                    crunch
                  </p>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      playKeyClick();
                      setLightbox({
                        open: true,
                        src: pouchFront.url,
                        alt: "Loto Crunch front pouch — high resolution",
                      });
                    }}
                    className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-forest/20 bg-white/70 px-3 py-1.5 text-xs font-bold text-forest transition-colors hover:bg-white"
                  >
                    <Expand className="h-3.5 w-3.5" /> Inspect packaging
                  </button>

                  {/* Floating crunch badges */}
                  {badges.map((b) => (
                    <span
                      key={b.id}
                      style={{ left: `${b.x}%`, ["--tilt" as string]: `${b.tilt}deg` }}
                      className="badge-pop pointer-events-none absolute bottom-24 z-20 rounded-full bg-forest px-3.5 py-1.5 text-sm font-extrabold text-amber-soft shadow-lg"
                    >
                      {b.text}
                    </span>
                  ))}
                </div>
              )}

              {view === 2 && (
                <div className="flex h-full min-h-[430px] flex-col items-center justify-center gap-3 bg-cream p-4">
                  <img
                    src={whyChoosePoster.url}
                    alt="Why Choose Our Makhana? — official Loto Crunch packaging poster"
                    className="max-h-[400px] w-auto max-w-full rounded-2xl object-contain shadow-md"
                    draggable={false}
                  />
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      playKeyClick();
                      setLightbox({
                        open: true,
                        src: whyChoosePoster.url,
                        alt: "Why Choose Our Makhana? — official Loto Crunch packaging poster",
                      });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-forest/20 bg-white/70 px-3 py-1.5 text-xs font-bold text-forest transition-colors hover:bg-white"
                  >
                    <Expand className="h-3.5 w-3.5" /> Inspect poster
                  </button>
                </div>
              )}

              {view === 3 && <BenefitsPanel />}

              {view === 4 && (
                <NutritionPanel
                  onInspect={() =>
                    setLightbox({
                      open: true,
                      src: packLabel.url,
                      alt: "Loto Crunch back label — high resolution",
                    })
                  }
                />
              )}
            </div>

            {/* Console keys */}
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {VIEWS.map((v) => (
                <button
                  key={v.id}
                  onClick={() => switchView(v.id)}
                  aria-pressed={view === v.id}
                  title={v.hint}
                  className={`group flex items-center gap-2 rounded-2xl border-2 px-2.5 py-2.5 text-left transition-all active:translate-y-0.5 ${
                    view === v.id
                      ? "border-forest bg-forest text-ivory shadow-md"
                      : "border-forest/15 bg-white text-forest hover:border-forest/40"
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                      view === v.id ? "bg-amber text-forest" : "bg-cream text-forest"
                    }`}
                  >
                    {v.id}
                  </span>
                  <span className="text-[11.5px] font-bold leading-tight">{v.label}</span>
                </button>
              ))}
            </div>

            {/* Live counter */}
            <div className="mt-3 flex items-center justify-between rounded-2xl bg-forest px-4 py-3 text-ivory">
              <span className="text-xs font-semibold uppercase tracking-widest text-ivory/70">
                Live crunch counter
              </span>
              <span
                suppressHydrationWarning
                className="font-display text-xl font-extrabold tabular-nums text-amber-soft"
              >
                {crunches.toLocaleString("en-IN")}
              </span>
            </div>
          </div>
        </div>
      </div>

      <Lightbox
        open={lightbox.open}
        onClose={() => setLightbox({ open: false })}
        src={lightbox.src}
        alt={lightbox.alt}
      />
    </section>
  );
}

/* ---------- View 3: Why Makhana? ---------- */

const BENEFITS = [
  { icon: "💪", title: "Rich in Protein", sub: "Helps keep you full for longer." },
  { icon: "🪶", title: "Low in Fat", sub: "A guilt-free snack option." },
  { icon: "❤️", title: "Good Source of Fibre", sub: "Supports better digestion." },
  { icon: "🌾", title: "Naturally Gluten Free", sub: "Light on your stomach, heavy on taste!" },
];

function BenefitsPanel() {
  return (
    <div className="flex h-full min-h-[430px] flex-col bg-ivory p-5 sm:p-6">
      <div className="text-center">
        <p className="font-hand text-2xl text-leaf">Crunchy · Light · Masaledaar</p>
        <h3 className="mt-1 font-display text-2xl font-extrabold text-forest sm:text-3xl">
          Why Makhana?
        </h3>
      </div>
      <div className="mt-5 grid flex-1 gap-4 sm:grid-cols-2">
        <ul className="space-y-3">
          {BENEFITS.map((b) => (
            <li
              key={b.title}
              className="flex items-start gap-3 rounded-xl bg-cream p-3.5 shadow-sm"
            >
              <span className="text-xl">{b.icon}</span>
              <div>
                <p className="text-sm font-extrabold text-forest">{b.title}</p>
                <p className="text-xs text-forest/65">{b.sub}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-cream p-4 text-center">
          <img
            src={bowlImg.url}
            alt="Roasted makhana bowl"
            className="w-full max-w-64 object-contain"
          />
          <p className="font-hand text-xl text-forest">
            The ancient superfood,
            <br />
            snackified.
          </p>
          <p className="text-xs text-forest/60">
            A sacred lotus seed — popped, roasted and seasoned the Mithila way.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ---------- View 4: Nutrition & Back Label ---------- */

function NutritionPanel({ onInspect }: { onInspect: () => void }) {
  return (
    <div className="flex min-h-[430px] flex-col gap-4 bg-cream p-4 sm:p-6">
      <h3 className="text-center font-display text-xl font-extrabold text-forest">
        Nutrition & Back Label
      </h3>
      <img
        src={nutritionLabel.url}
        alt="Nutrition information from the uploaded pack label, serving size 20g"
        className="w-full rounded-lg object-contain"
      />
      <img
        src={fssaiBadge.url}
        alt="FSSAI reference number 20826007003085"
        className="mx-auto w-full max-w-72 rounded-lg object-contain"
      />
      <p className="text-sm text-forest/75">
        <strong>Ingredients:</strong> {PACK_INGREDIENTS}
      </p>
      <p className="text-sm text-forest/75">
        <strong>Allergen advice:</strong> {PACK_ALLERGENS}
      </p>
      <p className="text-sm text-forest/75">
        Keep the pack sealed and store in a cool, dry place away from direct sunlight. Do not buy if
        tampered or damaged.
      </p>
      <Button
        onClick={onInspect}
        className="mt-auto h-auto min-h-11 whitespace-normal rounded-full bg-forest px-4 py-3 text-ivory"
      >
        <Expand /> Inspect the full back label
      </Button>
    </div>
  );
}
