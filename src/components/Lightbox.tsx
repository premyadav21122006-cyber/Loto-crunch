import { useEffect, useRef, useState, type ReactNode } from "react";
import { X, ZoomIn, ZoomOut, Maximize } from "lucide-react";

/**
 * High-res lightbox for packaging inspection.
 * Wheel zoom anchors the point under the cursor; pinch arrives as ctrl+wheel
 * and is handled by the same non-passive listener.
 */
export function Lightbox({
  open,
  onClose,
  src,
  alt,
  children,
}: {
  open: boolean;
  onClose: () => void;
  src?: string | undefined;
  alt?: string | undefined;
  children?: ReactNode;
}) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const stateRef = useRef({ zoom: 1, offset: { x: 0, y: 0 } });
  const dragStart = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  useEffect(() => {
    stateRef.current = { zoom, offset };
  }, [zoom, offset]);

  useEffect(() => {
    if (open) {
      setZoom(1);
      setOffset({ x: 0, y: 0 });
    }
  }, [open, src]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el || !open) return;
    const MIN = 1;
    const MAX = 4;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 100 : 1);
      const s = stateRef.current;
      const next = Math.min(MAX, Math.max(MIN, s.zoom * Math.exp(-dy * 0.0018)));
      const rect = el.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const k = next / s.zoom;
      setZoom(next);
      setOffset({
        x: px - (px - s.offset.x) * k,
        y: py - (py - s.offset.y) * k,
      });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-forest/90 p-3 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={alt ?? "Packaging inspection"}
      onClick={onClose}
    >
      <button
        onClick={onClose}
        aria-label="Close viewer"
        className="absolute right-4 top-4 z-10 rounded-full bg-ivory p-2.5 text-forest shadow-lg transition-transform hover:scale-105"
      >
        <X className="h-5 w-5" />
      </button>
      <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-ivory/95 px-2 py-1.5 shadow-lg">
        <button
          aria-label="Zoom out"
          className="rounded-full p-2 text-forest hover:bg-cream"
          onClick={(e) => {
            e.stopPropagation();
            setZoom((z) => Math.max(1, z - 0.5));
          }}
        >
          <ZoomOut className="h-4 w-4" />
        </button>
        <span className="w-12 text-center text-xs font-bold text-forest">
          {Math.round(zoom * 100)}%
        </span>
        <button
          aria-label="Zoom in"
          className="rounded-full p-2 text-forest hover:bg-cream"
          onClick={(e) => {
            e.stopPropagation();
            setZoom((z) => Math.min(4, z + 0.5));
          }}
        >
          <ZoomIn className="h-4 w-4" />
        </button>
        <button
          aria-label="Reset zoom"
          className="rounded-full p-2 text-forest hover:bg-cream"
          onClick={(e) => {
            e.stopPropagation();
            setZoom(1);
            setOffset({ x: 0, y: 0 });
          }}
        >
          <Maximize className="h-4 w-4" />
        </button>
      </div>
      <div
        ref={viewportRef}
        className="max-h-[calc(100dvh-8rem)] w-full max-w-3xl touch-none cursor-zoom-in overflow-hidden rounded-2xl bg-ivory shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        onDoubleClick={() => {
          setZoom((z) => (z > 1.5 ? 1 : 2.5));
          setOffset({ x: 0, y: 0 });
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          dragStart.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
        }}
        onPointerMove={(e) => {
          if (!dragStart.current || zoom <= 1) return;
          const d = dragStart.current;
          setOffset({ x: d.ox + (e.clientX - d.x), y: d.oy + (e.clientY - d.y) });
        }}
        onPointerUp={() => (dragStart.current = null)}
      >
        <div
          style={{
            transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
            transformOrigin: "0 0",
            transition: "transform 60ms linear",
          }}
        >
          {src ? (
            <img
              src={src}
              alt={alt}
              className="max-h-[calc(100dvh-8rem)] w-full object-contain"
              draggable={false}
            />
          ) : (
            children
          )}
        </div>
      </div>
    </div>
  );
}
