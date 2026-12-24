/**
 * Pure maths for the digital (number systems, data and networking)
 * calculators. Integers use BigInt so long inputs stay exact. The project
 * targets ES2017, so BigInt literals (`1n`) are avoided in favour of BigInt().
 */

const ZERO = BigInt(0);
const ONE = BigInt(1);
const TWO = BigInt(2);
const TEN = BigInt(10);

const DIGITS = "0123456789abcdefghijklmnopqrstuvwxyz";
/** Longest number (in digits) accepted by the base converters. */
export const MAX_DIGITS = 1000;
/** Most fractional bits produced or read by the binary/decimal converters. */
export const MAX_FRACTION_BITS = 64;

export function checkBase(base: number) {
  if (!Number.isInteger(base) || base < 2 || base > 36)
    throw new Error("Base must be a whole number from 2 to 36");
}

const PREFIX: Record<number, string> = { 2: "0b", 8: "0o", 16: "0x" };

/** Remove spaces, underscores and commas used as digit separators. */
const clean = (text: string) => text.trim().replace(/[\s_,]/g, "");

/**
 * Parse an integer written in `base` (2–36). Accepts a leading sign, the
 * usual 0b/0o/0x prefix for bases 2/8/16, and spaces, underscores or commas
 * as separators. Throws on any invalid digit.
 */
export function parseBigInt(text: string, base: number): bigint {
  checkBase(base);
  let s = clean(text);
  let negative = false;
  if (s[0] === "-" || s[0] === "+") {
    negative = s[0] === "-";
    s = s.slice(1);
  }
  const prefix = PREFIX[base];
  if (prefix && s.toLowerCase().startsWith(prefix)) s = s.slice(2);
  if (!s) throw new Error("Enter a number");
  if (s.length > MAX_DIGITS)
    throw new Error(`Numbers are limited to ${MAX_DIGITS} digits`);
  const b = BigInt(base);
  let value = ZERO;
  for (const ch of s.toLowerCase()) {
    const d = DIGITS.indexOf(ch);
    if (d < 0 || d >= base)
      throw new Error(
        ch === "."
          ? "Only whole numbers are supported here"
          : `"${ch}" is not a valid base-${base} digit`,
      );
    value = value * b + BigInt(d);
  }
  return negative ? -value : value;
}

/** Write a BigInt in `base`, upper-case letters for digits above 9. */
export function toBase(value: bigint, base: number): string {
  checkBase(base);
  return value.toString(base).toUpperCase();
}

/** Group digits from the right, e.g. group("101101", 4) = "10 1101". */
export function group(digits: string, size = 4): string {
  const negative = digits.startsWith("-");
  const s = negative ? digits.slice(1) : digits;
  const parts: string[] = [];
  for (let end = s.length; end > 0; end -= size)
    parts.unshift(s.slice(Math.max(0, end - size), end));
  return (negative ? "-" : "") + parts.join(" ");
}

/** Indian digit grouping for a (possibly huge) decimal BigInt. */
export function groupIndian(value: bigint): string {
  const negative = value < ZERO;
  const s = (negative ? -value : value).toString();
  if (s.length <= 3) return (negative ? "-" : "") + s;
  const last3 = s.slice(-3);
  let rest = s.slice(0, -3);
  const parts: string[] = [];
  while (rest.length > 2) {
    parts.unshift(rest.slice(-2));
    rest = rest.slice(0, -2);
  }
  if (rest) parts.unshift(rest);
  return (negative ? "-" : "") + [...parts, last3].join(",");
}

export interface DivisionStep {
  dividend: bigint;
  quotient: bigint;
  remainder: number;
}

/** Repeated division of |value| by `base`; remainders read bottom-up. */
export function divisionSteps(value: bigint, base: number): DivisionStep[] {
  checkBase(base);
  const b = BigInt(base);
  let v = value < ZERO ? -value : value;
  const steps: DivisionStep[] = [];
  if (v === ZERO) return [{ dividend: ZERO, quotient: ZERO, remainder: 0 }];
  while (v > ZERO) {
    steps.push({ dividend: v, quotient: v / b, remainder: Number(v % b) });
    v /= b;
  }
  return steps;
}

