import { describe, expect, it } from "vitest";
import { BRAND, NUTRITION, PACK_INGREDIENTS, PACK_ALLERGENS } from "@/lib/brand";

describe("Approved uploaded packaging facts", () => {
  it("uses the new FSSAI reference", () => expect(BRAND.fssai).toBe("20826007003085"));
  it("uses the 20g serving", () => expect(NUTRITION.serving).toBe("20g"));
  it("uses 78.6 kcal per serving", () => expect(NUTRITION.calories).toBe("78.6 kcal"));
  it("uses 1.0g protein per serving", () => expect(NUTRITION.protein).toBe("1.0g"));
  it("uses the approved 2.8g carbohydrate label value", () => expect(NUTRITION.carbs).toBe("2.8g"));
  it("uses 2.8g fat per serving", () => expect(NUTRITION.fat).toBe("2.8g"));
  it("uses 160mg sodium per serving", () => expect(NUTRITION.sodium).toBe("160mg"));
  it("uses the uploaded ingredient proportions", () =>
    expect(PACK_INGREDIENTS).toBe(
      "Makhana (Fox Nuts – 51%), Masala Mix (30%), Ghee (14%), Salt (5%).",
    ));
  it("retains milk and shared-facility allergens", () =>
    expect(PACK_ALLERGENS).toBe(
      "Contains Milk (Ghee). Processed in a facility that may also process Peanuts, Tree Nuts, and Soy.",
    ));
});
