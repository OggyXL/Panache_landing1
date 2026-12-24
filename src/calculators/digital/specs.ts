import { num } from "../formula/format";
import type {
  FormulaMode,
  FormulaResult,
  FormulaSpec,
  InputSpec,
  NumberInput,
  SelectInput,
  TextInput,
} from "../formula/types";
import { FieldError, ensure, single } from "../formula/types";
import * as d from "./logic";

/** Run `fn`, reporting any error under input `field`. */
function at<T>(field: string, fn: () => T): T {
  try {
    return fn();
  } catch (e) {
    if (e instanceof FieldError) throw e;
    throw new FieldError(field, (e as Error).message);
  }
}

const textInput = (
  id: string,
  label: string,
  placeholder: string,
  extra: Partial<TextInput> = {},
): TextInput => ({
  id,
  label,
  kind: "text",
  code: true,
  maxLength: d.MAX_DIGITS + 10,
  placeholder,
  ...extra,
});

const BASE_NAMES: Record<number, string> = {
  2: "Binary",
  8: "Octal",
  10: "Decimal",
  16: "Hexadecimal",
};
const baseName = (b: number) => BASE_NAMES[b] ?? `Base ${b}`;
const sub = (b: number) =>
  String(b)
    .split("")
    .map((ch) => "₀₁₂₃₄₅₆₇₈₉"[Number(ch)])
    .join("");

/** Value in a base, grouped for readability where it helps. */
function show(value: bigint, base: number): string {
  if (base === 10) return d.groupIndian(value);
  const s = d.toBase(value, base);
  return base === 2 || base === 16 ? d.group(s, 4) : s;
}

const MAX_STEP_ROWS = 64;

/** Steps and a division table for converting an integer between bases. */
function conversionDetail(
  value: bigint,
  from: number,
  to: number,
): Pick<FormulaResult, "steps" | "table" | "note"> {
  const steps: string[] = [];
  const abs = value < BigInt(0) ? -value : value;
  const absDigits = d.toBase(abs, from);
  if (from !== 10) {
    const terms = d.positionalTerms(absDigits);
    const shown = terms.slice(0, 16);
    steps.push(
      `Multiply each digit by its place value (${from}^position) and add:`,
      `${absDigits}${sub(from)} = ${
        shown
          .map((t) => `${t.value}×${from}^${t.power}`)
          .join(" + ")
          .concat(terms.length > shown.length ? " + …" : "") || "0"
      }`,
      `= ${d.groupIndian(abs)}${sub(10)}`,
    );
  }
  let table: FormulaResult["table"];
  let note: string | undefined;
  if (to !== 10) {
    const rows = d.divisionSteps(abs, to);
    steps.push(
      `Divide by ${to} repeatedly and read the remainders from bottom to top: ${d.toBase(abs, to)}${sub(to)}`,
    );
    table = {
      caption: `Repeated division by ${to}`,
      headers: ["Number", `÷ ${to} =`, "Remainder"],
      rows: rows
        .slice(0, MAX_STEP_ROWS)
        .map((r) => [
          d.groupIndian(r.dividend),
          d.groupIndian(r.quotient),
          r.remainder.toString(to).toUpperCase(),
        ]),
    };
    if (rows.length > MAX_STEP_ROWS)
      note = `The table shows the first ${MAX_STEP_ROWS} of ${rows.length} divisions.`;
  }
  if (value < BigInt(0))
    steps.push("The minus sign is carried over unchanged (sign-magnitude).");
  return { steps, table, note };
}

function convertResult(
  text: string,
  from: number,
  primaryBase: number,
  extraBases: number[],
): FormulaResult {
  const value = at("value", () => d.parseBigInt(text, from));
  const bases = [primaryBase, ...extraBases.filter((b) => b !== primaryBase)];
  return {
    rows: bases.map((b, i) => ({
      label: `${baseName(b)} (base ${b})`,
      value: show(value, b),
      primary: i === 0,
    })),
    ...conversionDetail(value, from, primaryBase),
  };
}

const fromSelect = (options: number[], defaultBase: number): SelectInput => ({
  id: "from",
  label: "Input is in",
  kind: "select",
  default: String(defaultBase),
  options: options.map((b) => ({
    value: String(b),
    label: `${baseName(b)} (base ${b})`,
  })),
});

const WIDTH_OPTIONS = [
  { value: "8", label: "8-bit" },
  { value: "16", label: "16-bit" },
  { value: "32", label: "32-bit" },
  { value: "64", label: "64-bit" },
];

/* ---------- Data size ---------- */

const unitSelect = (
  id: string,
  label: string,
  def: string,
  ids?: string[],
): SelectInput => ({
  id,
  label,
  kind: "select",
  default: def,
  options: d.DATA_UNITS.filter((u) => !ids || ids.includes(u.id)).map((u) => ({
    value: u.id,
    label: u.label,
  })),
});

function sizeValue(bits: number, unit: d.DataUnit) {
  const v = bits / unit.bits;
  if (v === 0) return "0";
  if (Math.abs(v) >= 1e15 || Math.abs(v) < 1e-6)
    return v.toExponential(6).replace(/\.?0+e/, "e");
  return num(v, 6);
}