/** Non-zero digits of a number with their positions (digit × base^position). */
export function positionalTerms(digits: string) {
  const s = digits.replace(/^-/, "");
  return s
    .split("")
    .map((ch, i) => ({
      digit: ch,
      value: DIGITS.indexOf(ch.toLowerCase()),
      power: s.length - 1 - i,
    }))
    .filter((t) => t.value !== 0);
}

/** Decimal string of n ÷ 10^k for 0 ≤ n, e.g. (625, 3) → "0.625". */
function scaledDecimal(n: bigint, k: number): string {
  if (k === 0) return n.toString();
  const s = n.toString().padStart(k + 1, "0");
  const int = s.slice(0, -k);
  const frac = s.slice(-k).replace(/0+$/, "");
  return frac ? `${int}.${frac}` : int;
}

const DECIMAL = /^([+-])?(\d*)(?:\.(\d*))?$/;

export interface ParsedDecimal {
  negative: boolean;
  integer: bigint;
  /** Fraction digits as written (e.g. "625" for .625). */
  fraction: string;
}

export function parseDecimal(text: string): ParsedDecimal {
  const m = DECIMAL.exec(clean(text));
  if (!m || (!m[2] && !m[3]))
    throw new Error("Enter a decimal number such as 156 or 12.625");
  const intDigits = m[2] || "0";
  const fraction = (m[3] ?? "").replace(/0+$/, "");
  if (intDigits.length + fraction.length > MAX_DIGITS)
    throw new Error(`Numbers are limited to ${MAX_DIGITS} digits`);
  const integer = BigInt(intDigits);
  return {
    negative: m[1] === "-" && (integer !== ZERO || fraction !== ""),
    integer,
    fraction,
  };
}

export interface FractionStep {
  /** Fraction before doubling, as a decimal string. */
  value: string;
  /** Doubled value as a decimal string. */
  doubled: string;
  bit: 0 | 1;
}

export interface DecimalToBinary {
  negative: boolean;
  integerBits: string;
  fractionBits: string;
  /** True when the fraction ended within the bit limit. */
  exact: boolean;
  division: DivisionStep[];
  fractionSteps: FractionStep[];
}

/**
 * Convert a decimal (with optional fraction) to binary. The fraction is
 * produced by repeated doubling, exactly, up to `maxFractionBits` bits.
 */
export function decimalToBinary(
  text: string,
  maxFractionBits = 16,
): DecimalToBinary {
  if (
    !Number.isInteger(maxFractionBits) ||
    maxFractionBits < 0 ||
    maxFractionBits > MAX_FRACTION_BITS
  )
    throw new Error(`Fraction bits must be 0 to ${MAX_FRACTION_BITS}`);
  const p = parseDecimal(text);
  const k = p.fraction.length;
  const den = TEN ** BigInt(k);
  let num = k ? BigInt(p.fraction) : ZERO;
  const fractionSteps: FractionStep[] = [];
  let bits = "";
  while (num !== ZERO && bits.length < maxFractionBits) {
    const before = scaledDecimal(num, k);
    num *= TWO;
    const doubled = scaledDecimal(num, k);
    const bit = num >= den ? 1 : 0;
    if (bit) num -= den;
    bits += bit;
    fractionSteps.push({ value: before, doubled, bit });
  }
  return {
    negative: p.negative,
    integerBits: p.integer.toString(2),
    fractionBits: bits,
    exact: num === ZERO,
    division: divisionSteps(p.integer, 2),
    fractionSteps,
  };
}

/** Range of a signed two's complement integer of `bits` bits. */
export function signedRange(bits: number): [bigint, bigint] {
  const half = TWO ** BigInt(bits - 1);
  return [-half, half - ONE];
}

/** Two's complement bit pattern (exactly `bits` long) of a signed integer. */
export function toTwosComplement(value: bigint, bits: number): string {
  const [lo, hi] = signedRange(bits);
  if (value < lo || value > hi)
    throw new Error(
      `${bits}-bit two's complement holds ${groupIndian(lo)} to ${groupIndian(hi)}`,
    );
  const mod = TWO ** BigInt(bits);
  return ((value + mod) % mod).toString(2).padStart(bits, "0");
}

