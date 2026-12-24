import { formatINR } from "@/lib/money";
import { duration, minutesClock, num } from "../formula/format";
import type {
  FormulaResult,
  FormulaSpec,
  InputSpec,
  NumberInput,
} from "../formula/types";
import { ensure, single } from "../formula/types";
import * as t from "./logic";

const positive = (
  id: string,
  label: string,
  extra: Partial<NumberInput> = {},
): NumberInput => ({
  id,
  label,
  min: 0,
  exclusiveMin: true,
  placeholder: "0",
  ...extra,
});
const lat = (id: string, label: string): NumberInput => ({
  id,
  label,
  suffix: "°",
  min: -90,
  max: 90,
  placeholder: "28.6139",
});
const lon = (id: string, label: string): NumberInput => ({
  id,
  label,
  suffix: "°",
  min: -180,
  max: 180,
  placeholder: "77.2090",
});
const unitInput: InputSpec = {
  id: "unit",
  label: "Distance unit",
  kind: "select",
  default: "km",
  options: [
    { value: "km", label: "Kilometres" },
    { value: "mi", label: "Miles" },
  ],
};
const timeInputs = (prefix = ""): NumberInput[] => [
  { id: `${prefix}h`, label: "Hours", min: 0, default: "0" },
  { id: `${prefix}m`, label: "Minutes", min: 0, max: 59.999, default: "0" },
  { id: `${prefix}s`, label: "Seconds", min: 0, max: 59.999, default: "0" },
];
const hoursFrom = (n: Record<string, number>, prefix = "") =>
  t.toHours(n[`${prefix}h`], n[`${prefix}m`], n[`${prefix}s`]);
const coordInputs = [
  lat("lat1", "From latitude"),
  lon("lon1", "From longitude"),
  lat("lat2", "To latitude"),
  lon("lon2", "To longitude"),
];
const coordExample = {
  lat1: "28.6139",
  lon1: "77.2090",
  lat2: "19.0760",
  lon2: "72.8777",
};
const coordHint =
  "Decimal degrees: north and east are positive, south and west negative.";

function distanceRows(
  d: ReturnType<typeof t.haversine>,
  primaryUnit: "km" | "mi" = "km",
) {
  return [
    {
      label: primaryUnit === "km" ? "Distance" : "Distance (miles)",
      value:
        primaryUnit === "km" ? `${num(d.km, 2)} km` : `${num(d.miles, 2)} mi`,
      primary: true,
    },
    primaryUnit === "km"
      ? { label: "In miles", value: `${num(d.miles, 2)} mi` }
      : { label: "In kilometres", value: `${num(d.km, 2)} km` },
    { label: "Nautical miles", value: `${num(d.nauticalMiles, 2)} NM` },
    {
      label: "Initial bearing",
      value: `${num(d.bearing, 1)}° (${t.compassPoint(d.bearing)})`,
    },
    {
      label: "Midpoint",
      value: `${num(d.midpoint[0], 4)}°, ${num(d.midpoint[1], 4)}°`,
    },
  ];
}

const haversineSteps = [
  "a = sin²(Δφ ÷ 2) + cos φ₁ × cos φ₂ × sin²(Δλ ÷ 2)",
  "d = 2R × atan2(√a, √(1 − a)), with R = 6,371 km",
];

const unitName = (u: string) => (u === "mi" ? "mi" : "km");
const speedUnit = (u: string) => (u === "mi" ? "mph" : "km/h");
const toKm = (v: number, u: string) => (u === "mi" ? v * t.KM_PER_MILE : v);

function paceResult(
  hours: number,
  distance: number,
  unit: string,
  primary: "pace" | "time" | "distance",
): FormulaResult {
  const km = toKm(distance, unit);
  const perKm = t.pace(hours, km);
  const perMile = perKm * t.KM_PER_MILE;
  const speedKmh = km / hours;
  const rows = [
    {
      label: "Pace",
      value: `${minutesClock(unit === "mi" ? perMile : perKm)} per ${unitName(unit)}`,
      primary: primary === "pace",
    },
    {
      label: "Time",
      value: duration(hours, true),
      primary: primary === "time",
    },
    {
      label: "Distance",
      value: `${num(distance, 3)} ${unitName(unit)}`,
      primary: primary === "distance",
    },
    {
      label: unit === "mi" ? "Pace per km" : "Pace per mile",
      value: `${minutesClock(unit === "mi" ? perKm : perMile)}`,
    },
    {
      label: "Speed",
      value: `${num(speedKmh, 2)} km/h (${num(speedKmh / t.KM_PER_MILE, 2)} mph)`,
    },
  ].sort((a, b) => Number(b.primary) - Number(a.primary));
  return {
    rows,
    steps: ["Pace = time ÷ distance", "Speed = distance ÷ time"],
    table: {
      caption: "Finish times at this pace",
      headers: ["Distance", "Same pace", "Riegel prediction"],
      rows: t.RACES.map((r) => [
        r.label,
        minutesClock(perKm * r.km),
        minutesClock(t.riegel(hours, km, r.km) * 60),
      ]),
    },
    note: "Riegel's formula (T₂ = T₁ × (D₂ ÷ D₁)^1.06) predicts slower average pace over longer races.",
  };
}

