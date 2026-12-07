import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, Gift, Play, ScanLine, X } from "lucide-react";
import { BRAND, waLink } from "@/lib/brand";
import { playBlip, playKeyClick } from "@/lib/audio";
import { TutorialPlayer } from "@/components/TutorialPlayer";
import pouchBack from "@/assets/pouch-back.jpg.asset.json";

export function SeedCampaign() {
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);

  return (
    <section id="seed-hunt" className="relative overflow-hidden bg-ivory py-16 sm:py-20">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 15% 20%, #F59E0B 0, transparent 35%), radial-gradient(circle at 85% 75%, #2E5B41 0, transparent 40%)",
        }}
      />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-amber px-4 py-1.5 text-xs font-extrabold uppercase tracking-widest text-forest">
            🌱 Viral Drop
          </span>
          <h2 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-forest sm:text-5xl">
            The Golden Lotus Seed Hunt
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-base text-forest/70">
            Real, viable seeds of the Sacred Lotus (<em>Nelumbo nucifera</em>) are tucked inside
            lucky 21g Magic Masala packets. Find one, plant it, film it — and a free unreleased
            Special Flavor pack lands at your door.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1.05fr_1fr] lg:items-stretch">
          {/* Packaging + QR */}
          <div className="grid overflow-hidden rounded-[2rem] bg-forest text-ivory shadow-2xl sm:grid-cols-[minmax(0,0.65fr)_minmax(0,1fr)] lg:grid-cols-1 xl:grid-cols-[minmax(0,0.65fr)_minmax(0,1fr)]">
            <button
              onClick={() => {
                playBlip();
                setTutorialOpen(true);
              }}
              className="group relative flex items-center justify-center bg-cream p-6 sm:p-8"
              aria-label="Open the planting video tutorial"
            >
              <div className="rounded-2xl bg-card p-2.5 shadow-lg transition-transform group-hover:scale-[1.04]">
                <img
                  src={pouchBack.url}
                  alt="Back label of the lucky 21g pack showing the printed SCAN TO PLANT QR code"
                  className="h-44 w-full rounded-lg object-contain"
                  draggable={false}
                />
                <p className="mt-2 text-center font-display text-[10px] font-extrabold text-forest">
                  QR PRINTED ON EVERY LUCKY PACK
                </p>
              </div>
              <span className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-forest/85 px-3 py-1 text-[10px] font-bold text-ivory opacity-0 transition-opacity group-hover:opacity-100">
                Tap to watch ▶
              </span>
            </button>
            <div className="flex min-w-0 flex-col justify-center p-6 sm:p-8">
              <h3 className="font-display text-2xl font-extrabold">On every lucky pack:</h3>
              <ul className="mt-3 space-y-2 text-sm text-ivory/85">
                <li>✨ One real Golden Lotus Seed, sealed in a pouch pocket</li>
                <li>
                  📲 A “SCAN TO PLANT” QR printed on the back label — scan it to open this tutorial
                </li>
                <li>🎬 A 4-stage planting video guide, bilingual Hindi & English</li>
              </ul>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <button
                  onClick={() => {
                    playKeyClick();
                    setTutorialOpen(true);
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-amber px-5 py-2.5 text-sm font-extrabold text-forest transition-transform hover:scale-[1.03] active:scale-95"
                >
                  <Play className="h-4 w-4" /> Scan & Watch Video Tutorial
                </button>
                <button
                  onClick={() => {
                    playKeyClick();
                    setScannerOpen(true);
                  }}
                  className="inline-flex items-center gap-2 rounded-full border-2 border-ivory/40 px-5 py-2.5 text-sm font-extrabold text-ivory transition-colors hover:bg-ivory/10"
                >
                  <ScanLine className="h-4 w-4" /> Open Camera Scanner
                </button>
              </div>
            </div>
          </div>

          {/* Reward steps */}
          <div className="flex flex-col gap-4">
            {[
              {
                icon: "🔍",
                title: "1 · Find your seed",
                text: "Some 21g Magic Masala packs carry a real Sacred Lotus seed. Every seed is viable and ready to sprout.",
              },
              {
                icon: "🎥",
                title: "2 · Plant it & film it",
                text: "Follow the 4-stage tutorial: scratch, soak, pot, bloom. Record the journey on your phone.",
              },
              {
                icon: "🏅",
                title: "3 · Tag & get rewarded",
                text: `Post it on your Instagram Story tagging ${BRAND.instagramHandle} — a free unreleased Special Flavor pack gets delivered to your door.`,
              },
            ].map((step) => (
              <div
                key={step.title}
                className="flex items-start gap-4 rounded-2xl border border-forest/12 bg-white p-5 shadow-sm"
              >
                <span className="text-2xl">{step.icon}</span>
                <div>
                  <h4 className="font-display text-lg font-extrabold text-forest">{step.title}</h4>
                  <p className="mt-0.5 text-sm leading-relaxed text-forest/70">{step.text}</p>
                </div>
              </div>
            ))}
            <a
              href={waLink(
                "Hi Loto Crunch! 🌱 I found a Golden Lotus Seed in my pack — sharing my planting video from Instagram. What's my Special Flavor reward?",
              )}
              target="_blank"
              rel="noopener noreferrer"
              onClick={playKeyClick}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-leaf px-5 py-3.5 font-display text-sm font-extrabold text-ivory transition-transform hover:scale-[1.02]"
            >
              <Gift className="h-4 w-4" /> Found a seed? Claim your reward on WhatsApp
            </a>
          </div>
        </div>
      </div>

      {/* Tutorial modal */}
      {tutorialOpen && (
        <div
          className="fixed inset-0 z-[85] flex items-center justify-center bg-forest/85 p-3 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Lotus planting video tutorial"
          onClick={() => setTutorialOpen(false)}
        >
          <div
            className="max-h-[90dvh] w-full max-w-xl overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-2 flex items-center justify-between">
              <p className="font-display text-sm font-extrabold uppercase tracking-widest text-ivory/80">
                🌱 4-Stage Planting Guide
              </p>
              <button
                onClick={() => setTutorialOpen(false)}
                aria-label="Close tutorial"
                className="rounded-full bg-ivory p-2 text-forest transition-transform hover:scale-105"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <TutorialPlayer autoPlay />
          </div>
        </div>
      )}

      {scannerOpen && (
        <ScannerModal
          onClose={() => setScannerOpen(false)}
          onDetect={() => {
            playBlip();
            setScannerOpen(false);
            setTutorialOpen(true);
          }}
        />
      )}
    </section>
  );
}

