import { ChevronDown } from "lucide-react";
import { FAQS } from "@/lib/brand";
import { playKeyClick } from "@/lib/audio";

export function Faq() {
  return (
    <section id="faq" className="bg-ivory py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="text-center">
          <span className="inline-block rounded-full bg-cream px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest text-leaf">
            Crunch questions, answered
          </span>
          <h2 className="mt-3 font-display text-4xl font-extrabold text-forest sm:text-5xl">FAQ</h2>
        </div>

        <div className="mt-8 space-y-3">
          {FAQS.map((item, i) => (
            <details
              key={item.q}
              className="group rounded-2xl border border-forest/12 bg-white shadow-sm open:border-leaf/40 open:shadow-md"
            >
              <summary
                onClick={playKeyClick}
                className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left font-display text-base font-extrabold text-forest [&::-webkit-details-marker]:hidden"
              >
                <span>
                  <span className="mr-2 font-mono text-xs font-bold text-amber">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {item.q}
                </span>
                <ChevronDown className="h-5 w-5 shrink-0 text-leaf transition-transform group-open:rotate-180" />
              </summary>
              <p className="px-5 pb-5 pl-[3.4rem] text-sm leading-relaxed text-forest/75">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