function sizeTable(bits: number): FormulaResult["table"] {
  return {
    caption: "The same size in every unit",
    headers: ["Unit", "Value"],
    rows: d.DATA_UNITS.map((u) => [u.label, sizeValue(bits, u)]),
  };
}

const KB_NOTE =
  "Decimal units (KB, MB, GB) use powers of 1,000, as on drive boxes and network plans. Binary units (KiB, MiB, GiB) use powers of 1,024, which is what Windows shows while still labelling them “KB, MB, GB”.";

/* ---------- Transfer time ---------- */

const TRANSFER_SIZE_UNITS = ["kB", "MB", "GB", "TB", "MiB", "GiB", "TiB"];

function transferModes(kind: "download" | "upload"): FormulaMode[] {
  const verb = kind === "download" ? "Download" : "Upload";
  const sizeInputs: InputSpec[] = [
    {
      id: "size",
      label: "File size",
      min: 0,
      exclusiveMin: true,
      placeholder: "4.7",
    },
    unitSelect("sizeUnit", "Size unit", "GB", TRANSFER_SIZE_UNITS),
  ];
  const speedSelect: SelectInput = {
    id: "speedUnit",
    label: "Speed unit",
    kind: "select",
    default: "mbps",
    options: d.SPEED_UNITS.map((u) => ({ value: u.id, label: u.label })),
  };
  const overhead: NumberInput = {
    id: "overhead",
    label: "Overhead / slowdown",
    suffix: "%",
    min: 0,
    max: 90,
    default: "0",
    hint: "Optional allowance for protocol overhead, Wi-Fi losses or a busy line, e.g. 10%.",
  };
  const speeds =
    kind === "download" ? [10, 50, 100, 300, 1000] : [5, 10, 50, 100, 500];
  return [
    {
      id: "time",
      label: `${verb} time`,
      inputs: [
        ...sizeInputs,
        {
          id: "speed",
          label: `${verb} speed`,
          min: 0,
          exclusiveMin: true,
          placeholder: "100",
          hint:
            kind === "upload"
              ? "Upload speed is often much lower than download speed; check your plan or a speed test."
              : "Internet plans are sold in megabits per second (Mbps).",
        },
        speedSelect,
        overhead,
      ],
      compute: (n, c) => {
        const bits = n.size * d.dataUnit(c.sizeUnit).bits;
        const unit = d.speedUnit(c.speedUnit);
        const bps = n.speed * unit.bps;
        const seconds = at("overhead", () =>
          d.transferSeconds(bits, bps, n.overhead),
        );
        const effective = bps * (1 - n.overhead / 100);
        return {
          rows: [
            {
              label: `${verb} time`,
              value: d.formatSeconds(seconds),
              primary: true,
            },
            { label: "In seconds", value: num(seconds, 2) },
            {
              label: "Data to move",
              value: `${d.formatBytes(bits)} (${num(bits / 1e6, 2)} megabits)`,
            },
            {
              label: "Effective speed",
              value: `${d.formatBps(effective)} (${num(effective / 8e6, 3)} MB/s)`,
            },
          ],
          steps: [
            `Size in bits = ${num(n.size, 4)} ${c.sizeUnit} × ${num(d.dataUnit(c.sizeUnit).bits)} = ${num(bits)} bits`,
            `Speed = ${num(n.speed, 4)} ${unit.label} = ${num(bps)} bits/s` +
              (n.overhead
                ? `, less ${n.overhead}% = ${num(effective, 2)} bits/s`
                : ""),
            `Time = ${num(bits)} ÷ ${num(effective, 2)} = ${num(seconds, 2)} s`,
          ],
          table: {
            caption: `${verb} time for this file at common speeds`,
            headers: ["Speed", "Time"],
            rows: speeds.map((mbps) => [
              `${mbps} Mbps`,
              d.formatSeconds(d.transferSeconds(bits, mbps * 1e6, n.overhead)),
            ]),
          },
          note: "Mbps is megabits per second; MB/s is megabytes per second. 1 byte = 8 bits, so 100 Mbps moves at most 12.5 MB/s.",
        };
      },
      example: {
        size: "4.7",
        sizeUnit: "GB",
        speed: "100",
        speedUnit: "mbps",
        overhead: "0",
      },
    },
    {
      id: "speed",
      label: "Speed needed",
      inputs: [
        ...sizeInputs,
        { id: "hours", label: "Hours", min: 0, default: "0", integer: true },
        { id: "minutes", label: "Minutes", min: 0, max: 59, default: "10" },
        overhead,
      ],
      compute: (n, c) => {
        const bits = n.size * d.dataUnit(c.sizeUnit).bits;
        const seconds = n.hours * 3600 + n.minutes * 60;
        ensure(seconds > 0, "minutes", "Enter a time greater than zero");
        const bps = at("overhead", () =>
          d.requiredBps(bits, seconds, n.overhead),
        );
        return {
          rows: [
            { label: "Speed needed", value: d.formatBps(bps), primary: true },
            { label: "In Mbps", value: `${num(bps / 1e6, 2)} Mbps` },
            { label: "In MB/s", value: `${num(bps / 8e6, 3)} MB/s` },
          ],
          steps: [
            `Size in bits = ${num(bits)} bits; time = ${num(seconds)} s`,
            `Speed = bits ÷ seconds${n.overhead ? ` ÷ (1 − ${n.overhead}%)` : ""} = ${num(bps, 0)} bits/s`,
          ],
        };
      },
      example: {
        size: "4.7",
        sizeUnit: "GB",
        hours: "0",
        minutes: "10",
        overhead: "0",
      },
    },
  ];
}

