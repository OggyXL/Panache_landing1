import { describe, expect, it } from "vitest";
import { formatINR, formatPercent, inWords } from "./money";

describe("formatINR", () => {
  it("uses Indian lakh/crore grouping", () => {
    expect(formatINR(12345678)).toBe("₹1,23,45,678");
    expect(formatINR(500000)).toBe("₹5,00,000");
    expect(formatINR(999)).toBe("₹999");
  });

  it("rounds to the requested decimals", () => {
    expect(formatINR(10258.2678, 2)).toBe("₹10,258.27");
    expect(formatINR(10258.5)).toBe("₹10,259");
  });

  it("never shows -₹0 and handles negatives and non-finite values", () => {
    expect(formatINR(-0.3)).toBe("₹0");
    expect(formatINR(-0.004, 2)).toBe("₹0.00");
    expect(formatINR(-1500)).toBe("-₹1,500");
    expect(formatINR(Infinity)).toBe("Infinity");
    expect(formatINR(NaN)).toBe("NaN");
  });
});

describe("inWords", () => {
  it("describes lakhs and crores, and nothing for smaller amounts", () => {
    expect(inWords(500000)).toBe("5 lakh");
    expect(inWords(1250000)).toBe("12.5 lakh");
    expect(inWords(12500000)).toBe("1.25 crore");
    expect(inWords(-3000000)).toBe("-30 lakh");
    expect(inWords(99999)).toBeNull();
  });
});

describe("formatPercent", () => {
  it("trims trailing zeros", () => {
    expect(formatPercent(8.5)).toBe("8.5%");
    expect(formatPercent(7.125)).toBe("7.13%");
    expect(formatPercent(12, 0)).toBe("12%");
  });
});
