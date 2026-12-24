import { formatINR } from "@/lib/money";
import { num } from "../formula/format";
import type {
  FormulaMode,
  FormulaResult,
  FormulaSpec,
  InputSpec,
  NumberInput,
} from "../formula/types";
import { ensure, single } from "../formula/types";
import * as c from "./logic";

const pos = (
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
const unitInput: InputSpec = {
  id: "unit",
  label: "Measurements in",
  kind: "select",
  default: "m",
  options: [
    { value: "m", label: "Metres" },
    { value: "ft", label: "Feet" },
  ],
};
const wastage = (def: string): NumberInput => ({
  id: "wastage",
  label: "Wastage allowance",
  suffix: "%",
  min: 0,
  max: 50,
  default: def,
});
const mixInput: InputSpec = {
  id: "mix",
  label: "Concrete grade",
  kind: "select",
  default: "M20",
  options: Object.entries(c.CONCRETE_MIXES).map(([value, m]) => ({
    value,
    label: m.label,
  })),
};
const mortarInput: InputSpec = {
  id: "mortar",
  label: "Mortar mix (cement : sand)",
  kind: "select",
  default: "1:6",
  options: Object.entries(c.MORTAR_MIXES).map(([value, m]) => ({
    value,
    label: m.label,
  })),
};

const m3 = (v: number) => `${num(v, 3)} m³ (${num(v * c.CFT_PER_M3, 2)} cft)`;
const area = (m2: number) =>
  `${num(m2, 2)} m² (${num(m2 / c.FT ** 2, 2)} sq ft)`;

/** Shapes for a concrete pour; returns wet volume in m³. */
const pourModes: {
  id: string;
  label: string;
  inputs: InputSpec[];
  example: Record<string, string>;
  volume: (n: Record<string, number>, unit: string) => number;
}[] = [
  {
    id: "slab",
    label: "Slab / footing / beam",
    inputs: [
      pos("l", "Length"),
      pos("w", "Width"),
      pos("t", "Thickness / depth"),
      unitInput,
      { id: "qty", label: "Quantity", min: 1, integer: true, default: "1" },
    ],
    example: { l: "5", w: "4", t: "0.15", unit: "m", qty: "1" },
    volume: (n, u) =>
      c.toMetres(n.l, u) * c.toMetres(n.w, u) * c.toMetres(n.t, u) * n.qty,
  },
  {
    id: "column",
    label: "Round column / pier",
    inputs: [
      pos("d", "Diameter"),
      pos("h", "Height"),
      unitInput,
      { id: "qty", label: "Quantity", min: 1, integer: true, default: "1" },
    ],
    example: { d: "0.3", h: "3", unit: "m", qty: "4" },
    volume: (n, u) =>
      Math.PI * (c.toMetres(n.d, u) / 2) ** 2 * c.toMetres(n.h, u) * n.qty,
  },
  {
    id: "volume",
    label: "I know the volume",
    inputs: [pos("v", "Concrete volume", { suffix: "m³" })],
    example: { v: "3" },
    volume: (n) => n.v,
  },
];

function concreteResult(
  volume: number,
  mix: string,
  wastagePct: number,
  focus: "concrete" | "cement" | "sand",
): FormulaResult {
  const wet = volume * (1 + wastagePct / 100);
  const r = c.concreteMaterials(wet, c.CONCRETE_MIXES[mix].ratio);
  const [cm, sd, ag] = c.CONCRETE_MIXES[mix].ratio;
  const rows = {
    concrete: { label: "Concrete volume (with wastage)", value: m3(wet) },
    cement: {
      label: "Cement",
      value: `${num(Math.ceil(r.bags * 100) / 100, 2)} bags of 50 kg (${num(r.cementKg, 0)} kg)`,
    },
    sand: {
      label: "Sand",
      value: `${m3(r.sandM3)} ≈ ${num(r.sandTonnes, 2)} t`,
    },
    aggregate: { label: "Aggregate (20 mm)", value: m3(r.aggregateM3) },
  };
  const order = [
    focus,
    ...(["concrete", "cement", "sand", "aggregate"] as const).filter(
      (k) => k !== focus,
    ),
  ];
  return {
    rows: order.map((k, i) => ({ ...rows[k], primary: i === 0 })),
    steps: [
      `Wet volume = ${num(volume, 3)} m³ + ${wastagePct}% wastage = ${num(wet, 3)} m³`,
      `Dry volume = wet × 1.54 = ${num(r.dry, 3)} m³`,
      `Mix ${cm} : ${sd} : ${ag} has ${cm + sd + ag} parts`,
      `Cement = ${num(r.dry, 3)} × ${cm}/${cm + sd + ag} = ${num(r.cementM3, 4)} m³ × 1,440 kg/m³ = ${num(r.cementKg, 1)} kg`,
      `Sand = ${num(r.dry, 3)} × ${sd}/${cm + sd + ag} = ${num(r.sandM3, 3)} m³`,
      `Aggregate = ${num(r.dry, 3)} × ${ag}/${cm + sd + ag} = ${num(r.aggregateM3, 3)} m³`,
    ],
    note: "Nominal-mix estimate. Structural concrete (M20 and above) should follow a design mix specified by your engineer.",
  };
}

function concreteSpec(
  title: string,
  focus: "concrete" | "cement" | "sand",
): FormulaSpec {
  return {
    title,
    modeLegend: "Pour type",
    modes: pourModes.map<FormulaMode>((p) => ({
      id: p.id,
      label: p.label,
      inputs: [...p.inputs, mixInput, wastage("5")],
      example: { ...p.example, mix: "M20", wastage: "5" },
      compute: (n, ch) =>
        concreteResult(p.volume(n, ch.unit ?? "m"), ch.mix, n.wastage, focus),
    })),
  };
}

function mortarMode(focus: "cement" | "sand"): FormulaMode {
  return {
    id: "mortar",
    label: "Mortar / plaster",
    inputs: [
      pos("v", "Wet mortar volume", {
        suffix: "m³",
        hint: "Plaster: area × thickness, e.g. 100 m² × 0.012 m = 1.2 m³.",
      }),
      mortarInput,
      wastage("5"),
    ],
    example: { v: "1.2", mortar: "1:4", wastage: "5" },
    compute: ({ v, wastage: w }, { mortar }) => {
      const wet = v * (1 + w / 100);
      const r = c.concreteMaterials(
        wet,
        c.MORTAR_MIXES[mortar].ratio,
        c.MORTAR_DRY_FACTOR,
      );
      const cement = {
        label: "Cement",
        value: `${num(r.bags, 2)} bags of 50 kg (${num(r.cementKg, 0)} kg)`,
      };
      const sand = {
        label: "Sand",
        value: `${m3(r.sandM3)} ≈ ${num(r.sandTonnes, 2)} t`,
      };
      const rows =
        focus === "cement"
          ? [{ ...cement, primary: true }, sand]
          : [{ ...sand, primary: true }, cement];
      return {
        rows: [...rows, { label: "Dry mortar volume", value: m3(r.dry) }],
        steps: [
          `Dry volume = ${num(wet, 3)} m³ × 1.33 = ${num(r.dry, 3)} m³`,
          `Mix ${mortar} → cement ${num(r.cementM3, 4)} m³, sand ${num(r.sandM3, 3)} m³`,
        ],
      };
    },
  };
}

const withMortar = (
  spec: FormulaSpec,
  focus: "cement" | "sand",
): FormulaSpec => ({
  ...spec,
  modeLegend: "Work type",
  modes: [...spec.modes, mortarMode(focus)],
});

function electricalModes(
  pairs: [c.Quantity, c.Quantity][],
  focusMissing = true,
): FormulaMode[] {
  const meta: Record<
    c.Quantity,
    { label: string; unit: string; example: string }
  > = {
    V: { label: "Voltage", unit: "V", example: "12" },
    I: { label: "Current", unit: "A", example: "2" },
    R: { label: "Resistance", unit: "Ω", example: "6" },
    P: { label: "Power", unit: "W", example: "24" },
  };
  return pairs.map(([a, b]) => {
    const missing = (["V", "I", "R", "P"] as const).filter(
      (q) => q !== a && q !== b,
    );
    return {
      id: `${a}${b}`,
      label:
        focusMissing && missing.length === 1
          ? `Find ${meta[missing[0]].label.toLowerCase()}`
          : `${meta[a].label} + ${meta[b].label.toLowerCase()}`,
      inputs: [
        pos(a, meta[a].label, { suffix: meta[a].unit }),
        pos(b, meta[b].label, { suffix: meta[b].unit }),
      ],
      example: { [a]: meta[a].example, [b]: meta[b].example },
      compute: (n) => {
        const r = c.solveElectrical({ [a]: n[a], [b]: n[b] });
        const out = missing.map((q, i) => ({
          label: meta[q].label,
          value: `${num(r[q], 6)} ${meta[q].unit}`,
          primary: i === 0,
        }));
        return {
          rows: out,
          steps: [
            "V = I × R",
            "P = V × I = I² × R = V² ÷ R",
            ...missing.map((q) => `${q} = ${num(r[q], 6)} ${meta[q].unit}`),
          ],
        };
      },
    };
  });
}

export const constructionSpecs: Record<string, FormulaSpec> = {
  "concrete-calculator": concreteSpec("Concrete Calculator", "concrete"),
  "cement-calculator": withMortar(
    concreteSpec("Cement Calculator", "cement"),
    "cement",
  ),
  "sand-calculator": withMortar(
    concreteSpec("Sand Calculator", "sand"),
    "sand",
  ),
  "brick-calculator": single(
    "Brick Calculator",
    [
      pos("l", "Wall length"),
      pos("h", "Wall height"),
      unitInput,
      {
        id: "thickness",
        label: "Wall thickness",
        kind: "select",
        default: "full",
        options: [
          { value: "full", label: "Full brick (9 in / 230 mm)" },
          { value: "half", label: "Half brick (4.5 in / 115 mm)" },
        ],
      },
      {
        id: "openings",
        label: "Doors and windows area",
        suffix: "m²",
        min: 0,
        default: "0",
      },
      {
        id: "bl",
        label: "Brick length",
        suffix: "mm",
        min: 50,
        max: 500,
        default: "190",
      },
      {
        id: "bw",
        label: "Brick width",
        suffix: "mm",
        min: 30,
        max: 300,
        default: "90",
      },
      {
        id: "bh",
        label: "Brick height",
        suffix: "mm",
        min: 30,
        max: 300,
        default: "90",
      },
      {
        id: "joint",
        label: "Mortar joint",
        suffix: "mm",
        min: 0,
        max: 30,
        default: "10",
      },
      wastage("5"),
      mortarInput,
    ],
    (n, ch) => {
      const L = c.toMetres(n.l, ch.unit);
      const H = c.toMetres(n.h, ch.unit);
      ensure(
        n.openings < L * H,
        "openings",
        "Openings cannot be larger than the wall",
      );
      const effectiveH = H - n.openings / L;
      const r = c.bricks({
        lengthM: L,
        heightM: effectiveH,
        thickness: ch.thickness as "full" | "half",
        brick: [n.bl, n.bw, n.bh],
        jointMm: n.joint,
        wastagePercent: n.wastage,
      });
      const mortar = c.concreteMaterials(
        r.mortarWet,
        c.MORTAR_MIXES[ch.mortar].ratio,
        c.MORTAR_DRY_FACTOR,
      );
      return {
        rows: [
          {
            label: "Bricks needed (with wastage)",
            value: num(r.withWastage, 0),
            primary: true,
          },
          {
            label: "Bricks without wastage",
            value: num(Math.ceil(r.count), 0),
          },
          { label: "Wall volume", value: m3(r.wallVolume) },
          { label: "Mortar (wet)", value: m3(r.mortarWet) },
          {
            label: `Cement for ${ch.mortar} mortar`,
            value: `${num(mortar.bags, 2)} bags`,
          },
          { label: "Sand for mortar", value: m3(mortar.sandM3) },
        ],
        steps: [
          `Wall area = ${num(L, 3)} × ${num(H, 3)} − ${num(n.openings)} = ${num(L * effectiveH, 3)} m²`,
          `Volume = area × ${num(r.thickness, 3)} m = ${num(r.wallVolume, 3)} m³`,
          `One brick with mortar = ${n.bl + n.joint} × ${n.bw + n.joint} × ${n.bh + n.joint} mm → ${num(r.perM3, 1)} bricks per m³`,
          `Bricks = ${num(r.wallVolume, 3)} × ${num(r.perM3, 1)} = ${num(r.count, 1)}, plus ${n.wastage}% wastage`,
        ],
      };
    },
    {
      l: "10",
      h: "3",
      unit: "m",
      thickness: "full",
      openings: "2",
      bl: "190",
      bw: "90",
      bh: "90",
      joint: "10",
      wastage: "5",
      mortar: "1:6",
    },
  ),
  "tile-calculator": single(
    "Tile Calculator",
    [
      pos("l", "Room / wall length"),
      pos("w", "Room width / wall height"),
      unitInput,
      pos("tl", "Tile length", { suffix: "cm", default: "60" }),
      pos("tw", "Tile width", { suffix: "cm", default: "60" }),
      wastage("10"),
      {
        id: "box",
        label: "Tiles per box",
        min: 1,
        integer: true,
        optional: true,
      },
    ],
    (n, ch) => {
      const a = c.toMetres(n.l, ch.unit) * c.toMetres(n.w, ch.unit);
      const r = c.tiles({
        areaM2: a,
        tileLengthM: n.tl / 100,
        tileWidthM: n.tw / 100,
        wastagePercent: n.wastage,
        perBox: n.box,
      });
      return {
        rows: [
          { label: "Tiles needed", value: num(r.count, 0), primary: true },
          ...(r.boxes !== undefined
            ? [{ label: "Boxes", value: num(r.boxes, 0) }]
            : []),
          { label: "Area to tile", value: area(a) },
          {
            label: "Tiles without wastage",
            value: num(Math.ceil(r.exact - 1e-9), 0),
          },
        ],
        steps: [
          `Area = ${num(a, 3)} m²; one tile = ${num(r.tileArea, 4)} m²`,
          `Tiles = ${num(a, 3)} ÷ ${num(r.tileArea, 4)} = ${num(r.exact, 2)}`,
          `+ ${n.wastage}% for cuts and breakage, rounded up = ${r.count}`,
        ],
        note: "Use 10% wastage for straight laying and 15% or more for diagonal patterns or many cuts.",
      };
    },
    { l: "4", w: "3", unit: "m", tl: "60", tw: "60", wastage: "10", box: "4" },
  ),
  "paint-calculator": single(
    "Paint Calculator",
    [
      pos("l", "Room length"),
      pos("w", "Room width"),
      pos("h", "Wall height"),
      unitInput,
      {
        id: "doors",
        label: "Doors",
        min: 0,
        integer: true,
        default: "1",
        hint: "Each counted as about 1.9 m².",
      },
      {
        id: "windows",
        label: "Windows",
        min: 0,
        integer: true,
        default: "1",
        hint: "Each counted as about 1.5 m².",
      },
      {
        id: "ceiling",
        label: "Paint the ceiling too",
        kind: "select",
        default: "no",
        options: [
          { value: "no", label: "No" },
          { value: "yes", label: "Yes" },
        ],
      },
      {
        id: "coats",
        label: "Coats",
        min: 1,
        max: 5,
        integer: true,
        default: "2",
      },
      pos("coverage", "Coverage per coat", {
        suffix: "m²/L",
        default: "10",
        hint: "Check the paint tin; emulsions are often 9–12 m²/L.",
      }),
    ],
    (n, ch) => {
      const L = c.toMetres(n.l, ch.unit);
      const W = c.toMetres(n.w, ch.unit);
      const H = c.toMetres(n.h, ch.unit);
      const walls = 2 * (L + W) * H;
      const openings = n.doors * 1.9 + n.windows * 1.5;
      ensure(
        openings < walls,
        "doors",
        "Doors and windows cannot cover all the walls",
      );
      const r = c.paint({
        wallArea: walls,
        openings,
        ceiling: ch.ceiling === "yes" ? L * W : 0,
        coats: n.coats,
        coverage: n.coverage,
      });
      return {
        rows: [
          {
            label: "Paint needed",
            value: `${num(r.litres, 2)} litres`,
            primary: true,
          },
          { label: "Area to paint", value: area(r.area) },
          {
            label: "Suggested purchase",
            value: `${Math.ceil(r.litres)} L (round up to tin sizes)`,
          },
        ],
        steps: [
          `Walls = 2 × (${num(L, 2)} + ${num(W, 2)}) × ${num(H, 2)} = ${num(walls, 2)} m²`,
          `− openings ${num(openings, 2)} m²${ch.ceiling === "yes" ? ` + ceiling ${num(L * W, 2)} m²` : ""} = ${num(r.area, 2)} m²`,
          `Paint = ${num(r.area, 2)} × ${n.coats} coats ÷ ${num(n.coverage)} m²/L = ${num(r.litres, 2)} L`,
        ],
        note: "Primer is extra: new or patched walls usually need one coat of primer first.",
      };
    },
    {
      l: "4",
      w: "3.5",
      h: "3",
      unit: "m",
      doors: "1",
      windows: "2",
      ceiling: "yes",
      coats: "2",
      coverage: "10",
    },
  ),
  "flooring-calculator": single(
    "Flooring Calculator",
    [
      pos("l", "Room length"),
      pos("w", "Room width"),
      unitInput,
      wastage("10"),
      {
        id: "price",
        label: "Price per unit area",
        prefix: "₹",
        min: 0,
        optional: true,
        hint: "Per m² or per sq ft, matching your unit.",
      },
    ],
    (n, ch) => {
      const a = c.toMetres(n.l, ch.unit) * c.toMetres(n.w, ch.unit);
      const withW = a * (1 + n.wastage / 100);
      const inUnit = ch.unit === "ft" ? withW / c.FT ** 2 : withW;
      return {
        rows: [
          { label: "Flooring to buy", value: area(withW), primary: true },
          { label: "Floor area", value: area(a) },
          ...(n.price !== undefined
            ? [{ label: "Estimated cost", value: formatINR(inUnit * n.price) }]
            : []),
        ],
        steps: [
          `Area = ${num(n.l)} × ${num(n.w)} ${ch.unit === "ft" ? "ft" : "m"} = ${num(a, 3)} m²`,
          `+ ${n.wastage}% wastage = ${num(withW, 3)} m²`,
          ...(n.price !== undefined
            ? [
                `Cost = ${num(inUnit, 2)} ${ch.unit === "ft" ? "sq ft" : "m²"} × ₹${num(n.price)}`,
              ]
            : []),
        ],
      };
    },
    { l: "5", w: "4", unit: "m", wastage: "10", price: "900" },
  ),
  "roofing-calculator": {
    title: "Roofing Calculator",
    modeLegend: "Roof pitch as",
    modes: (["rise", "angle"] as const).map<FormulaMode>((kind) => ({
      id: kind,
      label: kind === "rise" ? "Rise per 12 (e.g. 6/12)" : "Angle in degrees",
      inputs: [
        pos("l", "Building length"),
        pos("w", "Building width"),
        unitInput,
        { id: "overhang", label: "Eave overhang", min: 0, default: "0" },
        kind === "rise"
          ? {
              id: "rise",
              label: "Rise per 12 units of run",
              min: 0,
              max: 60,
              placeholder: "6",
            }
          : {
              id: "angle",
              label: "Pitch angle",
              suffix: "°",
              min: 0,
              max: 79,
              placeholder: "26.6",
            },
        wastage("10"),
      ],
      example: (kind === "rise"
        ? {
            l: "12",
            w: "8",
            unit: "m",
            overhang: "0.5",
            rise: "6",
            wastage: "10",
          }
        : {
            l: "40",
            w: "25",
            unit: "ft",
            overhang: "1",
            angle: "30",
            wastage: "10",
          }) as Record<string, string>,
      compute: (n, ch) => {
        const angle = kind === "rise" ? c.pitchAngleFromRise(n.rise) : n.angle;
        const r = c.roofArea(
          c.toMetres(n.l, ch.unit),
          c.toMetres(n.w, ch.unit),
          c.toMetres(n.overhang, ch.unit),
          angle,
        );
        const withW = r.area * (1 + n.wastage / 100);
        const sqft = withW / c.FT ** 2;
        return {
          rows: [
            {
              label: "Roofing material (with wastage)",
              value: area(withW),
              primary: true,
            },
            { label: "Actual roof surface", value: area(r.area) },
            { label: "Roofing squares (100 sq ft)", value: num(sqft / 100, 2) },
            {
              label: "Pitch",
              value: `${num(angle, 1)}° (×${num(r.factor, 4)})`,
            },
          ],
          steps: [
            `Plan area incl. overhang = ${num(r.plan, 3)} m²`,
            `Slope factor = 1 ÷ cos(${num(angle, 2)}°) = ${num(r.factor, 4)}`,
            `Roof area = ${num(r.plan, 3)} × ${num(r.factor, 4)} = ${num(r.area, 3)} m²`,
          ],
          note: "Works for simple gable and hip roofs where every face has the same pitch.",
        };
      },
    })),
  },
  "steel-weight-calculator": {
    title: "Steel Weight Calculator",
    modeLegend: "Section",
    modes: [
      {
        id: "bar",
        label: "Round bar / TMT",
        inputs: [
          {
            id: "d",
            label: "Bar diameter",
            kind: "select",
            default: "12",
            options: [6, 8, 10, 12, 16, 20, 25, 32, 40].map((d) => ({
              value: String(d),
              label: `${d} mm`,
            })),
          },
          pos("len", "Length of each bar", { suffix: "m", default: "12" }),
          {
            id: "qty",
            label: "Number of bars",
            min: 1,
            integer: true,
            default: "1",
          },
        ],
        example: { d: "16", len: "12", qty: "10" },
        compute: (n, ch) => {
          const d = Number(ch.d);
          const perM = c.barKgPerMetre(d);
          const total = perM * n.len * n.qty;
          return {
            rows: [
              {
                label: "Total weight",
                value: `${num(total, 2)} kg`,
                primary: true,
              },
              { label: "Weight per metre", value: `${num(perM, 3)} kg/m` },
              { label: "Weight per bar", value: `${num(perM * n.len, 2)} kg` },
              { label: "Total length", value: `${num(n.len * n.qty)} m` },
            ],
            steps: [
              `kg/m = 7,850 × π × d² ÷ 4 ≈ d² ÷ 162 = ${d}² ÷ 162 ≈ ${num(perM, 3)}`,
              `Total = ${num(perM, 3)} × ${num(n.len)} m × ${n.qty} = ${num(total, 2)} kg`,
            ],
          };
        },
      },
      {
        id: "plate",
        label: "Plate / sheet",
        inputs: [
          pos("l", "Length", { suffix: "m" }),
          pos("w", "Width", { suffix: "m" }),
          pos("t", "Thickness", { suffix: "mm" }),
          { id: "qty", label: "Quantity", min: 1, integer: true, default: "1" },
        ],
        example: { l: "2", w: "1", t: "6", qty: "3" },
        compute: (n) => {
          const each = c.plateKg(n.l, n.w, n.t);
          return {
            rows: [
              {
                label: "Total weight",
                value: `${num(each * n.qty, 2)} kg`,
                primary: true,
              },
              { label: "Weight each", value: `${num(each, 2)} kg` },
            ],
            steps: [
              `Weight = L × W × t × 7,850 kg/m³ = ${num(n.l)} × ${num(n.w)} × ${num(n.t / 1000, 4)} × 7,850 = ${num(each, 2)} kg`,
            ],
          };
        },
      },
      {
        id: "tube",
        label: "Round pipe / tube",
        inputs: [
          pos("od", "Outside diameter", { suffix: "mm" }),
          pos("wall", "Wall thickness", { suffix: "mm" }),
          pos("len", "Length", { suffix: "m" }),
        ],
        example: { od: "48.3", wall: "3.2", len: "6" },
        compute: (n) => {
          ensure(
            n.wall * 2 < n.od,
            "wall",
            "Wall thickness must be less than half the outside diameter",
          );
          const perM = c.tubeKgPerMetre(n.od, n.wall);
          return {
            rows: [
              {
                label: "Total weight",
                value: `${num(perM * n.len, 2)} kg`,
                primary: true,
              },
              { label: "Weight per metre", value: `${num(perM, 3)} kg/m` },
            ],
            steps: [
              `kg/m = 7,850 × π × (OD² − ID²) ÷ 4, ID = OD − 2t = ${num(n.od - 2 * n.wall)} mm`,
            ],
          };
        },
      },
    ],
  },
  "pipe-volume-calculator": {
    title: "Pipe Volume Calculator",
    modeLegend: "I know the",
    modes: [
      {
        id: "inner",
        label: "Inner diameter",
        inputs: [
          pos("id", "Inner diameter", { suffix: "mm" }),
          pos("len", "Pipe length", { suffix: "m" }),
        ],
        example: { id: "100", len: "10" },
        compute: (n) => pipeResult(n.id, n.len),
      },
      {
        id: "outer",
        label: "Outer diameter + wall",
        inputs: [
          pos("od", "Outer diameter", { suffix: "mm" }),
          pos("wall", "Wall thickness", { suffix: "mm" }),
          pos("len", "Pipe length", { suffix: "m" }),
        ],
        example: { od: "110", wall: "5", len: "10" },
        compute: (n) => {
          ensure(
            n.wall * 2 < n.od,
            "wall",
            "Wall thickness must be less than half the outer diameter",
          );
          return pipeResult(n.od - 2 * n.wall, n.len);
        },
      },
    ],
  },
  "electrical-calculator": {
    title: "Electrical Calculator",
    modeLegend: "I know",
    modes: electricalModes(
      [
        ["V", "I"],
        ["V", "R"],
        ["I", "R"],
        ["V", "P"],
        ["I", "P"],
        ["R", "P"],
      ],
      false,
    ),
  },
  "ohms-law-calculator": {
    title: "Ohm's Law Calculator",
    modeLegend: "Find",
    modes: [
      {
        id: "V",
        label: "Voltage (V)",
        inputs: [
          pos("I", "Current", { suffix: "A" }),
          pos("R", "Resistance", { suffix: "Ω" }),
        ],
        example: { I: "2", R: "6" },
        compute: ({ I, R }) => ({
          rows: [
            { label: "Voltage", value: `${num(I * R, 6)} V`, primary: true },
            { label: "Power", value: `${num(I * I * R, 6)} W` },
          ],
          steps: [`V = I × R = ${num(I)} × ${num(R)} = ${num(I * R, 6)} V`],
        }),
      },
      {
        id: "I",
        label: "Current (I)",
        inputs: [
          pos("V", "Voltage", { suffix: "V" }),
          pos("R", "Resistance", { suffix: "Ω" }),
        ],
        example: { V: "12", R: "6" },
        compute: ({ V, R }) => ({
          rows: [
            { label: "Current", value: `${num(V / R, 6)} A`, primary: true },
            { label: "Power", value: `${num((V * V) / R, 6)} W` },
          ],
          steps: [`I = V ÷ R = ${num(V)} ÷ ${num(R)} = ${num(V / R, 6)} A`],
        }),
      },
      {
        id: "R",
        label: "Resistance (R)",
        inputs: [
          pos("V", "Voltage", { suffix: "V" }),
          pos("I", "Current", { suffix: "A" }),
        ],
        example: { V: "12", I: "2" },
        compute: ({ V, I }) => ({
          rows: [
            { label: "Resistance", value: `${num(V / I, 6)} Ω`, primary: true },
            { label: "Power", value: `${num(V * I, 6)} W` },
          ],
          steps: [`R = V ÷ I = ${num(V)} ÷ ${num(I)} = ${num(V / I, 6)} Ω`],
        }),
      },
    ],
  },
  "watt-calculator": {
    title: "Watt Calculator",
    modeLegend: "Calculate",
    modes: [
      ...electricalModes(
        [
          ["V", "I"],
          ["I", "R"],
          ["V", "R"],
        ],
        false,
      ).map((m) => ({ ...m, label: `Power from ${m.label.toLowerCase()}` })),
      {
        id: "cost",
        label: "Electricity cost",
        inputs: [
          pos("w", "Appliance power", { suffix: "W" }),
          pos("hours", "Hours used per day", { max: 24 }),
          {
            id: "qty",
            label: "Number of appliances",
            min: 1,
            integer: true,
            default: "1",
          },
          pos("rate", "Electricity rate", {
            prefix: "₹",
            suffix: "per kWh",
            default: "8",
          }),
        ],
        example: { w: "1500", hours: "8", qty: "1", rate: "7" },
        compute: (n) => {
          const day = c.energyCost(n.w * n.qty, n.hours, 1, n.rate);
          const month = c.energyCost(n.w * n.qty, n.hours, 30, n.rate);
          return {
            rows: [
              {
                label: "Cost per month (30 days)",
                value: formatINR(month.cost),
                primary: true,
              },
              {
                label: "Energy per month",
                value: `${num(month.kwh, 2)} kWh (units)`,
              },
              { label: "Cost per day", value: formatINR(day.cost, 2) },
              { label: "Cost per year", value: formatINR(day.cost * 365) },
            ],
            steps: [
              `kWh per day = ${num(n.w * n.qty)} W × ${num(n.hours)} h ÷ 1,000 = ${num(day.kwh, 3)}`,
              `Cost = kWh × ₹${num(n.rate)}`,
            ],
            note: "Indian tariffs are usually slab-based with fixed charges, so your bill may differ from a flat rate.",
          };
        },
      },
    ],
  },
  "pressure-calculator": {
    title: "Pressure Calculator",
    modeLegend: "Find",
    modes: [
      {
        id: "pressure",
        label: "Pressure",
        inputs: [
          pos("f", "Force", { suffix: "N" }),
          pos("a", "Area"),
          {
            id: "au",
            label: "Area unit",
            kind: "select",
            default: "m2",
            options: [
              { value: "m2", label: "m²" },
              { value: "cm2", label: "cm²" },
              { value: "mm2", label: "mm²" },
            ],
          },
        ],
        example: { f: "500", a: "25", au: "cm2" },
        compute: (n, ch) => {
          const aM2 =
            n.a * (ch.au === "cm2" ? 1e-4 : ch.au === "mm2" ? 1e-6 : 1);
          const pa = n.f / aM2;
          return {
            rows: [
              { label: "Pressure", value: `${num(pa, 4)} Pa`, primary: true },
              ...Object.entries(c.PRESSURE_UNITS)
                .filter(([k]) => k !== "pa")
                .map(([, u]) => ({
                  label: `In ${u.label}`,
                  value: `${num(pa / u.pa, 6)} ${u.label}`,
                })),
            ],
            steps: [
              `Area = ${num(aM2, 8)} m²`,
              `P = F ÷ A = ${num(n.f)} N ÷ ${num(aM2, 8)} m² = ${num(pa, 4)} Pa`,
            ],
          };
        },
      },
      {
        id: "force",
        label: "Force",
        inputs: [
          pos("p", "Pressure"),
          {
            id: "pu",
            label: "Pressure unit",
            kind: "select",
            default: "bar",
            options: Object.entries(c.PRESSURE_UNITS).map(([value, u]) => ({
              value,
              label: u.label,
            })),
          },
          pos("a", "Area", { suffix: "m²" }),
        ],
        example: { p: "2", pu: "bar", a: "0.01" },
        compute: (n, ch) => {
          const f = n.p * c.PRESSURE_UNITS[ch.pu].pa * n.a;
          return {
            rows: [
              { label: "Force", value: `${num(f, 4)} N`, primary: true },
              { label: "In kN", value: `${num(f / 1000, 6)} kN` },
              {
                label: "Equivalent mass (on Earth)",
                value: `${num(f / 9.80665, 3)} kg`,
              },
            ],
            steps: [
              `F = P × A = ${num(n.p * c.PRESSURE_UNITS[ch.pu].pa)} Pa × ${num(n.a)} m² = ${num(f, 4)} N`,
            ],
          };
        },
      },
      {
        id: "area",
        label: "Area",
        inputs: [
          pos("f", "Force", { suffix: "N" }),
          pos("p", "Pressure"),
          {
            id: "pu",
            label: "Pressure unit",
            kind: "select",
            default: "kpa",
            options: Object.entries(c.PRESSURE_UNITS).map(([value, u]) => ({
              value,
              label: u.label,
            })),
          },
        ],
        example: { f: "1000", p: "50", pu: "kpa" },
        compute: (n, ch) => {
          const a = n.f / (n.p * c.PRESSURE_UNITS[ch.pu].pa);
          return {
            rows: [
              { label: "Area", value: `${num(a, 6)} m²`, primary: true },
              { label: "In cm²", value: `${num(a * 1e4, 4)} cm²` },
            ],
            steps: [
              `A = F ÷ P = ${num(n.f)} ÷ ${num(n.p * c.PRESSURE_UNITS[ch.pu].pa)} = ${num(a, 6)} m²`,
            ],
          };
        },
      },
    ],
  },
};

function pipeResult(innerMm: number, lengthM: number): FormulaResult {
  const v = c.pipeVolumeM3(innerMm / 1000, lengthM);
  return {
    rows: [
      { label: "Capacity", value: `${num(v * 1000, 3)} litres`, primary: true },
      { label: "In cubic metres", value: `${num(v, 6)} m³` },
      { label: "US gallons", value: `${num((v * 1000) / 3.785411784, 3)} gal` },
      {
        label: "Per metre of pipe",
        value: `${num((v * 1000) / lengthM, 4)} L/m`,
      },
    ],
    steps: [
      `V = π × (d ÷ 2)² × L = π × (${num(innerMm / 1000, 4)} ÷ 2)² × ${num(lengthM)} = ${num(v, 6)} m³`,
      "1 m³ = 1,000 litres",
    ],
  };
}