/* ---------- Bandwidth ---------- */

const bandwidthUnit: SelectInput = {
  id: "bwUnit",
  label: "Bandwidth unit",
  kind: "select",
  default: "mbps",
  options: d.SPEED_UNITS.map((u) => ({ value: u.id, label: u.label })),
};

/* ---------- IP subnet ---------- */

function subnetResult(ip: number, prefix: number): FormulaResult {
  const s = d.subnet(ip, prefix);
  const f = d.formatIPv4;
  const rows = [
    {
      label: "Network address",
      value: `${f(s.network)}/${prefix}`,
      primary: true,
    },
    {
      label: "Usable host range",
      value: `${f(s.firstHost)} – ${f(s.lastHost)}`,
    },
    {
      label: "Usable hosts",
      value: num(s.usableHosts),
    },
    { label: "Total addresses", value: num(s.totalAddresses) },
    {
      label: "Broadcast address",
      value:
        prefix >= 31 ? "None (/31 and /32 have no broadcast)" : f(s.broadcast),
    },
    { label: "Subnet mask", value: f(s.mask) },
    { label: "Wildcard mask", value: f(s.wildcard) },
    { label: "Address class", value: d.ipv4Class(ip) },
    { label: "Address type", value: d.ipv4Scope(ip) },
  ];
  let note =
    "IPv4 only. Address classes are historical; modern networks use CIDR prefixes.";
  if (prefix === 31)
    note =
      "A /31 is a point-to-point link: per RFC 3021 both addresses are usable hosts and there is no network or broadcast address. " +
      note;
  if (prefix === 32) note = "A /32 identifies a single host. " + note;
  return {
    rows,
    steps: [
      `Mask /${prefix} = ${f(s.mask)}`,
      `Network = address AND mask = ${f(ip)} AND ${f(s.mask)} = ${f(s.network)}`,
      `Broadcast = network OR wildcard = ${f(s.network)} OR ${f(s.wildcard)} = ${f(s.broadcast)}`,
      `Addresses = 2^(32 − ${prefix}) = ${num(s.totalAddresses)}` +
        (prefix <= 30
          ? `; usable hosts = ${num(s.totalAddresses)} − 2 = ${num(s.usableHosts)}`
          : ""),
    ],
    table: {
      caption: "In binary",
      headers: ["", "Dotted decimal", "Binary"],
      rows: [
        ["Address", f(ip), d.ipv4Binary(ip)],
        ["Mask", f(s.mask), d.ipv4Binary(s.mask)],
        ["Network", f(s.network), d.ipv4Binary(s.network)],
        ["Broadcast", f(s.broadcast), d.ipv4Binary(s.broadcast)],
      ],
    },
    note,
  };
}

/* ---------- Bitwise ---------- */

const BITWISE_OPS: { value: d.BitwiseOp; label: string; symbol: string }[] = [
  { value: "and", label: "AND (A & B)", symbol: "AND" },
  { value: "or", label: "OR (A | B)", symbol: "OR" },
  { value: "xor", label: "XOR (A ^ B)", symbol: "XOR" },
  { value: "not", label: "NOT (~A)", symbol: "NOT" },
  { value: "shl", label: "Left shift (A << B)", symbol: "<<" },
  { value: "shr", label: "Logical right shift (A >>> B)", symbol: ">>>" },
  { value: "sar", label: "Arithmetic right shift (A >> B)", symbol: ">>" },
];

function bitRow(label: string, u: bigint, bits: number): string[] {
  return [
    label,
    d.group(u.toString(2).padStart(bits, "0"), 4),
    `0x${u
      .toString(16)
      .toUpperCase()
      .padStart(bits / 4, "0")}`,
    d.groupIndian(u),
    d.groupIndian(d.toSigned(u, bits)),
  ];
}

/* ---------- Specs ---------- */

