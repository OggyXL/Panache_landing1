import { describe, expect, it } from "vitest";
import { calculateGst } from "./logic";

describe("calculateGst", () => {
  it("adds GST and splits CGST/SGST for intra-state supply", () => {
    const r = calculateGst({
      amount: 1000,
      rate: 18,
      mode: "exclusive",
      supply: "intra",
    });
    expect(r.gst).toBe(180);
    expect(r.gross).toBe(1180);
    expect(r.cgst).toBe(90);
    expect(r.sgst).toBe(90);
    expect(r.igst).toBe(0);
  });

  it("removes GST from an inclusive amount", () => {
    const r = calculateGst({
      amount: 1180,
      rate: 18,
      mode: "inclusive",
      supply: "inter",
    });
    expect(r.net).toBeCloseTo(1000, 10);
    expect(r.gst).toBeCloseTo(180, 10);
    expect(r.igst).toBeCloseTo(180, 10);
    expect(r.cgst).toBe(0);
  });

  it("supports 0% and niche rates", () => {
    expect(
      calculateGst({ amount: 500, rate: 0, mode: "exclusive", supply: "intra" })
        .gross,
    ).toBe(500);
    expect(
      calculateGst({
        amount: 100_000,
        rate: 3,
        mode: "exclusive",
        supply: "intra",
      }).gst,
    ).toBe(3000);
  });

  it("rejects invalid input", () => {
    expect(() =>
      calculateGst({ amount: 0, rate: 5, mode: "exclusive", supply: "intra" }),
    ).toThrow("Amount");
    expect(() =>
      calculateGst({
        amount: 10,
        rate: -5,
        mode: "exclusive",
        supply: "intra",
      }),
    ).toThrow("rate");
  });
});
