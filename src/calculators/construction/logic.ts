/** Construction quantities and electrical formulas (SI units internally). */

export const FT = 0.3048;
export const CFT_PER_M3 = 35.3146667;
export const STEEL_DENSITY = 7850; // kg/m³
export const CEMENT_DENSITY = 1440; // kg/m³ (loose)
export const CEMENT_BAG_KG = 50;
export const SAND_DENSITY = 1600; // kg/m³ (dry, loose, approx.)

export const toMetres = (v: number, unit: string) =>
  unit === "ft" ? v * FT : v;

/** Nominal mixes: cement : sand : aggregate. */
export const CONCRETE_MIXES: Record<
  string,
  { label: string; ratio: [number, number, number] }
> = {
  M10: { label: "M10 (1 : 3 : 6) – PCC, levelling", ratio: [1, 3, 6] },
  M15: { label: "M15 (1 : 2 : 4) – PCC, floors", ratio: [1, 2, 4] },
  M20: {
    label: "M20 (1 : 1.5 : 3) – RCC slabs, beams, columns",
    ratio: [1, 1.5, 3],
  },
  M25: { label: "M25 (1 : 1 : 2) – heavier RCC", ratio: [1, 1, 2] },
};

export const MORTAR_MIXES: Record<
  string,
  { label: string; ratio: [number, number] }
> = {
  "1:3": { label: "1 : 3 – strong mortar", ratio: [1, 3] },
  "1:4": { label: "1 : 4 – brickwork, external plaster", ratio: [1, 4] },
  "1:5": { label: "1 : 5 – general brickwork", ratio: [1, 5] },
  "1:6": { label: "1 : 6 – brickwork, internal plaster", ratio: [1, 6] },
};

/** Dry volume factors (account for voids and bulking). */
export const CONCRETE_DRY_FACTOR = 1.54;
export const MORTAR_DRY_FACTOR = 1.33;

export function concreteMaterials(
  wetVolume: number,
  ratio: readonly number[],
  dryFactor = CONCRETE_DRY_FACTOR,
) {
  if (!(wetVolume > 0)) throw new Error("Volume must be greater than 0");
  const dry = wetVolume * dryFactor;
  const parts = ratio.reduce((s, r) => s + r, 0);
  const cementM3 = (dry * ratio[0]) / parts;
  const cementKg = cementM3 * CEMENT_DENSITY;
  const sandM3 = (dry * ratio[1]) / parts;
  const aggregateM3 = ratio[2] !== undefined ? (dry * ratio[2]) / parts : 0;
  return {
    dry,
    cementM3,
    cementKg,
    bags: cementKg / CEMENT_BAG_KG,
    sandM3,
    sandTonnes: (sandM3 * SAND_DENSITY) / 1000,
    aggregateM3,
  };
}

export function bricks(opts: {
  lengthM: number;
  heightM: number;
  thickness: "half" | "full";
  brick: [number, number, number]; // mm: length, width, height
  jointMm: number;
  wastagePercent: number;
}) {
  const [l, w, h] = opts.brick.map((x) => x / 1000);
  const j = opts.jointMm / 1000;
  const t = opts.thickness === "full" ? l + j : w + j;
  const wallVolume = opts.lengthM * opts.heightM * t;
  const withMortar = (l + j) * (w + j) * (h + j);
  const count = wallVolume / withMortar;
  const mortarWet = wallVolume - count * l * w * h;
  return {
    wallVolume,
    thickness: t,
    count,
    withWastage: Math.ceil(count * (1 + opts.wastagePercent / 100)),
    mortarWet,
    perM3: 1 / withMortar,
  };
}

export function tiles(opts: {
  areaM2: number;
  tileLengthM: number;
  tileWidthM: number;
  wastagePercent: number;
  perBox?: number;
}) {
  const tileArea = opts.tileLengthM * opts.tileWidthM;
  const exact = opts.areaM2 / tileArea;
  const count = Math.ceil(exact * (1 + opts.wastagePercent / 100) - 1e-9);
  return {
    tileArea,
    exact,
    count,
    boxes: opts.perBox ? Math.ceil(count / opts.perBox) : undefined,
  };
}

