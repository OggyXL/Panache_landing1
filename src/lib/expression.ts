/**
 * Safe arithmetic expression evaluator for the standard and scientific
 * calculators. A hand-written tokenizer and recursive-descent parser:
 * user input is never passed to eval() or new Function().
 *
 * Grammar (lowest to highest precedence):
 *   expression := term (("+" | "-") term)*
 *   term       := unary (("*" | "/" | implicit) unary)*
 *   unary      := ("-" | "+" | "√" | "∛") unary | power
 *   power      := postfix ("^" unary)?            (right-associative)
 *   postfix    := primary ("!" | "%")*
 *   primary    := number | constant | "Ans" | function "(" expression ")" | "(" expression ")"
 *
 * Missing closing brackets at the end are closed automatically, so
 * "sin(30" evaluates like "sin(30)".
 */

export type AngleMode = "deg" | "rad";

export interface EvalOptions {
  angle?: AngleMode;
  /** Value of the previous answer, used by "Ans". */
  ans?: number;
  /** Values of variables allowed when parsing, e.g. { x: 2 }. */
  variables?: Record<string, number>;
}

export class ExpressionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ExpressionError";
  }
}

// ---- Tokenizer ---------------------------------------------------------

type Token =
  | { type: "number"; value: number }
  | { type: "ident"; value: string }
  | { type: "op"; value: string };

const OPERATOR_ALIASES: Record<string, string> = {
  "×": "*",
  "÷": "/",
  "−": "-",
  "–": "-",
  π: "pi",
};

