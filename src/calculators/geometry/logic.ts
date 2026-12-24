/** Plane and solid geometry. All inputs share one (arbitrary) length unit. */

const { PI, sqrt, sin, cos, tan, atan, atan2, hypot } = Math;
const DEG = PI / 180;

export const toRadians = (deg: number) => deg * DEG;
export const toDegrees = (rad: number) => rad / DEG;

// ---- Plane shapes -------------------------------------------------------

export function circleFrom(
  given: "radius" | "diameter" | "circumference" | "area",
  value: number,
) {
  const r =
    given === "radius"
      ? value
      : given === "diameter"
        ? value / 2
        : given === "circumference"
          ? value / (2 * PI)
          : sqrt(value / PI);
  return {
    radius: r,
    diameter: 2 * r,
    circumference: 2 * PI * r,
    area: PI * r * r,
  };
}

export const rectangle = (l: number, w: number) => ({
  area: l * w,
  perimeter: 2 * (l + w),
  diagonal: hypot(l, w),
});

export function squareFrom(
  given: "side" | "area" | "diagonal" | "perimeter",
  value: number,
) {
  const s =
    given === "side"
      ? value
      : given === "area"
        ? sqrt(value)
        : given === "diagonal"
          ? value / Math.SQRT2
          : value / 4;
  return { side: s, area: s * s, perimeter: 4 * s, diagonal: s * Math.SQRT2 };
}

export function isValidTriangle(a: number, b: number, c: number) {
  // Relative tolerance so degenerate (flat) triangles are rejected.
  const eps = 1e-12 * (a + b + c);
  return a + b > c + eps && a + c > b + eps && b + c > a + eps;
}

/** Triangle from three sides (Heron's formula + law of cosines). */
export function triangleSSS(a: number, b: number, c: number) {
  if (!isValidTriangle(a, b, c))
    throw new Error(
      "These sides cannot form a triangle: each side must be shorter than the other two combined",
    );
  const s = (a + b + c) / 2;
  const area = sqrt(s * (s - a) * (s - b) * (s - c));
  const A = toDegrees(Math.acos(clamp((b * b + c * c - a * a) / (2 * b * c))));
  const B = toDegrees(Math.acos(clamp((a * a + c * c - b * b) / (2 * a * c))));
  const C = 180 - A - B;
  return {
    a,
    b,
    c,
    area,
    perimeter: a + b + c,
    angles: [A, B, C] as const,
    type: triangleType(a, b, c, [A, B, C]),
  };
}

/** Triangle from two sides and the included angle (degrees). */
export function triangleSAS(a: number, b: number, angleC: number) {
  if (!(angleC > 0 && angleC < 180))
    throw new Error("The angle must be between 0° and 180°");
  const c = sqrt(a * a + b * b - 2 * a * b * cos(toRadians(angleC)));
  return triangleSSS(a, b, c);
}

export const triangleBaseHeight = (base: number, height: number) =>
  base * height * 0.5;

function clamp(x: number) {
  return Math.min(1, Math.max(-1, x));
}

export function triangleType(
  a: number,
  b: number,
  c: number,
  angles: readonly number[],
) {
  const near = (x: number, y: number) =>
    Math.abs(x - y) < 1e-9 * Math.max(x, y, 1);
  const sides =
    near(a, b) && near(b, c)
      ? "Equilateral"
      : near(a, b) || near(b, c) || near(a, c)
        ? "Isosceles"
        : "Scalene";
  const largest = Math.max(...angles);
  const angle =
    Math.abs(largest - 90) < 1e-7 ? "right" : largest > 90 ? "obtuse" : "acute";
  return `${sides}, ${angle}`;
}

export function trapezoid(
  a: number,
  b: number,
  h: number,
  legs?: [number, number],
) {
  return {
    area: ((a + b) / 2) * h,
    median: (a + b) / 2,
    perimeter: legs ? a + b + legs[0] + legs[1] : undefined,
  };
}

export const parallelogram = (base: number, height: number, side?: number) => ({
  area: base * height,
  perimeter: side !== undefined ? 2 * (base + side) : undefined,
});

/** Ellipse; perimeter uses Ramanujan's second approximation. */
export function ellipse(a: number, b: number) {
  const h = (a - b) ** 2 / (a + b) ** 2;
  return {
    area: PI * a * b,
    perimeter: PI * (a + b) * (1 + (3 * h) / (10 + sqrt(4 - 3 * h))),
  };
}