export function paint(opts: {
  wallArea: number;
  openings: number;
  ceiling: number;
  coats: number;
  coverage: number;
}) {
  const area = opts.wallArea - opts.openings + opts.ceiling;
  if (area <= 0)
    throw new Error("Doors and windows cannot be larger than the wall area");
  const litres = (area * opts.coats) / opts.coverage;
  return { area, litres };
}

export const pitchAngleFromRise = (risePer12: number) =>
  (Math.atan(risePer12 / 12) * 180) / Math.PI;

export function roofArea(
  footprintL: number,
  footprintW: number,
  overhang: number,
  angleDeg: number,
) {
  if (!(angleDeg >= 0 && angleDeg < 80))
    throw new Error("Roof pitch must be between 0° and 80°");
  const plan = (footprintL + 2 * overhang) * (footprintW + 2 * overhang);
  const factor = 1 / Math.cos((angleDeg * Math.PI) / 180);
  return { plan, factor, area: plan * factor };
}

/** Steel weight per metre of a round bar: ρ × π d² / 4 (d in mm). */
export const barKgPerMetre = (dMm: number) =>
  (STEEL_DENSITY * Math.PI * (dMm / 1000) ** 2) / 4;
export const plateKg = (lM: number, wM: number, tMm: number) =>
  lM * wM * (tMm / 1000) * STEEL_DENSITY;
export function tubeKgPerMetre(odMm: number, wallMm: number) {
  if (wallMm * 2 >= odMm)
    throw new Error(
      "Wall thickness must be less than half the outside diameter",
    );
  return (
    (STEEL_DENSITY *
      Math.PI *
      ((odMm / 1000) ** 2 - ((odMm - 2 * wallMm) / 1000) ** 2)) /
    4
  );
}

export const pipeVolumeM3 = (innerDiameterM: number, lengthM: number) =>
  (Math.PI * innerDiameterM ** 2 * lengthM) / 4;

// ---- Electrical ------------------------------------------------------------

export type Quantity = "V" | "I" | "R" | "P";

/** Given any two of V, I, R, P, return all four. */
export function solveElectrical(known: Partial<Record<Quantity, number>>) {
  const { V, I, R, P } = known;
  const pos = (x: number | undefined, name: string) => {
    if (x === undefined) return;
    if (!(x > 0)) throw new Error(`${name} must be greater than 0`);
  };
  pos(V, "Voltage");
  pos(I, "Current");
  pos(R, "Resistance");
  pos(P, "Power");
  let v: number, i: number;
  if (V !== undefined && I !== undefined) [v, i] = [V, I];
  else if (V !== undefined && R !== undefined) [v, i] = [V, V / R];
  else if (V !== undefined && P !== undefined) [v, i] = [V, P / V];
  else if (I !== undefined && R !== undefined) [v, i] = [I * R, I];
  else if (I !== undefined && P !== undefined) [v, i] = [P / I, I];
  else if (R !== undefined && P !== undefined)
    [v, i] = [Math.sqrt(P * R), Math.sqrt(P / R)];
  else throw new Error("Enter any two values");
  return { V: v, I: i, R: v / i, P: v * i };
}

export function energyCost(
  watts: number,
  hoursPerDay: number,
  days: number,
  ratePerKwh: number,
) {
  const kwh = (watts * hoursPerDay * days) / 1000;
  return { kwh, cost: kwh * ratePerKwh };
}

export const PRESSURE_UNITS: Record<string, { label: string; pa: number }> = {
  pa: { label: "Pa", pa: 1 },
  kpa: { label: "kPa", pa: 1000 },
  mpa: { label: "MPa", pa: 1e6 },
  bar: { label: "bar", pa: 1e5 },
  psi: { label: "psi", pa: 6894.757293168 },
  atm: { label: "atm", pa: 101325 },
};
