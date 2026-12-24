/**
 * Integer helpers: GCD, LCM, primality, factorisation, radicals and
 * factorials. BigInt is used wherever a product could pass 2^53.
 */
import { absBig, ONE, TWO, ZERO } from "./decimal";

const big = (x: number | bigint) => (typeof x === "bigint" ? x : BigInt(x));

export function gcdBig(a: bigint, b: bigint): bigint {
  a = absBig(a);
  b = absBig(b);
  while (b !== ZERO) [a, b] = [b, a % b];
  return a;
}

export const lcmBig = (a: bigint, b: bigint): bigint =>
  a === ZERO || b === ZERO ? ZERO : absBig(a * b) / gcdBig(a, b);

/** Euclid's algorithm as readable steps: 48 = 2 × 18 + 12 … */
export function euclidSteps(a: bigint, b: bigint): string[] {
  a = absBig(a);
  b = absBig(b);
  if (a < b) [a, b] = [b, a];
  const steps: string[] = [];
  while (b !== ZERO) {
    const q = a / b;
    const r = a % b;
    steps.push(`${a} = ${q} × ${b} + ${r}`);
    [a, b] = [b, r];
  }
  return steps;
}

function modPow(base: bigint, exp: bigint, mod: bigint): bigint {
  let result = ONE;
  base %= mod;
  while (exp > ZERO) {
    if (exp & ONE) result = (result * base) % mod;
    base = (base * base) % mod;
    exp >>= ONE;
  }
  return result;
}

const SMALL_PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37];
// These bases make Miller–Rabin deterministic for n < 3.3 × 10^24.
const MR_BASES = SMALL_PRIMES.map(BigInt);
const MR_LIMIT = BigInt("3317044064679887385961981");

/** Deterministic primality test (Miller–Rabin) for n < 3.3 × 10^24. */
export function isPrime(input: number | bigint): boolean {
  const n = big(input);
  if (n < TWO) return false;
  for (const p of MR_BASES) {
    if (n === p) return true;
    if (n % p === ZERO) return false;
  }
  if (n >= MR_LIMIT) throw new Error("The number is too large to test");
  let d = n - ONE;
  let r = 0;
  while ((d & ONE) === ZERO) {
    d >>= ONE;
    r++;
  }
  outer: for (const a of MR_BASES) {
    let x = modPow(a, d, n);
    if (x === ONE || x === n - ONE) continue;
    for (let i = 1; i < r; i++) {
      x = (x * x) % n;
      if (x === n - ONE) continue outer;
    }
    return false;
  }
  return true;
}

/** Find a non-trivial factor of an odd composite n (Pollard–Brent rho). */
function pollard(n: bigint): bigint {
  for (let c = ONE; c < BigInt(50); c++) {
    const f = (x: bigint) => (x * x + c) % n;
    let x = TWO;
    let y = TWO;
    let d = ONE;
    for (let i = 0; i < 1_000_000 && d === ONE; i++) {
      x = f(x);
      y = f(f(y));
      d = gcdBig(x > y ? x - y : y - x, n);
    }
    if (d !== ONE && d !== n) return d;
  }
  throw new Error("Could not factorise this number");
}

/**
 * Prime factorisation of |n| (n ≠ 0) as [prime, exponent] pairs in
 * ascending order. 1 has no prime factors.
 */
export function factorize(input: number | bigint): [bigint, number][] {
  let n = absBig(big(input));
  if (n === ZERO) throw new Error("0 has no prime factorisation");
  const counts = new Map<bigint, number>();
  const addFactor = (p: bigint) => counts.set(p, (counts.get(p) ?? 0) + 1);
  // Trial division by small numbers first; it is the fast path for most input.
  for (let p = TWO; p < BigInt(1000) && p * p <= n; p += p === TWO ? ONE : TWO)
    while (n % p === ZERO) {
      addFactor(p);
      n /= p;
    }
  const stack = n > ONE ? [n] : [];
  while (stack.length) {
    const m = stack.pop()!;
    if (isPrime(m)) addFactor(m);
    else {
      const d = pollard(m);
      stack.push(d, m / d);
    }
  }
  return [...counts.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1));
}

const SUPERSCRIPT = "⁰¹²³⁴⁵⁶⁷⁸⁹";
export const superscript = (n: number) =>
  String(n).replace(/\d/g, (d) => SUPERSCRIPT[Number(d)]);

/** "2³ × 3²"; "1" when there are no factors. */
export function formatFactors(factors: [bigint, number][]): string {
  if (factors.length === 0) return "1";
  return factors
    .map(([p, e]) => (e === 1 ? `${p}` : `${p}${superscript(e)}`))
    .join(" × ");
}

export const divisorCount = (factors: [bigint, number][]) =>
  factors.reduce((count, [, e]) => count * (e + 1), 1);

export function divisorSum(factors: [bigint, number][]): bigint {
  return factors.reduce((sum, [p, e]) => {
    let term = ONE;
    let power = ONE;
    for (let i = 0; i < e; i++) {
      power *= p;
      term += power;
    }
    return sum * term;
  }, ONE);
}

/** All divisors in ascending order (only call when the count is small). */
export function divisors(factors: [bigint, number][]): bigint[] {
  let list = [ONE];
  for (const [p, e] of factors) {
    const next: bigint[] = [];
    for (const d of list) {
      let power = ONE;
      for (let i = 0; i <= e; i++) {
        next.push(d * power);
        power *= p;
      }
    }
    list = next;
  }
  return list.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

const MAX_PRIME_SEARCH = 100_000;

/** Smallest prime greater than n. */
export function nextPrime(input: number | bigint): bigint {
  let n = big(input);
  if (n < TWO) return TWO;
  for (let i = 0; i < MAX_PRIME_SEARCH; i++) {
    n += ONE;
    if (isPrime(n)) return n;
  }
  throw new Error("No prime found nearby");
}

/** Largest prime smaller than n, or null when n ≤ 2. */
export function previousPrime(input: number | bigint): bigint | null {
  let n = big(input);
  if (n <= TWO) return null;
  for (let i = 0; i < MAX_PRIME_SEARCH && n > TWO; i++) {
    n -= ONE;
    if (isPrime(n)) return n;
  }
  return n === TWO ? n : null;
}

/**
 * Simplest radical form of the k-th root of a positive integer:
 * √72 = 6√2 gives { outside: 6, inside: 2 }.
 */
export function simplifyRadical(
  input: number | bigint,
  k: 2 | 3,
): { outside: bigint; inside: bigint } {
  const n = big(input);
  if (n < ONE) throw new Error("Enter a positive whole number");
  let outside = ONE;
  let inside = ONE;
  for (const [p, e] of factorize(n)) {
    outside *= p ** BigInt(Math.floor(e / k));
    inside *= p ** BigInt(e % k);
  }
  return { outside, inside };
}

export const MAX_FACTORIAL = 1000;

/** Exact n! for 0 ≤ n ≤ 1000. */
export function factorial(n: number): bigint {
  if (!Number.isInteger(n) || n < 0)
    throw new Error("Factorial is defined for whole numbers 0, 1, 2, …");
  if (n > MAX_FACTORIAL)
    throw new Error(`Enter a number up to ${MAX_FACTORIAL}`);
  let result = ONE;
  for (let i = 2; i <= n; i++) result *= BigInt(i);
  return result;
}

/** Number of trailing zeros of n! (Legendre's formula with p = 5). */
export function factorialTrailingZeros(n: number): number {
  let zeros = 0;
  for (let p = 5; p <= n; p *= 5) zeros += Math.floor(n / p);
  return zeros;
}