export function sector(r: number, angleDeg: number) {
  const arc = r * toRadians(angleDeg);
  return {
    area: 0.5 * r * r * toRadians(angleDeg),
    arc,
    perimeter: arc + 2 * r,
  };
}

export function regularPolygon(n: number, side: number) {
  if (!Number.isInteger(n) || n < 3)
    throw new Error("A polygon needs at least 3 sides");
  const apothem = side / (2 * tan(PI / n));
  const perimeter = n * side;
  return {
    area: (perimeter * apothem) / 2,
    perimeter,
    apothem,
    circumradius: side / (2 * sin(PI / n)),
    interiorAngle: ((n - 2) * 180) / n,
    exteriorAngle: 360 / n,
    angleSum: (n - 2) * 180,
    diagonals: (n * (n - 3)) / 2,
  };
}

// ---- Solids ---------------------------------------------------------------

export const cube = (a: number) => ({
  volume: a ** 3,
  surface: 6 * a * a,
  diagonal: a * sqrt(3),
});

export const cuboid = (l: number, w: number, h: number) => ({
  volume: l * w * h,
  surface: 2 * (l * w + w * h + l * h),
  diagonal: sqrt(l * l + w * w + h * h),
});

export const cylinder = (r: number, h: number) => ({
  volume: PI * r * r * h,
  lateral: 2 * PI * r * h,
  base: PI * r * r,
  surface: 2 * PI * r * (r + h),
});

export function cone(r: number, h: number) {
  const slant = hypot(r, h);
  return {
    volume: (PI * r * r * h) / 3,
    slant,
    lateral: PI * r * slant,
    base: PI * r * r,
    surface: PI * r * (r + slant),
  };
}

export const sphere = (r: number) => ({
  volume: (4 / 3) * PI * r ** 3,
  surface: 4 * PI * r * r,
  diameter: 2 * r,
  circumference: 2 * PI * r,
});

export const sphereRadiusFromVolume = (v: number) =>
  Math.cbrt((3 * v) / (4 * PI));
export const sphereRadiusFromSurface = (s: number) => sqrt(s / (4 * PI));

export const hemisphere = (r: number) => ({
  volume: (2 / 3) * PI * r ** 3,
  surface: 3 * PI * r * r,
});

/** Right pyramid with a square base. */
export function squarePyramid(side: number, h: number) {
  const slantHeight = hypot(side / 2, h);
  return {
    volume: (side * side * h) / 3,
    slantHeight,
    surface: side * side + 2 * side * slantHeight,
  };
}

/** Right triangular prism with an arbitrary triangle (given 3 sides) as base. */
export function triangularPrism(
  a: number,
  b: number,
  c: number,
  length: number,
) {
  const base = triangleSSS(a, b, c);
  return {
    volume: base.area * length,
    surface: 2 * base.area + base.perimeter * length,
  };
}

// ---- Coordinates ------------------------------------------------------------

export function pythagorasHypotenuse(a: number, b: number) {
  return hypot(a, b);
}

export function pythagorasLeg(hypotenuse: number, leg: number) {
  if (!(hypotenuse > leg))
    throw new Error("The hypotenuse must be longer than the other side");
  return sqrt(hypotenuse * hypotenuse - leg * leg);
}

export function slope(x1: number, y1: number, x2: number, y2: number) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  if (dx === 0 && dy === 0) throw new Error("The two points must be different");
  const distance = hypot(dx, dy);
  if (dx === 0) return { vertical: true as const, distance, angle: 90, x: x1 };
  const m = dy / dx;
  return {
    vertical: false as const,
    slope: m,
    intercept: y1 - m * x1,
    angle: toDegrees(atan(m)),
    distance,
    rise: dy,
    run: dx,
  };
}

export function distance2D(x1: number, y1: number, x2: number, y2: number) {
  return {
    distance: hypot(x2 - x1, y2 - y1),
    midpoint: [(x1 + x2) / 2, (y1 + y2) / 2] as const,
    bearing: (toDegrees(atan2(x2 - x1, y2 - y1)) + 360) % 360,
  };
}

export function distance3D(
  p: [number, number, number],
  q: [number, number, number],
) {
  return {
    distance: sqrt(
      (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 + (q[2] - p[2]) ** 2,
    ),
    midpoint: [
      (p[0] + q[0]) / 2,
      (p[1] + q[1]) / 2,
      (p[2] + q[2]) / 2,
    ] as const,
  };
}