export const travelSpecs: Record<string, FormulaSpec> = {
  "distance-calculator": single(
    "Distance Calculator",
    coordInputs.map((i, k) => (k === 0 ? { ...i, hint: coordHint } : i)),
    (n) => ({
      rows: distanceRows(t.haversine(n.lat1, n.lon1, n.lat2, n.lon2)),
      steps: haversineSteps,
    }),
    coordExample,
  ),
  "straight-line-distance-calculator": single(
    "Straight Line Distance",
    [
      ...coordInputs.map((i, k) => (k === 0 ? { ...i, hint: coordHint } : i)),
      unitInput,
    ],
    (n, c) => {
      const d = t.haversine(n.lat1, n.lon1, n.lat2, n.lon2);
      const at = (kmh: number) => duration(d.km / kmh);
      return {
        rows: distanceRows(d, c.unit === "mi" ? "mi" : "km"),
        steps: haversineSteps,
        table: {
          caption: "Time to cover the straight-line distance",
          headers: ["Way of travel", "Typical speed", "Time"],
          rows: [
            ["Walking", "5 km/h", at(5)],
            ["Cycling", "15 km/h", at(15)],
            ["Driving", "60 km/h", at(60)],
            ["Flying (cruise)", "800 km/h", at(800)],
          ],
        },
        note: "Roads and paths are always longer than the straight line, often by 20–40%.",
      };
    },
    { ...coordExample, unit: "km" },
  ),
  "speed-calculator": {
    title: "Speed Calculator",
    modeLegend: "Find",
    modes: [
      {
        id: "speed",
        label: "Speed",
        inputs: [positive("distance", "Distance"), unitInput, ...timeInputs()],
        example: { distance: "150", unit: "km", h: "2", m: "30", s: "0" },
        compute: (n, c) => {
          const hours = hoursFrom(n);
          ensure(hours > 0, "h", "Time must be greater than 0");
          const v = t.speed(n.distance, hours);
          const kmh = toKm(v, c.unit);
          return {
            rows: [
              {
                label: "Speed",
                value: `${num(v, 3)} ${speedUnit(c.unit)}`,
                primary: true,
              },
              {
                label: c.unit === "mi" ? "In km/h" : "In mph",
                value:
                  c.unit === "mi"
                    ? `${num(kmh, 3)} km/h`
                    : `${num(kmh / t.KM_PER_MILE, 3)} mph`,
              },
              {
                label: "In metres per second",
                value: `${num(kmh / 3.6, 3)} m/s`,
              },
            ],
            steps: [
              `Speed = distance ÷ time = ${num(n.distance)} ÷ ${num(hours, 4)} h = ${num(v, 3)}`,
            ],
          };
        },
      },
      {
        id: "distance",
        label: "Distance",
        inputs: [positive("speed", "Speed"), unitInput, ...timeInputs()],
        example: { speed: "60", unit: "km", h: "1", m: "15", s: "0" },
        compute: (n, c) => {
          const hours = hoursFrom(n);
          ensure(hours > 0, "h", "Time must be greater than 0");
          return {
            rows: [
              {
                label: "Distance",
                value: `${num(n.speed * hours, 3)} ${unitName(c.unit)}`,
                primary: true,
              },
            ],
            steps: [
              `Distance = speed × time = ${num(n.speed)} × ${num(hours, 4)} h`,
            ],
          };
        },
      },
      {
        id: "time",
        label: "Time",
        inputs: [
          positive("distance", "Distance"),
          positive("speed", "Speed"),
          unitInput,
        ],
        example: { distance: "300", speed: "80", unit: "km" },
        compute: (n) => {
          const hours = n.distance / n.speed;
          return {
            rows: [
              { label: "Time", value: duration(hours, true), primary: true },
              { label: "In hours", value: `${num(hours, 4)} h` },
            ],
            steps: [
              `Time = distance ÷ speed = ${num(n.distance)} ÷ ${num(n.speed)} = ${num(hours, 4)} h`,
            ],
          };
        },
      },
    ],
  },
  "travel-time-calculator": single(
    "Travel Time Calculator",
    [
      positive("distance", "Distance"),
      unitInput,
      positive("speed", "Average speed", {
        hint: "Include traffic and slower stretches.",
      }),
      {
        id: "breaks",
        label: "Total break time",
        suffix: "min",
        min: 0,
        default: "0",
      },
      {
        id: "start",
        label: "Departure time (24-hour, e.g. 7.30)",
        min: 0,
        max: 23.59,
        optional: true,
      },
    ],
    (n, c) => {
      const driving = n.distance / n.speed;
      const total = driving + n.breaks / 60;
      const rows = [
        { label: "Total travel time", value: duration(total), primary: true },
        { label: "Time moving", value: duration(driving) },
        { label: "Breaks", value: duration(n.breaks / 60) },
      ];
      if (n.start !== undefined) {
        const h = Math.floor(n.start);
        const m = Math.round((n.start - h) * 100);
        ensure(
          m < 60,
          "start",
          "Minutes in the departure time must be below 60",
        );
        const arrival = (h * 60 + m + total * 60) % (24 * 60);
        const days = Math.floor((h * 60 + m + total * 60) / (24 * 60));
        const hh = String(Math.floor(arrival / 60)).padStart(2, "0");
        const mm = String(Math.round(arrival % 60) % 60).padStart(2, "0");
        rows.push({
          label: "Arrival time",
          value: `${hh}:${mm}${days ? ` (+${days} day${days > 1 ? "s" : ""})` : ""}`,
          primary: false,
        });
      }
      return {
        rows,
        steps: [
          `Moving time = ${num(n.distance)} ${unitName(c.unit)} ÷ ${num(n.speed)} ${speedUnit(c.unit)} = ${num(driving, 4)} h`,
          `Total = moving time + ${n.breaks} min of breaks`,
        ],
      };
    },
    { distance: "450", unit: "km", speed: "60", breaks: "45", start: "6.30" },
  ),
  "fuel-cost-calculator": single(
    "Fuel Cost Calculator",
    [
      positive("distance", "Distance", { suffix: "km" }),
      positive("mileage", "Vehicle mileage", { suffix: "km/L" }),
      positive("price", "Fuel price", { prefix: "₹", suffix: "per L" }),
      {
        id: "trip",
        label: "Journey",
        kind: "select",
        default: "one",
        options: [
          { value: "one", label: "One way" },
          { value: "round", label: "Round trip" },
        ],
      },
    ],
    (n, c) => {
      const distance = n.distance * (c.trip === "round" ? 2 : 1);
      const litres = t.fuelUsed(distance, n.mileage);
      const cost = litres * n.price;
      return {
        rows: [
          { label: "Fuel cost", value: formatINR(cost), primary: true },
          { label: "Fuel needed", value: `${num(litres, 2)} L` },
          { label: "Total distance", value: `${num(distance)} km` },
          { label: "Cost per km", value: formatINR(cost / distance, 2) },
        ],
        steps: [
          `Fuel = ${num(distance)} km ÷ ${num(n.mileage)} km/L = ${num(litres, 2)} L`,
          `Cost = ${num(litres, 2)} L × ₹${num(n.price)} = ${formatINR(cost, 2)}`,
        ],
      };
    },
    { distance: "350", mileage: "15", price: "103", trip: "round" },
  ),
  "fuel-consumption-calculator": single(
    "Fuel Consumption Calculator",
    [
      positive("distance", "Distance travelled", { suffix: "km" }),
      positive("litres", "Fuel used", { suffix: "L" }),
    ],
    ({ distance, litres }) => {
      const e = t.efficiency(distance, litres);
      return {
        rows: [
          {
            label: "Fuel efficiency",
            value: `${num(e.kmPerLitre, 2)} km/L`,
            primary: true,
          },
          {
            label: "Consumption",
            value: `${num(e.litresPer100km, 2)} L/100 km`,
          },
          { label: "Miles per gallon (US)", value: `${num(e.mpgUS, 2)} mpg` },
          { label: "Miles per gallon (UK)", value: `${num(e.mpgUK, 2)} mpg` },
        ],
        steps: [
          `km/L = ${num(distance)} ÷ ${num(litres)} = ${num(e.kmPerLitre, 2)}`,
          `L/100 km = ${num(litres)} ÷ ${num(distance)} × 100 = ${num(e.litresPer100km, 2)}`,
        ],
      };
    },
    { distance: "450", litres: "30" },
  ),
  "trip-cost-calculator": single(
    "Trip Cost Calculator",
    [
      positive("distance", "One-way distance", { suffix: "km" }),
      positive("mileage", "Vehicle mileage", { suffix: "km/L" }),
      positive("price", "Fuel price", { prefix: "₹", suffix: "per L" }),
      {
        id: "tolls",
        label: "Tolls (one way)",
        prefix: "₹",
        min: 0,
        default: "0",
      },
      {
        id: "other",
        label: "Other costs (food, parking, stay)",
        prefix: "₹",
        min: 0,
        default: "0",
      },
      {
        id: "people",
        label: "Number of people",
        min: 1,
        max: 100,
        integer: true,
        default: "1",
      },
      {
        id: "trip",
        label: "Journey",
        kind: "select",
        default: "round",
        options: [
          { value: "one", label: "One way" },
          { value: "round", label: "Round trip" },
        ],
      },
    ],
    (n, c) => {
      const r = t.tripCost({
        distanceKm: n.distance,
        kmPerLitre: n.mileage,
        pricePerLitre: n.price,
        tolls: n.tolls,
        other: n.other,
        people: n.people,
        roundTrip: c.trip === "round",
      });
      return {
        rows: [
          {
            label: "Total trip cost",
            value: formatINR(r.total),
            primary: true,
          },
          { label: "Cost per person", value: formatINR(r.perPerson) },
          {
            label: "Fuel",
            value: `${formatINR(r.fuel)} (${num(r.litres, 1)} L)`,
          },
          { label: "Tolls", value: formatINR(r.tolls) },
          { label: "Other costs", value: formatINR(n.other) },
          { label: "Cost per km", value: formatINR(r.perKm, 2) },
        ],
        steps: [
          `Distance = ${num(r.distance)} km`,
          `Fuel = ${num(r.distance)} ÷ ${num(n.mileage)} × ₹${num(n.price)} = ${formatINR(r.fuel)}`,
          `Total = fuel + tolls + other = ${formatINR(r.total)}`,
        ],
        breakdown: {
          title: "Where the money goes",
          parts: [
            { label: "Fuel", value: r.fuel, display: formatINR(r.fuel) },
            { label: "Tolls", value: r.tolls, display: formatINR(r.tolls) },
            { label: "Other", value: n.other, display: formatINR(n.other) },
          ],
        },
      };
    },
    {
      distance: "300",
      mileage: "15",
      price: "103",
      tolls: "250",
      other: "1500",
      people: "4",
      trip: "round",
    },
  ),
  "pace-calculator": {
    title: "Pace Calculator",
    modeLegend: "Find",
    modes: [
      {
        id: "pace",
        label: "Pace",
        inputs: [positive("distance", "Distance"), unitInput, ...timeInputs()],
        example: { distance: "10", unit: "km", h: "0", m: "52", s: "30" },
        compute: (n, c) => {
          const hours = hoursFrom(n);
          ensure(hours > 0, "h", "Time must be greater than 0");
          return paceResult(hours, n.distance, c.unit, "pace");
        },
      },
      {
        id: "time",
        label: "Finish time",
        inputs: [
          positive("distance", "Distance"),
          unitInput,
          { id: "pm", label: "Pace minutes", min: 0, default: "0" },
          {
            id: "ps",
            label: "Pace seconds",
            min: 0,
            max: 59.999,
            default: "0",
          },
        ],
        example: { distance: "21.0975", unit: "km", pm: "5", ps: "30" },
        compute: (n, c) => {
          const perUnit = n.pm + n.ps / 60;
          ensure(perUnit > 0, "pm", "Pace must be greater than 0");
          return paceResult(
            (perUnit * n.distance) / 60,
            n.distance,
            c.unit,
            "time",
          );
        },
      },
      {
        id: "distance",
        label: "Distance",
        inputs: [
          ...timeInputs(),
          unitInput,
          { id: "pm", label: "Pace minutes", min: 0, default: "0" },
          {
            id: "ps",
            label: "Pace seconds",
            min: 0,
            max: 59.999,
            default: "0",
          },
        ],
        example: { h: "1", m: "0", s: "0", unit: "km", pm: "6", ps: "0" },
        compute: (n, c) => {
          const hours = hoursFrom(n);
          const perUnit = n.pm + n.ps / 60;
          ensure(hours > 0, "h", "Time must be greater than 0");
          ensure(perUnit > 0, "pm", "Pace must be greater than 0");
          return paceResult(hours, (hours * 60) / perUnit, c.unit, "distance");
        },
      },
    ],
  },
  "running-distance-calculator": {
    title: "Running Distance Calculator",
    modeLegend: "I know my",
    modes: [
      {
        id: "speed",
        label: "Speed",
        inputs: [
          positive("speed", "Average speed", { suffix: "km/h" }),
          ...timeInputs(),
        ],
        example: { speed: "10", h: "0", m: "45", s: "0" },
        compute: (n) => {
          const hours = hoursFrom(n);
          ensure(hours > 0, "h", "Time must be greater than 0");
          const km = n.speed * hours;
          return {
            rows: [
              { label: "Distance", value: `${num(km, 3)} km`, primary: true },
              { label: "In miles", value: `${num(km / t.KM_PER_MILE, 3)} mi` },
              { label: "Pace", value: `${minutesClock(60 / n.speed)} per km` },
            ],
            steps: [
              `Distance = ${num(n.speed)} km/h × ${num(hours, 4)} h = ${num(km, 3)} km`,
            ],
          };
        },
      },
      {
        id: "pace",
        label: "Pace",
        inputs: [
          { id: "pm", label: "Pace minutes per km", min: 0, default: "0" },
          {
            id: "ps",
            label: "Pace seconds",
            min: 0,
            max: 59.999,
            default: "0",
          },
          ...timeInputs(),
        ],
        example: { pm: "6", ps: "15", h: "1", m: "0", s: "0" },
        compute: (n) => {
          const hours = hoursFrom(n);
          const perKm = n.pm + n.ps / 60;
          ensure(hours > 0, "h", "Time must be greater than 0");
          ensure(perKm > 0, "pm", "Pace must be greater than 0");
          const km = (hours * 60) / perKm;
          return {
            rows: [
              { label: "Distance", value: `${num(km, 3)} km`, primary: true },
              { label: "In miles", value: `${num(km / t.KM_PER_MILE, 3)} mi` },
              { label: "Speed", value: `${num(60 / perKm, 2)} km/h` },
            ],
            steps: [
              `Distance = time ÷ pace = ${num(hours * 60, 2)} min ÷ ${num(perKm, 4)} min/km = ${num(km, 3)} km`,
            ],
          };
        },
      },
    ],
  },
};

