/**
 * Symbolic differentiation on the safe expression AST from
 * src/lib/expression.ts, plus adaptive Gauss–Kronrod numerical
 * integration. No eval or dynamic code anywhere.
 */
import {
  cleanFloat,
  compileFunction,
  evaluate,
  parse,
  type ExprNode,
} from "@/lib/expression";
import { formatQAuto, fromNumber, div as qdiv, q, type Q } from "./rational";
import { trim, type Poly } from "./polynomial";

type N = ExprNode;

/** Largest expression tree we will build, to keep work bounded. */
const MAX_NODES = 4000;

const num = (value: number): N => ({ type: "num", value });
const call = (name: string, arg: N): N => ({ type: "call", name, arg });
const bin = (op: string, left: N, right: N): N => ({
  type: "bin",
  op,
  left,
  right,
});
const negate = (arg: N): N => ({ type: "neg", arg });

const isNum = (n: N): n is { type: "num"; value: number } => n.type === "num";
/** True when n is the number v (not a type guard, so it does not narrow). */
const isVal = (n: N, v: number): boolean => n.type === "num" && n.value === v;

export function countNodes(n: N): number {
  switch (n.type) {
    case "neg":
    case "percent":
    case "fact":
    case "call":
      return 1 + countNodes(n.arg);
    case "bin":
      return 1 + countNodes(n.left) + countNodes(n.right);
    default:
      return 1;
  }
}

/** True when the expression does not depend on x. */
export function isConstant(n: N): boolean {
  switch (n.type) {
    case "var":
      return false;
    case "neg":
    case "percent":
    case "fact":
    case "call":
      return isConstant(n.arg);
    case "bin":
      return isConstant(n.left) && isConstant(n.right);
    default:
      return true;
  }
}

// ---- Printing ------------------------------------------------------------

function prec(n: N): number {
  if (n.type === "bin")
    return n.op === "+" || n.op === "-" ? 1 : n.op === "^" ? 4 : 2;
  if (n.type === "neg") return 3;
  if (n.type === "num" && n.value < 0) return 3;
  return 5;
}

function printNumber(v: number): string {
  return String(v);
}

/**
 * Print an expression as text the parser reads back, e.g. "3x^2 + 2cos(2x)".
 * A number times a factor that starts with a letter or bracket is written
 * side by side (3x); other products use "*".
 */
