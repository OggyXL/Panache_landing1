import { describe, expect, it } from "vitest";
import {
  add,
  average,
  decimalArithmetic,
  divisorCount,
  divisorSum,
  expandFraction,
  factorial,
  factorialTrailingZeros,
  factorize,
  formatDec,
  formatFactors,
  formatFraction,
  formatMixed,
  formatScientific,
  fractionArithmetic,
  fractionToFixed,
  type Fraction,
  hcfOf,
  integerRoot,
  isPrime,
  lcmOf,
  modulo,
  mul,
  nextPrime,
  parseDecimal,
  parseFraction,
  parseIntegerList,
  previousPrime,
  primeReport,
  radicalForm,
  roundSignificant,
  roundTo,
  type Dec,
  type RoundingMode,
} from "./logic";

const d = (text: string): Dec => {
  const v = parseDecimal(text);
  if (!v) throw new Error(`bad test input ${text}`);
  return v;
};
const f = (text: string): Fraction => {
  const v = parseFraction(text);
  if (!v) throw new Error(`bad test input ${text}`);
  return v;
};
const plain = (x: Dec, minPlaces = 0) =>
  formatDec(x, { minPlaces, group: false }).replace("−", "-");

describe("exact decimals", () => {
  it("parses and formats", () => {
    expect(plain(d("12.50"))).toBe("12.5");
    expect(plain(d("-0.004"))).toBe("-0.004");
    expect(plain(d("1e-7"))).toBe("0.0000001");
    expect(plain(d("2.5E3"))).toBe("2500");
    expect(plain(d("1,23,456.78"))).toBe("123456.78");
    expect(plain(d(".5"))).toBe("0.5");
    expect(formatDec(d("1234567.5"))).toBe("12,34,567.5");
    expect(formatDec(d("-1000"))).toBe("−1,000");
    expect(plain(d("2.5"), 3)).toBe("2.500");
  });

  it("rejects text that is not a number", () => {
    for (const bad of ["", "abc", "1.2.3", "1e", "--1", ".", "1e9999"])
      expect(parseDecimal(bad), bad).toBeNull();
  });

  it("adds and multiplies without float noise", () => {
    expect(plain(add(d("0.1"), d("0.2")))).toBe("0.3");
    expect(plain(mul(d("1.1"), d("1.1")))).toBe("1.21");
    expect(plain(mul(d("-0.5"), d("0.5")))).toBe("-0.25");
    // 123456789012345678 × 10 is far beyond 2^53 but exact here.
    expect(plain(mul(d("123456789012345678"), d("10")))).toBe(
      "1234567890123456780",
    );
  });

  it("divides into a fraction", () => {
    const third = decimalArithmetic(d("1"), "divide", d("3")) as Fraction;
    expect(formatFraction(third)).toBe("1/3");
    const two = decimalArithmetic(d("0.5"), "divide", d("0.25")) as Fraction;
    expect(formatFraction(two)).toBe("2");
    expect(() => decimalArithmetic(d("1"), "divide", d("0"))).toThrow(/zero/);
  });

  it("formats scientific notation", () => {
    expect(formatScientific(d("1234567"), 3)).toBe("1.23 × 10^6");
    expect(formatScientific(d("0.000456"), 2)).toBe("4.6 × 10^-4");
    expect(formatScientific(d("9.999"), 2)).toBe("1 × 10^1");
  });
});

