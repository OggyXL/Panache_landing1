import { cleanFloat } from "@/lib/expression";

/**
 * Unit definitions for every converter. Linear units store an exact factor
 * to the quantity's base unit (internationally defined values wherever one
 * exists, e.g. 1 inch = 0.0254 m exactly). Temperature and fuel economy are
 * not proportional and define explicit conversion functions.
 */

export interface Unit {
  id: string;
  name: string;
  /** Plural used in prose ("3 feet"). Defaults to name + "s". */
  plural?: string;
  symbol: string;
  toBase: (v: number) => number;
  fromBase: (v: number) => number;
  /** Set for proportional units: value in base units of 1 of this unit. */
  factor?: number;
  /** Lowest allowed input, e.g. absolute zero. */
  min?: number;
  /** True if the input must be strictly greater than min. */
  exclusiveMin?: boolean;
}

export type QuantityId =
  | "length"
  | "weight"
  | "temperature"
  | "area"
  | "volume"
  | "speed"
  | "time"
  | "data"
  | "pressure"
  | "energy"
  | "power"
  | "force"
  | "angle"
  | "frequency"
  | "fuel";

export interface Quantity {
  id: QuantityId;
  units: Unit[];
  defaultFrom: string;
  defaultTo: string;
  /** Pairs used for the formula section and FAQ. */
  commonPairs: [string, string][];
  /** Whether negative values make sense (temperatures, angles). */
  allowNegative: boolean;
  /** Optional note shown under the converter. */
  note?: string;
}

const linear = (
  id: string,
  name: string,
  symbol: string,
  factor: number,
  plural?: string,
): Unit => ({
  id,
  name,
  plural,
  symbol,
  factor,
  toBase: (v) => v * factor,
  fromBase: (v) => v / factor,
});

