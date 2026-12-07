/**
 * Loto Crunch — single source of truth for brand facts, contact details,
 * products and campaign copy. No placeholder values anywhere.
 */

export const BRAND = {
  name: "Loto Crunch",
  tagline: "Pure Lotus, Pure Crunch",
  subtext: "Freshly roasted makhana, made in small batches",
  fssai: "20826007003085",
  manufacturer: "Premsukh Yadav (Loto Crunch Foods)",
  instagram: "https://instagram.com/loto_crunch",
  instagramHandle: "@loto_crunch",
  email: "lotocrunch@gmail.com",
  supportPhone: "+91 80847 90431",
} as const;

export const WHATSAPP_NUMBER = "918278989541"; // +91 82789 89541
export const WHATSAPP_DISPLAY = "+91 82789 89541";
export const waLink = (text: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

export const ROASTERY_ADDRESS = "Jindal Adarsh Colony, Hisar (Rural)(146), Hisar, Haryana - 125001";

export const RETAIL_PARTNER = {
  name: "Arun Tea Stall",
  address: "Purna Das Road, South Kolkata, West Bengal - 700029",
  hours: "Daily 6:30 AM – 10:00 PM",
  payment: "UPI / Cash accepted",
} as const;

export const DELIVERY = {
  freeAbove: 500,
  freeAbovePacks: 10,
  flatFee: 40,
  dispatch: "24–48 hours dispatch",
  note: "Direct home delivery across all pin codes in Hisar & Kolkata.",
} as const;

export type Product = {
  id: string;
  name: string;
  hindiName?: string;
  spices: string;
  status: "live" | "soon";
  price?: number;
  netWeight?: string;
  blurb: string;
  emoji: string;
};

export const PRODUCTS: Product[] = [
  {
    id: "magic-masala",
    name: "Magic Masala",
    spices: "Amchur · Cumin · Black Salt · Mild Kashmiri Chilli",
    status: "live",
    price: 50,
    netWeight: "21g",
    blurb:
      "Slow roasted in a small iron kadhai with kitchen spices — tangy, warm, dangerously snackable.",
    emoji: "🌶️",
  },
  {
    id: "gur-tadka",
    name: "Gur Tadka",
    spices: "Organic Jaggery · Crushed Fennel · Toasted Sesame",
    status: "soon",
    blurb: "Sweet meets earthy — our caramel-kissed winter batch.",
    emoji: "🍯",
  },
  {
    id: "desi-ghee-roast",
    name: "Desi Ghee Roast",
    spices: "Pure Cow Ghee · Himalayan Rock Salt",
    status: "live",
    price: 55,
    netWeight: "21g",
    blurb: "Slow tossed in ghee until every puff smells like a festival.",
    emoji: "🧈",
  },
  {
    id: "plain-roasted",
    name: "Plain Roasted",
    spices: "100% Oil-Free · Dry Roasted",
    status: "live",
    price: 45,
    netWeight: "21g",
    blurb: "The purist's pick — nothing but makhana and patience.",
    emoji: "🥣",
  },
];

export const SOURCING = [
  "100% Jumbo Phool Makhana from Mithila, Bihar natural ponds",
  "Slow roasted in small iron kadhais with kitchen spices",
  "Zero palm oil · Zero maida · Zero chemical tastemakers",
  "Naturally gluten-free · Zero trans fat",
] as const;

export const NUTRITION = {
  serving: "20g",
  calories: "78.6 kcal",
  protein: "1.0g",
  carbs: "2.8g",
  fat: "2.8g",
  sodium: "160mg",
} as const;

export const PACK_INGREDIENTS =
  "Makhana (Fox Nuts – 51%), Masala Mix (30%), Ghee (14%), Salt (5%).";
export const PACK_ALLERGENS =
  "Contains Milk (Ghee). Processed in a facility that may also process Peanuts, Tree Nuts, and Soy.";

export const FAQS = [
  {
    q: "What is the shelf life of Loto Crunch makhana?",
    a: "Every 21g pouch stays fresh for 4 months from packing. Roasted in small weekly batches, so what reaches you is never stale stock.",
  },
  {
    q: "How should I store the pack after opening?",
    a: "Keep the pack sealed to maintain freshness. Once opened, move the makhana into an airtight container and store it in a cool, dry place away from direct sunlight — it stays crunchy for days.",
  },
  {
    q: "Which pin codes do you deliver to?",
    a: "Direct home delivery across all pin codes in Hisar and Kolkata. Orders of 10+ packs (₹500+) ship free; smaller orders pay a flat ₹40. Dispatch happens within 24–48 hours.",
  },
  {
    q: "How can I pay?",
    a: "Only UPI payments are accepted for orders (Google Pay, PhonePe, Paytm, BHIM). Cash on Delivery (COD) is not available. Pay by UPI when you confirm your order on WhatsApp.",
  },
  {
    q: "Is Loto Crunch gluten-free?",
    a: "Naturally. Makhana is a lotus seed, not a grain — there is no maida, no palm oil, no chemical tastemakers and zero trans fat in any flavour.",
  },
  {
    q: "Any allergen information I should know?",
    a: PACK_ALLERGENS,
  },
] as const;
