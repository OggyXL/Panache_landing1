import { num } from "../formula/format";
import type {
  FormulaMode,
  FormulaResult,
  FormulaSpec,
  InputSpec,
  NumberInput,
} from "../formula/types";
import { ensure, single } from "../formula/types";
import * as g from "./logic";

const len = (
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
const coord = (id: string, label: string): NumberInput => ({
  id,
  label,
  placeholder: "0",
});
const angle = (id: string, label: string): NumberInput => ({
  id,
  label,
  suffix: "°",
  min: 0,
  max: 180,
  exclusiveMin: true,
});

const row = (label: string, value: number, unit = "", primary = false) => ({
  label,
  value: `${num(value)}${unit ? ` ${unit}` : ""}`,
  primary,
});

// ---- Shapes shared by the area / perimeter / volume / surface calculators ----

interface ShapeMode {
  id: string;
  label: string;
  inputs: InputSpec[];
  example: Record<string, string>;
  area?: (n: Record<string, number>) => FormulaResult;
  perimeter?: (n: Record<string, number>) => FormulaResult;
}

const planeShapes: ShapeMode[] = [
  {
    id: "rectangle",
    label: "Rectangle",
    inputs: [len("length", "Length"), len("width", "Width")],
    example: { length: "8", width: "5" },
    area: ({ length, width }) => ({
      rows: [row("Area", length * width, "units²", true)],
      steps: [
        `Area = length × width = ${num(length)} × ${num(width)} = ${num(length * width)}`,
      ],
    }),
    perimeter: ({ length, width }) => ({
      rows: [row("Perimeter", 2 * (length + width), "units", true)],
      steps: [
        `P = 2 × (length + width) = 2 × (${num(length)} + ${num(width)}) = ${num(2 * (length + width))}`,
      ],
    }),
  },
  {
    id: "square",
    label: "Square",
    inputs: [len("side", "Side")],
    example: { side: "4" },
    area: ({ side }) => ({
      rows: [row("Area", side * side, "units²", true)],
      steps: [`Area = side² = ${num(side)}² = ${num(side * side)}`],
    }),
    perimeter: ({ side }) => ({
      rows: [row("Perimeter", 4 * side, "units", true)],
      steps: [`P = 4 × side = ${num(4 * side)}`],
    }),
  },
  {
    id: "circle",
    label: "Circle",
    inputs: [len("radius", "Radius")],
    example: { radius: "3" },
    area: ({ radius }) => ({
      rows: [row("Area", Math.PI * radius ** 2, "units²", true)],
      steps: [
        `Area = π × r² = π × ${num(radius)}² = ${num(Math.PI * radius ** 2)}`,
      ],
    }),
    perimeter: ({ radius }) => ({
      rows: [row("Circumference", 2 * Math.PI * radius, "units", true)],
      steps: [`C = 2 × π × r = ${num(2 * Math.PI * radius)}`],
    }),
  },
  {
    id: "triangle-bh",
    label: "Triangle (base and height)",
    inputs: [len("base", "Base"), len("height", "Height")],
    example: { base: "10", height: "6" },
    area: ({ base, height }) => ({
      rows: [row("Area", g.triangleBaseHeight(base, height), "units²", true)],
      steps: [
        `Area = ½ × base × height = ½ × ${num(base)} × ${num(height)} = ${num(g.triangleBaseHeight(base, height))}`,
      ],
    }),
  },
  {
    id: "triangle-sss",
    label: "Triangle (three sides)",
    inputs: [len("a", "Side a"), len("b", "Side b"), len("c", "Side c")],
    example: { a: "3", b: "4", c: "5" },
    area: ({ a, b, c }) => {
      const t = g.triangleSSS(a, b, c);
      const s = (a + b + c) / 2;
      return {
        rows: [row("Area", t.area, "units²", true)],
        steps: [
          `s = (a + b + c) ÷ 2 = ${num(s)}`,
          `Area = √(s(s − a)(s − b)(s − c)) = ${num(t.area)} (Heron's formula)`,
        ],
      };
    },
    perimeter: ({ a, b, c }) => {
      const t = g.triangleSSS(a, b, c);
      return {
        rows: [row("Perimeter", t.perimeter, "units", true)],
        steps: [`P = a + b + c = ${num(t.perimeter)}`],
      };
    },
  },
  {
    id: "trapezoid",
    label: "Trapezoid",
    inputs: [
      len("a", "Parallel side a"),
      len("b", "Parallel side b"),
      len("height", "Height"),
    ],
    example: { a: "6", b: "10", height: "4" },
    area: ({ a, b, height }) => ({
      rows: [row("Area", g.trapezoid(a, b, height).area, "units²", true)],
      steps: [
        `Area = (a + b) ÷ 2 × h = (${num(a)} + ${num(b)}) ÷ 2 × ${num(height)} = ${num(g.trapezoid(a, b, height).area)}`,
      ],
    }),
  },
  {
    id: "parallelogram",
    label: "Parallelogram",
    inputs: [
      len("base", "Base"),
      len("height", "Height"),
      len("side", "Slanted side", { optional: true }),
    ],
    example: { base: "8", height: "5", side: "6" },
    area: ({ base, height }) => ({
      rows: [row("Area", base * height, "units²", true)],
      steps: [`Area = base × height = ${num(base * height)}`],
    }),
    perimeter: ({ base, side }) => {
      ensure(
        side !== undefined,
        "side",
        "Enter the slanted side to find the perimeter",
      );
      return {
        rows: [row("Perimeter", 2 * (base + side), "units", true)],
        steps: [`P = 2 × (base + side) = ${num(2 * (base + side))}`],
      };
    },
  },
  {
    id: "ellipse",
    label: "Ellipse",
    inputs: [len("a", "Semi-major axis a"), len("b", "Semi-minor axis b")],
    example: { a: "5", b: "3" },
    area: ({ a, b }) => ({
      rows: [row("Area", g.ellipse(a, b).area, "units²", true)],
      steps: [`Area = π × a × b = ${num(g.ellipse(a, b).area)}`],
    }),
    perimeter: ({ a, b }) => ({
      rows: [
        row("Perimeter (approx.)", g.ellipse(a, b).perimeter, "units", true),
      ],
      steps: [
        "Ramanujan's approximation: P ≈ π(a + b)(1 + 3h ÷ (10 + √(4 − 3h))), h = (a − b)² ÷ (a + b)²",
        `P ≈ ${num(g.ellipse(a, b).perimeter)}`,
      ],
    }),
  },
  {
    id: "sector",
    label: "Circular sector",
    inputs: [
      len("radius", "Radius"),
      { ...angle("angle", "Central angle"), max: 360 },
    ],
    example: { radius: "4", angle: "60" },
    area: ({ radius, angle: a }) => ({
      rows: [
        row("Area", g.sector(radius, a).area, "units²", true),
        row("Arc length", g.sector(radius, a).arc, "units"),
      ],
      steps: [`Area = (θ ÷ 360) × π × r² = ${num(g.sector(radius, a).area)}`],
    }),
    perimeter: ({ radius, angle: a }) => ({
      rows: [
        row("Perimeter", g.sector(radius, a).perimeter, "units", true),
        row("Arc length", g.sector(radius, a).arc, "units"),
      ],
      steps: [
        `Arc = (θ ÷ 360) × 2πr = ${num(g.sector(radius, a).arc)}`,
        `P = arc + 2r = ${num(g.sector(radius, a).perimeter)}`,
      ],
    }),
  },
  {
    id: "polygon",
    label: "Regular polygon",
    inputs: [
      {
        ...len("n", "Number of sides"),
        integer: true,
        min: 3,
        exclusiveMin: false,
        max: 1000,
      },
      len("side", "Side length"),
    ],
    example: { n: "6", side: "2" },
    area: ({ n, side }) => {
      const p = g.regularPolygon(n, side);
      return {
        rows: [row("Area", p.area, "units²", true)],
        steps: [
          `Apothem = s ÷ (2 tan(180° ÷ n)) = ${num(p.apothem)}`,
          `Area = ½ × perimeter × apothem = ${num(p.area)}`,
        ],
      };
    },
    perimeter: ({ n, side }) => ({
      rows: [row("Perimeter", n * side, "units", true)],
      steps: [`P = n × side = ${n} × ${num(side)} = ${num(n * side)}`],
    }),
  },
];

function shapeSpec(title: string, kind: "area" | "perimeter"): FormulaSpec {
  return {
    title,
    modeLegend: "Shape",
    modes: planeShapes
      .filter((s) => s[kind])
      .map((s) => ({
        id: s.id,
        label: s.label,
        inputs: s.inputs,
        example: s.example,
        compute: (n) => s[kind]!(n),
      })),
  };
}

interface SolidMode {
  id: string;
  label: string;
  inputs: InputSpec[];
  example: Record<string, string>;
  calc: (n: Record<string, number>) => {
    volume: number;
    surface: number;
    volumeStep: string;
    surfaceStep: string;
  };
}

const solids: SolidMode[] = [
  {
    id: "cube",
    label: "Cube",
    inputs: [len("a", "Edge length")],
    example: { a: "3" },
    calc: ({ a }) => ({
      ...g.cube(a),
      volumeStep: `V = a³ = ${num(a)}³`,
      surfaceStep: `SA = 6a²`,
    }),
  },
  {
    id: "cuboid",
    label: "Cuboid (box)",
    inputs: [len("l", "Length"), len("w", "Width"), len("h", "Height")],
    example: { l: "4", w: "3", h: "2" },
    calc: ({ l, w, h }) => ({
      ...g.cuboid(l, w, h),
      volumeStep: "V = l × w × h",
      surfaceStep: "SA = 2(lw + wh + lh)",
    }),
  },
  {
    id: "cylinder",
    label: "Cylinder",
    inputs: [len("r", "Radius"), len("h", "Height")],
    example: { r: "2", h: "5" },
    calc: ({ r, h }) => ({
      ...g.cylinder(r, h),
      volumeStep: "V = π r² h",
      surfaceStep: "SA = 2πr(r + h)",
    }),
  },
  {
    id: "cone",
    label: "Cone",
    inputs: [len("r", "Radius"), len("h", "Height")],
    example: { r: "3", h: "4" },
    calc: ({ r, h }) => ({
      ...g.cone(r, h),
      volumeStep: "V = ⅓ π r² h",
      surfaceStep: "SA = πr(r + l), l = √(r² + h²)",
    }),
  },
  {
    id: "sphere",
    label: "Sphere",
    inputs: [len("r", "Radius")],
    example: { r: "3" },
    calc: ({ r }) => ({
      ...g.sphere(r),
      volumeStep: "V = ⁴⁄₃ π r³",
      surfaceStep: "SA = 4πr²",
    }),
  },
  {
    id: "hemisphere",
    label: "Hemisphere",
    inputs: [len("r", "Radius")],
    example: { r: "3" },
    calc: ({ r }) => ({
      ...g.hemisphere(r),
      volumeStep: "V = ⅔ π r³",
      surfaceStep: "SA = 3πr² (curved surface + flat base)",
    }),
  },
  {
    id: "pyramid",
    label: "Square pyramid",
    inputs: [len("s", "Base side"), len("h", "Height")],
    example: { s: "6", h: "4" },
    calc: ({ s, h }) => ({
      ...g.squarePyramid(s, h),
      volumeStep: "V = ⅓ × s² × h",
      surfaceStep: "SA = s² + 2 × s × slant height",
    }),
  },
  {
    id: "prism",
    label: "Triangular prism",
    inputs: [
      len("a", "Triangle side a"),
      len("b", "Triangle side b"),
      len("c", "Triangle side c"),
      len("l", "Prism length"),
    ],
    example: { a: "3", b: "4", c: "5", l: "10" },
    calc: ({ a, b, c, l }) => ({
      ...g.triangularPrism(a, b, c, l),
      volumeStep: "V = base area × length",
      surfaceStep: "SA = 2 × base area + base perimeter × length",
    }),
  },
];

function solidSpec(title: string, kind: "volume" | "surface"): FormulaSpec {
  return {
    title,
    modeLegend: "Shape",
    modes: solids.map<FormulaMode>((s) => ({
      id: s.id,
      label: s.label,
      inputs: s.inputs,
      example: s.example,
      compute: (n) => {
        const r = s.calc(n);
        return kind === "volume"
          ? {
              rows: [
                row("Volume", r.volume, "units³", true),
                row("Surface area", r.surface, "units²"),
              ],
              steps: [r.volumeStep, `V = ${num(r.volume)}`],
            }
          : {
              rows: [
                row("Surface area", r.surface, "units²", true),
                row("Volume", r.volume, "units³"),
              ],
              steps: [r.surfaceStep, `SA = ${num(r.surface)}`],
            };
      },
    })),
  };
}

// ---- Individual calculators ---------------------------------------------

const circle: FormulaSpec = {
  title: "Circle Calculator",
  modeLegend: "I know the",
  modes: (["radius", "diameter", "circumference", "area"] as const).map(
    (given) => ({
      id: given,
      label: given[0].toUpperCase() + given.slice(1),
      inputs: [len("value", given[0].toUpperCase() + given.slice(1))],
      example: { value: "5" },
      compute: ({ value }) => {
        const c = g.circleFrom(given, value);
        return {
          rows: [
            row("Radius", c.radius, "units", given !== "radius"),
            row("Diameter", c.diameter, "units"),
            row("Circumference", c.circumference, "units"),
            row("Area", c.area, "units²", given === "radius"),
          ],
          steps: ["d = 2r", "C = 2πr", "A = πr²", `r = ${num(c.radius)}`],
        };
      },
    }),
  ),
};

function triangleResult(
  t: ReturnType<typeof g.triangleSSS>,
  steps: string[],
): FormulaResult {
  return {
    rows: [
      row("Area", t.area, "units²", true),
      row("Perimeter", t.perimeter, "units"),
      { label: "Sides", value: `${num(t.a)}, ${num(t.b)}, ${num(t.c)}` },
      {
        label: "Angles",
        value: t.angles.map((a) => `${num(a, 2)}°`).join(", "),
      },
      { label: "Type", value: t.type },
    ],
    steps,
  };
}

const triangle: FormulaSpec = {
  title: "Triangle Calculator",
  modeLegend: "I know",
  modes: [
    {
      id: "sss",
      label: "Three sides",
      inputs: [len("a", "Side a"), len("b", "Side b"), len("c", "Side c")],
      example: { a: "5", b: "6", c: "7" },
      compute: ({ a, b, c }) =>
        triangleResult(g.triangleSSS(a, b, c), [
          "Area by Heron's formula",
          "Angles by the law of cosines: cos A = (b² + c² − a²) ÷ 2bc",
        ]),
    },
    {
      id: "sas",
      label: "Two sides + angle",
      inputs: [
        len("a", "Side a"),
        len("b", "Side b"),
        angle("C", "Angle between them"),
      ],
      example: { a: "5", b: "7", C: "60" },
      compute: ({ a, b, C }) => {
        const t = g.triangleSAS(a, b, C);
        return triangleResult(t, [
          `c = √(a² + b² − 2ab cos C) = ${num(t.c)}`,
          `Area = ½ab sin C = ${num(t.area)}`,
        ]);
      },
    },
    {
      id: "bh",
      label: "Base + height",
      inputs: [len("base", "Base"), len("height", "Height")],
      example: { base: "10", height: "6" },
      compute: ({ base, height }) => ({
        rows: [row("Area", g.triangleBaseHeight(base, height), "units²", true)],
        steps: [
          `Area = ½ × ${num(base)} × ${num(height)} = ${num(g.triangleBaseHeight(base, height))}`,
        ],
      }),
    },
  ],
};

const squareSpec: FormulaSpec = {
  title: "Square Area Calculator",
  modeLegend: "I know the",
  modes: (["side", "area", "perimeter", "diagonal"] as const).map((given) => ({
    id: given,
    label: given[0].toUpperCase() + given.slice(1),
    inputs: [len("value", given[0].toUpperCase() + given.slice(1))],
    example: { value: "4" },
    compute: ({ value }) => {
      const s = g.squareFrom(given, value);
      return {
        rows: [
          row("Area", s.area, "units²", given !== "area"),
          row("Side", s.side, "units", given === "area"),
          row("Perimeter", s.perimeter, "units"),
          row("Diagonal", s.diagonal, "units"),
        ],
        steps: ["A = s²", "P = 4s", "d = s√2", `s = ${num(s.side)}`],
      };
    },
  })),
};

const fmtPoint = (...p: number[]) => `(${p.map((x) => num(x)).join(", ")})`;

export const geometrySpecs: Record<string, FormulaSpec> = {
  "area-calculator": shapeSpec("Area Calculator", "area"),
  "perimeter-calculator": shapeSpec("Perimeter Calculator", "perimeter"),
  "volume-calculator": solidSpec("Volume Calculator", "volume"),
  "surface-area-calculator": solidSpec("Surface Area Calculator", "surface"),
  "circle-calculator": circle,
  "triangle-calculator": triangle,
  "square-area-calculator": squareSpec,
  "rectangle-calculator": single(
    "Rectangle Calculator",
    [len("length", "Length"), len("width", "Width")],
    ({ length, width }) => {
      const r = g.rectangle(length, width);
      return {
        rows: [
          row("Area", r.area, "units²", true),
          row("Perimeter", r.perimeter, "units"),
          row("Diagonal", r.diagonal, "units"),
        ],
        steps: [
          `Area = ${num(length)} × ${num(width)} = ${num(r.area)}`,
          `P = 2 × (${num(length)} + ${num(width)}) = ${num(r.perimeter)}`,
          `d = √(l² + w²) = ${num(r.diagonal)}`,
        ],
      };
    },
    { length: "8", width: "5" },
  ),
  "trapezoid-calculator": single(
    "Trapezoid Calculator",
    [
      len("a", "Parallel side a"),
      len("b", "Parallel side b"),
      len("height", "Height"),
      len("c", "Leg c", { optional: true }),
      len("d", "Leg d", { optional: true }),
    ],
    ({ a, b, height, c, d }) => {
      const legs =
        c !== undefined && d !== undefined
          ? ([c, d] as [number, number])
          : undefined;
      const t = g.trapezoid(a, b, height, legs);
      return {
        rows: [
          row("Area", t.area, "units²", true),
          row("Median (midsegment)", t.median, "units"),
          ...(t.perimeter !== undefined
            ? [row("Perimeter", t.perimeter, "units")]
            : []),
        ],
        steps: [
          `Area = (a + b) ÷ 2 × h = (${num(a)} + ${num(b)}) ÷ 2 × ${num(height)} = ${num(t.area)}`,
          ...(legs ? [`P = a + b + c + d = ${num(t.perimeter!)}`] : []),
        ],
        note: legs ? undefined : "Enter both legs to also get the perimeter.",
      };
    },
    { a: "6", b: "10", height: "4", c: "5", d: "5" },
  ),
  "polygon-calculator": single(
    "Polygon Calculator",
    [
      {
        ...len("n", "Number of sides"),
        integer: true,
        min: 3,
        exclusiveMin: false,
        max: 1000,
      },
      len("side", "Side length"),
    ],
    ({ n, side }) => {
      const p = g.regularPolygon(n, side);
      return {
        rows: [
          row("Area", p.area, "units²", true),
          row("Perimeter", p.perimeter, "units"),
          row("Interior angle", p.interiorAngle, "°"),
          row("Exterior angle", p.exteriorAngle, "°"),
          row("Apothem", p.apothem, "units"),
          row("Circumradius", p.circumradius, "units"),
          row("Sum of interior angles", p.angleSum, "°"),
          row("Diagonals", p.diagonals),
        ],
        steps: [
          `Apothem a = s ÷ (2 tan(180° ÷ ${n})) = ${num(p.apothem)}`,
          `Area = ½ × P × a = ${num(p.area)}`,
          `Interior angle = (n − 2) × 180° ÷ n = ${num(p.interiorAngle)}°`,
        ],
      };
    },
    { n: "6", side: "2" },
  ),
  "cylinder-calculator": single(
    "Cylinder Calculator",
    [len("r", "Radius"), len("h", "Height")],
    ({ r, h }) => {
      const c = g.cylinder(r, h);
      return {
        rows: [
          row("Volume", c.volume, "units³", true),
          row("Total surface area", c.surface, "units²"),
          row("Curved surface area", c.lateral, "units²"),
          row("Base area", c.base, "units²"),
        ],
        steps: [
          `V = πr²h = π × ${num(r)}² × ${num(h)} = ${num(c.volume)}`,
          `CSA = 2πrh = ${num(c.lateral)}`,
          `TSA = 2πr(r + h) = ${num(c.surface)}`,
        ],
      };
    },
    { r: "2", h: "5" },
  ),
  "cone-calculator": single(
    "Cone Calculator",
    [len("r", "Radius"), len("h", "Height")],
    ({ r, h }) => {
      const c = g.cone(r, h);
      return {
        rows: [
          row("Volume", c.volume, "units³", true),
          row("Slant height", c.slant, "units"),
          row("Total surface area", c.surface, "units²"),
          row("Curved surface area", c.lateral, "units²"),
        ],
        steps: [
          `l = √(r² + h²) = ${num(c.slant)}`,
          `V = ⅓πr²h = ${num(c.volume)}`,
          `CSA = πrl = ${num(c.lateral)}`,
          `TSA = πr(r + l) = ${num(c.surface)}`,
        ],
      };
    },
    { r: "3", h: "4" },
  ),
  "sphere-calculator": {
    title: "Sphere Calculator",
    modeLegend: "I know the",
    modes: (["radius", "volume", "surface"] as const).map((given) => ({
      id: given,
      label:
        given === "surface"
          ? "Surface area"
          : given[0].toUpperCase() + given.slice(1),
      inputs: [
        len(
          "value",
          given === "surface"
            ? "Surface area"
            : given[0].toUpperCase() + given.slice(1),
        ),
      ],
      example: { value: "3" },
      compute: ({ value }) => {
        const r =
          given === "radius"
            ? value
            : given === "volume"
              ? g.sphereRadiusFromVolume(value)
              : g.sphereRadiusFromSurface(value);
        const s = g.sphere(r);
        return {
          rows: [
            row("Volume", s.volume, "units³", given !== "volume"),
            row("Radius", r, "units", given === "volume"),
            row("Surface area", s.surface, "units²"),
            row("Diameter", s.diameter, "units"),
            row("Circumference", s.circumference, "units"),
          ],
          steps: ["V = ⁴⁄₃πr³", "SA = 4πr²", `r = ${num(r)}`],
        };
      },
    })),
  },
  "pythagorean-theorem-calculator": {
    title: "Pythagorean Theorem Calculator",
    modeLegend: "Find",
    modes: [
      {
        id: "hyp",
        label: "Hypotenuse (c)",
        inputs: [len("a", "Leg a"), len("b", "Leg b")],
        example: { a: "3", b: "4" },
        compute: ({ a, b }) => {
          const c = g.pythagorasHypotenuse(a, b);
          return {
            rows: [
              row("Hypotenuse c", c, "units", true),
              row("Area", (a * b) / 2, "units²"),
              row("Perimeter", a + b + c, "units"),
            ],
            steps: [
              `c = √(a² + b²) = √(${num(a * a)} + ${num(b * b)}) = ${num(c)}`,
            ],
          };
        },
      },
      {
        id: "leg",
        label: "Missing leg",
        inputs: [len("c", "Hypotenuse c"), len("a", "Known leg")],
        example: { c: "13", a: "5" },
        compute: ({ c, a }) => {
          ensure(
            c > a,
            "c",
            "The hypotenuse must be longer than the known leg",
          );
          const b = g.pythagorasLeg(c, a);
          return {
            rows: [
              row("Missing leg", b, "units", true),
              row("Area", (a * b) / 2, "units²"),
              row("Perimeter", a + b + c, "units"),
            ],
            steps: [
              `b = √(c² − a²) = √(${num(c * c)} − ${num(a * a)}) = ${num(b)}`,
            ],
          };
        },
      },
    ],
  },
  "slope-calculator": single(
    "Slope Calculator",
    [
      coord("x1", "x₁"),
      coord("y1", "y₁"),
      coord("x2", "x₂"),
      coord("y2", "y₂"),
    ],
    ({ x1, y1, x2, y2 }) => {
      const s = g.slope(x1, y1, x2, y2);
      if (s.vertical)
        return {
          rows: [
            {
              label: "Slope",
              value: "Undefined (vertical line)",
              primary: true,
            },
            { label: "Equation", value: `x = ${num(s.x)}` },
            row("Distance", s.distance, "units"),
          ],
          steps: [
            "x₂ − x₁ = 0, so the line is vertical and its slope is undefined",
          ],
        };
      const b = s.intercept;
      const eq = `y = ${num(s.slope)}x ${b < 0 ? "−" : "+"} ${num(Math.abs(b))}`;
      return {
        rows: [
          row("Slope (m)", s.slope, "", true),
          { label: "Equation", value: eq },
          row("Angle of inclination", s.angle, "°"),
          row("Distance between points", s.distance, "units"),
          row("Y-intercept", b),
        ],
        steps: [
          `m = (y₂ − y₁) ÷ (x₂ − x₁) = ${num(s.rise)} ÷ ${num(s.run)} = ${num(s.slope)}`,
          `b = y₁ − m × x₁ = ${num(b)}`,
          `θ = tan⁻¹(m) = ${num(s.angle, 2)}°`,
        ],
      };
    },
    { x1: "1", y1: "2", x2: "3", y2: "6" },
  ),
  "coordinate-distance-calculator": {
    title: "Coordinate Distance Calculator",
    modeLegend: "Points in",
    modes: [
      {
        id: "2d",
        label: "2D (x, y)",
        inputs: [
          coord("x1", "x₁"),
          coord("y1", "y₁"),
          coord("x2", "x₂"),
          coord("y2", "y₂"),
        ],
        example: { x1: "0", y1: "0", x2: "3", y2: "4" },
        compute: ({ x1, y1, x2, y2 }) => {
          const d = g.distance2D(x1, y1, x2, y2);
          return {
            rows: [
              row("Distance", d.distance, "units", true),
              { label: "Midpoint", value: fmtPoint(...d.midpoint) },
            ],
            steps: [
              `d = √((x₂ − x₁)² + (y₂ − y₁)²) = √(${num((x2 - x1) ** 2)} + ${num((y2 - y1) ** 2)}) = ${num(d.distance)}`,
            ],
          };
        },
      },
      {
        id: "3d",
        label: "3D (x, y, z)",
        inputs: [
          coord("x1", "x₁"),
          coord("y1", "y₁"),
          coord("z1", "z₁"),
          coord("x2", "x₂"),
          coord("y2", "y₂"),
          coord("z2", "z₂"),
        ],
        example: { x1: "0", y1: "0", z1: "0", x2: "1", y2: "2", z2: "2" },
        compute: ({ x1, y1, z1, x2, y2, z2 }) => {
          const d = g.distance3D([x1, y1, z1], [x2, y2, z2]);
          return {
            rows: [
              row("Distance", d.distance, "units", true),
              { label: "Midpoint", value: fmtPoint(...d.midpoint) },
            ],
            steps: [
              `d = √((x₂ − x₁)² + (y₂ − y₁)² + (z₂ − z₁)²) = ${num(d.distance)}`,
            ],
          };
        },
      },
    ],
  },
};
