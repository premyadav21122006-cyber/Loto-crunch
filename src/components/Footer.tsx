import { Clock, Mail, MapPin, Phone, Send } from "lucide-react";
import { BRAND, RETAIL_PARTNER, ROASTERY_ADDRESS, waLink, WHATSAPP_DISPLAY } from "@/lib/brand";
import { playKeyClick } from "@/lib/audio";
import logo from "@/assets/logo.png.asset.json";

export function Footer() {
  return (
    <footer className="bg-forest pb-10 pt-14 text-ivory">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-10 md:grid-cols-3">
          {/* Brand & Founder Story */}
          <div>
            <div className="flex items-center gap-3">
              <img
                src={logo.url}
                alt="Loto Crunch logo"
                className="h-16 w-16 rounded-2xl bg-ivory object-contain p-1.5"
              />
              <div>
                <p className="font-display text-2xl font-extrabold">
                  Loto<span className="text-amber-soft"> Crunch</span>
                </p>
                <p className="font-hand text-lg text-ivory/70">pure lotus, pure crunch</p>
              </div>
            </div>

            <div className="mt-4 flow-root overflow-hidden rounded-2xl border border-ivory/15 bg-ivory/5 p-3.5 text-xs leading-relaxed text-ivory/80">
              <img
                src="/assets/aistudio/IMG_20261207_163635_066e7243.jpg"
                alt="Prem and Punita — Loto Crunch founders"
                className="float-left mr-3.5 mb-2 aspect-[4/5] w-28 rounded-xl object-cover object-top sm:w-32"
              />
              <p className="font-display text-sm font-extrabold text-amber-soft">
                Ek chhoti si shuruaat, bade sapne ke saath 🪷
              </p>
              <p className="mt-1.5">
                Loto Crunch abhi naya hai. Hum bhai-behen, Prem aur Punita, aur do dost, Naveen aur
                Deepak, ne mil kar ek chhota sa sapna shuru kiya hai: makhana ko ek saaf-suthra,
                swaadisht snack banana.
              </p>
              <p className="mt-2">
                Prem food technology ka student hai, aur humne seekha hai ki achha khana wahi jo dil
                se aur ache se bana ho. Abhi hum sab kuch seekh rahe hain: recipes bana rahe hain,
                badal rahe hain, aur aapki raay se behtar kar rahe hain.
              </p>
              <p className="mt-2 font-semibold text-ivory">
                Humara pehla packet aapke ghar aaye, ye hamare liye bahut bada din hoga. Aapka saath
                chahiye. 🪷
              </p>
            </div>

            <p className="mt-3 text-xs font-semibold text-ivory/50">
              Mfd. by {BRAND.manufacturer} · FSSAI Reg. No. {BRAND.fssai}
            </p>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-display text-lg font-extrabold text-amber-soft">Talk to us</h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a
                  href={waLink("Hi Loto Crunch! 🌱 I'd like to know more about your makhana.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={playKeyClick}
                  className="inline-flex items-center gap-2.5 font-semibold text-ivory/85 transition-colors hover:text-amber-soft"
                >
                  <Send className="h-4 w-4 text-amber-soft" /> WhatsApp Orders · {WHATSAPP_DISPLAY}
                </a>
              </li>
              <li className="flex items-center gap-2.5 text-ivory/85">
                <Phone className="h-4 w-4 text-amber-soft" /> Support · {BRAND.supportPhone}
              </li>
              <li>
                <a
                  href={`mailto:${BRAND.email}`}
                  className="inline-flex items-center gap-2.5 text-ivory/85 transition-colors hover:text-amber-soft"
                >
                  <Mail className="h-4 w-4 text-amber-soft" /> {BRAND.email}
                </a>
              </li>
              <li>
                <a
                  href={BRAND.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 text-ivory/85 transition-colors hover:text-amber-soft"
                >
                  📸 {BRAND.instagramHandle} — seed hunt stories & flavor drops
                </a>
              </li>
            </ul>
          </div>

          {/* Locations */}
          <div>
            <h3 className="font-display text-lg font-extrabold text-amber-soft">
              Find the roastery
            </h3>
            <ul className="mt-4 space-y-4 text-sm">
              <li className="flex items-start gap-2.5 text-ivory/85">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-soft" />
                <span>
                  <strong className="text-ivory">Batch Roastery:</strong> {ROASTERY_ADDRESS}
                </span>
              </li>
              <li className="flex items-start gap-2.5 text-ivory/85">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-soft" />
                <span>
                  <strong className="text-ivory">Retail Partner:</strong> {RETAIL_PARTNER.name},{" "}
                  {RETAIL_PARTNER.address}
                  <span className="mt-1 flex items-center gap-1.5 text-xs text-ivory/60">
                    <Clock className="h-3 w-3" /> {RETAIL_PARTNER.hours} · {RETAIL_PARTNER.payment}
                  </span>
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-ivory/15 pt-6 text-xs text-ivory/50">
          <p suppressHydrationWarning>
            © {new Date().getFullYear()} Loto Crunch Foods · Hisar & Kolkata
          </p>
          <p>Naturally gluten-free · Zero palm oil · Zero maida · Zero trans fat</p>
        </div>
      </div>
    </footer>
  );
}
