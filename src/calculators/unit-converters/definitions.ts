import type { CalculatorDefinition } from "../types";
import {
  convert,
  formatFactor,
  formulaFor,
  getQuantity,
  getUnit,
  unitLabel,
  type QuantityId,
} from "./units";

interface ConverterText {
  quantity: QuantityId;
  slug: string;
  title: string;
  description: string;
  seoTitle: string;
  metaDescription: string;
  intro: string;
  /** Example input value for the default pair. */
  exampleValue: number;
  keywords: string[];
  related: string[];
}

const texts: ConverterText[] = [
  {
    quantity: "length",
    slug: "length-converter",
    title: "Length Converter",
    description:
      "Convert between millimetres, centimetres, metres, kilometres, inches, feet, yards and miles.",
    seoTitle: "Length Converter - mm, cm, m, km, Inches, Feet, Miles",
    metaDescription:
      "Convert length and distance instantly between mm, cm, metres, km, inches, feet, yards and miles. Exact conversion factors, formulas and a full units table.",
    intro:
      "Enter a length and pick the units to convert between. Metric and imperial units use their exact international definitions, such as 1 inch = 2.54 cm.",
    exampleValue: 5,
    keywords: [
      "distance",
      "cm to inches",
      "feet to metres",
      "km to miles",
      "height",
      "mm",
      "inch",
      "foot",
      "mile",
      "metre",
      "meter",
    ],
    related: [
      "area-converter",
      "volume-converter",
      "speed-converter",
      "distance-calculator",
    ],
  },
  {
    quantity: "weight",
    slug: "weight-converter",
    title: "Weight Converter",
    description:
      "Convert between milligrams, grams, kilograms, quintals, tonnes, ounces, pounds and stone.",
    seoTitle: "Weight Converter - kg to lbs, Grams, Ounces, Tonnes",
    metaDescription:
      "Convert weight and mass instantly between mg, grams, kg, quintals, tonnes, ounces, pounds and stone. Exact factors, formulas and a complete units table.",
    intro:
      "Convert any weight or mass between metric and imperial units. The pound is defined as exactly 0.45359237 kg, so results are precise.",
    exampleValue: 70,
    keywords: [
      "mass",
      "kg to lbs",
      "pounds to kg",
      "grams",
      "ounces",
      "kilogram",
      "pound",
      "lb",
      "quintal",
      "tonne",
    ],
    related: [
      "volume-converter",
      "bmi-calculator",
      "length-converter",
      "steel-weight-calculator",
    ],
  },
  {
    quantity: "temperature",
    slug: "temperature-converter",
    title: "Temperature Converter",
    description: "Convert between Celsius, Fahrenheit and Kelvin.",
    seoTitle: "Temperature Converter - Celsius, Fahrenheit, Kelvin",
    metaDescription:
      "Convert temperatures between Celsius, Fahrenheit and Kelvin instantly, with the exact formulas, worked examples and checks for absolute zero.",
    intro:
      "Temperature scales have different zero points, so converting needs more than a single multiplier. This converter applies the exact formula for each pair of scales.",
    exampleValue: 37,
    keywords: [
      "celsius",
      "fahrenheit",
      "kelvin",
      "c to f",
      "f to c",
      "degrees",
      "weather",
      "body temperature",
    ],
    related: ["energy-converter", "pressure-converter", "length-converter"],
  },
  {
    quantity: "area",
    slug: "area-converter",
    title: "Area Converter",
    description:
      "Convert between square metres, square feet, acres, hectares and more.",
    seoTitle: "Area Converter - Square Feet, Square Metres, Acres, Hectares",
    metaDescription:
      "Convert area between square metres, square feet, square yards, acres, hectares, km² and more. Ideal for land and property, with exact formulas.",
    intro:
      "Convert land, plot and floor areas between metric and imperial units. Square yards are also commonly called gaj in India.",
    exampleValue: 1000,
    keywords: [
      "sq ft",
      "square feet",
      "square metre",
      "acre",
      "hectare",
      "land",
      "plot",
      "property",
      "gaj",
      "square yard",
    ],
    related: [
      "length-converter",
      "area-calculator",
      "flooring-calculator",
      "volume-converter",
    ],
  },
  {
    quantity: "volume",
    slug: "volume-converter",
    title: "Volume Converter",
    description:
      "Convert between litres, millilitres, cubic metres, US and imperial gallons, cups and more.",
    seoTitle: "Volume Converter - Litres, ml, Gallons, Cups, Cubic Metres",
    metaDescription:
      "Convert volume between litres, millilitres, cubic metres, US and imperial gallons, quarts, pints, cups and fluid ounces, with exact formulas.",
    intro:
      "Convert liquid and container volumes. US and imperial (UK) gallons differ by about 20%, so both are listed separately.",
    exampleValue: 10,
    keywords: [
      "litre",
      "liter",
      "ml",
      "gallon",
      "cup",
      "fluid ounce",
      "pint",
      "quart",
      "cubic metre",
      "capacity",
    ],
    related: [
      "weight-converter",
      "area-converter",
      "fuel-economy-converter",
      "volume-calculator",
    ],
  },
  {
    quantity: "speed",
    slug: "speed-converter",
    title: "Speed Converter",
    description: "Convert between km/h, mph, m/s, ft/s and knots.",
    seoTitle: "Speed Converter - km/h to mph, m/s, Knots",
    metaDescription:
      "Convert speed between kilometres per hour, miles per hour, metres per second, feet per second and knots instantly, with exact formulas.",
    intro:
      "Convert speeds for driving, running, weather and aviation. 1 m/s is exactly 3.6 km/h.",
    exampleValue: 100,
    keywords: [
      "kmph",
      "km/h",
      "mph",
      "m/s",
      "knots",
      "velocity",
      "kilometres per hour",
      "miles per hour",
    ],
    related: [
      "speed-calculator",
      "length-converter",
      "travel-time-calculator",
      "pace-calculator",
    ],
  },
  {
    quantity: "time",
    slug: "time-converter",
    title: "Time Converter",
    description:
      "Convert between milliseconds, seconds, minutes, hours, days, weeks, months and years.",
    seoTitle: "Time Converter - Seconds, Minutes, Hours, Days, Years",
    metaDescription:
      "Convert time units between milliseconds, seconds, minutes, hours, days, weeks, months and years instantly, with formulas and a full units table.",
    intro:
      "Convert durations between units. Seconds to weeks are exact; months and years use the average length of the Gregorian calendar.",
    exampleValue: 2.5,
    keywords: [
      "seconds",
      "minutes",
      "hours",
      "days",
      "weeks",
      "years",
      "duration",
    ],
    related: [
      "time-duration-calculator",
      "date-difference-calculator",
      "age-calculator",
      "frequency-converter",
    ],
  },
  {
    quantity: "data",
    slug: "data-storage-converter",
    title: "Data Storage Converter",
    description:
      "Convert between bits, bytes, KB, MB, GB, TB and binary units such as GiB.",
    seoTitle: "Data Storage Converter - KB, MB, GB, TB, GiB",
    metaDescription:
      "Convert digital storage between bits, bytes, KB, MB, GB, TB and PB, plus binary KiB, MiB, GiB and TiB. Learn why a 1 TB drive shows about 931 GiB.",
    intro:
      "Storage makers use decimal units (1 GB = 1,000,000,000 bytes) while many operating systems report binary units (1 GiB = 1,073,741,824 bytes). This converter handles both.",
    exampleValue: 1,
    keywords: [
      "bytes",
      "kb",
      "mb",
      "gb",
      "tb",
      "gib",
      "storage",
      "file size",
      "megabyte",
      "gigabyte",
    ],
    related: [
      "data-size-calculator",
      "download-time-calculator",
      "bandwidth-calculator",
      "binary-calculator",
    ],
  },
  {
    quantity: "pressure",
    slug: "pressure-converter",
    title: "Pressure Converter",
    description:
      "Convert between pascals, kPa, bar, PSI, atmospheres and mmHg.",
    seoTitle: "Pressure Converter - PSI, Bar, kPa, Pascal, atm",
    metaDescription:
      "Convert pressure between pascal, kPa, MPa, bar, millibar, PSI, atmospheres, mmHg and torr. Useful for tyres, weather and engineering.",
    intro:
      "Convert pressure readings for tyres, weather, gas cylinders and engineering work.",
    exampleValue: 2.2,
    keywords: [
      "psi",
      "bar",
      "kpa",
      "pascal",
      "atm",
      "mmhg",
      "tyre pressure",
      "tire pressure",
    ],
    related: [
      "pressure-calculator",
      "force-converter",
      "temperature-converter",
    ],
  },
  {
    quantity: "energy",
    slug: "energy-converter",
    title: "Energy Converter",
    description:
      "Convert between joules, calories, kilocalories, watt-hours, kWh and BTU.",
    seoTitle: "Energy Converter - Joules, Calories, kWh, BTU",
    metaDescription:
      "Convert energy between joules, kilojoules, calories, kilocalories, watt-hours, kWh, BTU and electronvolts instantly, with exact formulas.",
    intro:
      "Convert energy for nutrition, electricity bills, heating and physics.",
    exampleValue: 500,
    keywords: [
      "joule",
      "calorie",
      "kcal",
      "kwh",
      "btu",
      "units of electricity",
      "kilojoule",
    ],
    related: [
      "power-converter",
      "electricity-bill-calculator",
      "calorie-calculator",
      "temperature-converter",
    ],
  },
  {
    quantity: "power",
    slug: "power-converter",
    title: "Power Converter",
    description:
      "Convert between watts, kilowatts, megawatts, horsepower and BTU per hour.",
    seoTitle: "Power Converter - Watts, kW, Horsepower (hp, PS)",
    metaDescription:
      "Convert power between watts, kilowatts, megawatts, mechanical horsepower, metric horsepower (PS) and BTU/h, with exact formulas.",
    intro:
      "Convert engine, motor and appliance power ratings. Mechanical (hp) and metric (PS) horsepower differ slightly, so both are included.",
    exampleValue: 100,
    keywords: ["watt", "kw", "hp", "horsepower", "ps", "bhp", "btu/h"],
    related: [
      "energy-converter",
      "watt-calculator",
      "electricity-bill-calculator",
    ],
  },
  {
    quantity: "force",
    slug: "force-converter",
    title: "Force Converter",
    description:
      "Convert between newtons, kilonewtons, dynes, kilogram-force and pound-force.",
    seoTitle: "Force Converter - Newton, kN, kgf, lbf",
    metaDescription:
      "Convert force between newtons, kilonewtons, dynes, kilogram-force and pound-force instantly, with exact formulas and a units table.",
    intro:
      "Convert forces for physics, engineering and load calculations, using standard gravity for kilogram-force.",
    exampleValue: 10,
    keywords: ["newton", "kn", "kgf", "lbf", "dyne", "load"],
    related: ["pressure-converter", "weight-converter", "pressure-calculator"],
  },
  {
    quantity: "angle",
    slug: "angle-converter",
    title: "Angle Converter",
    description:
      "Convert between degrees, radians, gradians, arcminutes, arcseconds and turns.",
    seoTitle: "Angle Converter - Degrees to Radians and More",
    metaDescription:
      "Convert angles between degrees, radians, gradians, arcminutes, arcseconds and turns instantly, with the exact formulas and worked examples.",
    intro:
      "Convert angles for maths, engineering, navigation and astronomy. A full turn is 360° or 2π radians.",
    exampleValue: 45,
    keywords: [
      "degrees",
      "radians",
      "deg to rad",
      "gradians",
      "arcminute",
      "arcsecond",
    ],
    related: [
      "scientific-calculator",
      "trigonometry-calculator",
      "slope-calculator",
    ],
  },
  {
    quantity: "frequency",
    slug: "frequency-converter",
    title: "Frequency Converter",
    description:
      "Convert between hertz, kilohertz, megahertz, gigahertz and RPM.",
    seoTitle: "Frequency Converter - Hz, kHz, MHz, GHz, RPM",
    metaDescription:
      "Convert frequency between hertz, kilohertz, megahertz, gigahertz and revolutions per minute instantly, with exact formulas.",
    intro:
      "Convert frequencies for electronics, radio, processors and rotating machinery.",
    exampleValue: 2.4,
    keywords: ["hertz", "hz", "khz", "mhz", "ghz", "rpm", "cycles"],
    related: ["time-converter", "angle-converter", "data-storage-converter"],
  },
  {
    quantity: "fuel",
    slug: "fuel-economy-converter",
    title: "Fuel Economy Converter",
    description:
      "Convert between km/L, L/100 km and miles per gallon (US and UK).",
    seoTitle: "Fuel Economy Converter - km/L, L/100 km, MPG",
    metaDescription:
      "Convert fuel economy between km per litre, litres per 100 km and miles per gallon (US and UK). Compare car mileage figures from any country.",
    intro:
      "Compare vehicle mileage figures from different countries. India commonly uses km/L, Europe uses L/100 km and the US and UK use MPG with different gallons.",
    exampleValue: 15,
    keywords: [
      "mileage",
      "kmpl",
      "km/l",
      "mpg",
      "l/100km",
      "fuel efficiency",
      "petrol",
      "diesel",
    ],
    related: [
      "fuel-cost-calculator",
      "mileage-calculator",
      "fuel-consumption-calculator",
      "volume-converter",
    ],
  },
];