export const digitalSpecs: Record<string, FormulaSpec> = {
  "binary-calculator": single(
    "Binary Calculator",
    [
      textInput("a", "First binary number", "1011", {
        hint: "Digits 0 and 1; a leading minus sign is allowed.",
      }),
      {
        id: "op",
        label: "Operation",
        kind: "select",
        default: "add",
        options: [
          { value: "add", label: "Add (+)" },
          { value: "subtract", label: "Subtract (−)" },
          { value: "multiply", label: "Multiply (×)" },
          { value: "divide", label: "Divide (÷) with remainder" },
        ],
      },
      textInput("b", "Second binary number", "101"),
    ],
    (_, c) => {
      const a = at("a", () => d.parseBigInt(c.a, 2));
      const b = at("b", () => d.parseBigInt(c.b, 2));
      const op = c.op as d.BinaryOp;
      const r = at(op === "divide" ? "b" : "a", () =>
        d.binaryArithmetic(a, b, op),
      );
      const sym = { add: "+", subtract: "−", multiply: "×", divide: "÷" }[op];
      const rows = [
        {
          label: op === "divide" ? "Quotient (binary)" : "Result (binary)",
          value: show(r.result, 2),
          primary: true,
        },
        {
          label: op === "divide" ? "Quotient (decimal)" : "Result (decimal)",
          value: d.groupIndian(r.result),
        },
      ];
      if (r.remainder !== undefined)
        rows.push(
          { label: "Remainder (binary)", value: show(r.remainder, 2) },
          { label: "Remainder (decimal)", value: d.groupIndian(r.remainder) },
        );
      rows.push({ label: "Result (hex)", value: show(r.result, 16) });
      return {
        rows,
        steps: [
          `A = ${show(a, 2)}₂ = ${d.groupIndian(a)}`,
          `B = ${show(b, 2)}₂ = ${d.groupIndian(b)}`,
          `${d.groupIndian(a)} ${sym} ${d.groupIndian(b)} = ${d.groupIndian(r.result)}` +
            (r.remainder !== undefined
              ? ` remainder ${d.groupIndian(r.remainder)}`
              : ""),
          `${d.groupIndian(r.result)} = ${show(r.result, 2)}₂`,
        ],
        note:
          op === "divide"
            ? "Division gives a whole-number quotient (rounded toward zero) and a remainder, so A = quotient × B + remainder."
            : undefined,
      };
    },
    { a: "1011", op: "add", b: "101" },
  ),

  "decimal-to-binary-converter": single(
    "Decimal to Binary Converter",
    [
      textInput("value", "Decimal number", "156", {
        hint: "Whole numbers of any length, negatives and fractions such as 12.625.",
      }),
      {
        id: "format",
        label: "Negative numbers as",
        kind: "select",
        default: "sign",
        options: [
          { value: "sign", label: "Minus sign (e.g. −1011)" },
          ...WIDTH_OPTIONS.map((o) => ({
            value: o.value,
            label: `${o.label} two's complement`,
          })),
        ],
      },
      {
        id: "fracBits",
        label: "Maximum fraction bits",
        integer: true,
        min: 0,
        max: d.MAX_FRACTION_BITS,
        default: "16",
        hint: "Only used for numbers with a decimal point.",
      },
    ],
    (n, c) => {
      const r = at("value", () => d.decimalToBinary(c.value, n.fracBits));
      const rows: FormulaResult["rows"] = [];
      const steps: string[] = [];
      let note: string | undefined;
      if (c.format !== "sign") {
        const bits = Number(c.format);
        ensure(
          !r.fractionBits && r.exact,
          "value",
          "Two's complement is for whole numbers; choose “Minus sign” for fractions",
        );
        const value = BigInt(`0b${r.integerBits}`);
        const signed = r.negative ? -value : value;
        const pattern = at("value", () => d.toTwosComplement(signed, bits));
        rows.push(
          {
            label: `${bits}-bit two's complement`,
            value: d.group(pattern, 4),
            primary: true,
          },
          {
            label: "Hexadecimal",
            value: `0x${BigInt(`0b${pattern}`)
              .toString(16)
              .toUpperCase()
              .padStart(bits / 4, "0")}`,
          },
        );
        if (r.negative)
          steps.push(
            `Write ${d.groupIndian(value)} in binary: ${r.integerBits}`,
            `Pad to ${bits} bits, invert every bit and add 1: ${d.group(pattern, 4)}`,
          );
      } else {
        const binary =
          (r.negative ? "-" : "") +
          d.group(r.integerBits, 4) +
          (r.fractionBits ? `.${r.fractionBits}` : "");
        rows.push({ label: "Binary", value: binary, primary: true });
        if (!r.fractionBits) {
          const v =
            BigInt(`0b${r.integerBits}`) *
            (r.negative ? BigInt(-1) : BigInt(1));
          rows.push(
            { label: "Hexadecimal", value: show(v, 16) },
            { label: "Octal", value: show(v, 8) },
          );
        }
        if (!r.exact)
          note = `This fraction does not end in binary; it is cut off after ${n.fracBits} bits, so the binary value is slightly smaller than the decimal.`;
      }
      rows.push({
        label: "Bits (integer part)",
        value: num(r.integerBits.length),
      });
      steps.unshift(
        `Divide the whole part by 2 repeatedly; the remainders read bottom-up give ${r.integerBits}`,
      );
      if (r.fractionSteps.length) {
        steps.push(
          "Multiply the fraction by 2 repeatedly; each whole-number digit (0 or 1) is the next bit:",
          ...r.fractionSteps
            .slice(0, 24)
            .map((f) => `${f.value} × 2 = ${f.doubled} → ${f.bit}`),
        );
        if (r.fractionSteps.length > 24) steps.push("…");
      }
      return {
        rows,
        steps,
        table: {
          caption: "Division by 2 (whole part)",
          headers: ["Number", "÷ 2 =", "Remainder"],
          rows: r.division
            .slice(0, MAX_STEP_ROWS)
            .map((s) => [
              d.groupIndian(s.dividend),
              d.groupIndian(s.quotient),
              String(s.remainder),
            ]),
        },
        note,
      };
    },
    { value: "156", format: "sign", fracBits: "16" },
  ),

  "binary-to-decimal-converter": single(
    "Binary to Decimal Converter",
    [
      textInput("value", "Binary number", "10011100", {
        hint: "Digits 0 and 1; a fraction like 101.011 and a minus sign are allowed.",
      }),
      {
        id: "format",
        label: "Read the bits as",
        kind: "select",
        default: "unsigned",
        options: [
          { value: "unsigned", label: "Unsigned / with minus sign" },
          ...WIDTH_OPTIONS.map((o) => ({
            value: o.value,
            label: `${o.label} two's complement (signed)`,
          })),
        ],
      },
    ],
    (_, c) => {
      if (c.format !== "unsigned") {
        const bits = Number(c.format);
        const pattern = c.value.replace(/[\s_]/g, "").replace(/^0b/i, "");
        ensure(
          /^[01]+$/.test(pattern),
          "value",
          "Two's complement needs a plain bit pattern (0s and 1s) without a sign or point",
        );
        const value = at("value", () => d.fromTwosComplement(pattern, bits));
        const padded = pattern.padStart(bits, "0");
        return {
          rows: [
            {
              label: "Signed decimal",
              value: d.groupIndian(value),
              primary: true,
            },
            {
              label: "Unsigned decimal",
              value: d.groupIndian(BigInt(`0b${padded}`)),
            },
            { label: `${bits}-bit pattern`, value: d.group(padded, 4) },
          ],
          steps: [
            `Pad to ${bits} bits: ${d.group(padded, 4)}`,
            padded[0] === "1"
              ? `The top bit is 1, so the value is negative: unsigned value − 2^${bits} = ${d.groupIndian(BigInt(`0b${padded}`))} − ${d.groupIndian(BigInt(2) ** BigInt(bits))} = ${d.groupIndian(value)}`
              : "The top bit is 0, so the value is positive and equals the unsigned value.",
          ],
        };
      }
      const r = at("value", () => d.binaryToDecimal(c.value));
      const terms = [
        ...d.positionalTerms(r.integerBits).map((t) => ({ power: t.power })),
        ...r.fractionBits
          .split("")
          .map((b, i) => ({ bit: b, power: -(i + 1) }))
          .filter((t) => t.bit === "1"),
      ];
      const shown = terms.slice(0, 20);
      const place = (p: number) =>
        p >= 0
          ? d.groupIndian(BigInt(2) ** BigInt(p))
          : d.binaryToDecimal(`0.${"0".repeat(-p - 1)}1`).decimal;
      return {
        rows: [
          { label: "Decimal", value: r.decimal, primary: true },
          ...(r.fractionBits
            ? []
            : [
                {
                  label: "Hexadecimal",
                  value: show(r.negative ? -r.integer : r.integer, 16),
                },
              ]),
          {
            label: "Bits",
            value: num(r.integerBits.length + r.fractionBits.length),
          },
        ],
        steps: [
          "Each 1 bit adds its place value (a power of 2):",
          (shown.map((t) => `2^${t.power}`).join(" + ") || "0") +
            (terms.length > shown.length ? " + …" : ""),
          `= ${r.decimal}`,
        ],
        table: {
          caption: "Place values of the 1 bits",
          headers: ["Position", "Power of 2", "Value"],
          rows: terms
            .slice(0, MAX_STEP_ROWS)
            .map((t) => [String(t.power), `2^${t.power}`, place(t.power)]),
        },
        note: r.negative
          ? "The minus sign is applied to the whole value (sign-magnitude)."
          : undefined,
      };
    },
    { value: "10011100", format: "unsigned" },
  ),

  "hexadecimal-converter": single(
    "Hexadecimal Converter",
    [
      textInput("value", "Number", "FF", {
        hint: "Hex digits 0–9 and A–F (0x prefix optional), or a decimal or binary number.",
      }),
      fromSelect([16, 10, 2, 8], 16),
    ],
    (_, c) => {
      const from = Number(c.from);
      return convertResult(
        c.value,
        from,
        from === 16 ? 10 : 16,
        [16, 10, 2, 8],
      );
    },
    { value: "FF", from: "16" },
  ),

  "octal-converter": single(
    "Octal Converter",
    [
      textInput("value", "Number", "755", {
        hint: "Octal digits 0–7 (0o prefix optional), or a decimal or binary number.",
      }),
      fromSelect([8, 10, 2, 16], 8),
    ],
    (_, c) => {
      const from = Number(c.from);
      return convertResult(c.value, from, from === 8 ? 10 : 8, [8, 10, 2, 16]);
    },
    { value: "755", from: "8" },
  ),

  "base-converter": single(
    "Base Converter",
    [
      textInput("value", "Number", "255", {
        hint: "Whole number; digits above 9 are letters A–Z (A = 10 … Z = 35).",
      }),
      {
        id: "from",
        label: "From base",
        integer: true,
        min: 2,
        max: 36,
        default: "10",
      },
      {
        id: "to",
        label: "To base",
        integer: true,
        min: 2,
        max: 36,
        default: "2",
      },
    ],
    (n, c) =>
      convertResult(
        c.value,
        n.from,
        n.to,
        [10, 2, 8, 16].filter((b) => b !== n.to),
      ),
    { value: "255", from: "10", to: "2" },
  ),

  "ascii-converter": {
    title: "ASCII Converter",
    modeLegend: "Convert",
    modes: [
      {
        id: "text",
        label: "Text to codes",
        inputs: [
          {
            id: "text",
            label: "Text",
            kind: "text",
            multiline: true,
            maxLength: d.MAX_TEXT_CHARS * 2,
            keepWhitespace: true,
            placeholder: "Hello",
          },
        ],
        compute: (_, c) => {
          const codes = at("text", () => d.textToCodes(c.text));
          const nonAscii = codes.filter((x) => x.codePoint > 127).length;
          const bytes = codes.flatMap((x) => x.utf8);
          return {
            rows: [
              {
                label: "Decimal codes",
                value: codes.map((x) => x.codePoint).join(" "),
                primary: true,
              },
              {
                label: "Hex codes",
                value: codes
                  .map((x) =>
                    x.codePoint.toString(16).toUpperCase().padStart(2, "0"),
                  )
                  .join(" "),
              },
              {
                label: "Binary codes",
                value: codes
                  .map((x) => x.codePoint.toString(2).padStart(8, "0"))
                  .join(" "),
              },
              {
                label: "UTF-8 bytes (hex)",
                value: bytes
                  .map((b) => b.toString(16).toUpperCase().padStart(2, "0"))
                  .join(" "),
              },
              {
                label: "Characters / bytes",
                value: `${codes.length} characters, ${bytes.length} UTF-8 bytes`,
              },
            ],
            table: {
              caption: "Character by character",
              headers: ["Character", "Decimal", "Hex", "Binary", "UTF-8 bytes"],
              rows: codes
                .slice(0, 200)
                .map((x) => [
                  d.charLabel(x.char),
                  String(x.codePoint),
                  x.codePoint > 127
                    ? `U+${x.codePoint.toString(16).toUpperCase().padStart(4, "0")}`
                    : x.codePoint.toString(16).toUpperCase().padStart(2, "0"),
                  x.codePoint.toString(2).padStart(8, "0"),
                  x.utf8
                    .map((b) => b.toString(16).toUpperCase().padStart(2, "0"))
                    .join(" "),
                ]),
            },
            note: nonAscii
              ? `${nonAscii} character(s) are outside ASCII (codes above 127). Their codes are Unicode code points (U+…); in UTF-8 they take 2–4 bytes each, shown in the last column.`
              : "All characters are standard ASCII (0–127), so each is one byte in UTF-8.",
          };
        },
        example: { text: "Hello" },
      },
      {
        id: "codes",
        label: "Codes to text",
        inputs: [
          {
            id: "codes",
            label: "Codes",
            kind: "text",
            multiline: true,
            code: true,
            maxLength: 20000,
            placeholder: "72 101 108 108 111",
            hint: "Separate codes with spaces or commas. Values above 127 are read as Unicode code points.",
          },
          {
            id: "format",
            label: "Codes are in",
            kind: "select",
            default: "decimal",
            options: [
              { value: "decimal", label: "Decimal" },
              { value: "hex", label: "Hexadecimal (41 or U+0041)" },
              { value: "binary", label: "Binary" },
            ],
          },
        ],
        compute: (_, c) => {
          const text = at("codes", () =>
            d.codesToText(c.codes, c.format as d.CodeFormat),
          );
          return {
            rows: [
              { label: "Text", value: text, primary: true },
              { label: "Characters", value: num(Array.from(text).length) },
            ],
          };
        },
        example: { codes: "72 101 108 108 111", format: "decimal" },
      },
    ],
  },

  "data-size-calculator": {
    title: "Data Size Calculator",
    modeLegend: "Calculate",
    modes: [
      {
        id: "convert",
        label: "Convert a size",
        inputs: [
          { id: "value", label: "Size", min: 0, placeholder: "500" },
          unitSelect("from", "From unit", "GB"),
          unitSelect("to", "To unit", "GiB"),
        ],
        compute: (n, c) => {
          const from = d.dataUnit(c.from);
          const to = d.dataUnit(c.to);
          const bits = n.value * from.bits;
          return {
            rows: [
              {
                label: `In ${to.id}`,
                value: `${sizeValue(bits, to)} ${to.id}`,
                primary: true,
              },
              {
                label: "In bytes",
                value: `${sizeValue(bits, d.dataUnit("B"))} B`,
              },
              {
                label: "In bits",
                value: `${sizeValue(bits, d.dataUnit("b"))} b`,
              },
            ],
            steps: [
              `1 ${from.id} = ${num(from.bits)} bits; 1 ${to.id} = ${num(to.bits)} bits`,
              `${num(n.value, 6)} × ${num(from.bits)} ÷ ${num(to.bits)} = ${sizeValue(bits, to)} ${to.id}`,
            ],
            table: sizeTable(bits),
            note: KB_NOTE,
          };
        },
        example: { value: "500", from: "GB", to: "GiB" },
      },
      {
        id: "add",
        label: "Add sizes",
        inputs: [
          {
            id: "list",
            label: "Sizes",
            kind: "text",
            multiline: true,
            code: true,
            maxLength: 5000,
            placeholder: "1.5 GB, 700 MB, 2 GiB",
            hint: "Separate with commas, + or new lines. B = bytes, b = bits; KiB, MiB, GiB are 1,024-based.",
          },
          unitSelect("to", "Show total in", "GB"),
        ],
        compute: (_, c) => {
          const r = at("list", () => d.sumSizes(c.list));
          const to = d.dataUnit(c.to);
          return {
            rows: [
              {
                label: "Total",
                value: `${sizeValue(r.bits, to)} ${to.id}`,
                primary: true,
              },
              { label: "Items added", value: String(r.items.length) },
              {
                label: "In bytes",
                value: `${sizeValue(r.bits, d.dataUnit("B"))} B`,
              },
            ],
            table: sizeTable(r.bits),
            note: KB_NOTE,
          };
        },
        example: { list: "1.5 GB, 700 MB, 2 GiB", to: "GB" },
      },
    ],
  },

  "download-time-calculator": {
    title: "Download Time Calculator",
    modeLegend: "Find",
    modes: transferModes("download"),
  },
  "upload-time-calculator": {
    title: "Upload Time Calculator",
    modeLegend: "Find",
    modes: transferModes("upload"),
  },

  "bandwidth-calculator": {
    title: "Bandwidth Calculator",
    modeLegend: "Calculate",
    modes: [
      {
        id: "data",
        label: "Data transferred",
        inputs: [
          {
            id: "bw",
            label: "Bandwidth",
            min: 0,
            exclusiveMin: true,
            placeholder: "100",
          },
          bandwidthUnit,
          {
            id: "hours",
            label: "Time",
            suffix: "hours",
            min: 0,
            exclusiveMin: true,
            placeholder: "1",
          },
          {
            id: "use",
            label: "Average utilisation",
            suffix: "%",
            min: 1,
            max: 100,
            default: "100",
            hint: "100% means the link is full the whole time.",
          },
        ],
        compute: (n, c) => {
          const bps = n.bw * d.speedUnit(c.bwUnit).bps * (n.use / 100);
          const bits = bps * n.hours * 3600;
          return {
            rows: [
              {
                label: "Data transferred",
                value: d.formatBytes(bits),
                primary: true,
              },
              { label: "In GB", value: `${num(bits / 8e9, 3)} GB` },
              {
                label: "In GiB",
                value: `${num(bits / (8 * 1024 ** 3), 3)} GiB`,
              },
            ],
            steps: [
              `Effective rate = ${num(n.bw, 4)} ${d.speedUnit(c.bwUnit).label} × ${n.use}% = ${d.formatBps(bps)}`,
              `Data = rate × time = ${num(bps)} bits/s × ${num(n.hours * 3600)} s = ${num(bits)} bits`,
              `÷ 8 = ${num(bits / 8)} bytes`,
            ],
          };
        },
        example: { bw: "100", bwUnit: "mbps", hours: "1", use: "100" },
      },
      {
        id: "monthly",
        label: "Bandwidth for monthly data",
        inputs: [
          {
            id: "data",
            label: "Data per month",
            min: 0,
            exclusiveMin: true,
            placeholder: "500",
          },
          unitSelect("dataUnit", "Data unit", "GB", [
            "MB",
            "GB",
            "TB",
            "GiB",
            "TiB",
          ]),
          {
            id: "days",
            label: "Days in the month",
            integer: true,
            min: 1,
            max: 31,
            default: "30",
          },
        ],
        compute: (n, c) => {
          const bits = n.data * d.dataUnit(c.dataUnit).bits;
          const seconds = n.days * 86400;
          const bps = bits / seconds;
          return {
            rows: [
              {
                label: "Average bandwidth",
                value: d.formatBps(bps),
                primary: true,
              },
              { label: "In Mbps", value: `${num(bps / 1e6, 3)} Mbps` },
              { label: "Data per day", value: d.formatBytes(bits / n.days) },
            ],
            steps: [
              `Bits = ${num(n.data, 4)} ${c.dataUnit} × ${num(d.dataUnit(c.dataUnit).bits)} = ${num(bits)}`,
              `Seconds = ${n.days} days × 86,400 = ${num(seconds)}`,
              `Average = bits ÷ seconds = ${num(bps, 0)} bits/s`,
            ],
            note: "This is the average if traffic were spread evenly round the clock. Real traffic peaks at busy hours, so plan for several times the average.",
          };
        },
        example: { data: "500", dataUnit: "GB", days: "30" },
      },
      {
        id: "users",
        label: "Bandwidth for users or streams",
        inputs: [
          {
            id: "users",
            label: "Users or streams at the same time",
            integer: true,
            min: 1,
            max: 1e7,
            placeholder: "20",
          },
          {
            id: "rate",
            label: "Bitrate per user or stream",
            suffix: "Mbps",
            min: 0,
            exclusiveMin: true,
            placeholder: "5",
            hint: "Check the service's own figure, e.g. its recommended speed for HD video.",
          },
          {
            id: "headroom",
            label: "Spare capacity",
            suffix: "%",
            min: 0,
            max: 500,
            default: "20",
            hint: "Your own planning margin for peaks.",
          },
          {
            id: "hoursPerDay",
            label: "Hours of use per day",
            min: 0,
            max: 24,
            optional: true,
            hint: "Optional: to estimate monthly data (30-day month).",
          },
        ],
        compute: (n) => {
          const mbps = n.users * n.rate * (1 + n.headroom / 100);
          const rows = [
            {
              label: "Bandwidth needed",
              value: d.formatBps(mbps * 1e6),
              primary: true,
            },
            {
              label: "Without spare capacity",
              value: d.formatBps(n.users * n.rate * 1e6),
            },
            {
              label: "Data per hour (all users)",
              value: d.formatBytes(n.users * n.rate * 1e6 * 3600),
            },
          ];
          if (n.hoursPerDay !== undefined)
            rows.push({
              label: "Data per 30-day month",
              value: d.formatBytes(
                n.users * n.rate * 1e6 * 3600 * n.hoursPerDay * 30,
              ),
            });
          return {
            rows,
            steps: [
              `${num(n.users)} × ${num(n.rate, 3)} Mbps = ${num(n.users * n.rate, 3)} Mbps`,
              `× (1 + ${n.headroom}%) = ${num(mbps, 3)} Mbps`,
            ],
          };
        },
        example: { users: "20", rate: "5", headroom: "20", hoursPerDay: "4" },
      },
    ],
  },

  "ip-subnet-calculator": {
    title: "IP Subnet Calculator",
    modeLegend: "Enter",
    modes: [
      {
        id: "cidr",
        label: "CIDR notation",
        inputs: [
          textInput("cidr", "IPv4 address with prefix", "192.168.1.10/24", {
            maxLength: 20,
            hint: "Address/prefix, e.g. 10.0.0.5/8. IPv4 only.",
          }),
        ],
        compute: (_, c) => {
          const { ip, prefix } = at("cidr", () => d.parseCidr(c.cidr));
          return subnetResult(ip, prefix);
        },
        example: { cidr: "192.168.1.10/24" },
      },
      {
        id: "mask",
        label: "Address and mask",
        inputs: [
          textInput("ip", "IPv4 address", "172.16.5.20", { maxLength: 15 }),
          textInput("mask", "Subnet mask", "255.255.240.0", {
            maxLength: 15,
            hint: "Dotted (255.255.255.0) or a prefix length (24 or /24).",
          }),
        ],
        compute: (_, c) => {
          const ip = at("ip", () => d.parseIPv4(c.ip));
          const prefix = at("mask", () => d.parseMask(c.mask));
          return subnetResult(ip, prefix);
        },
        example: { ip: "172.16.5.20", mask: "255.255.240.0" },
      },
    ],
  },

  "bitwise-calculator": single(
    "Bitwise Calculator",
    [
      textInput("a", "A", "12", {
        maxLength: 80,
        hint: "Decimal (negatives use two's complement), or 0b…, 0o…, 0x… prefixed.",
      }),
      {
        id: "op",
        label: "Operation",
        kind: "select",
        default: "and",
        options: BITWISE_OPS.map(({ value, label }) => ({ value, label })),
      },
      textInput("b", "B (or shift amount)", "10", {
        maxLength: 80,
        optional: true,
        hint: "Not used for NOT. For shifts, the number of places.",
      }),
      {
        id: "width",
        label: "Bit width",
        kind: "select",
        default: "8",
        options: WIDTH_OPTIONS,
      },
    ],
    (_, c) => {
      const bits = Number(c.width);
      const op = c.op as d.BitwiseOp;
      const a = at("a", () => d.parseOperand(c.a, bits));
      ensure(
        op === "not" || c.b !== undefined,
        "b",
        "Enter B for this operation",
      );
      const b =
        op === "not" ? BigInt(0) : at("b", () => d.parseOperand(c.b, bits));
      const r = at("b", () => d.bitwise(a, b, op, bits));
      const symbol = BITWISE_OPS.find((o) => o.value === op)!.symbol;
      const isShift = op === "shl" || op === "shr" || op === "sar";
      const pad = (u: bigint) => d.group(u.toString(2).padStart(bits, "0"), 4);
      return {
        rows: [
          { label: "Result (binary)", value: pad(r), primary: true },
          { label: "Unsigned decimal", value: d.groupIndian(r) },
          {
            label: "Signed decimal",
            value: d.groupIndian(d.toSigned(r, bits)),
          },
          {
            label: "Hexadecimal",
            value: `0x${r
              .toString(16)
              .toUpperCase()
              .padStart(bits / 4, "0")}`,
          },
        ],
        steps: [
          `A = ${pad(a)}`,
          ...(op === "not"
            ? []
            : [isShift ? `Shift by ${b} places` : `B = ${pad(b)}`]),
          `${op === "not" ? "NOT A" : `A ${symbol} ${isShift ? b : "B"}`} = ${pad(r)}`,
        ],
        table: {
          caption: `${bits}-bit values`,
          headers: ["", "Binary", "Hex", "Unsigned", "Signed"],
          rows: [
            bitRow("A", a, bits),
            ...(op === "not" || isShift ? [] : [bitRow("B", b, bits)]),
            bitRow("Result", r, bits),
          ],
        },
        note: isShift
          ? "Logical right shift fills with zeros; arithmetic right shift copies the sign bit, so negative numbers stay negative. Bits shifted past the width are lost."
          : undefined,
      };
    },
    { a: "12", op: "and", b: "10", width: "8" },
  ),
};
