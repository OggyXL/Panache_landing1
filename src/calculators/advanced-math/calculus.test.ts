import { describe, expect, it } from "vitest";
import { compileFunction } from "@/lib/expression";
import {
  centralDifference,
  differentiate,
  evaluateAt,
  integrate,
  parseLimit,
  polynomialAntiderivative,
  toPolynomial,
} from "./calculus";
import { parse } from "@/lib/expression";

describe("differentiate: readable symbolic results", () => {
  it.each([
    ["x^2", "2x"],
    ["3x^3 - 2x + 1", "9x^2 - 2"],
    ["sin(x)", "cos(x)"],
    ["cos(x)", "-sin(x)"],
    ["e^x", "e^x"],
    ["exp(2x)", "2exp(2x)"],
    ["ln(x)", "1/x"],
    ["sqrt(x)", "1/(2sqrt(x))"],
    ["5", "0"],
    ["x", "1"],
    ["sin(x)*cos(x)", "cos(x)^2 - sin(x)^2"],
    ["sin(x^2)", "2x*cos(x^2)"],
  ])("d/dx %s = %s", (input, expected) => {
    expect(differentiate(input).orders[0]).toBe(expected);
  });

  it("computes higher orders", () => {
    expect(differentiate("x^4", 2).orders).toEqual(["4x^3", "12x^2"]);
    expect(differentiate("sin(x)", 3).orders[2]).toBe("-cos(x)");
  });

  it("lists the rules used", () => {
    const r = differentiate("x*sin(x)");
    expect(r.rules.some((s) => s.startsWith("Product rule"))).toBe(true);
  });

  it("rejects factorial, percent and step functions clearly", () => {
    expect(() => differentiate("x!")).toThrow(/Factorial/);
    expect(() => differentiate("5%")).toThrow(/%/);
    expect(() => differentiate("floor(x)")).toThrow(/jumps/);
    expect(() => differentiate("y^2")).toThrow();
  });
});

describe("differentiate: agrees with central differences", () => {
  const cases = [
    "x^3 - 4x",
    "sin(x)*cos(x)",
    "x/(1 + x^2)",
    "ln(x^2 + 1)",
    "e^(3x)",
    "2^x",
    "x^x",
    "tan(x)",
    "asin(x/2)",
    "acos(x/3)",
    "atan(x)",
    "sqrt(x^2 + 1)",
    "cbrt(x + 5)",
    "log(x)",
    "log2(x)",
    "sinh(x) + cosh(x) + tanh(x)",
    "abs(x - 3)",
    "1/x",
    "pi*x^2",
    "-x^2 + 3/x",
    "(x + 1)^3/(x - 4)",
    // Simplifier paths: constants, zero/one factors, nested chains.
    "0*x + 1*x^1 + x^0",
    "sin(x^2)^2",
    "exp(-x^2/2)",
    "x*sin(x)/x",
    "(2x + 3) - (x - 1)",
    "3*(x^2)^3",
    "e^x*ln(x) - x^(1/2)",
    "-(-(x^3))",
    "x^-2 + 2^(-x)",
    "cos(2pi*x)/2",
    "sqrt(sin(x)^2 + cos(x)^2)",
    "(x^2 - 1)/(x - 1)",
  ];
  it.each(cases)("%s", (input) => {
    const f = compileFunction(input).f;
    const r = differentiate(input);
    for (const x of [0.3, 0.7, 1.3, 1.9]) {
      const symbolic = evaluateAt(r.orders[0], x);
      const numeric = centralDifference(f, x);
      expect(symbolic).toBeCloseTo(numeric, 5);
    }
  });

  it("second derivative matches a second difference", () => {
    const f = compileFunction("x^3*sin(x)").f;
    const r = differentiate("x^3*sin(x)", 2);
    const x = 1.1;
    const h = 1e-4;
    const numeric = (f(x + h) - 2 * f(x) + f(x - h)) / (h * h);
    expect(evaluateAt(r.orders[1], x)).toBeCloseTo(numeric, 4);
  });
});

describe("integrate", () => {
  const f = (s: string) => compileFunction(s).f;
  it("integrates smooth functions accurately", () => {
    expect(integrate(f("x^2"), 0, 3).value).toBeCloseTo(9, 12);
    expect(integrate(f("sin(x)"), 0, Math.PI).value).toBeCloseTo(2, 12);
    expect(integrate(f("e^x"), 0, 1).value).toBeCloseTo(Math.E - 1, 12);
    expect(integrate(f("1/(1+x^2)"), 0, 1).value).toBeCloseTo(Math.PI / 4, 12);
  });

  it("handles reversed and equal limits", () => {
    expect(integrate(f("x"), 2, 0).value).toBeCloseTo(-2, 12);
    expect(integrate(f("x"), 5, 5).value).toBe(0);
  });

  it("handles integrable endpoint singularities", () => {
    // ∫₀¹ 1/√x dx = 2
    expect(integrate(f("1/sqrt(x)"), 0, 1).value).toBeCloseTo(2, 7);
  });

  it("handles infinite limits", () => {
    expect(integrate(f("e^(-x)"), 0, Infinity).value).toBeCloseTo(1, 9);
    expect(integrate(f("1/(1+x^2)"), -Infinity, Infinity).value).toBeCloseTo(
      Math.PI,
      8,
    );
    // ∫ e^(−x²) over ℝ = √π
    expect(integrate(f("e^(-x^2)"), -Infinity, Infinity).value).toBeCloseTo(
      Math.sqrt(Math.PI),
      8,
    );
  });

  it("reports divergent or undefined integrals", () => {
    expect(() => integrate(f("1/x"), -1, 1)).toThrow();
    expect(() => integrate(f("1/x"), 1, Infinity)).toThrow();
    expect(() => integrate(f("sqrt(x)"), -1, 1)).toThrow(/undefined/);
  });

  it("parses limits", () => {
    expect(parseLimit("pi/2")).toBeCloseTo(Math.PI / 2, 14);
    expect(parseLimit("inf")).toBe(Infinity);
    expect(parseLimit("-∞")).toBe(-Infinity);
    expect(() => parseLimit("x")).toThrow();
  });
});

describe("polynomial antiderivatives", () => {
  it("detects polynomials and integrates them exactly", () => {
    const p = toPolynomial(parse("3x^2 - 2x + 1", ["x"]))!;
    expect(p).toEqual([1, -2, 3]);
    expect(polynomialAntiderivative(p).text).toBe("x^3 − x^2 + x + C");
    const half = toPolynomial(parse("x", ["x"]))!;
    expect(polynomialAntiderivative(half).text).toBe("(1/2)x^2 + C");
    expect(toPolynomial(parse("(x+1)^2", ["x"]))).toEqual([1, 2, 1]);
    expect(toPolynomial(parse("sin(x)", ["x"]))).toBeNull();
    expect(toPolynomial(parse("x^0.5", ["x"]))).toBeNull();
  });
});