const fmt = (x: number) => formatFactor(x);

function buildDefinition(t: ConverterText): CalculatorDefinition {
  const q = getQuantity(t.quantity);
  const from = getUnit(q, q.defaultFrom);
  const to = getUnit(q, q.defaultTo);
  const exampleResult = convert(q, from.id, to.id, t.exampleValue);
  const unitNames = q.units.flatMap((u) => [u.name, u.symbol.toLowerCase()]);

  return {
    slug: t.slug,
    category: "unit-converters",
    title: t.title,
    description: t.description,
    keywords: [
      ...new Set([
        ...t.keywords,
        ...unitNames,
        "convert",
        "converter",
        "conversion",
      ]),
    ],
    status: "available",
    seo: { title: t.seoTitle, metaDescription: t.metaDescription },
    content: {
      intro: t.intro,
      formulas: q.commonPairs.map(([a, b]) => {
        const ua = getUnit(q, a);
        const ub = getUnit(q, b);
        return {
          label: `${ua.name} to ${ub.name}`,
          expression: formulaFor(q, a, b),
          explanation: `1 ${ua.symbol} = ${fmt(convert(q, a, b, 1))} ${ub.symbol}`,
        };
      }),
      example: {
        title: `Example: convert ${fmt(t.exampleValue)} ${unitLabel(from, t.exampleValue)} to ${to.plural ?? `${to.name}s`}`,
        steps: [
          `Formula: ${formulaFor(q, from.id, to.id)}`,
          `${fmt(t.exampleValue)} ${from.symbol} = ${fmt(exampleResult)} ${to.symbol}`,
        ],
      },
      faq: [
        ...q.commonPairs.slice(0, 3).map(([a, b]) => {
          const ua = getUnit(q, a);
          const ub = getUnit(q, b);
          const one = convert(q, a, b, 1);
          const question =
            q.id === "temperature" || q.id === "fuel"
              ? `How do I convert ${ua.plural ?? `${ua.name}s`} to ${ub.plural ?? `${ub.name}s`}?`
              : `How many ${ub.plural ?? `${ub.name}s`} are in one ${ua.name}?`;
          return {
            question,
            answer: `Use ${formulaFor(q, a, b)}. For example, 1 ${ua.symbol} = ${fmt(one)} ${ub.symbol}.`,
          };
        }),
        {
          question: "How accurate are these conversions?",
          answer:
            "Conversions use exact, internationally defined factors where they exist and keep up to 15 significant digits. Use the Precision setting to round the result for display.",
        },
        ...(q.note
          ? [
              {
                question: "Is there anything I should know about these units?",
                answer: q.note,
              },
            ]
          : []),
      ],
    },
    related: t.related,
  };
}

export const converterDefinitions: CalculatorDefinition[] =
  texts.map(buildDefinition);

/** slug -> quantity, used to wire each page to the shared converter form. */
export const converterQuantities: Record<string, QuantityId> =
  Object.fromEntries(texts.map((t) => [t.slug, t.quantity]));