export function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < input.length) {
    const ch = input[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    const numberMatch = /^(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/.exec(
      input.slice(i),
    );
    if (numberMatch) {
      // Reject "1.2.3"
      if (input[i + numberMatch[0].length] === ".") {
        throw new ExpressionError("Invalid number");
      }
      tokens.push({ type: "number", value: Number(numberMatch[0]) });
      i += numberMatch[0].length;
      continue;
    }
    const identMatch = /^(log2|[a-zA-Z]+)/.exec(input.slice(i));
    if (identMatch) {
      tokens.push({ type: "ident", value: identMatch[0] });
      i += identMatch[0].length;
      continue;
    }
    const alias = OPERATOR_ALIASES[ch];
    if (alias === "pi") {
      tokens.push({ type: "ident", value: "pi" });
      i++;
      continue;
    }
    const op = alias ?? ch;
    if ("+-*/^!%()√∛".includes(op)) {
      tokens.push({ type: "op", value: op });
      i++;
      continue;
    }
    throw new ExpressionError(`Unexpected character "${ch}"`);
  }
  return tokens;
}

// ---- AST ---------------------------------------------------------------

export type ExprNode = Node;

type Node =
  | { type: "num"; value: number }
  | { type: "var"; name: string }
  | { type: "const"; name: string }
  | { type: "ans" }
  | { type: "neg"; arg: Node }
  | { type: "percent"; arg: Node }
  | { type: "fact"; arg: Node }
  | { type: "call"; name: string; arg: Node }
  | { type: "bin"; op: string; left: Node; right: Node };

const CONSTANTS: Record<string, number> = { pi: Math.PI, e: Math.E };

const FUNCTIONS = new Set([
  "sin",
  "cos",
  "tan",
  "asin",
  "acos",
  "atan",
  "sinh",
  "cosh",
  "tanh",
  "ln",
  "log",
  "log2",
  "sqrt",
  "cbrt",
  "abs",
  "exp",
  "floor",
  "ceil",
  "round",
]);

class Parser {
  private pos = 0;
  constructor(
    private readonly tokens: Token[],
    private readonly variables: ReadonlySet<string> = new Set(),
  ) {}

  parse(): Node {
    if (this.tokens.length === 0)
      throw new ExpressionError("Enter an expression");
    const node = this.expression();
    if (this.pos < this.tokens.length) {
      const t = this.tokens[this.pos];
      throw new ExpressionError(
        t.type === "op" && t.value === ")"
          ? "Unmatched closing bracket"
          : "Invalid expression",
      );
    }
    return node;
  }

  private peek(): Token | undefined {
    return this.tokens[this.pos];
  }

  private isOp(value: string): boolean {
    const t = this.peek();
    return t?.type === "op" && t.value === value;
  }

  private expression(): Node {
    let left = this.term();
    while (this.isOp("+") || this.isOp("-")) {
      const op = (this.tokens[this.pos++] as { value: string }).value;
      left = { type: "bin", op, left, right: this.term() };
    }
    return left;
  }

  /** True when the next token can start a factor, enabling "2pi" or "3(4)". */
  private startsImplicitFactor(): boolean {
    const t = this.peek();
    if (!t) return false;
    if (t.type === "ident") return true;
    if (t.type === "op")
      return t.value === "(" || t.value === "√" || t.value === "∛";
    return false;
  }

  private term(): Node {
    let left = this.unary();
    for (;;) {
      if (this.isOp("*") || this.isOp("/")) {
        const op = (this.tokens[this.pos++] as { value: string }).value;
        left = { type: "bin", op, left, right: this.unary() };
      } else if (this.startsImplicitFactor()) {
        left = { type: "bin", op: "*", left, right: this.unary() };
      } else {
        return left;
      }
    }
  }

  private unary(): Node {
    if (this.isOp("-")) {
      this.pos++;
      return { type: "neg", arg: this.unary() };
    }
    if (this.isOp("+")) {
      this.pos++;
      return this.unary();
    }
    if (this.isOp("√")) {
      this.pos++;
      return { type: "call", name: "sqrt", arg: this.unary() };
    }
    if (this.isOp("∛")) {
      this.pos++;
      return { type: "call", name: "cbrt", arg: this.unary() };
    }
    return this.power();
  }

  private power(): Node {
    const base = this.postfix();
    if (this.isOp("^")) {
      this.pos++;
      return { type: "bin", op: "^", left: base, right: this.unary() };
    }
    return base;
  }

  private postfix(): Node {
    let node = this.primary();
    for (;;) {
      if (this.isOp("!")) {
        this.pos++;
        node = { type: "fact", arg: node };
      } else if (this.isOp("%")) {
        this.pos++;
        node = { type: "percent", arg: node };
      } else {
        return node;
      }
    }
  }

  private closeBracket() {
    if (this.isOp(")")) this.pos++;
    else if (this.pos < this.tokens.length)
      throw new ExpressionError("Missing closing bracket");
    // At the end of input a missing ")" is closed automatically.
  }

  private primary(): Node {
    const t = this.peek();
    if (!t) throw new ExpressionError("Incomplete expression");

    if (t.type === "number") {
      this.pos++;
      return { type: "num", value: t.value };
    }

    if (t.type === "ident") {
      this.pos++;
      const name = t.value.toLowerCase();
      if (name === "ans") return { type: "ans" };
      if (this.variables.has(name)) return { type: "var", name };
      if (name in CONSTANTS) return { type: "const", name };
      if (FUNCTIONS.has(name)) {
        if (!this.isOp("("))
          throw new ExpressionError(
            `Use brackets after ${name}, e.g. ${name}(30)`,
          );
        this.pos++;
        const arg = this.expression();
        this.closeBracket();
        return { type: "call", name, arg };
      }
      throw new ExpressionError(`Unknown name "${t.value}"`);
    }

    if (t.value === "(") {
      this.pos++;
      const inner = this.expression();
      this.closeBracket();
      return inner;
    }

    throw new ExpressionError(
      t.value === ")" ? "Unmatched closing bracket" : "Incomplete expression",
    );
  }
}

/**
 * Parse an expression. Names in `variables` (lower case, e.g. ["x"]) are
 * allowed as variables, for function calculators such as derivatives.
 */
export function parse(input: string, variables: string[] = []): Node {
  return new Parser(tokenize(input), new Set(variables)).parse();
}

// ---- Evaluation --------------------------------------------------------

const DEG = Math.PI / 180;

/**
 * Remove binary floating-point noise (0.1 + 0.2 -> 0.3) by rounding to 15
 * significant digits. Integers and values beyond 2^53 are returned as-is,
 * since rounding cannot make them more accurate.
 */
export function cleanFloat(x: number, significantDigits = 15): number {
  if (!Number.isFinite(x) || Number.isInteger(x)) return x;
  return Number(x.toPrecision(significantDigits));
}

/** Trig results are bounded, so tiny magnitudes are rounding noise: sin(π) -> 0. */
function snapTrig(x: number): number {
  return Math.abs(x) < 1e-14 ? 0 : x;
}

function factorial(n: number): number {
  if (!Number.isInteger(n) || n < 0) {
    throw new ExpressionError("Factorial needs a whole number ≥ 0");
  }
  if (n > 170) throw new ExpressionError("Result is too large");
  let result = 1;
  for (let i = 2; i <= n; i++) result *= i;
  return result;
}

function callFunction(name: string, x: number, angle: AngleMode): number {
  const toRad = (v: number) => (angle === "deg" ? v * DEG : v);
  const fromRad = (v: number) => (angle === "deg" ? v / DEG : v);
  switch (name) {
    case "sin":
      // Exact zeros at multiples of 180° avoid sin(180°) = 1.2e-16.
      if (angle === "deg" && x % 180 === 0) return 0;
      return snapTrig(Math.sin(toRad(x)));
    case "cos":
      if (angle === "deg" && (x - 90) % 180 === 0) return 0;
      return snapTrig(Math.cos(toRad(x)));
    case "tan":
      if (angle === "deg" && (x - 90) % 180 === 0) {
        throw new ExpressionError("tan is undefined at 90° + k·180°");
      }
      if (angle === "deg" && x % 180 === 0) return 0;
      return snapTrig(Math.tan(toRad(x)));
    case "asin":
    case "acos":
      if (x < -1 || x > 1)
        throw new ExpressionError(`${name} needs a value between -1 and 1`);
      return fromRad(name === "asin" ? Math.asin(x) : Math.acos(x));
    case "atan":
      return fromRad(Math.atan(x));
    case "sinh":
      return Math.sinh(x);
    case "cosh":
      return Math.cosh(x);
    case "tanh":
      return Math.tanh(x);
    case "ln":
    case "log":
    case "log2":
      if (x <= 0)
        throw new ExpressionError("Logarithm needs a value greater than 0");
      return name === "ln"
        ? Math.log(x)
        : name === "log"
          ? Math.log10(x)
          : Math.log2(x);
    case "sqrt":
      if (x < 0)
        throw new ExpressionError(
          "Square root of a negative number is not real",
        );
      return Math.sqrt(x);
    case "cbrt":
      return Math.cbrt(x);
    case "abs":
      return Math.abs(x);
    case "exp":
      return Math.exp(x);
    case "floor":
      return Math.floor(x);
    case "ceil":
      return Math.ceil(x);
    case "round":
      return Math.round(x);
    default:
      throw new ExpressionError(`Unknown function "${name}"`);
  }
}

function evaluateNode(node: Node, opts: Required<EvalOptions>): number {
  const ev = (n: Node) => evaluateNode(n, opts);
  switch (node.type) {
    case "num":
      return node.value;
    case "const":
      return CONSTANTS[node.name];
    case "ans":
      return opts.ans;
    case "var": {
      const value = opts.variables[node.name];
      if (value === undefined)
        throw new ExpressionError(`No value for ${node.name}`);
      return value;
    }
    case "neg":
      return -ev(node.arg);
    case "percent":
      return ev(node.arg) / 100;
    case "fact":
      return factorial(ev(node.arg));
    case "call":
      return callFunction(node.name, ev(node.arg), opts.angle);
    case "bin": {
      const left = ev(node.left);
      // "a + b%" and "a - b%" mean "a plus/minus b percent of a", like a pocket calculator.
      if (
        (node.op === "+" || node.op === "-") &&
        node.right.type === "percent"
      ) {
        const share = (left * ev(node.right.arg)) / 100;
        return node.op === "+" ? left + share : left - share;
      }
      const right = ev(node.right);
      switch (node.op) {
        case "+":
          return left + right;
        case "-":
          return left - right;
        case "*":
          return left * right;
        case "/":
          if (right === 0) throw new ExpressionError("Cannot divide by zero");
          return left / right;
        case "^": {
          const result = left ** right;
          if (Number.isNaN(result))
            throw new ExpressionError("Result is not a real number");
          return result;
        }
      }
    }
  }
  throw new ExpressionError("Invalid expression");
}

/** Evaluate an expression string. Throws ExpressionError with a user-friendly message. */
export function evaluate(input: string, options: EvalOptions = {}): number {
  const opts: Required<EvalOptions> = {
    angle: options.angle ?? "deg",
    ans: options.ans ?? 0,
    variables: options.variables ?? {},
  };
  const result = evaluateNode(parse(input, Object.keys(opts.variables)), opts);
  if (Number.isNaN(result)) throw new ExpressionError("Result is undefined");
  if (!Number.isFinite(result))
    throw new ExpressionError("Result is too large");
  return cleanFloat(result);
}

/**
 * Compile a function of one variable, e.g. compileFunction("x^2 + sin(x)").
 * Parsing errors throw immediately; the returned function returns NaN where
 * the expression is undefined (e.g. log(x) at x = -1), so callers can skip
 * such points. Angles are in radians, as in calculus.
 */
export function compileFunction(
  input: string,
  variable = "x",
): { node: Node; f: (x: number) => number } {
  const node = parse(input, [variable]);
  const f = (x: number) => {
    try {
      return evaluateNode(node, {
        angle: "rad",
        ans: 0,
        variables: { [variable]: x },
      });
    } catch {
      return NaN;
    }
  };
  return { node, f };
}

/** Like evaluate(), but returns null instead of throwing (for live previews). */
export function tryEvaluate(
  input: string,
  options?: EvalOptions,
): number | null {
  try {
    return evaluate(input, options);
  } catch {
    return null;
  }
}

export type DisplayPrecision = "auto" | "sci" | 0 | 2 | 4 | 6 | 8 | 10;

/** Format a calculator result for display. */
export function formatResult(
  x: number,
  precision: DisplayPrecision = "auto",
): string {
  if (precision === "sci") return x.toExponential(8).replace(/\.?0+e/, "e");
  if (typeof precision === "number") {
    return x.toLocaleString("en-IN", {
      minimumFractionDigits: precision,
      maximumFractionDigits: precision,
    });
  }
  const abs = Math.abs(x);
  if (x !== 0 && (abs >= 1e15 || abs < 1e-7)) {
    return x
      .toExponential()
      .replace(/(\.\d*?)0+e/, "$1e")
      .replace(/\.e/, "e");
  }
  return x.toLocaleString("en-IN", { maximumFractionDigits: 10 });
}