const quantities: Quantity[] = [
  {
    id: "length",
    allowNegative: false,
    defaultFrom: "m",
    defaultTo: "ft",
    commonPairs: [
      ["m", "ft"],
      ["cm", "in"],
      ["km", "mi"],
      ["in", "cm"],
    ],
    units: [
      linear("mm", "millimetre", "mm", 0.001),
      linear("cm", "centimetre", "cm", 0.01),
      linear("m", "metre", "m", 1),
      linear("km", "kilometre", "km", 1000),
      linear("in", "inch", "in", 0.0254, "inches"),
      linear("ft", "foot", "ft", 0.3048, "feet"),
      linear("yd", "yard", "yd", 0.9144),
      linear("mi", "mile", "mi", 1609.344),
      linear("nmi", "nautical mile", "nmi", 1852),
    ],
  },
  {
    id: "weight",
    allowNegative: false,
    defaultFrom: "kg",
    defaultTo: "lb",
    commonPairs: [
      ["kg", "lb"],
      ["lb", "kg"],
      ["g", "oz"],
      ["t", "kg"],
    ],
    units: [
      linear("mg", "milligram", "mg", 1e-6),
      linear("g", "gram", "g", 0.001),
      linear("kg", "kilogram", "kg", 1),
      linear("q", "quintal", "q", 100),
      linear("t", "tonne", "t", 1000),
      linear("oz", "ounce", "oz", 0.028349523125),
      linear("lb", "pound", "lb", 0.45359237),
      linear("st", "stone", "st", 6.35029318, "stone"),
      linear("ton", "US ton", "US ton", 907.18474),
    ],
  },
  {
    id: "temperature",
    allowNegative: true,
    defaultFrom: "c",
    defaultTo: "f",
    commonPairs: [
      ["c", "f"],
      ["f", "c"],
      ["c", "k"],
      ["k", "c"],
    ],
    note: "Temperatures below absolute zero (0 K, −273.15 °C, −459.67 °F) are not physically possible.",
    units: [
      {
        id: "c",
        name: "degree Celsius",
        plural: "degrees Celsius",
        symbol: "°C",
        toBase: (v) => v,
        fromBase: (v) => v,
        min: -273.15,
      },
      {
        id: "f",
        name: "degree Fahrenheit",
        plural: "degrees Fahrenheit",
        symbol: "°F",
        toBase: (v) => ((v - 32) * 5) / 9,
        fromBase: (v) => (v * 9) / 5 + 32,
        min: -459.67,
      },
      {
        id: "k",
        name: "kelvin",
        plural: "kelvins",
        symbol: "K",
        toBase: (v) => v - 273.15,
        fromBase: (v) => v + 273.15,
        min: 0,
      },
    ],
  },
  {
    id: "area",
    allowNegative: false,
    defaultFrom: "m2",
    defaultTo: "ft2",
    commonPairs: [
      ["m2", "ft2"],
      ["acre", "ha"],
      ["ha", "acre"],
      ["ft2", "m2"],
    ],
    units: [
      linear("cm2", "square centimetre", "cm²", 1e-4),
      linear("m2", "square metre", "m²", 1),
      linear("ha", "hectare", "ha", 10_000),
      linear("km2", "square kilometre", "km²", 1e6),
      linear("in2", "square inch", "in²", 0.00064516, "square inches"),
      linear("ft2", "square foot", "ft²", 0.09290304, "square feet"),
      linear("yd2", "square yard", "yd²", 0.83612736),
      linear("acre", "acre", "ac", 4046.8564224),
      linear("mi2", "square mile", "mi²", 2_589_988.110336),
    ],
  },
  {
    id: "volume",
    allowNegative: false,
    defaultFrom: "l",
    defaultTo: "galus",
    commonPairs: [
      ["l", "galus"],
      ["galus", "l"],
      ["ml", "floz"],
      ["m3", "l"],
    ],
    units: [
      linear("ml", "millilitre", "ml", 0.001),
      linear("l", "litre", "L", 1),
      linear("m3", "cubic metre", "m³", 1000),
      linear("tsp", "US teaspoon", "tsp", 0.00492892159375),
      linear("tbsp", "US tablespoon", "tbsp", 0.01478676478125),
      linear("floz", "US fluid ounce", "fl oz", 0.0295735295625),
      linear("cup", "US cup", "cup", 0.2365882365),
      linear("pt", "US pint", "pt", 0.473176473),
      linear("qt", "US quart", "qt", 0.946352946),
      linear("galus", "US gallon", "gal (US)", 3.785411784),
      linear("galuk", "imperial gallon", "gal (UK)", 4.54609),
      linear("ft3", "cubic foot", "ft³", 28.316846592, "cubic feet"),
    ],
  },
  {
    id: "speed",
    allowNegative: false,
    defaultFrom: "kmh",
    defaultTo: "mph",
    commonPairs: [
      ["kmh", "mph"],
      ["mph", "kmh"],
      ["ms", "kmh"],
      ["kn", "kmh"],
    ],
    units: [
      linear("ms", "metre per second", "m/s", 1, "metres per second"),
      linear(
        "kmh",
        "kilometre per hour",
        "km/h",
        1000 / 3600,
        "kilometres per hour",
      ),
      linear("mph", "mile per hour", "mph", 0.44704, "miles per hour"),
      linear("fts", "foot per second", "ft/s", 0.3048, "feet per second"),
      linear("kn", "knot", "kn", 1852 / 3600),
    ],
  },
  {
    id: "time",
    allowNegative: false,
    defaultFrom: "h",
    defaultTo: "min",
    commonPairs: [
      ["h", "min"],
      ["d", "h"],
      ["min", "s"],
      ["wk", "d"],
    ],
    note: "Months and years use average Gregorian lengths: 1 year = 365.2425 days, 1 month = 1/12 year.",
    units: [
      linear("ms", "millisecond", "ms", 0.001),
      linear("s", "second", "s", 1),
      linear("min", "minute", "min", 60),
      linear("h", "hour", "h", 3600),
      linear("d", "day", "d", 86_400),
      linear("wk", "week", "wk", 604_800),
      linear("mo", "month", "mo", 2_629_746),
      linear("yr", "year", "yr", 31_556_952),
    ],
  },
  {
    id: "data",
    allowNegative: false,
    defaultFrom: "gb",
    defaultTo: "mb",
    commonPairs: [
      ["gb", "mb"],
      ["tb", "gb"],
      ["mb", "kb"],
      ["gib", "gb"],
    ],
    note: "KB, MB, GB and TB are decimal (1 KB = 1000 bytes). KiB, MiB, GiB and TiB are binary (1 KiB = 1024 bytes).",
    units: [
      linear("bit", "bit", "bit", 0.125),
      linear("b", "byte", "B", 1),
      linear("kb", "kilobyte", "KB", 1e3),
      linear("mb", "megabyte", "MB", 1e6),
      linear("gb", "gigabyte", "GB", 1e9),
      linear("tb", "terabyte", "TB", 1e12),
      linear("pb", "petabyte", "PB", 1e15),
      linear("kib", "kibibyte", "KiB", 1024),
      linear("mib", "mebibyte", "MiB", 1024 ** 2),
      linear("gib", "gibibyte", "GiB", 1024 ** 3),
      linear("tib", "tebibyte", "TiB", 1024 ** 4),
    ],
  },
  {
    id: "pressure",
    allowNegative: false,
    defaultFrom: "bar",
    defaultTo: "psi",
    commonPairs: [
      ["bar", "psi"],
      ["psi", "bar"],
      ["atm", "kpa"],
      ["kpa", "psi"],
    ],
    units: [
      linear("pa", "pascal", "Pa", 1),
      linear("kpa", "kilopascal", "kPa", 1000),
      linear("mpa", "megapascal", "MPa", 1e6),
      linear("mbar", "millibar", "mbar", 100),
      linear("bar", "bar", "bar", 100_000),
      linear(
        "psi",
        "pound per square inch",
        "psi",
        6894.757293168361,
        "pounds per square inch",
      ),
      linear("atm", "standard atmosphere", "atm", 101_325),
      linear(
        "mmhg",
        "millimetre of mercury",
        "mmHg",
        133.322387415,
        "millimetres of mercury",
      ),
      linear("torr", "torr", "Torr", 101_325 / 760, "torr"),
    ],
  },
  {
    id: "energy",
    allowNegative: false,
    defaultFrom: "kcal",
    defaultTo: "kj",
    commonPairs: [
      ["kcal", "kj"],
      ["kwh", "j"],
      ["j", "cal"],
      ["kwh", "btu"],
    ],
    note: "Calories use the thermochemical definition (1 cal = 4.184 J). Food labels' 'Calories' are kilocalories.",
    units: [
      linear("j", "joule", "J", 1),
      linear("kj", "kilojoule", "kJ", 1000),
      linear("mj", "megajoule", "MJ", 1e6),
      linear("cal", "calorie", "cal", 4.184),
      linear("kcal", "kilocalorie", "kcal", 4184),
      linear("wh", "watt-hour", "Wh", 3600),
      linear("kwh", "kilowatt-hour", "kWh", 3.6e6),
      linear("btu", "British thermal unit", "BTU", 1055.05585262),
      linear("ev", "electronvolt", "eV", 1.602176634e-19),
    ],
  },
  {
    id: "power",
    allowNegative: false,
    defaultFrom: "kw",
    defaultTo: "hp",
    commonPairs: [
      ["kw", "hp"],
      ["hp", "kw"],
      ["w", "btuh"],
      ["ps", "kw"],
    ],
    units: [
      linear("w", "watt", "W", 1),
      linear("kw", "kilowatt", "kW", 1000),
      linear("mw", "megawatt", "MW", 1e6),
      linear(
        "hp",
        "horsepower (mechanical)",
        "hp",
        745.6998715822702,
        "horsepower (mechanical)",
      ),
      linear("ps", "metric horsepower", "PS", 735.49875, "metric horsepower"),
      linear("btuh", "BTU per hour", "BTU/h", 0.29307107017, "BTU per hour"),
    ],
  },
  {
    id: "force",
    allowNegative: false,
    defaultFrom: "kn",
    defaultTo: "n",
    commonPairs: [
      ["kn", "n"],
      ["kgf", "n"],
      ["lbf", "n"],
      ["n", "kgf"],
    ],
    units: [
      linear("n", "newton", "N", 1),
      linear("kn", "kilonewton", "kN", 1000),
      linear("dyn", "dyne", "dyn", 1e-5),
      linear("kgf", "kilogram-force", "kgf", 9.80665, "kilograms-force"),
      linear("lbf", "pound-force", "lbf", 4.4482216152605, "pounds-force"),
    ],
  },
  {
    id: "angle",
    allowNegative: true,
    defaultFrom: "deg",
    defaultTo: "rad",
    commonPairs: [
      ["deg", "rad"],
      ["rad", "deg"],
      ["deg", "grad"],
      ["turn", "deg"],
    ],
    units: [
      linear("deg", "degree", "°", 1),
      linear("rad", "radian", "rad", 180 / Math.PI),
      linear("grad", "gradian", "grad", 0.9),
      linear("arcmin", "arcminute", "′", 1 / 60),
      linear("arcsec", "arcsecond", "″", 1 / 3600),
      linear("turn", "turn", "turn", 360),
    ],
  },
  {
    id: "frequency",
    allowNegative: false,
    defaultFrom: "mhz",
    defaultTo: "khz",
    commonPairs: [
      ["mhz", "khz"],
      ["ghz", "mhz"],
      ["khz", "hz"],
      ["rpm", "hz"],
    ],
    units: [
      linear("hz", "hertz", "Hz", 1, "hertz"),
      linear("khz", "kilohertz", "kHz", 1e3, "kilohertz"),
      linear("mhz", "megahertz", "MHz", 1e6, "megahertz"),
      linear("ghz", "gigahertz", "GHz", 1e9, "gigahertz"),
      linear(
        "rpm",
        "revolution per minute",
        "rpm",
        1 / 60,
        "revolutions per minute",
      ),
    ],
  },
  {
    id: "fuel",
    allowNegative: false,
    defaultFrom: "kml",
    defaultTo: "mpgus",
    commonPairs: [
      ["kml", "mpgus"],
      ["mpgus", "kml"],
      ["kml", "l100"],
      ["mpguk", "kml"],
    ],
    note: "L/100 km is a consumption measure, so it is inversely related to km/L and MPG: a lower value means better economy.",
    units: (
      [
        linear("kml", "kilometre per litre", "km/L", 1, "kilometres per litre"),
        {
          id: "l100",
          name: "litre per 100 km",
          plural: "litres per 100 km",
          symbol: "L/100 km",
          toBase: (v) => 100 / v,
          fromBase: (v) => 100 / v,
          min: 0,
          exclusiveMin: true,
        },
        linear(
          "mpgus",
          "mile per US gallon",
          "MPG (US)",
          1.609344 / 3.785411784,
          "miles per US gallon",
        ),
        linear(
          "mpguk",
          "mile per imperial gallon",
          "MPG (UK)",
          1.609344 / 4.54609,
          "miles per imperial gallon",
        ),
      ] satisfies Unit[]
    ).map((u) => ({ ...u, min: 0, exclusiveMin: true })),
  },
];

