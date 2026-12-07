# Golden Lotus Makhana Market

Build a modern, high-conversion Gen-Z DTC e-commerce web application for "Loto Crunch" (Artisanal Roasted Makhana / Fox Nuts brand) with interactive packaging inspection decks, tactile sound effects, WhatsApp direct ordering, and a viral Golden Lotus Seed campaign.

### 1. Brand Identity & Core Philosophy

- Brand Name: Loto Crunch
- Tagline: "Pure Lotus, Pure Crunch" (Subtext: Freshly roasted makhana, made in small batches)
- Sourcing & Quality: 100% Jumbo Phool Makhana directly sourced from Mithila, Bihar natural ponds. Slow roasted in small iron kadhais with kitchen spices. Zero palm oil, zero maida, zero chemical tastemakers, naturally gluten-free, zero trans fat.
- Founders: Kabir & Ananya (brother-sister duo from Hisar & Kolkata, inspired by childhood sham ki chai with roasted makhana).
- Regulatory & Firm: Manufactured by Premsukh Yadav (Loto Crunch Foods). FSSAI Reg. No. 20826007000065.
- Official Logo: Embedded consistently across header, cards, and footer (`/assets/aistudio/1788406272417_17ae0013.png`).

### 2. Contact, Locations & Distribution

- WhatsApp Ordering Number: +91 82789 89541 (wa.me/918278989541)
- Support Phone: +91 80847 90431
- Official Email: lotocrunch@gmail.com
- Instagram: @loto_crunch (https://instagram.com/loto_crunch)
- Batch Roastery Address: Jindal Adarsh Colony, Hisar (rural)(146), Hisar, Haryana - 125001
- Offline Retail Partner: Arun Tea Stall, Purna Das Road, South Kolkata, West Bengal - 700029 (Daily 6:30 AM to 10:00 PM, UPI/Cash accepted)
- Delivery Terms: Direct home delivery across all pin codes in Hisar and Kolkata. Free delivery on orders of ₹299+ (7+ packs). Flat ₹40 for smaller orders. 24–48 hours dispatch.

### 3. Product Lineup (Flavor Lab)

- Signature Live Flavor: "Magic Masala" (21g Pouch @ ₹45). Slow roasted with amchur, cumin, black salt & mild Kashmiri chilli.
- 3 Coming Soon Flavors: "Gur Tadka" (Organic jaggery, crushed fennel, toasted sesame), "Desi Ghee Roast" (Pure cow ghee, Himalayan rock salt), and "Plain Roasted" (100% oil-free, dry roasted).
- STRICT RULE for Coming Soon Flavors: Rendered in sleek frosted glass cards with the official Loto Crunch logo and "Next Batch in Prep" badge. STRICTLY NO price and NO net weight displayed.

### 4. Interactive Hero & Makhana Function Deck

- Interactive Makhana Console: Allows switching views using tactile on-screen keys AND physical keyboard keys (1, 2, 3, 4):
  - [1] Front Pouch (Official 21g Magic Masala pack)
  - [2] Why Choose Our Makhana (Official packaging graphic)
  - [3] Why Makhana Benefits (Superfood health panel)
  - [4] Nutrition & Back Label (78.6 kcal / 20g, FSSAI info)
- Tactile Crunch Engine:
  - Synthesized Web Audio API sound effects: snappy mechanical keycap click on button press, and crispy makhana crunch pop sound on click/spacebar (zero external audio files, works offline).
  - Pressing [Space] or clicking the makhana image triggers an animated crunch pop with floating badges ("⚡ CRUNCH!", "💥 POPPED!", "✨ CRISP").
  - Live Crunch Counter that increments in real-time.
  - Floating Macro HUD tags over the pouch (Calories: 78.6 kcal, Protein: 2.1g).
  - High-res Lightbox modal for packaging inspection.

### 5. Golden Lotus Seed Viral Campaign & QR Video Tutorial

- Campaign Premise: Real viable Sacred Lotus (Nelumbo nucifera) seeds tucked inside lucky 21g Magic Masala packets.
- QR Code Functionality (100% Working):
  - Clicking the packaging "SCAN TO PLANT" QR code or "Scan & Watch Video Tutorial" button opens the interactive video tutorial player.
  - Interactive In-App Camera Scanner with live viewfinder laser line (`navigator.mediaDevices.getUserMedia`) and automatic detection fallback.
  - 4-Stage Planting Video Guide with play/pause, timeline scrubber, and bilingual (Hindi & English) instructions:
    - Stage 1 (Day 1–3): Seed scarification & water bowl soaking.
    - Stage 2 (Day 4–7): First emerald green sprout emergence.
    - Stage 3 (Day 8–14): Root development & soil potting with standing water.
    - Stage 4 (Bloom): Full floating lotus pad bloom.
- Campaign Reward: User records planting video, posts on Instagram Story tagging @loto_crunch, and receives a free unreleased Special Flavor pack delivered to their door.

### 6. Canva Posters & 2-Minute Chaat Recipe Integration

- "Quick Recipe: 2-Minute Makhana Chaat" Card:
  - Step 1: Roast 1 cup makhana in a pan with 1 tsp oil/ghee.
  - Step 2: Add chaat masala, rock salt, and a pinch of red chilli.
  - Step 3: Mix well, garnish, and enjoy!
  - Tags: Tasty · Healthy · Ready in 2 mins.
- Full Poster Viewers: High-resolution zoom inspection for both "Why Choose Our Makhana? Small Bites Big Benefits" and "Why Makhana? Crunchy Light Masaledaar".
- Packaging Freshness & Safety Notice: "Keep the pack sealed to maintain freshness. Do not buy if the pack is tampered or damaged."

### 7. UI/UX Design System & Layout

- Aesthetic: Modern luxury Gen-Z DTC snack style (rich forest green `#14281E`, warm cream `#F5EFE6`, ivory `#FAF6F0`, warm amber `#F59E0B`, sage `#8A9E85`).
- Running Marquee Ticker: Continuous smooth ticker banner highlighting the QR video tutorial, small batch roasting, and seed hunt.
- WhatsApp Order Modal: Interactive quantity stepper, live subtotal & free delivery progress calculator, city selector (Hisar / Kolkata / Other), name/notes fields, generating prefilled WhatsApp messages.
- Sticky Floating WhatsApp Button with preview toast and click sound.
- 6-Question Accordion FAQ covering shelf life (4 months), airtight storage tips, delivery pin codes, UPI/COD payments, gluten-free certification, and allergen info.
- Fully responsive, accessible, zero broken images, zero placeholder links.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://golden-lotus-makhana-market.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/c103b9dc-4975-477c-afe2-38b3e359ded1).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
