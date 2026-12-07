import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import { Marquee } from "@/components/Marquee";
import { HeroConsole } from "@/components/HeroConsole";
import { FlavorLab } from "@/components/FlavorLab";
import { SeedCampaign } from "@/components/SeedCampaign";
import { RecipeCard } from "@/components/RecipeCard";
import { Faq } from "@/components/Faq";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { OrderProvider } from "@/lib/order-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      {
        title: "Loto Crunch — Pure Lotus, Pure Crunch | Artisanal Roasted Makhana",
      },
      {
        name: "description",
        content:
          "Small-batch roasted makhana (fox nuts) from Mithila, Bihar. Magic Masala 21g at ₹50, WhatsApp ordering across Hisar & Kolkata, and the Golden Lotus Seed Hunt with a 4-stage planting video tutorial.",
      },
      { property: "og:title", content: "Loto Crunch — Pure Lotus, Pure Crunch" },
      {
        property: "og:description",
        content:
          "Freshly roasted makhana, made in small batches. Order on WhatsApp · Join the Golden Lotus Seed Hunt 🌱",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Loto Crunch — Pure Lotus, Pure Crunch" },
      {
        name: "twitter:description",
        content:
          "Small-batch roasted makhana from Mithila, Bihar · WhatsApp ordering · Golden Lotus Seed Hunt 🌱",
      },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <OrderProvider>
      <div className="min-h-screen w-full overflow-x-hidden bg-ivory font-body">
        <SiteHeader />
        <Marquee />
        <main>
          <HeroConsole />
          <FlavorLab />
          <SeedCampaign />
          <RecipeCard />
          <Faq />
        </main>
        <Footer />
        <FloatingWhatsApp />
      </div>
    </OrderProvider>
  );
}
