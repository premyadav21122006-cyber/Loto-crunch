import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";

export type Stage = {
  id: number;
  window: string;
  title: string;
  titleHi: string;
  en: string;
  hi: string;
};

export const STAGES: Stage[] = [
  {
    id: 1,
    window: "Day 1–3",
    title: "Seed Scarification & Soak",
    titleHi: "बीज तराशना व भिगोना",
    en: "Gently scratch the seed coat — never the dark eye — then drop it into a bowl of water. Change the water every day.",
    hi: "बीज की परत को हल्के हाथ से खुरचें (काली आँख नहीं), फिर पानी के कटोरे में डालें। रोज़ पानी बदलें।",
  },
  {
    id: 2,
    window: "Day 4–7",
    title: "First Emerald Sprout",
    titleHi: "पहली हरी कोपल",
    en: "Keep the bowl in warm sunlight. Within 4–7 days the first emerald-green sprout rises from the seed.",
    hi: "कटोरे को धूप वाली जगह रखें। 4–7 दिन में पहली हरी कोपल बीज से निकल आती है।",
  },
  {
    id: 3,
    window: "Day 8–14",
    title: "Roots & Potting",
    titleHi: "जड़ें व गमला",
    en: "Once white roots show, plant it in a wide pot of soil with 2–3 inches of standing water. No fertiliser yet.",
    hi: "सफ़ेद जड़ें दिखने पर इसे मिट्टी के गमले में लगाएँ और 2–3 इंच पानी भरें। अभी खाद न डालें।",
  },
  {
    id: 4,
    window: "Bloom",
    title: "Full Lotus Bloom",
    titleHi: "कमल खिलना",
    en: "Floating pads spread across the water, then your sacred lotus blooms. Film it and tag @loto_crunch!",
    hi: "तैरती पत्तियाँ फैलती हैं और आपका कमल खिल जाता है। वीडियो बनाकर @loto_crunch को टैग करें!",
  },
];

const DURATION = 32_000; // 32s total — 8s per stage
const STAGE_LEN = DURATION / STAGES.length;