travelSpecs["mileage-calculator"] = single(
  "Mileage Calculator",
  [
    {
      id: "start",
      label: "Odometer at last full tank",
      suffix: "km",
      min: 0,
      placeholder: "12500",
    },
    {
      id: "end",
      label: "Odometer now",
      suffix: "km",
      min: 0,
      placeholder: "12950",
    },
    positive("litres", "Fuel to refill the tank", {
      suffix: "L",
      hint: "Fill the tank to full both times (tank-to-tank method).",
    }),
    {
      id: "price",
      label: "Fuel price (optional)",
      prefix: "₹",
      suffix: "per L",
      min: 0,
      optional: true,
    },
  ],
  (n) => {
    ensure(
      n.end > n.start,
      "end",
      "The current reading must be higher than the earlier one",
    );
    const distance = n.end - n.start;
    const e = t.efficiency(distance, n.litres);
    return {
      rows: [
        {
          label: "Mileage",
          value: `${num(e.kmPerLitre, 2)} km/L`,
          primary: true,
        },
        { label: "Distance driven", value: `${num(distance)} km` },
        { label: "Consumption", value: `${num(e.litresPer100km, 2)} L/100 km` },
        ...(n.price !== undefined
          ? [
              {
                label: "Running cost per km",
                value: formatINR(n.price / e.kmPerLitre, 2),
              },
            ]
          : []),
      ],
      steps: [
        `Distance = ${num(n.end)} − ${num(n.start)} = ${num(distance)} km`,
        `Mileage = ${num(distance)} km ÷ ${num(n.litres)} L = ${num(e.kmPerLitre, 2)} km/L`,
      ],
    };
  },
  { start: "12500", end: "12950", litres: "30", price: "103" },
);