describe("rounding", () => {
  const r = (x: string, places: number, mode: RoundingMode) =>
    plain(roundTo(d(x), places, mode));

  it("rounds 2.345 to 2 places in every mode", () => {
    expect(r("2.345", 2, "half-up")).toBe("2.35");
    expect(r("2.345", 2, "half-even")).toBe("2.34");
    expect(r("2.355", 2, "half-even")).toBe("2.36");
    expect(r("2.345", 2, "half-down")).toBe("2.34");
    expect(r("2.341", 2, "up")).toBe("2.35");
    expect(r("2.349", 2, "down")).toBe("2.34");
  });

  it("handles negative numbers by mode", () => {
    expect(r("-2.345", 2, "half-up")).toBe("-2.35");
    expect(r("-2.341", 2, "ceiling")).toBe("-2.34");
    expect(r("-2.341", 2, "floor")).toBe("-2.35");
    expect(r("-2.341", 2, "up")).toBe("-2.35");
    expect(r("-2.349", 2, "down")).toBe("-2.34");
  });

  it("avoids the 1.005 floating point trap", () => {
    expect(r("1.005", 2, "half-up")).toBe("1.01");
  });

  it("rounds to tens, hundreds and whole numbers", () => {
    expect(r("12345.67", -2, "half-up")).toBe("12300");
    expect(r("12350", -2, "half-even")).toBe("12400");
    expect(r("12250", -2, "half-even")).toBe("12200");
    expect(r("2.5", 0, "half-even")).toBe("2");
    expect(r("0.4", 0, "half-up")).toBe("0");
    expect(r("7", 2, "half-up")).toBe("7");
  });

  it("rounds to significant figures", () => {
    const s = (x: string, sig: number) =>
      roundSignificant(d(x), sig, "half-up");
    expect(plain(s("0.0045678", 3).rounded)).toBe("0.00457");
    expect(plain(s("123456", 2).rounded)).toBe("120000");
    const carry = s("9.996", 3);
    expect(plain(carry.rounded, carry.places)).toBe("10.0");
    expect(plain(s("0", 3).rounded)).toBe("0");
  });
});

describe("fractions", () => {
  it("parses fractions, mixed numbers and decimals", () => {
    expect(formatFraction(f("1 1/2"))).toBe("3/2");
    expect(formatFraction(f("-2 1/3"))).toBe("−7/3");
    expect(formatFraction(f("0.75"))).toBe("3/4");
    expect(formatFraction(f("1.5/2"))).toBe("3/4");
    expect(formatFraction(f("6/-8"))).toBe("−3/4");
    expect(formatFraction(f("4"))).toBe("4");
    expect(parseFraction("abc")).toBeNull();
    expect(parseFraction("1/2/3")).toBeNull();
    expect(() => parseFraction("3/0")).toThrow(/zero/);
  });

  it("does arithmetic with simplified results", () => {
    const op = (
      a: string,
      o: "add" | "subtract" | "multiply" | "divide",
      b: string,
    ) => formatFraction(fractionArithmetic(f(a), o, f(b)).result);
    expect(op("1 1/2", "add", "3/4")).toBe("9/4");
    expect(op("1/2", "subtract", "3/4")).toBe("−1/4");
    expect(op("2/3", "multiply", "9/4")).toBe("3/2");
    expect(op("1/2", "divide", "3/4")).toBe("2/3");
    expect(op("0", "add", "0")).toBe("0");
    expect(() => fractionArithmetic(f("1"), "divide", f("0"))).toThrow(/zero/);
  });

  it("shows mixed numbers", () => {
    expect(formatMixed(f("9/4"))).toBe("2 1/4");
    expect(formatMixed(f("-9/4"))).toBe("−2 1/4");
    expect(formatMixed(f("3/4"))).toBe("3/4");
    expect(formatMixed(f("8/4"))).toBe("2");
  });

  it("expands decimals and marks repeating digits", () => {
    expect(expandFraction(f("9/4"))).toEqual({
      text: "2.25",
      kind: "terminating",
    });
    expect(expandFraction(f("1/6")).text).toBe("0.1(6)");
    expect(expandFraction(f("1/7")).text).toBe("0.(142857)");
    expect(expandFraction(f("-2/3")).text).toBe("−0.(6)");
    expect(fractionToFixed(f("2/3"), 4)).toBe("0.6667");
    expect(fractionToFixed(f("-2/3"), 2)).toBe("−0.67");
  });
});