function useTutorialPlayer(autoPlay: boolean) {
  const [progress, setProgress] = useState(0); // 0..1
  const [playing, setPlaying] = useState(autoPlay);
  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number | null>(null);
  const progressRef = useRef(0);
  progressRef.current = progress;

  useEffect(() => {
    if (!playing) {
      lastTsRef.current = null;
      return;
    }
    const tick = (ts: number) => {
      if (lastTsRef.current == null) lastTsRef.current = ts;
      const dt = ts - lastTsRef.current;
      lastTsRef.current = ts;
      const next = Math.min(1, progressRef.current + dt / DURATION);
      setProgress(next);
      if (next >= 1) {
        setPlaying(false);
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
      lastTsRef.current = null;
    };
  }, [playing]);

  return { progress, playing, setPlaying, setProgress };
}

export function TutorialPlayer({ autoPlay = false }: { autoPlay?: boolean }) {
  const { progress, playing, setPlaying, setProgress } = useTutorialPlayer(autoPlay);
  const stageIndex = Math.min(STAGES.length - 1, Math.floor(progress * STAGES.length));
  const stage = STAGES[stageIndex] ?? STAGES[0]!;
  const p = Math.min(1, Math.max(0, (progress * STAGES.length - stageIndex) / 1)); // 0..1 within stage

  const seek = (value: number) => {
    setProgress(value);
  };

  return (
    <div className="overflow-hidden rounded-3xl bg-forest text-ivory">
      {/* Scene */}
      <div className="relative bg-gradient-to-b from-[#0e1d15] to-[#1e3a2c]">
        <svg
          viewBox="0 0 400 250"
          className="block h-auto w-full"
          role="img"
          aria-label={`Planting stage ${stage.id}: ${stage.title}`}
        >
          <defs>
            <radialGradient id="glow" cx="50%" cy="42%" r="60%">
              <stop offset="0%" stopColor="#FCD34D" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#FCD34D" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="400" height="250" fill="url(#glow)" />
          {stageIndex === 0 && <SceneScarify p={p} />}
          {stageIndex === 1 && <SceneSprout p={p} />}
          {stageIndex === 2 && <ScenePotting p={p} />}
          {stageIndex === 3 && <SceneBloom p={p} />}
        </svg>

        {/* Stage chip */}
        <div className="absolute left-4 top-4 rounded-full bg-ivory/95 px-3.5 py-1.5 text-xs font-extrabold text-forest shadow">
          Stage {stage.id}/4 · <span className="text-leaf">{stage.window}</span>
        </div>
        <div className="absolute right-4 top-4 rounded-full bg-amber px-3 py-1.5 text-xs font-extrabold text-forest shadow">
          🎬 Animated Guide
        </div>
      </div>

      {/* Captions bilingual */}
      <div className="px-5 pb-2 pt-4 sm:px-6">
        <h3 className="font-display text-xl font-extrabold text-amber-soft">
          {stage.title} <span className="text-sm font-bold text-ivory/70">· {stage.titleHi}</span>
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-ivory/90">{stage.en}</p>
        <p className="mt-1 text-sm leading-relaxed text-ivory/65">{stage.hi}</p>
      </div>

      {/* Timeline */}
      <div className="flex items-center gap-3 px-5 pb-5 pt-3 sm:px-6">
        <button
          onClick={() => setPlaying(!playing)}
          aria-label={playing ? "Pause tutorial" : "Play tutorial"}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber text-forest shadow transition-transform active:scale-90"
        >
          {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
        </button>
        <button
          onClick={() => {
            setProgress(0);
            setPlaying(true);
          }}
          aria-label="Restart tutorial"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ivory/15 text-ivory transition-colors hover:bg-ivory/25"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
        <input
          type="range"
          min={0}
          max={1000}
          value={Math.round(progress * 1000)}
          onChange={(e) => seek(Number(e.target.value) / 1000)}
          aria-label="Tutorial timeline scrubber"
          className="h-2 w-full cursor-pointer appearance-none rounded-full bg-ivory/20 accent-amber"
          style={{
            background: `linear-gradient(to right, #F59E0B ${progress * 100}%, rgba(250,246,240,0.2) ${progress * 100}%)`,
          }}
        />
        <span className="w-14 shrink-0 text-right font-mono text-xs font-bold text-ivory/80">
          {fmtTime(progress * DURATION)} / 0:32
        </span>
      </div>

      {/* Stage tabs */}
      <div className="grid grid-cols-4 gap-1.5 px-5 pb-5 sm:px-6">
        {STAGES.map((s, i) => (
          <button
            key={s.id}
            onClick={() => setProgress((i + 0.001) / STAGES.length)}
            className={`rounded-xl px-2 py-2 text-[10.5px] font-bold leading-tight transition-colors ${
              stageIndex === i
                ? "bg-amber text-forest"
                : "bg-ivory/12 text-ivory/75 hover:bg-ivory/20"
            }`}
          >
            {s.id}. {s.title}
          </button>
        ))}
      </div>
    </div>
  );
}

function fmtTime(ms: number) {
  const s = Math.floor(ms / 1000);
  return `0:${String(s).padStart(2, "0")}`;
}

/* ---------------- Scenes (stylized SVG animations) ---------------- */

function SceneScarify({ p }: { p: number }) {
  const seedY = 40 + Math.min(1, p * 3) * 95; // seed drops in
  return (
    <g>
      {/* bowl */}
      <ellipse cx="200" cy="205" rx="120" ry="16" fill="#8A9E85" opacity="0.35" />
      <path d="M80 165 Q200 260 320 165 L320 175 Q200 250 80 175 Z" fill="#D9C9A8" />
      <ellipse cx="200" cy="170" rx="118" ry="26" fill="#4A7F92" />
      <ellipse cx="200" cy="168" rx="110" ry="22" fill="#5FA3B5" opacity="0.85" />
      {/* ripples */}
      {[0, 0.66, 1.33].map((delay, i) => (
        <circle
          key={i}
          cx="200"
          cy="168"
          r="18"
          fill="none"
          stroke="#FAF6F0"
          strokeWidth="1.5"
          className="ripple"
          style={{ animationDelay: `${delay}s` }}
        />
      ))}
      {/* bubbles */}
      {[130, 200, 270].map((x, i) => (
        <circle
          key={x}
          cx={x}
          cy={175 - i * 4}
          r={2 + (i % 2)}
          fill="#FAF6F0"
          opacity="0.6"
          className="bubble"
          style={{ animationDelay: `${i * 0.7}s` }}
        />
      ))}
      {/* falling seed */}
      <ellipse
        cx="200"
        cy={seedY}
        rx="11"
        ry="14"
        fill="#2E2A22"
        transform={`rotate(${p * 90} 200 ${seedY})`}
      />
      <circle cx="204" cy={seedY - 5} r="2.5" fill="#5A5348" />
      {/* scarification marks */}
      {p > 0.25 && (
        <g
          stroke="#FCD34D"
          strokeWidth="2"
          strokeLinecap="round"
          opacity={Math.min(1, (p - 0.25) * 4)}
        >
          <line x1="150" y1="70" x2="166" y2="58" />
          <line x1="246" y1="72" x2="234" y2="58" />
          <text x="200" y="52" textAnchor="middle" fill="#FCD34D" fontSize="11" fontWeight="700">
            gentle scratch ✧
          </text>
        </g>
      )}
      <text
        x="200"
        y="243"
        textAnchor="middle"
        fill="#FAF6F0"
        opacity="0.75"
        fontSize="10"
        fontWeight="600"
      >
        Bowl of water · change daily
      </text>
    </g>
  );
}

function SceneSprout({ p }: { p: number }) {
  const stem = 8 + p * 46;
  return (
    <g>
      {/* sun */}
      <circle cx="330" cy="52" r="22" fill="#F59E0B" opacity={0.85 + Math.sin(p * 6) * 0.1} />
      <g stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" opacity="0.8">
        {[0, 45, 90, 135].map((a) => (
          <line
            key={a}
            x1={330 + 30 * Math.cos((a * Math.PI) / 180)}
            y1={52 + 30 * Math.sin((a * Math.PI) / 180)}
            x2={330 + 38 * Math.cos((a * Math.PI) / 180)}
            y2={52 + 38 * Math.sin((a * Math.PI) / 180)}
          />
        ))}
      </g>
      {/* bowl */}
      <ellipse cx="200" cy="205" rx="120" ry="16" fill="#8A9E85" opacity="0.35" />
      <path d="M80 165 Q200 260 320 165 L320 175 Q200 250 80 175 Z" fill="#D9C9A8" />
      <ellipse cx="200" cy="170" rx="118" ry="26" fill="#4A7F92" />
      <ellipse cx="200" cy="168" rx="110" ry="22" fill="#5FA3B5" opacity="0.85" />
      {/* seed */}
      <ellipse cx="200" cy="172" rx="11" ry="14" fill="#2E2A22" />
      {/* growing sprout */}
      <path
        d={`M200 168 Q${196 - p * 8} ${168 - stem / 2} 200 ${168 - stem}`}
        stroke="#3FA65B"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
      {p > 0.45 && (
        <g opacity={Math.min(1, (p - 0.45) * 3)}>
          <path d="M200 150 Q178 138 168 122 Q192 124 202 138 Z" fill="#3FA65B" />
          <path d="M200 142 Q222 130 232 114 Q208 116 198 130 Z" fill="#2E7D44" />
        </g>
      )}
      <text
        x="200"
        y="243"
        textAnchor="middle"
        fill="#FAF6F0"
        opacity="0.75"
        fontSize="10"
        fontWeight="600"
      >
        Warm sunlight · emerald sprout in 4–7 days
      </text>
    </g>
  );
}

function ScenePotting({ p }: { p: number }) {
  const root = 12 + p * 30;
  return (
    <g>
      {/* pot */}
      <path d="M110 150 L290 150 L268 232 Q200 240 132 232 Z" fill="#B4643C" />
      <rect x="104" y="142" width="192" height="16" rx="6" fill="#8A4E2E" />
      {/* soil */}
      <path d="M116 158 L284 158 L266 176 Q200 182 134 176 Z" fill="#4A3524" />
      {/* roots growing */}
      <g stroke="#F5EFE6" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.9">
        <path d={`M200 168 Q188 ${172 + root} 176 ${172 + root + 8}`} />
        <path d={`M200 168 L200 ${174 + root}`} />
        <path d={`M200 168 Q212 ${172 + root} 224 ${172 + root + 8}`} />
      </g>
      {/* standing water */}
      <rect x="112" y="132" width="176" height="12" rx="5" fill="#5FA3B5" opacity="0.85" />
      {[130, 200, 268].map((x, i) => (
        <circle
          key={x}
          cx={x}
          cy={138 - i * 2}
          r="2"
          fill="#FAF6F0"
          opacity="0.6"
          className="bubble"
          style={{ animationDelay: `${i * 0.8}s` }}
        />
      ))}
      {/* sprout above */}
      <path d="M200 132 L200 100" stroke="#3FA65B" strokeWidth="5" strokeLinecap="round" />
      <g opacity={0.5 + p * 0.5}>
        <path d="M200 108 Q180 98 172 84 Q194 86 204 98 Z" fill="#3FA65B" />
        <path d="M200 102 Q220 92 228 78 Q206 80 196 92 Z" fill="#2E7D44" />
      </g>
      <text
        x="200"
        y="245"
        textAnchor="middle"
        fill="#FAF6F0"
        opacity="0.75"
        fontSize="10"
        fontWeight="600"
      >
        Wide pot · 2–3 in standing water · no fertiliser yet
      </text>
    </g>
  );
}

function SceneBloom({ p }: { p: number }) {
  const pads = [0.03, 0.12, 0.21, 0.3].map((t, i) => ({
    x: [120, 275, 165, 305][i],
    y: [150, 142, 172, 178][i],
    r: (20 + (i % 2) * 9) * (0.35 + 0.65 * Math.min(1, Math.max(0, (p - t) * 6))),
  }));
  const bloom = Math.min(1, Math.max(0, (p - 0.45) * 2.2));
  const petal = (angle: number, len: number, w: number) => {
    const a = ((angle - 90) * Math.PI) / 180;
    const x = 200 + Math.cos(a) * len * bloom;
    const y = 128 + Math.sin(a) * len * bloom;
    const cx = 200 + Math.cos(a) * len * 0.55;
    const cy = 128 + Math.sin(a) * len * 0.55;
    return `M200 128 Q${cx - w} ${cy - w * 0.4} ${x} ${y} Q${cx + w} ${cy + w * 0.4} 200 128 Z`;
  };
  return (
    <g>
      {/* water surface */}
      <rect x="0" y="150" width="400" height="100" fill="#4A7F92" opacity="0.6" />
      <ellipse cx="200" cy="152" rx="210" ry="14" fill="#5FA3B5" opacity="0.7" />
      {/* pads */}
      {pads.map((pad, i) => (
        <g key={i} opacity={pad.r > 0 ? 1 : 0}>
          <ellipse cx={pad.x} cy={pad.y} rx={pad.r} ry={pad.r * 0.38} fill="#2E7D44" />
          <ellipse
            cx={pad.x}
            cy={pad.y}
            rx={pad.r * 0.75}
            ry={pad.r * 0.28}
            fill="#3FA65B"
            opacity="0.7"
          />
        </g>
      ))}
      {/* bloom */}
      <g>
        {[-70, -35, 0, 35, 70].map((angle, i) => (
          <path
            key={angle}
            d={petal(angle, i % 2 ? 34 : 44, 12)}
            fill={i % 2 ? "#E88AAB" : "#F4A8C2"}
            stroke="#D96B96"
            strokeWidth="1"
          />
        ))}
        <circle cx="200" cy="128" r={10 * bloom + 3} fill="#FCD34D" />
      </g>
      <text
        x="200"
        y="240"
        textAnchor="middle"
        fill="#FAF6F0"
        opacity="0.8"
        fontSize="10"
        fontWeight="600"
      >
        🎥 Film your bloom · tag @loto_crunch on Instagram
      </text>
    </g>
  );
}
