import { describe, expect, it } from "vitest";
import {
  cleanFloat,
  compileFunction,
  evaluate,
  ExpressionError,
  formatResult,
  tryEvaluate,
} from "./expression";

const rad = { angle: "rad" as const };

describe("evaluate: arithmetic", () => {
  it.each([
    ["1+2", 3],
    ["7-10", -3],
    ["6*7", 42],
    ["10/4", 2.5],
    ["2+3*4", 14],
    ["(2+3)*4", 20],
    ["2^3^2", 512],
    ["-2^2", -4],
    ["2^-1", 0.5],
    ["--3", 3],
    ["0.1+0.2", 0.3],
    [".5+.5", 1],
    ["1e3+1", 1001],
    ["2.5E-3*1000", 2.5],
    ["  4 *  ( 2 + 1 ) ", 12],
  ])("%s = %d", (expr, expected) => {
    expect(evaluate(expr)).toBe(expected);
  });

  it("accepts calculator symbols", () => {
    expect(evaluate("6×7")).toBe(42);
    expect(evaluate("9÷3")).toBe(3);
    expect(evaluate("5−8")).toBe(-3);
    expect(evaluate("2π")).toBeCloseTo(6.283185307, 8);
  });

  it("supports implicit multiplication", () => {
    expect(evaluate("2(3+4)")).toBe(14);
    expect(evaluate("(1+1)(2+2)")).toBe(8);
    expect(evaluate("3pi")).toBeCloseTo(9.424777961, 8);
    expect(evaluate("2√9")).toBe(6);
  });

  it("auto-closes trailing brackets", () => {
    expect(evaluate("(2+3")).toBe(5);
    expect(evaluate("sqrt(16")).toBe(4);
  });

  it("handles very large and very small numbers", () => {
    expect(evaluate("1e300*10")).toBe(1e301);
    expect(evaluate("1/3")).toBe(0.333333333333333);
    expect(evaluate("1e-20*2")).toBe(2e-20);
    expect(evaluate("123456789*987654321")).toBe(123456789 * 987654321);
  });
});

describe("evaluate: percentages", () => {
  it("treats x% as x/100", () => {
    expect(evaluate("10%")).toBe(0.1);
    expect(evaluate("200*15%")).toBe(30);
    expect(evaluate("50/10%")).toBe(500);
  });
  it("treats a ± b% as a percentage of a", () => {
    expect(evaluate("200+10%")).toBe(220);
    expect(evaluate("200-25%")).toBe(150);
    expect(evaluate("(100+50)-10%")).toBe(135);
  });
});

describe("evaluate: scientific", () => {
  it("uses degrees by default", () => {
    expect(evaluate("sin(30)")).toBe(0.5);
    expect(evaluate("cos(60)")).toBe(0.5);
    expect(evaluate("tan(45)")).toBe(1);
    expect(evaluate("sin(180)")).toBe(0);
    expect(evaluate("cos(90)")).toBe(0);
    expect(evaluate("cos(270)")).toBe(0);
  });
  it("supports radians", () => {
    expect(evaluate("sin(pi/2)", rad)).toBe(1);
    expect(evaluate("cos(pi)", rad)).toBe(-1);
    expect(evaluate("sin(pi)", rad)).toBe(0);
  });
  it("returns inverse trig in the selected unit", () => {
    expect(evaluate("asin(0.5)")).toBe(30);
    expect(evaluate("acos(0)")).toBe(90);
    expect(evaluate("atan(1)", rad)).toBeCloseTo(Math.PI / 4, 12);
  });
  it("supports logs, roots, powers and constants", () => {
    expect(evaluate("log(1000)")).toBe(3);
    expect(evaluate("ln(e)")).toBe(1);
    expect(evaluate("log2(8)")).toBe(3);
    expect(evaluate("sqrt(2)^2")).toBe(2);
    expect(evaluate("∛27")).toBe(3);
    expect(evaluate("cbrt(-8)")).toBe(-2);
    expect(evaluate("exp(0)")).toBe(1);
    expect(evaluate("abs(-4.5)")).toBe(4.5);
  });
  it("supports factorial", () => {
    expect(evaluate("5!")).toBe(120);
    expect(evaluate("0!")).toBe(1);
    expect(evaluate("3!+1")).toBe(7);
    expect(evaluate("-3!")).toBe(-6);
  });
  it("supports Ans", () => {
    expect(evaluate("Ans*2", { ans: 21 })).toBe(42);
    expect(evaluate("ans+1")).toBe(1);
  });
});

describe("evaluate: errors", () => {
  it.each([
    ["", "Enter an expression"],
    ["1/0", "Cannot divide by zero"],
    ["5/(2-2)", "Cannot divide by zero"],
    ["sqrt(-4)", "not real"],
    ["log(0)", "greater than 0"],
    ["ln(-1)", "greater than 0"],
    ["asin(2)", "between -1 and 1"],
    ["tan(90)", "undefined"],
    ["2.5!", "whole number"],
    ["(-3)!", "whole number"],
    ["171!", "too large"],
    ["10^400", "too large"],
    ["(-8)^(1/3)", "not a real number"],
    ["2+", "Incomplete"],
    ["*3", "Incomplete"],
    ["(2+3))", "Unmatched closing bracket"],
    ["1.2.3", "Invalid number"],
    ["foo(2)", 'Unknown name "foo"'],
    ["sin 30", "Use brackets"],
    ["2$3", "Unexpected character"],
  ])("%s -> %s", (expr, message) => {
    expect(() => evaluate(expr)).toThrow(ExpressionError);
    expect(() => evaluate(expr)).toThrow(message);
  });

  it("never executes JavaScript", () => {
    expect(() => evaluate("alert(1)")).toThrow(ExpressionError);
    expect(() => evaluate("constructor")).toThrow(ExpressionError);
    expect(() => evaluate("this.x")).toThrow(ExpressionError);
  });

  it("tryEvaluate returns null on error", () => {
    expect(tryEvaluate("1/0")).toBeNull();
    expect(tryEvaluate("2+2")).toBe(4);
  });
});

describe("cleanFloat and formatResult", () => {
  it("removes floating-point noise", () => {
    expect(cleanFloat(0.30000000000000004)).toBe(0.3);
    expect(cleanFloat(1e-20)).toBe(1e-20);
    expect(cleanFloat(2 ** 60)).toBe(2 ** 60);
  });
  it("formats results for display", () => {
    expect(formatResult(1234567.5)).toBe("12,34,567.5");
    expect(formatResult(1e20)).toBe("1e+20");
    expect(formatResult(1.5e-9)).toBe("1.5e-9");
    expect(formatResult(2 / 3, 4)).toBe("0.6667");
    expect(formatResult(12345.678, "sci")).toBe("1.2345678e+4");
    expect(formatResult(-42)).toBe("-42");
  });
});

describe("variables", () => {
  it("evaluates expressions in x", () => {
    expect(evaluate("2x^2 + 3x - 1", { variables: { x: 2 } })).toBe(13);
    expect(evaluate("x(x+1)", { variables: { x: 3 } })).toBe(12);
  });

  it("rejects x when it is not a declared variable", () => {
    expect(() => evaluate("2x")).toThrow('Unknown name "x"');
  });

  it("compiles functions in radians and returns NaN outside the domain", () => {
    const { f } = compileFunction("sin(x) + ln(x)");
    expect(f(Math.PI / 2)).toBeCloseTo(1 + Math.log(Math.PI / 2), 12);
    expect(f(-1)).toBeNaN();
    expect(() => compileFunction("x +* 2")).toThrow();
  });
});
