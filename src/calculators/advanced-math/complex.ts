/** Complex numbers a + bi: parsing, arithmetic, polar form and powers. */
import { formatDecimal } from "./rational";

export interface Complex {
  re: number;
  im: number;
}

const NUMBER = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i;

/**
 * Parse "3+4i", "-2i", "i", "4", "2.5 - 1.5i", "4i + 3" or "3 + 4j".
 * Terms are summed, so "1 + 2 + 3i" is 3 + 3i. "i4" and "4*i" also work.
 */
export function parseComplex(text: string): Complex {
  if (/[\d.]\s+[\d.]/.test(text))
    throw new Error(
      `Put a + or − between the parts of "${text.trim()}", e.g. 3 + 4i`,
    );
  const s = text
    .replace(/[−–]/g, "-")
    .replace(/\s+/g, "")
    .replace(/\*/g, "")
    .toLowerCase()
    .replace(/j/g, "i");
  if (s.length === 0) throw new Error("Enter a complex number such as 3+4i");
  if (s.length > 60) throw new Error("That number is too long");
  let re = 0;
  let im = 0;
  let i = 0;
  let terms = 0;
  while (i < s.length) {
    let sign = 1;
    if (s[i] === "+" || s[i] === "-") {
      sign = s[i] === "-" ? -1 : 1;
      i++;
    } else if (terms > 0) {
      throw new Error(`Unexpected "${s[i]}" in "${text.trim()}"`);
    }
    let value = 1;
    let hasNumber = false;
    let imaginary = false;
    if (s[i] === "i") {
      imaginary = true;
      i++;
    }
    const match = NUMBER.exec(s.slice(i));
    if (match) {
      value = Number(match[0]);
      hasNumber = true;
      i += match[0].length;
    }
    if (!imaginary && s[i] === "i") {
      imaginary = true;
      i++;
    }
    if (!hasNumber && !imaginary)
      throw new Error(
        `"${text.trim()}" is not a complex number. Use the form a+bi, e.g. 3+4i or -2i`,
      );
    if (imaginary) im += sign * value;
    else re += sign * value;
    terms++;
  }
  return { re, im };
}

export const cAdd = (a: Complex, b: Complex): Complex => ({
  re: a.re + b.re,
  im: a.im + b.im,
});
export const cSub = (a: Complex, b: Complex): Complex => ({
  re: a.re - b.re,
  im: a.im - b.im,
});
export const cMul = (a: Complex, b: Complex): Complex => ({
  re: a.re * b.re - a.im * b.im,
  im: a.re * b.im + a.im * b.re,
});
export function cDiv(a: Complex, b: Complex): Complex {
  const d = b.re * b.re + b.im * b.im;
  if (d === 0) throw new Error("Cannot divide by zero (0 + 0i)");
  return {
    re: (a.re * b.re + a.im * b.im) / d,
    im: (a.im * b.re - a.re * b.im) / d,
  };
}
export const conj = (a: Complex): Complex => ({ re: a.re, im: -a.im });
export const modulus = (a: Complex) => Math.hypot(a.re, a.im);
/** Principal argument in radians, in (−π, π]. */
export const arg = (a: Complex) => Math.atan2(a.im, a.re);

/**
 * z^n by De Moivre: |z|^n (cos nθ + i sin nθ). Integer powers use
 * repeated squaring so small cases are exact, e.g. (1+i)^2 = 2i.
 */
export function cPow(z: Complex, n: number): Complex {
  if (z.re === 0 && z.im === 0) {
    if (n > 0) return { re: 0, im: 0 };
    if (n === 0) return { re: 1, im: 0 };
    throw new Error("0 raised to a negative power is undefined");
  }
  if (Number.isInteger(n) && Math.abs(n) <= 64) {
    let result: Complex = { re: 1, im: 0 };
    let base = n < 0 ? cDiv({ re: 1, im: 0 }, z) : z;
    let k = Math.abs(n);
    while (k > 0) {
      if (k & 1) result = cMul(result, base);
      base = cMul(base, base);
      k >>= 1;
    }
    return result;
  }
  const r = modulus(z) ** n;
  const t = arg(z) * n;
  if (!Number.isFinite(r)) throw new Error("The result is too large");
  return { re: r * Math.cos(t), im: r * Math.sin(t) };
}

/** Square roots: ±√r (cos θ/2 + i sin θ/2). */
export function cSqrt(z: Complex): Complex {
  const r = modulus(z);
  const re = Math.sqrt((r + z.re) / 2);
  const im = Math.sign(z.im || 1) * Math.sqrt((r - z.re) / 2);
  return { re, im };
}

/** Values within 1e-12 of an integer, or of zero relative to the scale, are snapped. */
function tidy(x: number, scale: number): number {
  if (Math.abs(x) <= 1e-12 * Math.max(1, scale)) return 0;
  const r = Math.round(x);
  return Math.abs(x - r) < 1e-10 * Math.max(1, Math.abs(x)) ? r : x;
}

export function tidyComplex(z: Complex): Complex {
  const scale = Math.max(Math.abs(z.re), Math.abs(z.im));
  return { re: tidy(z.re, scale), im: tidy(z.im, scale) };
}

/** "3 + 4i", "−2i", "5", "0". */
export function formatComplex(z: Complex): string {
  const t = tidyComplex(z);
  const f = (x: number) => formatDecimal(x);
  const imAbs = Math.abs(t.im);
  const imText = imAbs === 1 ? "i" : `${f(imAbs)}i`;
  if (t.im === 0) return f(t.re);
  if (t.re === 0) return t.im < 0 ? `−${imText}` : imText;
  return `${f(t.re)} ${t.im < 0 ? "−" : "+"} ${imText}`;
}
