import { describe, expect, it } from "vitest";
import { lineTotal, unitPrice } from "@/lib/pricing";
import { shirt, shirtOptions } from "@/test/catalog";

describe("unitPrice", () => {
  it("keeps White, Small, and Mountain Line at the base price", () => {
    expect(
      unitPrice(shirt.basePrice, shirtOptions.adjustments, {
        colorId: 1,
        sizeId: 1,
        designId: 1,
      }),
    ).toBe(28);
  });

  it("prices Navy, Extra Large, and Wave at $39.00", () => {
    const price = unitPrice(shirt.basePrice, shirtOptions.adjustments, {
      colorId: 2,
      sizeId: 4,
      designId: 3,
    });

    expect(price).toBe(39);
    expect(lineTotal(price, 2)).toBe(78);
  });
});