/** Signed value of a bit pattern read as `bits`-bit two's complement. */
export function fromTwosComplement(pattern: string, bits: number): bigint {
  if (!/^[01]+$/.test(pattern)) throw new Error("Use only the digits 0 and 1");
  if (pattern.length > bits)
    throw new Error(`Enter at most ${bits} bits for ${bits}-bit mode`);
  const u = BigInt(`0b${pattern}`);
  return pattern.length === bits && pattern[0] === "1"
    ? u - TWO ** BigInt(bits)
    : u;
}

export interface BinaryToDecimal {
  negative: boolean;
  integer: bigint;
  /** Exact decimal digits of the fraction ("" when there is none). */
  fraction: string;
  /** Exact decimal value as text. */
  decimal: string;
  integerBits: string;
  fractionBits: string;
}

/** Exact decimal value of a binary number with an optional fraction. */
export function binaryToDecimal(text: string): BinaryToDecimal {
  let s = clean(text);
  let negative = false;
  if (s[0] === "-" || s[0] === "+") {
    negative = s[0] === "-";
    s = s.slice(1);
  }
  if (s.toLowerCase().startsWith("0b")) s = s.slice(2);
  const m = /^([01]*)(?:\.([01]*))?$/.exec(s);
  if (!m || (!m[1] && !m[2]))
    throw new Error("Use only the digits 0 and 1 (and one point)");
  const integerBits = (m[1] || "0").replace(/^0+(?=.)/, "");
  const fractionBits = (m[2] ?? "").replace(/0+$/, "");
  if (integerBits.length > MAX_DIGITS)
    throw new Error(`Numbers are limited to ${MAX_DIGITS} digits`);
  if (fractionBits.length > MAX_FRACTION_BITS)
    throw new Error(`Fractions are limited to ${MAX_FRACTION_BITS} bits`);
  const integer = BigInt(`0b${integerBits}`);
  let fraction = "";
  if (fractionBits) {
    // m / 2^k = m × 5^k / 10^k, which is an exact decimal.
    const k = fractionBits.length;
    const scaled = BigInt(`0b${fractionBits}`) * BigInt(5) ** BigInt(k);
    fraction = scaled.toString().padStart(k, "0").replace(/0+$/, "");
  }
  negative = negative && (integer !== ZERO || fraction !== "");
  const decimal =
    (negative ? "-" : "") +
    groupIndian(integer) +
    (fraction ? `.${fraction}` : "");
  return { negative, integer, fraction, decimal, integerBits, fractionBits };
}

/* ---------- Binary arithmetic ---------- */

export type BinaryOp = "add" | "subtract" | "multiply" | "divide";

export function binaryArithmetic(a: bigint, b: bigint, op: BinaryOp) {
  switch (op) {
    case "add":
      return { result: a + b };
    case "subtract":
      return { result: a - b };
    case "multiply":
      return { result: a * b };
    case "divide":
      if (b === ZERO) throw new Error("Cannot divide by zero");
      // BigInt division truncates toward zero; the remainder takes the
      // dividend's sign, so a = q × b + r always holds.
      return { result: a / b, remainder: a % b };
  }
}

/* ---------- Text and character codes ---------- */

export interface CharCode {
  char: string;
  codePoint: number;
  utf8: number[];
}

/** UTF-8 bytes of one Unicode code point. */
export function utf8Bytes(cp: number): number[] {
  if (cp < 0x80) return [cp];
  if (cp < 0x800) return [0xc0 | (cp >> 6), 0x80 | (cp & 63)];
  if (cp < 0x10000)
    return [0xe0 | (cp >> 12), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63)];
  return [
    0xf0 | (cp >> 18),
    0x80 | ((cp >> 12) & 63),
    0x80 | ((cp >> 6) & 63),
    0x80 | (cp & 63),
  ];
}

export const MAX_TEXT_CHARS = 500;