const byId = new Map(quantities.map((q) => [q.id, q]));

export function getQuantity(id: QuantityId): Quantity {
  const q = byId.get(id);
  if (!q) throw new Error(`Unknown quantity ${id}`);
  return q;
}

export function getUnit(quantity: Quantity, unitId: string): Unit {
  const unit = quantity.units.find((u) => u.id === unitId);
  if (!unit) throw new Error(`Unknown unit ${unitId} for ${quantity.id}`);
  return unit;
}

export const allQuantities = quantities;

/** Validate a value against the unit's physical limits. Returns an error message or null. */
export function validateValue(
  quantity: Quantity,
  unit: Unit,
  value: number,
): string | null {
  if (!Number.isFinite(value)) return "Enter a valid number";
  if (unit.min !== undefined) {
    if (unit.exclusiveMin ? value <= unit.min : value < unit.min) {
      return unit.exclusiveMin
        ? `Value must be greater than ${unit.min} ${unit.symbol}`
        : `Value cannot be below ${unit.min} ${unit.symbol}`;
    }
  } else if (!quantity.allowNegative && value < 0) {
    return "Value cannot be negative";
  }
  return null;
}

/** Convert `value` from one unit to another, cleaning floating-point noise. */
export function convert(
  quantity: Quantity,
  fromId: string,
  toId: string,
  value: number,
): number {
  const from = getUnit(quantity, fromId);
  const to = getUnit(quantity, toId);
  if (fromId === toId) return value;
  // Proportional units: multiply by one combined ratio for best precision.
  if (from.factor !== undefined && to.factor !== undefined) {
    return cleanFloat((value * from.factor) / to.factor);
  }
  return cleanFloat(to.fromBase(from.toBase(value)));
}