/* ---------------- In-app camera scanner ---------------- */

function ScannerModal({ onClose, onDetect }: { onClose: () => void; onDetect: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [fallback, setFallback] = useState(false);
  const detectedRef = useRef(false);

  const detect = useCallback(() => {
    if (detectedRef.current) return;
    detectedRef.current = true;
    onDetect();
  }, [onDetect]);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let raf = 0;
    let cancelled = false;

    const start = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        // Automatic detection when the platform supports it.
        const AnyWindow = window as unknown as {
          BarcodeDetector?: new (opts: { formats: string[] }) => {
            detect: (v: HTMLVideoElement) => Promise<{ rawValue: string }[]>;
          };
        };
        if (AnyWindow.BarcodeDetector && videoRef.current) {
          const detector = new AnyWindow.BarcodeDetector({ formats: ["qr_code"] });
          const loop = async () => {
            if (cancelled || detectedRef.current || !videoRef.current) return;
            try {
              const codes = await detector.detect(videoRef.current);
              if (codes.length > 0) {
                detect();
                return;
              }
            } catch {
              /* frame not ready — keep scanning */
            }
            raf = window.setTimeout(loop, 350);
          };
          void loop();
        } else {
          // Automatic detection fallback: no BarcodeDetector → manual route.
          window.setTimeout(() => {
            if (!cancelled && !detectedRef.current) setFallback(true);
          }, 4000);
        }
      } catch {
        setError("We couldn't reach your camera. Check browser permissions, or just tap below.");
        setFallback(true);
      }
    };
    void start();

    return () => {
      cancelled = true;
      window.clearTimeout(raf);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [detect]);

  return (
    <div
      className="fixed inset-0 z-[88] flex items-center justify-center bg-forest/90 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="QR camera scanner"
      onClick={onClose}
    >
      <div className="w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
        <div className="mb-2 flex items-center justify-between">
          <p className="inline-flex items-center gap-2 font-display text-sm font-extrabold uppercase tracking-widest text-ivory/85">
            <Camera className="h-4 w-4" /> Live viewfinder
          </p>
          <button
            onClick={onClose}
            aria-label="Close scanner"
            className="rounded-full bg-ivory p-2 text-forest transition-transform hover:scale-105"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="relative aspect-square overflow-hidden rounded-3xl bg-forest shadow-2xl">
          {!error && (
            <video ref={videoRef} playsInline muted className="aspect-square w-full object-cover" />
          )}
          {/* Viewfinder frame + laser */}
          <div className="pointer-events-none absolute inset-6 rounded-2xl border-2 border-ivory/70" />
          {!error && !detectedRef.current && (
            <div className="laser-line pointer-events-none absolute left-8 right-8 h-0.5 rounded bg-amber shadow-[0_0_12px_2px_rgba(245,158,11,0.8)]" />
          )}
          {fallback && !error && (
            <div className="absolute inset-x-4 bottom-4 rounded-2xl bg-forest/92 p-4 text-center text-ivory">
              <p className="text-xs font-semibold text-ivory/80">
                Point at the pack's QR — or open the tutorial directly:
              </p>
              <button
                onClick={detect}
                className="mt-2.5 w-full rounded-full bg-amber px-4 py-2.5 text-sm font-extrabold text-forest"
              >
                ▶ Watch Video Tutorial
              </button>
            </div>
          )}
          {error && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
              <ScanLine className="h-10 w-10 text-amber" />
              <p className="text-sm font-semibold text-ivory">{error}</p>
              <button
                onClick={detect}
                className="rounded-full bg-amber px-5 py-2.5 text-sm font-extrabold text-forest"
              >
                ▶ Watch Video Tutorial
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