/** Split text into Unicode characters (code points) with their codes. */
export function textToCodes(text: string): CharCode[] {
  const chars = Array.from(text);
  if (!chars.length) throw new Error("Enter some text");
  if (chars.length > MAX_TEXT_CHARS)
    throw new Error(`Text is limited to ${MAX_TEXT_CHARS} characters`);
  return chars.map((char) => {
    const codePoint = char.codePointAt(0)!;
    return { char, codePoint, utf8: utf8Bytes(codePoint) };
  });
}

export type CodeFormat = "decimal" | "hex" | "binary";

/** Parse a list of code points (decimal, hex or binary) back into text. */
export function codesToText(input: string, format: CodeFormat): string {
  const tokens = input
    .split(/[\s,;]+/)
    .map((t) => t.trim())
    .filter(Boolean);
  if (!tokens.length) throw new Error("Enter at least one code");
  if (tokens.length > MAX_TEXT_CHARS)
    throw new Error(`At most ${MAX_TEXT_CHARS} codes at a time`);
  const base = format === "hex" ? 16 : format === "binary" ? 2 : 10;
  return tokens
    .map((token) => {
      const t = format === "hex" ? token.replace(/^(u\+|\\u)/i, "") : token;
      let cp: number;
      try {
        cp = Number(parseBigInt(t, base));
      } catch {
        throw new Error(`"${token}" is not a valid ${format} code`);
      }
      if (cp < 0 || cp > 0x10ffff)
        throw new Error(`${token} is outside the Unicode range`);
      if (cp >= 0xd800 && cp <= 0xdfff)
        throw new Error(`${token} is a surrogate, not a character`);
      return String.fromCodePoint(cp);
    })
    .join("");
}

/** Readable name for invisible ASCII characters. */
export function charLabel(char: string): string {
  const cp = char.codePointAt(0)!;
  const names: Record<number, string> = {
    0: "NUL",
    9: "Tab",
    10: "Line feed",
    13: "Carriage return",
    32: "Space",
    127: "DEL",
  };
  if (names[cp]) return names[cp];
  if (cp < 32) return `Control (${cp})`;
  return char;
}

/* ---------- Data sizes ---------- */

export interface DataUnit {
  id: string;
  label: string;
  bits: number;
}

const P = (base: number, power: number) => base ** power;

export const DATA_UNITS: DataUnit[] = [
  { id: "b", label: "bit (b)", bits: 1 },
  { id: "B", label: "byte (B)", bits: 8 },
  { id: "kB", label: "kilobyte (KB, 1,000 B)", bits: 8 * P(1000, 1) },
  { id: "MB", label: "megabyte (MB)", bits: 8 * P(1000, 2) },
  { id: "GB", label: "gigabyte (GB)", bits: 8 * P(1000, 3) },
  { id: "TB", label: "terabyte (TB)", bits: 8 * P(1000, 4) },
  { id: "PB", label: "petabyte (PB)", bits: 8 * P(1000, 5) },
  { id: "KiB", label: "kibibyte (KiB, 1,024 B)", bits: 8 * P(1024, 1) },
  { id: "MiB", label: "mebibyte (MiB)", bits: 8 * P(1024, 2) },
  { id: "GiB", label: "gibibyte (GiB)", bits: 8 * P(1024, 3) },
  { id: "TiB", label: "tebibyte (TiB)", bits: 8 * P(1024, 4) },
  { id: "PiB", label: "pebibyte (PiB)", bits: 8 * P(1024, 5) },
  { id: "kb", label: "kilobit (Kb)", bits: P(1000, 1) },
  { id: "Mb", label: "megabit (Mb)", bits: P(1000, 2) },
  { id: "Gb", label: "gigabit (Gb)", bits: P(1000, 3) },
  { id: "Tb", label: "terabit (Tb)", bits: P(1000, 4) },
];

export function dataUnit(id: string): DataUnit {
  const unit = DATA_UNITS.find((u) => u.id === id);
  if (!unit) throw new Error(`Unknown unit "${id}"`);
  return unit;
}

const PREFIX_POWER: Record<string, number> = { k: 1, m: 2, g: 3, t: 4, p: 5 };