/** Multiplier for proportional pairs (1 from = ratio to), otherwise null. */
export function ratio(
  quantity: Quantity,
  fromId: string,
  toId: string,
): number | null {
  const from = getUnit(quantity, fromId);
  const to = getUnit(quantity, toId);
  if (from.factor === undefined || to.factor === undefined) return null;
  return cleanFloat(from.factor / to.factor);
}

const TEMPERATURE_FORMULAS: Record<string, string> = {
  "c>f": "°F = °C × 9/5 + 32",
  "f>c": "°C = (°F − 32) × 5/9",
  "c>k": "K = °C + 273.15",
  "k>c": "°C = K − 273.15",
  "f>k": "K = (°F − 32) × 5/9 + 273.15",
  "k>f": "°F = (K − 273.15) × 9/5 + 32",
};

/** Human-readable formula for a pair of units. */
export function formulaFor(
  quantity: Quantity,
  fromId: string,
  toId: string,
): string {
  const from = getUnit(quantity, fromId);
  const to = getUnit(quantity, toId);
  if (fromId === toId) return `${to.symbol} = ${from.symbol}`;
  if (quantity.id === "temperature")
    return TEMPERATURE_FORMULAS[`${fromId}>${toId}`];
  const r = ratio(quantity, fromId, toId);
  if (r !== null) {
    return r >= 1
      ? `${to.symbol} = ${from.symbol} × ${formatFactor(r)}`
      : `${to.symbol} = ${from.symbol} ÷ ${formatFactor(cleanFloat(1 / r))}`;
  }
  // Fuel economy pairs involving L/100 km are reciprocal.
  const k = convert(quantity, fromId, toId, 1);
  return `${to.symbol} = ${formatFactor(k)} ÷ ${from.symbol}`;
}

export function formatFactor(x: number): string {
  if (x !== 0 && (Math.abs(x) >= 1e9 || Math.abs(x) < 1e-6)) {
    return x.toExponential(6).replace(/\.?0+e/, "e");
  }
  return x.toLocaleString("en-US", { maximumFractionDigits: 8 });
}

export function unitLabel(unit: Unit, value: number): string {
  return Math.abs(value) === 1 ? unit.name : (unit.plural ?? `${unit.name}s`);
}
