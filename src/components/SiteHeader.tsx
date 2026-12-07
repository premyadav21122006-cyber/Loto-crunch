import { ShoppingBag, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useOrder } from "@/lib/order-store";
import { playKeyClick } from "@/lib/audio";
import logo from "@/assets/logo.png.asset.json";

const NAV = [
  { label: "Flavor Lab", href: "#flavor-lab" },
  { label: "Seed Hunt", href: "#seed-hunt" },
  { label: "Recipe", href: "#recipe" },
  { label: "FAQ", href: "#faq" },
];

export function SiteHeader() {
  const { openOrder, user, customerId, profile, cartQty, myOrders } = useOrder();

  return (
    <header className="sticky top-0 z-40 border-b border-forest/10 bg-ivory/90 backdrop-blur-md">
      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-4 py-2.5 sm:px-6 md:flex">
        <a href="#top" className="flex min-w-0 items-center gap-2.5" aria-label="Loto Crunch home">
          <img
            src={logo.url}
            alt="Loto Crunch logo"
            className="h-10 w-10 shrink-0 rounded-xl bg-card object-contain p-0.5"
          />
          <span className="truncate font-display text-lg font-extrabold tracking-tight text-forest">
            Loto<span className="text-leaf"> Crunch</span>
          </span>
        </a>
        <nav className="ml-auto hidden items-center gap-1 md:flex" aria-label="Primary">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={playKeyClick}
              className="rounded-full px-3.5 py-2 text-sm font-semibold text-forest/80 transition-colors hover:bg-cream hover:text-forest"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 md:ml-2">
          <button
            type="button"
            onClick={() => {
              playKeyClick();
              openOrder(undefined, customerId ? "history" : "account");
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-forest/20 bg-cream px-3 py-1.5 text-xs font-extrabold text-forest transition-colors hover:bg-forest hover:text-ivory"
            title={
              customerId ? "View your saved profile & order history" : "Sign in with Google Account"
            }
          >
            <UserCheck className="h-3.5 w-3.5 text-leaf" />
            <span className="max-w-28 truncate">
              {profile?.name || user?.displayName || user?.email || "Google Login"}
            </span>
            {myOrders.length > 0 && (
              <span className="rounded-full bg-leaf px-1.5 py-0.2 text-[10px] text-ivory">
                {myOrders.length}
              </span>
            )}
          </button>

          <Button
            onClick={() => {
              playKeyClick();
              openOrder(undefined, "cart");
            }}
            className="rounded-full bg-forest px-4 py-2 text-sm font-bold text-ivory shadow-sm transition-transform hover:scale-[1.03] active:scale-95"
          >
            <ShoppingBag className="mr-1.5 h-3.5 w-3.5 text-amber-soft" />
            Cart ({cartQty})
          </Button>
        </div>
      </div>
      <nav
        className="grid grid-cols-4 border-t border-forest/10 px-2 md:hidden"
        aria-label="Mobile navigation"
      >
        {NAV.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="flex min-h-11 items-center justify-center text-xs font-bold text-forest"
          >
            {item.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