/**
 * Size of a unit written by a person, in bits. A final capital "B" means
 * bytes and a lower-case "b" means bits (so "Mb" is megabits); prefixes are
 * case-insensitive and an "i" (KiB, MiB…) means powers of 1,024.
 */
export function unitBits(token: string): number {
  const t = token.trim();
  if (t === "B" || /^bytes?$/i.test(t)) return 8;
  if (t === "b") return 1;
  if (/^bits?$/i.test(t)) return 1;
  const m = /^([kmgtp])(i?)([bB])$/i.exec(t);
  if (!m) throw new Error(`Unknown unit "${token}" (use e.g. KB, MiB, GB, Mb)`);
  const power = PREFIX_POWER[m[1].toLowerCase()];
  const factor = m[2] ? 1024 ** power : 1000 ** power;
  return factor * (m[3] === "B" ? 8 : 1);
}

export const MAX_LIST_ITEMS = 100;

/** Sum a list like "1.5 GB, 700 MB, 2 GiB" (commas, "+" or new lines). */
export function sumSizes(list: string): {
  items: [number, string][];
  bits: number;
} {
  const parts = list
    .split(/[,+;\n]+/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (!parts.length) throw new Error("Enter at least one size, e.g. 700 MB");
  if (parts.length > MAX_LIST_ITEMS)
    throw new Error(`At most ${MAX_LIST_ITEMS} sizes`);
  let bits = 0;
  const items = parts.map((part): [number, string] => {
    const m = /^(\d+(?:\.\d+)?|\.\d+)\s*([a-z]+)$/i.exec(part);
    if (!m) throw new Error(`Could not read "${part}"; write it like 700 MB`);
    const value = Number(m[1]);
    bits += value * unitBits(m[2]);
    return [value, m[2]];
  });
  return { items, bits };
}

/* ---------- Transfer speed and time ---------- */

export interface SpeedUnit {
  id: string;
  label: string;
  /** Bits per second for 1 unit. */
  bps: number;
}

export const SPEED_UNITS: SpeedUnit[] = [
  { id: "kbps", label: "Kbps", bps: 1e3 },
  { id: "mbps", label: "Mbps", bps: 1e6 },
  { id: "gbps", label: "Gbps", bps: 1e9 },
  { id: "kBps", label: "KB/s", bps: 8e3 },
  { id: "MBps", label: "MB/s", bps: 8e6 },
  { id: "GBps", label: "GB/s", bps: 8e9 },
];

export function speedUnit(id: string): SpeedUnit {
  const unit = SPEED_UNITS.find((u) => u.id === id);
  if (!unit) throw new Error(`Unknown speed unit "${id}"`);
  return unit;
}

/** Seconds to move `bits` at `bps`, losing `overheadPct`% of the speed. */
export function transferSeconds(bits: number, bps: number, overheadPct = 0) {
  if (!(bits >= 0)) throw new Error("Size cannot be negative");
  if (!(bps > 0)) throw new Error("Speed must be greater than 0");
  if (!(overheadPct >= 0 && overheadPct < 100))
    throw new Error("Overhead must be from 0 up to (not including) 100%");
  return bits / (bps * (1 - overheadPct / 100));
}

/** Line speed (bps) needed to move `bits` in `seconds` after overhead. */
export function requiredBps(bits: number, seconds: number, overheadPct = 0) {
  if (!(seconds > 0)) throw new Error("Time must be greater than 0");
  if (!(overheadPct >= 0 && overheadPct < 100))
    throw new Error("Overhead must be from 0 up to (not including) 100%");
  return bits / seconds / (1 - overheadPct / 100);
}

/** "2 d 3 h 4 min 5 s", or "0.25 s" below one second. */
export function formatSeconds(seconds: number): string {
  if (!Number.isFinite(seconds)) return "—";
  if (seconds < 1) return `${Number(seconds.toPrecision(3))} s`;
  const total = Math.round(seconds);
  const d = Math.floor(total / 86400);
  const h = Math.floor((total % 86400) / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const parts: string[] = [];
  if (d) parts.push(`${new Intl.NumberFormat("en-IN").format(d)} d`);
  if (h) parts.push(`${h} h`);
  if (m) parts.push(`${m} min`);
  if (s || !parts.length) parts.push(`${s} s`);
  return parts.join(" ");
}

/** Pretty bits per second: "12.5 Mbps". */
export function formatBps(bps: number): string {
  const units: [number, string][] = [
    [1e12, "Tbps"],
    [1e9, "Gbps"],
    [1e6, "Mbps"],
    [1e3, "Kbps"],
  ];
  for (const [f, u] of units)
    if (bps >= f) return `${Number((bps / f).toPrecision(4))} ${u}`;
  return `${Number(bps.toPrecision(4))} bps`;
}

/** Pretty decimal bytes from bits: "1.25 GB". */
export function formatBytes(bits: number): string {
  const bytes = bits / 8;
  const units: [number, string][] = [
    [1e15, "PB"],
    [1e12, "TB"],
    [1e9, "GB"],
    [1e6, "MB"],
    [1e3, "KB"],
  ];
  for (const [f, u] of units)
    if (bytes >= f) return `${Number((bytes / f).toPrecision(4))} ${u}`;
  return `${Number(bytes.toPrecision(4))} B`;
}

/* ---------- IPv4 subnetting ---------- */

export function parseIPv4(text: string): number {
  const s = text.trim();
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(s);
  if (!m) throw new Error("Enter an IPv4 address like 192.168.1.10");
  const octets = m.slice(1).map(Number);
  if (octets.some((o) => o > 255))
    throw new Error("Each part of an IPv4 address must be 0 to 255");
  return ((octets[0] * 256 + octets[1]) * 256 + octets[2]) * 256 + octets[3];
}

export function formatIPv4(value: number): string {
  return [24, 16, 8, 0].map((s) => Math.floor(value / 2 ** s) % 256).join(".");
}

export function ipv4Binary(value: number): string {
  return value
    .toString(2)
    .padStart(32, "0")
    .replace(/(.{8})(?=.)/g, "$1.");
}

export function prefixToMask(prefix: number): number {
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32)
    throw new Error("Prefix length must be 0 to 32");
  return prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
}

/** Prefix length of a dotted mask; throws if the 1-bits are not contiguous. */
export function maskToPrefix(mask: number): number {
  const inverted = ~mask >>> 0;
  if ((inverted & (inverted + 1)) !== 0)
    throw new Error(
      "A subnet mask must be ones followed by zeros, e.g. 255.255.255.0",
    );
  let bits = 0;
  for (let m = mask >>> 0; m; m = (m << 1) >>> 0) bits++;
  return bits;
}

/** Read a mask written as "255.255.255.0", "/24" or "24". */
export function parseMask(text: string): number {
  const s = text.trim().replace(/^\//, "");
  if (/^\d{1,2}$/.test(s)) {
    const p = Number(s);
    if (p > 32) throw new Error("Prefix length must be 0 to 32");
    return p;
  }
  return maskToPrefix(parseIPv4(s));
}

/** Parse "192.168.1.10/24" into address and prefix length. */
export function parseCidr(text: string): { ip: number; prefix: number } {
  const [addr, prefix, extra] = text.trim().split("/");
  if (prefix === undefined || extra !== undefined)
    throw new Error("Write it as address/prefix, e.g. 192.168.1.10/24");
  if (!/^\d{1,2}$/.test(prefix.trim()) || Number(prefix) > 32)
    throw new Error("Prefix length must be 0 to 32");
  return { ip: parseIPv4(addr), prefix: Number(prefix) };
}

export function ipv4Class(ip: number): string {
  const first = Math.floor(ip / 2 ** 24);
  if (first < 128) return "A";
  if (first < 192) return "B";
  if (first < 224) return "C";
  if (first < 240) return "D (multicast)";
  return "E (reserved)";
}

const SPECIAL_RANGES: [string, number, string][] = [
  ["255.255.255.255", 32, "Limited broadcast"],
  ["0.0.0.0", 8, "“This network” (reserved, RFC 1122)"],
  ["10.0.0.0", 8, "Private (RFC 1918)"],
  ["100.64.0.0", 10, "Shared address space / CGNAT (RFC 6598)"],
  ["127.0.0.0", 8, "Loopback (RFC 1122)"],
  ["169.254.0.0", 16, "Link-local (RFC 3927)"],
  ["172.16.0.0", 12, "Private (RFC 1918)"],
  ["192.0.0.0", 24, "IETF protocol assignments (RFC 6890)"],
  ["192.0.2.0", 24, "Documentation, TEST-NET-1 (RFC 5737)"],
  ["192.168.0.0", 16, "Private (RFC 1918)"],
  ["198.18.0.0", 15, "Benchmarking (RFC 2544)"],
  ["198.51.100.0", 24, "Documentation, TEST-NET-2 (RFC 5737)"],
  ["203.0.113.0", 24, "Documentation, TEST-NET-3 (RFC 5737)"],
  ["224.0.0.0", 4, "Multicast (RFC 5771)"],
  ["240.0.0.0", 4, "Reserved (RFC 1112)"],
];

/** Whether an address is public, private or in a special-use block. */
export function ipv4Scope(ip: number): string {
  for (const [base, prefix, name] of SPECIAL_RANGES) {
    const mask = prefixToMask(prefix);
    if ((ip & mask) >>> 0 === parseIPv4(base)) return name;
  }
  return "Public";
}

export interface Subnet {
  ip: number;
  prefix: number;
  mask: number;
  wildcard: number;
  network: number;
  broadcast: number;
  firstHost: number;
  lastHost: number;
  totalAddresses: number;
  usableHosts: number;
}

/**
 * Subnet details. /31 (RFC 3021, point-to-point) has two usable addresses
 * and no network/broadcast; /32 is a single host.
 */
export function subnet(ip: number, prefix: number): Subnet {
  const mask = prefixToMask(prefix);
  const wildcard = ~mask >>> 0;
  const network = (ip & mask) >>> 0;
  const broadcast = (network | wildcard) >>> 0;
  const totalAddresses = 2 ** (32 - prefix);
  const small = prefix >= 31;
  return {
    ip,
    prefix,
    mask,
    wildcard,
    network,
    broadcast,
    firstHost: small ? network : network + 1,
    lastHost: small ? broadcast : broadcast - 1,
    totalAddresses,
    usableHosts: small ? totalAddresses : totalAddresses - 2,
  };
}

/* ---------- Bitwise ---------- */

export type BitwiseOp = "and" | "or" | "xor" | "not" | "shl" | "shr" | "sar";

/**
 * Read an operand for a `bits`-wide register: decimal (may be negative,
 * stored as two's complement) or 0b/0o/0x-prefixed. Returns the unsigned
 * bit pattern.
 */
export function parseOperand(text: string, bits: number): bigint {
  const s = clean(text);
  const body = s.replace(/^[+-]/, "").toLowerCase();
  const base = body.startsWith("0x")
    ? 16
    : body.startsWith("0b")
      ? 2
      : body.startsWith("0o")
        ? 8
        : 10;
  const value = parseBigInt(s, base);
  const [lo] = signedRange(bits);
  const max = TWO ** BigInt(bits) - ONE;
  if (value < lo || value > max)
    throw new Error(
      `${bits}-bit values must be ${groupIndian(lo)} to ${groupIndian(max)}`,
    );
  return value & max;
}

export function toSigned(u: bigint, bits: number): bigint {
  return u >= TWO ** BigInt(bits - 1) ? u - TWO ** BigInt(bits) : u;
}

export function bitwise(
  a: bigint,
  b: bigint,
  op: BitwiseOp,
  bits: number,
): bigint {
  const mask = TWO ** BigInt(bits) - ONE;
  const shift = () => {
    if (b > BigInt(bits))
      throw new Error(`Shift amount must be 0 to ${bits} for ${bits} bits`);
    return b;
  };
  switch (op) {
    case "and":
      return a & b;
    case "or":
      return a | b;
    case "xor":
      return a ^ b;
    case "not":
      return ~a & mask;
    case "shl":
      return (a << shift()) & mask;
    case "shr":
      return a >> shift();
    case "sar":
      return (toSigned(a, bits) >> shift()) & mask;
  }
}