describe("average", () => {
  it("returns mean, median, sum and count", () => {
    const a = average("1 2 3 4");
    expect(a).toMatchObject({ count: 4, sum: 10, mean: 2.5, median: 2.5 });
    expect(average("-5, 5, 0.5").mean).toBeCloseTo(0.5 / 3, 12);
  });

  it("computes a weighted average", () => {
    // (80 × 1 + 90 × 3) ÷ 4 = 350 ÷ 4 = 87.5
    expect(average("80, 90", "1, 3").weighted?.mean).toBe(87.5);
    expect(() => average("80, 90", "1")).toThrow(/one weight per value/);
    expect(() => average("80, 90", "0 0")).toThrow(/zero/);
    expect(() => average("80, 90", "-1 2")).toThrow(/negative/);
  });

  it("rejects invalid lists", () => {
    expect(() => average("1, two")).toThrow(/Not a number/);
    expect(() => average("  ")).toThrow(/at least one/);
  });
});

describe("roots and radicals", () => {
  it("simplifies radicals", () => {
    expect(radicalForm(72, 2)).toBe("6√2");
    expect(radicalForm(49, 2)).toBe("7");
    expect(radicalForm(2, 2)).toBe("√2");
    expect(radicalForm(0, 2)).toBe("0");
    expect(radicalForm(54, 3)).toBe("3∛2");
    expect(radicalForm(-16, 3)).toBe("−2∛2");
    expect(radicalForm(-27, 3)).toBe("−3");
    expect(radicalForm(2.5, 2)).toBeNull();
    expect(radicalForm(-4, 2)).toBeNull();
  });

  it("finds integer roots exactly for large values", () => {
    expect(integerRoot(BigInt("10000000000000000"), 2)).toBe(BigInt(100000000));
    expect(integerRoot(BigInt("9999999999999999"), 2)).toBe(BigInt(99999999));
    expect(integerRoot(BigInt(1000000), 3)).toBe(BigInt(100));
    expect(integerRoot(BigInt(999999), 3)).toBe(BigInt(99));
  });
});

describe("primes", () => {
  it("tests primality", () => {
    expect([0, 1, 4, 91, 561].map(isPrime)).toEqual([
      false,
      false,
      false,
      false,
      false,
    ]);
    expect([2, 3, 97, 7919].map(isPrime)).toEqual([true, true, true, true]);
    // Largest prime below 2^53 is 2^53 − 111.
    expect(isPrime(9007199254740881)).toBe(true);
    expect(isPrime(Number.MAX_SAFE_INTEGER)).toBe(false);
  });

  it("factorises, counts divisors and finds neighbours", () => {
    expect(formatFactors(factorize(360))).toBe("2³ × 3² × 5");
    expect(divisorCount(factorize(360))).toBe(24);
    expect(divisorSum(factorize(360))).toBe(BigInt(1170));
    // 2^53 − 1 = 6361 × 69431 × 20394401
    expect(formatFactors(factorize(Number.MAX_SAFE_INTEGER))).toBe(
      "6361 × 69431 × 20394401",
    );
    // Product of two 26-bit primes, beyond trial division range.
    expect(formatFactors(factorize(4503597479886983))).toBe(
      "67108837 × 67108859",
    );
    expect(previousPrime(97)).toBe(BigInt(89));
    expect(nextPrime(97)).toBe(BigInt(101));
    expect(previousPrime(2)).toBeNull();
    expect(nextPrime(0)).toBe(BigInt(2));
    expect(previousPrime(Number.MAX_SAFE_INTEGER)).toBe(
      BigInt("9007199254740881"),
    );
    expect(nextPrime(Number.MAX_SAFE_INTEGER)).toBe(BigInt("9007199254740997"));
  });

  it("builds a full report", () => {
    const r = primeReport(91);
    expect(r.kind).toBe("composite");
    expect(r.smallestFactor).toBe(BigInt(7));
    expect(r.divisorList).toEqual([1, 7, 13, 91].map(BigInt));
    expect(primeReport(1).kind).toBe("neither");
    expect(primeReport(0).divisorCount).toBe(0);
    expect(() => primeReport(-1)).toThrow();
    expect(() => primeReport(1.5)).toThrow();
  });
});