export function printExpr(n: N): string {
  const wrap = (child: N, min: number) =>
    prec(child) < min ? `(${printExpr(child)})` : printExpr(child);
  switch (n.type) {
    case "num":
      return printNumber(n.value);
    case "var":
      return n.name;
    case "const":
      return n.name === "pi" ? "π" : n.name;
    case "ans":
      return "Ans";
    case "neg":
      return `-${wrap(n.arg, 2)}`;
    case "percent":
      return `${wrap(n.arg, 5)}%`;
    case "fact":
      return `${wrap(n.arg, 5)}!`;
    case "call":
      return `${n.name}(${printExpr(n.arg)})`;
    case "bin": {
      if (n.op === "+")
        return `${printExpr(n.left)} + ${n.right.type === "neg" ? `(${printExpr(n.right)})` : printExpr(n.right)}`;
      if (n.op === "-") return `${printExpr(n.left)} - ${wrap(n.right, 2)}`;
      if (n.op === "^") {
        const base = wrap(n.left, 5);
        const exp = n.right;
        const expText =
          exp.type === "var" ||
          exp.type === "const" ||
          (isNum(exp) && exp.value >= 0)
            ? printExpr(exp)
            : `(${printExpr(exp)})`;
        return `${base}^${expText}`;
      }
      if (n.op === "*") {
        const left = wrap(n.left, 2);
        // a*(b*c) = a*b*c and a*(b/c) = a*b/c, so only sums and negatives need brackets.
        const right =
          n.right.type === "neg" ? `(${printExpr(n.right)})` : wrap(n.right, 2);
        if (isNum(n.left) && n.left.value >= 0 && /^[a-zπ(√]/i.test(right))
          return `${left}${right}`;
        return `${left}*${right}`;
      }
      // Division: the right side needs brackets unless it is a single factor.
      return `${wrap(n.left, 2)}/${wrap(n.right, 4)}`;
    }
  }
}

/** Display form: the parseable text with a proper minus sign. */
export const displayExpr = (n: N) =>
  printExpr(n).replace(/(^|[^e\d])-/g, "$1−");

// ---- Simplification -------------------------------------------------------

const same = (a: N, b: N) => printExpr(a) === printExpr(b);

function fold(v: number): { type: "num"; value: number } | null {
  if (!Number.isFinite(v) || Math.abs(v) > 1e15) return null;
  return { type: "num", value: cleanFloat(v) };
}

/** Split a product into a numeric coefficient and the rest. */
function splitCoef(n: N): [number, N | null] {
  if (isNum(n)) return [n.value, null];
  if (n.type === "neg") {
    const [c, rest] = splitCoef(n.arg);
    return [-c, rest];
  }
  if (n.type === "bin" && n.op === "*" && isNum(n.left)) {
    const [c, rest] = splitCoef(n.right);
    return [n.left.value * c, rest];
  }
  return [1, n];
}

function withCoef(c: number, rest: N | null): N {
  if (rest === null) return num(c);
  if (c === 0) return num(0);
  if (c === 1) return rest;
  if (c === -1) return negate(rest);
  if (c < 0) return negate(bin("*", num(-c), rest));
  return bin("*", num(c), rest);
}

/** Order factors as x, powers of x, constants, then functions: 2x*cos(x). */
function factorRank(n: N): number {
  if (n.type === "const") return 0;
  if (n.type === "var") return 1;
  if (n.type === "bin" && n.op === "^" && n.left.type === "var") return 2;
  if (n.type === "call") return 3;
  return 4;
}

function simplifyMul(l: N, r: N): N {
  const [c1, r1] = splitCoef(l);
  const [c2, r2] = splitCoef(r);
  const c = cleanFloat(c1 * c2);
  if (c === 0) return num(0);
  // a * (b/c) = (a*b)/c, so 2x * 1/(2u) becomes x/u after cancelling.
  if (r1?.type === "bin" && r1.op === "/" && r2 !== null)
    return simplifyNode(
      bin("/", simplifyMul(withCoef(c, r2), r1.left), r1.right),
    );
  if (r2?.type === "bin" && r2.op === "/")
    return simplifyNode(
      bin("/", simplifyMul(withCoef(c, r1), r2.left), r2.right),
    );
  let rest: N | null;
  if (r1 === null) rest = r2;
  else if (r2 === null) rest = r1;
  else if (same(r1, r2)) rest = bin("^", r1, num(2));
  else if (
    r1.type === "bin" &&
    r1.op === "^" &&
    isNum(r1.right) &&
    same(r1.left, r2)
  )
    rest = bin("^", r1.left, num(r1.right.value + 1));
  else if (
    r2.type === "bin" &&
    r2.op === "^" &&
    isNum(r2.right) &&
    same(r2.left, r1)
  )
    rest = bin("^", r2.left, num(r2.right.value + 1));
  else if (
    r1.type === "bin" &&
    r1.op === "^" &&
    r2.type === "bin" &&
    r2.op === "^" &&
    isNum(r1.right) &&
    isNum(r2.right) &&
    same(r1.left, r2.left)
  )
    rest = bin("^", r1.left, num(r1.right.value + r2.right.value));
  else
    rest =
      factorRank(r2) < factorRank(r1) ? bin("*", r2, r1) : bin("*", r1, r2);
  return withCoef(c, rest);
}

/** Base and numeric exponent: x^3 → [x, 3], u → [u, 1]. */
function powerOf(n: N): [N, number] {
  if (n.type === "bin" && n.op === "^" && isNum(n.right))
    return [n.left, n.right.value];
  return [n, 1];
}

/**
 * Combine r with a like term inside the sum l, e.g. (1 + x^2) − 2x^2 →
 * 1 − x^2. `sign` is +1 for l + r and −1 for l − r. Returns null if no
 * term matches.
 */
function combineInSum(l: N, r: N, sign: number): N | null {
  if (l.type !== "bin" || (l.op !== "+" && l.op !== "-")) return null;
  const [c2, r2] = splitCoef(r);
  if (r2 === null) return null;
  const [cr, rr] = splitCoef(l.right);
  if (rr && same(rr, r2)) {
    const coef = cleanFloat((l.op === "-" ? -cr : cr) + sign * c2);
    return simplifyNode(bin("+", l.left, withCoef(coef, rr)));
  }
  const [cl, rl] = splitCoef(l.left);
  if (rl && same(rl, r2)) {
    const coef = cleanFloat(cl + sign * c2);
    return simplifyNode(bin(l.op, withCoef(coef, rl), l.right));
  }
  return null;
}

function simplifyNode(n: N): N {
  switch (n.type) {
    case "neg": {
      const a = simplifyNode(n.arg);
      if (isNum(a)) return num(-a.value || 0);
      if (a.type === "neg") return a.arg;
      if (a.type === "bin" && a.op === "-") return bin("-", a.right, a.left);
      return negate(a);
    }
    case "call": {
      const a = simplifyNode(n.arg);
      if (n.name === "ln" && a.type === "const" && a.name === "e")
        return num(1);
      if (
        (n.name === "ln" || n.name === "log" || n.name === "log2") &&
        isVal(a, 1)
      )
        return num(0);
      if (n.name === "exp" && isVal(a, 0)) return num(1);
      if (
        (n.name === "sin" || n.name === "tan" || n.name === "sqrt") &&
        isVal(a, 0)
      )
        return num(0);
      if (n.name === "cos" && isVal(a, 0)) return num(1);
      if (n.name === "ln" && a.type === "call" && a.name === "exp")
        return a.arg;
      return call(n.name, a);
    }
    case "bin": {
      const l = simplifyNode(n.left);
      const r = simplifyNode(n.right);
      switch (n.op) {
        case "+": {
          if (isVal(l, 0)) return r;
          if (isVal(r, 0)) return l;
          if (isNum(l) && isNum(r))
            return fold(l.value + r.value) ?? bin("+", l, r);
          if (r.type === "neg") return simplifyNode(bin("-", l, r.arg));
          if (isNum(r) && r.value < 0) return bin("-", l, num(-r.value));
          if (l.type === "neg") return simplifyNode(bin("-", r, l.arg));
          if (same(l, r)) return simplifyMul(num(2), l);
          {
            const combined = combineInSum(l, r, 1);
            if (combined) return combined;
          }
          {
            const [c1, r1] = splitCoef(l);
            const [c2, r2] = splitCoef(r);
            if (r1 && r2 && same(r1, r2))
              return withCoef(cleanFloat(c1 + c2), r1);
          }
          return bin("+", l, r);
        }
        case "-": {
          if (isVal(r, 0)) return l;
          if (isVal(l, 0)) return simplifyNode(negate(r));
          if (isNum(l) && isNum(r))
            return fold(l.value - r.value) ?? bin("-", l, r);
          if (r.type === "neg") return simplifyNode(bin("+", l, r.arg));
          if (isNum(r) && r.value < 0) return bin("+", l, num(-r.value));
          if (same(l, r)) return num(0);
          {
            const combined = combineInSum(l, r, -1);
            if (combined) return combined;
          }
          {
            const [c1, r1] = splitCoef(l);
            const [c2, r2] = splitCoef(r);
            if (r1 && r2 && same(r1, r2))
              return withCoef(cleanFloat(c1 - c2), r1);
            if (c2 < 0 && r2) return bin("+", l, withCoef(-c2, r2));
          }
          return bin("-", l, r);
        }
        case "*": {
          if (isVal(l, 0) || isVal(r, 0)) return num(0);
          return simplifyMul(l, r);
        }
        case "/": {
          if (isVal(l, 0)) return num(0);
          if (isVal(r, 1)) return l;
          if (same(l, r)) return num(1);
          if (isVal(r, -1)) return simplifyNode(negate(l));
          // (a/b)/c = a/(b·c) and a/(b/c) = (a·c)/b
          if (l.type === "bin" && l.op === "/")
            return simplifyNode(bin("/", l.left, bin("*", l.right, r)));
          if (r.type === "bin" && r.op === "/")
            return simplifyNode(bin("/", bin("*", l, r.right), r.left));
          if (isNum(l) && isNum(r) && Number.isInteger(l.value / r.value))
            return num(l.value / r.value);
          const [c1, r1] = splitCoef(l);
          const [c2, r2] = splitCoef(r);
          if (c2 !== 0 && (c1 < 0 || c2 < 0)) {
            const inner = simplifyNode(
              bin("/", withCoef(Math.abs(c1), r1), withCoef(Math.abs(c2), r2)),
            );
            return c1 < 0 !== c2 < 0 ? negate(inner) : inner;
          }
          if (r1 && r2) {
            const [b1, e1] = powerOf(r1);
            const [b2, e2] = powerOf(r2);
            if (same(b1, b2)) {
              const e = cleanFloat(e1 - e2);
              const top = e > 0 ? (e === 1 ? b1 : bin("^", b1, num(e))) : null;
              const bottom =
                e < 0 ? (e === -1 ? b1 : bin("^", b1, num(-e))) : null;
              return simplifyNode(
                bin("/", withCoef(c1, top), withCoef(c2, bottom)),
              );
            }
          }
          if (c2 !== 0 && c2 !== 1 && Number.isInteger(c1 / c2)) {
            const top = withCoef(c1 / c2, r1);
            return r2 === null ? top : bin("/", top, r2);
          }
          return bin("/", l, r);
        }
        case "^": {
          if (isVal(r, 0)) return num(1);
          if (isVal(r, 1)) return l;
          if (isVal(l, 1)) return num(1);
          if (isNum(l) && isNum(r) && Number.isInteger(r.value)) {
            const f = fold(l.value ** r.value);
            if (f && Number.isInteger(f.value)) return f;
          }
          if (l.type === "bin" && l.op === "^" && isNum(l.right) && isNum(r))
            return bin("^", l.left, num(cleanFloat(l.right.value * r.value)));
          return bin("^", l, r);
        }
      }
      return bin(n.op, l, r);
    }
    default:
      return n;
  }
}

/** Repeatedly simplify until the printed form stops changing. */
export function simplify(n: N): N {
  let current = n;
  let text = printExpr(current);
  for (let i = 0; i < 8; i++) {
    const next = simplifyNode(current);
    const nextText = printExpr(next);
    if (nextText === text) return next;
    current = next;
    text = nextText;
  }
  return current;
}

// ---- Differentiation -----------------------------------------------------

export const RULES = {
  constant: "Constant rule: d/dx (c) = 0",
  sum: "Sum rule: (u ± v)′ = u′ ± v′",
  constantMultiple: "Constant multiple rule: (c·u)′ = c·u′",
  product: "Product rule: (u·v)′ = u′·v + u·v′",
  quotient: "Quotient rule: (u/v)′ = (u′·v − u·v′) / v²",
  power: "Power rule: (uⁿ)′ = n·uⁿ⁻¹·u′",
  exponential: "Exponential rule: (aᵘ)′ = aᵘ·ln(a)·u′, and (eᵘ)′ = eᵘ·u′",
  generalPower: "General power: (uᵛ)′ = uᵛ·(v′·ln(u) + v·u′/u)",
  chain: "Chain rule: f(g(x))′ = f′(g(x))·g′(x)",
  trig: "Trig: sin′ = cos, cos′ = −sin, tan′ = 1/cos² (angles in radians)",
  inverseTrig:
    "Inverse trig: asin′ = 1/√(1−u²), acos′ = −1/√(1−u²), atan′ = 1/(1+u²)",
  hyperbolic: "Hyperbolic: sinh′ = cosh, cosh′ = sinh, tanh′ = 1/cosh²",
  log: "Logarithms: ln′(u) = 1/u, log₁₀′(u) = 1/(u·ln 10), log₂′(u) = 1/(u·ln 2)",
  roots: "Roots: √u′ = 1/(2√u), ∛u′ = 1/(3·∛u²)",
  abs: "Absolute value: |u|′ = u/|u| (undefined where u = 0)",
} as const;

type Rule = keyof typeof RULES;

const FUNCTION_RULE: Record<string, Rule> = {
  sin: "trig",
  cos: "trig",
  tan: "trig",
  asin: "inverseTrig",
  acos: "inverseTrig",
  atan: "inverseTrig",
  sinh: "hyperbolic",
  cosh: "hyperbolic",
  tanh: "hyperbolic",
  ln: "log",
  log: "log",
  log2: "log",
  sqrt: "roots",
  cbrt: "roots",
  exp: "exponential",
  abs: "abs",
};

/** f′(u) for a named function, as an expression in u. */
function outerDerivative(name: string, u: N): N {
  switch (name) {
    case "sin":
      return call("cos", u);
    case "cos":
      return negate(call("sin", u));
    case "tan":
      return bin("/", num(1), bin("^", call("cos", u), num(2)));
    case "asin":
      return bin(
        "/",
        num(1),
        call("sqrt", bin("-", num(1), bin("^", u, num(2)))),
      );
    case "acos":
      return negate(
        bin("/", num(1), call("sqrt", bin("-", num(1), bin("^", u, num(2))))),
      );
    case "atan":
      return bin("/", num(1), bin("+", num(1), bin("^", u, num(2))));
    case "sinh":
      return call("cosh", u);
    case "cosh":
      return call("sinh", u);
    case "tanh":
      return bin("/", num(1), bin("^", call("cosh", u), num(2)));
    case "ln":
      return bin("/", num(1), u);
    case "log":
      return bin("/", num(1), bin("*", u, call("ln", num(10))));
    case "log2":
      return bin("/", num(1), bin("*", u, call("ln", num(2))));
    case "sqrt":
      return bin("/", num(1), bin("*", num(2), call("sqrt", u)));
    case "cbrt":
      return bin(
        "/",
        num(1),
        bin("*", num(3), bin("^", call("cbrt", u), num(2))),
      );
    case "exp":
      return call("exp", u);
    case "abs":
      return bin("/", u, call("abs", u));
    case "floor":
    case "ceil":
    case "round":
      throw new Error(
        `${name}() jumps at whole numbers, so it has no derivative there (and 0 elsewhere). It is not supported here.`,
      );
    default:
      throw new Error(`The function ${name}() is not supported`);
  }
}

function d(n: N, rules: Set<Rule>): N {
  switch (n.type) {
    case "num":
    case "const":
      rules.add("constant");
      return num(0);
    case "var":
      return num(1);
    case "ans":
      throw new Error("Ans is not supported here; type the expression in x");
    case "percent":
      throw new Error(
        "The % sign is not supported in derivatives. Write 0.05x instead of 5%x.",
      );
    case "fact":
      throw new Error(
        "Factorial (!) is only defined for whole numbers, so it cannot be differentiated",
      );
    case "neg":
      return negate(d(n.arg, rules));
    case "call": {
      rules.add(FUNCTION_RULE[n.name] ?? "chain");
      const inner = d(n.arg, rules);
      if (!(n.arg.type === "var")) rules.add("chain");
      return bin("*", outerDerivative(n.name, n.arg), inner);
    }
    case "bin": {
      const { op, left: u, right: v } = n;
      if (op === "+" || op === "-") {
        rules.add("sum");
        return bin(op, d(u, rules), d(v, rules));
      }
      if (op === "*") {
        if (isConstant(u)) {
          rules.add("constantMultiple");
          return bin("*", u, d(v, rules));
        }
        if (isConstant(v)) {
          rules.add("constantMultiple");
          return bin("*", v, d(u, rules));
        }
        rules.add("product");
        return bin("+", bin("*", d(u, rules), v), bin("*", u, d(v, rules)));
      }
      if (op === "/") {
        if (isConstant(v)) {
          rules.add("constantMultiple");
          return bin("/", d(u, rules), v);
        }
        rules.add("quotient");
        return bin(
          "/",
          bin("-", bin("*", d(u, rules), v), bin("*", u, d(v, rules))),
          bin("^", v, num(2)),
        );
      }
      // Powers
      if (isConstant(v)) {
        if (isConstant(u)) {
          rules.add("constant");
          return num(0);
        }
        rules.add("power");
        if (u.type !== "var") rules.add("chain");
        return bin(
          "*",
          bin("*", v, bin("^", u, bin("-", v, num(1)))),
          d(u, rules),
        );
      }
      if (isConstant(u)) {
        rules.add("exponential");
        if (v.type !== "var") rules.add("chain");
        return bin("*", bin("*", n, call("ln", u)), d(v, rules));
      }
      rules.add("generalPower");
      return bin(
        "*",
        n,
        bin(
          "+",
          bin("*", d(v, rules), call("ln", u)),
          bin("/", bin("*", v, d(u, rules)), u),
        ),
      );
    }
  }
}

export interface DerivativeResult {
  input: string;
  /** Derivatives of order 1…n, simplified, as parseable text. */
  orders: string[];
  /** The same, with proper minus signs, for display. */
  display: string[];
  rules: string[];
  node: N;
}

export function differentiate(input: string, order = 1): DerivativeResult {
  if (input.length > 200) throw new Error("Use at most 200 characters");
  const original = parse(input, ["x"]);
  let current = simplify(original);
  const rules = new Set<Rule>();
  const orders: string[] = [];
  const display: string[] = [];
  for (let k = 0; k < order; k++) {
    current = simplify(d(current, rules));
    if (countNodes(current) > MAX_NODES)
      throw new Error(
        "The derivative is too large to show. Try a simpler expression or a lower order.",
      );
    orders.push(printExpr(current));
    display.push(displayExpr(current));
  }
  return {
    input: displayExpr(simplify(original)),
    orders,
    display,
    rules: [...rules].map((r) => RULES[r]),
    node: current,
  };
}

/** Value of an expression in x at a point (NaN where undefined). */
export function evaluateAt(expression: string, x: number): number {
  return compileFunction(expression).f(x);
}

/** Symmetric difference quotient, used to cross-check derivatives. */
export function centralDifference(
  f: (x: number) => number,
  x: number,
  h = 1e-5,
): number {
  return (f(x + h) - f(x - h)) / (2 * h);
}

// ---- Polynomial detection (for exact antiderivatives) ----------------------

function polyMul(a: Poly, b: Poly): Poly {
  const out = new Array(a.length + b.length - 1).fill(0);
  a.forEach((x, i) => b.forEach((y, j) => (out[i + j] += x * y)));
  return out;
}

/** Coefficients if the expression is a polynomial in x of degree ≤ 30, else null. */
export function toPolynomial(n: N): Poly | null {
  const MAX = 30;
  const rec = (m: N): Poly | null => {
    switch (m.type) {
      case "num":
        return [m.value];
      case "const":
        return [m.name === "pi" ? Math.PI : Math.E];
      case "var":
        return [0, 1];
      case "neg": {
        const a = rec(m.arg);
        return a && a.map((c) => -c);
      }
      case "bin": {
        const a = rec(m.left);
        if (!a) return null;
        if (m.op === "^") {
          if (!isNum(m.right)) return null;
          const k = m.right.value;
          if (!Number.isInteger(k) || k < 0 || (a.length - 1) * k > MAX)
            return null;
          let out: Poly = [1];
          for (let i = 0; i < k; i++) out = polyMul(out, a);
          return out;
        }
        const b = rec(m.right);
        if (!b) return null;
        if (m.op === "+" || m.op === "-") {
          const out = new Array(Math.max(a.length, b.length)).fill(0);
          a.forEach((c, i) => (out[i] += c));
          b.forEach((c, i) => (out[i] += m.op === "-" ? -c : c));
          return out;
        }
        if (m.op === "*") {
          if (a.length + b.length - 2 > MAX) return null;
          return polyMul(a, b);
        }
        if (m.op === "/") {
          if (trim(b).length !== 1 || trim(b)[0] === 0) return null;
          return a.map((c) => c / b[0]);
        }
        return null;
      }
      default:
        return null;
    }
  };
  const p = rec(n);
  return p && trim(p);
}

/** Antiderivative of a polynomial with exact fractional coefficients where possible. */
export function polynomialAntiderivative(p: Poly): {
  coefficients: Poly;
  text: string;
} {
  const coefficients = [0, ...p.map((c, k) => c / (k + 1))];
  const parts: string[] = [];
  for (let k = p.length - 1; k >= 0; k--) {
    const c = p[k];
    if (c === 0) continue;
    const exact: Q = qdiv(fromNumber(c), q(k + 1));
    const abs = exact.n < BigInt(0) ? { n: -exact.n, d: exact.d } : exact;
    const coefText = formatQAuto(abs, 10);
    const power = k + 1 === 1 ? "x" : `x^${k + 1}`;
    const coef =
      coefText === "1"
        ? ""
        : coefText.includes("/")
          ? `(${coefText})`
          : coefText;
    const term = `${coef}${power}`;
    const negative = exact.n < BigInt(0);
    if (parts.length === 0) parts.push(negative ? `−${term}` : term);
    else parts.push(negative ? `− ${term}` : `+ ${term}`);
  }
  return {
    coefficients,
    text: `${parts.length ? parts.join(" ") : "0"} + C`,
  };
}

// ---- Numerical integration --------------------------------------------------

const XGK = [
  0.991455371120812639206854697526329, 0.949107912342758524526189684047851,
  0.864864423359769072789712788640926, 0.741531185599394439863864773280788,
  0.586087235467691130294144845693013, 0.405845151377397166906606412076961,
  0.207784955007898467600689403773245, 0,
];
const WGK = [
  0.02293532201052922496373200805897, 0.063092092629978553290700663189204,
  0.104790010322250183839876322541518, 0.140653259715525918745189590510238,
  0.16900472663926790282658342659855, 0.190350578064785409913256402421014,
  0.204432940075298892414161999234649, 0.209482141084727828012999174891714,
];
const WG = [
  0.129484966168869693270611432679082, 0.27970539148927666790146777142378,
  0.381830050505118944950369775488975, 0.417959183673469387755102040816327,
];

interface Segment {
  a: number;
  b: number;
  value: number;
  error: number;
}

/** One 15-point Kronrod rule with its embedded 7-point Gauss rule. */
function gk15(f: (x: number) => number, a: number, b: number): Segment {
  const c = (a + b) / 2;
  const h = (b - a) / 2;
  const check = (x: number) => {
    const y = f(x);
    if (!Number.isFinite(y))
      throw new IntegrationError(
        `The function is undefined or infinite near x = ${cleanFloat(x, 6)}, inside the interval. The integral may not exist there; try splitting the interval or check the expression.`,
      );
    return y;
  };
  const fc = check(c);
  let kronrod = fc * WGK[7];
  let gauss = fc * WG[3];
  for (let j = 0; j < 7; j++) {
    const dx = h * XGK[j];
    const sum = check(c - dx) + check(c + dx);
    kronrod += WGK[j] * sum;
    if (j % 2 === 1) gauss += WG[(j - 1) / 2] * sum;
  }
  return {
    a,
    b,
    value: kronrod * h,
    error: Math.abs((kronrod - gauss) * h),
  };
}

export class IntegrationError extends Error {}

export interface IntegralResult {
  value: number;
  errorEstimate: number;
  intervals: number;
  evaluations: number;
}

/**
 * Adaptive Gauss–Kronrod (G7–K15) quadrature: the interval with the largest
 * error estimate is halved until the total estimated error is small.
 * Infinite limits are mapped onto a finite interval first.
 */
export function integrate(
  f: (x: number) => number,
  a: number,
  b: number,
  { relTol = 1e-10, absTol = 1e-12, maxIntervals = 1000 } = {},
): IntegralResult {
  if (Number.isNaN(a) || Number.isNaN(b))
    throw new IntegrationError("The limits must be numbers");
  if (a === b)
    return { value: 0, errorEstimate: 0, intervals: 0, evaluations: 0 };
  if (a > b) {
    const r = integrate(f, b, a, { relTol, absTol, maxIntervals });
    return { ...r, value: -r.value };
  }
  // Map infinite ranges onto (0, 1) or (−1, 1).
  if (!Number.isFinite(a) || !Number.isFinite(b)) {
    try {
      return integrateInfinite(f, a, b, { relTol, absTol, maxIntervals });
    } catch (e) {
      if (!(e instanceof IntegrationError)) throw e;
      throw new IntegrationError(
        "The integral over an infinite range did not converge. It probably diverges (the function does not shrink fast enough, as with 1/x), or the function is undefined somewhere in the range.",
      );
    }
  }
  return integrateFinite(f, a, b, { relTol, absTol, maxIntervals });
}

type Options = { relTol: number; absTol: number; maxIntervals: number };

/** x = a + t/(1 − t) maps t ∈ [0, 1) onto [a, ∞); both-infinite uses x = t/(1 − t²). */
function integrateInfinite(
  f: (x: number) => number,
  a: number,
  b: number,
  options: Options,
): IntegralResult {
  if (Number.isFinite(a)) {
    const g = (t: number) => f(a + t / (1 - t)) / (1 - t) ** 2;
    return integrateFinite(g, 0, 1, options);
  }
  if (Number.isFinite(b)) {
    const g = (t: number) => f(b - t / (1 - t)) / (1 - t) ** 2;
    return integrateFinite(g, 0, 1, options);
  }
  const g = (t: number) => {
    const s = 1 - t * t;
    return (f(t / s) * (1 + t * t)) / (s * s);
  };
  return integrateFinite(g, -1, 1, options);
}

function integrateFinite(
  f: (x: number) => number,
  a: number,
  b: number,
  { relTol, absTol, maxIntervals }: Options,
): IntegralResult {
  const segments: Segment[] = [gk15(f, a, b)];
  let evaluations = 15;
  const totals = () => {
    let value = 0;
    let error = 0;
    for (const s of segments) {
      value += s.value;
      error += s.error;
    }
    return { value, error };
  };
  let { value, error } = totals();
  while (error > Math.max(absTol, relTol * Math.abs(value))) {
    if (segments.length >= maxIntervals)
      throw new IntegrationError(
        `The integral did not settle after ${maxIntervals} subdivisions (estimate ${cleanFloat(value, 8)} ± ${cleanFloat(error, 3)}). It probably diverges, for example near a point where the function blows up like 1/x, or it oscillates too much to integrate numerically.`,
      );
    let worst = 0;
    for (let i = 1; i < segments.length; i++)
      if (segments[i].error > segments[worst].error) worst = i;
    const s = segments[worst];
    const mid = (s.a + s.b) / 2;
    if (mid <= s.a || mid >= s.b)
      throw new IntegrationError(
        `The interval around x = ${cleanFloat(s.a, 6)} cannot be split further. The integral probably diverges there.`,
      );
    segments.splice(worst, 1, gk15(f, s.a, mid), gk15(f, mid, s.b));
    evaluations += 30;
    ({ value, error } = totals());
  }
  if (!Number.isFinite(value))
    throw new IntegrationError("The integral is infinite or too large");
  return {
    value,
    errorEstimate: error,
    intervals: segments.length,
    evaluations,
  };
}

/** Parse an integration limit: a number, an expression like "pi/2", or ±inf. */
export function parseLimit(text: string): number {
  const t = text.trim().toLowerCase().replace(/[−–]/g, "-").replace(/\s+/g, "");
  if (/^\+?(inf|infinity|∞)$/.test(t)) return Infinity;
  if (/^-(inf|infinity|∞)$/.test(t)) return -Infinity;
  return evaluate(t, { angle: "rad" });
}
