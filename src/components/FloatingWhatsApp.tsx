import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useOrder } from "@/lib/order-store";
import { playBlip, playKeyClick } from "@/lib/audio";

export function FloatingWhatsApp() {
  const { openOrder } = useOrder();
  const [toast, setToast] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setToast(true), 3200);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <div className="fixed bottom-5 right-4 z-[60] flex flex-col items-end gap-2.5 sm:bottom-7 sm:right-6">
      {/* Preview toast */}
      {toast && !dismissed && (
        <div className="flex max-w-[16rem] items-start gap-2.5 rounded-2xl rounded-br-md bg-forest p-3.5 text-ivory shadow-2xl">
          <span className="text-lg">🌱</span>
          <div className="text-xs leading-relaxed">
            <p className="font-bold">Craving crunch?</p>
            <p className="mt-0.5 text-ivory/75">
              Order Magic Masala on WhatsApp — we reply in minutes.
            </p>
          </div>
          <button
            onClick={() => {
              playKeyClick();
              setDismissed(true);
            }}
            aria-label="Dismiss toast"
            className="rounded-full p-0.5 text-ivory/60 transition-colors hover:text-ivory"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <button
        onClick={() => {
          playBlip();
          setToast(false);
          openOrder();
        }}
        aria-label="Order on WhatsApp"
        className="flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] shadow-[0_12px_30px_-8px_rgba(37,211,102,0.7)] transition-transform hover:scale-110 active:scale-95"
      >
        <WhatsAppIcon className="h-7 w-7 text-forest" />
      </button>
    </div>
  );
}

export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.04 2a9.9 9.9 0 0 0-8.51 14.93L2 22l5.2-1.5A9.9 9.9 0 1 0 12.04 2Zm0 18.1a8.1 8.1 0 0 1-4.13-1.13l-.3-.18-3.08.89.83-3-.2-.31a8.1 8.1 0 1 1 6.88 3.73Zm4.45-6.08c-.24-.12-1.44-.71-1.66-.79-.22-.08-.39-.12-.55.12-.16.24-.63.79-.77.95-.14.16-.28.18-.53.06a6.63 6.63 0 0 1-1.95-1.2 7.35 7.35 0 0 1-1.35-1.68c-.14-.24-.02-.37.1-.5.12-.11.26-.29.39-.43.13-.14.18-.24.27-.4.09-.16.05-.3-.02-.43-.07-.12-.55-1.32-.75-1.81-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.43.06-.65.3-.22.24-.86.84-.86 2.05s.88 2.38 1 2.54c.12.16 1.73 2.65 4.2 3.71.59.26 1.05.41 1.4.52.6.19 1.14.16 1.56.1.48-.07 1.44-.59 1.65-1.16.2-.57.2-1.05.14-1.16-.06-.1-.22-.16-.46-.28Z" />
    </svg>
  );
}