describe("factorial", () => {
  it("is exact", () => {
    expect(factorial(0)).toBe(BigInt(1));
    expect(factorial(1)).toBe(BigInt(1));
    expect(factorial(5)).toBe(BigInt(120));
    expect(factorial(20).toString()).toBe("2432902008176640000");
    expect(factorial(100).toString()).toHaveLength(158);
    expect(factorial(1000).toString()).toHaveLength(2568);
  });

  it("counts trailing zeros and rejects bad input", () => {
    expect(factorialTrailingZeros(100)).toBe(24);
    expect(factorialTrailingZeros(1000)).toBe(249);
    expect(factorialTrailingZeros(4)).toBe(0);
    expect(() => factorial(1001)).toThrow(/up to 1000/);
    expect(() => factorial(-1)).toThrow();
    expect(() => factorial(2.5)).toThrow();
  });
});

describe("LCM and HCF", () => {
  const list = (s: string) => parseIntegerList(s);
  it("works for two or more numbers", () => {
    expect(lcmOf(list("12, 18, 30"))).toBe(BigInt(180));
    expect(hcfOf(list("12, 18, 30"))).toBe(BigInt(6));
    expect(hcfOf(list("48 180 300"))).toBe(BigInt(12));
    expect(hcfOf(list("-12, 18"))).toBe(BigInt(6));
    expect(hcfOf(list("0, 5"))).toBe(BigInt(5));
    expect(lcmOf(list("0, 5"))).toBe(BigInt(0));
    expect(hcfOf(list("17, 19"))).toBe(BigInt(1));
  });

  it("keeps LCMs beyond 2^53 exact", () => {
    // A large prime and 97 are co-prime: the LCM is their product.
    expect(lcmOf(list("9007199254740881, 97"))).toBe(
      BigInt("873698327709865457"),
    );
  });

  it("validates the list", () => {
    expect(() => hcfOf(list("0 0"))).toThrow(/not defined/);
    expect(() => list("12")).toThrow(/at least 2/);
    expect(() => list("12, 1.5")).toThrow(/whole numbers/);
    expect(() => list("1 9007199254740992")).toThrow(/at most/);
  });
});

describe("modulo", () => {
  const m = (a: string, n: string) => {
    const r = modulo(d(a), d(n));
    return [r.truncated, r.floored, r.euclidean].map(
      (x) => `${x.quotient} r ${plain(x.remainder)}`,
    );
  };
  it("differs by convention for negative numbers", () => {
    // −17 = −3 × 5 − 2 = −4 × 5 + 3
    expect(m("-17", "5")).toEqual(["-3 r -2", "-4 r 3", "-4 r 3"]);
    // 17 = −3 × −5 + 2 = −4 × −5 − 3
    expect(m("17", "-5")).toEqual(["-3 r 2", "-4 r -3", "-3 r 2"]);
    // −17 = 3 × −5 − 2 = 4 × −5 + 3
    expect(m("-17", "-5")).toEqual(["3 r -2", "3 r -2", "4 r 3"]);
    expect(m("17", "5")).toEqual(["3 r 2", "3 r 2", "3 r 2"]);
  });

  it("works with decimals and zero", () => {
    expect(m("5.5", "2")).toEqual(["2 r 1.5", "2 r 1.5", "2 r 1.5"]);
    expect(m("0.3", "0.1")).toEqual(["3 r 0", "3 r 0", "3 r 0"]);
    expect(m("0", "7")[1]).toBe("0 r 0");
    expect(() => modulo(d("1"), d("0"))).toThrow(/zero/);
  });
});
