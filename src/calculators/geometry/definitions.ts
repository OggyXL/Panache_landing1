import { defineAll } from "../define";

const unitsFaq: [string, string] = [
  "Which units should I use?",
  "Any length unit works, as long as every input uses the same one. Areas come out in that unit squared and volumes in that unit cubed, for example cm² and cm³.",
];

export const geometryCalculators = defineAll("geometry", [
  {
    slug: "area-calculator",
    title: "Area Calculator",
    description:
      "Area of rectangles, squares, circles, triangles, trapezoids, ellipses, sectors and polygons.",
    keywords: ["area", "shape area", "square units", "surface", "region"],
    seoTitle: "Area Calculator - Area of Any 2D Shape with Formulas",
    meta: "Find the area of a rectangle, square, circle, triangle, trapezoid, parallelogram, ellipse, sector or regular polygon, with the formula and working shown.",
    intro:
      "Choose a shape, enter its measurements and get the area with step-by-step working. Ten common 2D shapes are supported.",
    formulas: [
      ["Rectangle", "A = length × width"],
      ["Circle", "A = π r²"],
      [
        "Triangle",
        "A = ½ × base × height, or Heron's formula from three sides",
      ],
      ["Trapezoid", "A = (a + b) ÷ 2 × h"],
      ["Ellipse", "A = π a b"],
    ],
    example: {
      title: "Example: a trapezoid with parallel sides 6 and 10 and height 4",
      steps: ["A = (6 + 10) ÷ 2 × 4", "A = 8 × 4 = 32 square units"],
    },
    faq: [
      unitsFaq,
      [
        "How do I find the area of an irregular shape?",
        "Split it into rectangles and triangles, find each area and add them up. For land plots, surveyors use coordinates and the shoelace formula.",
      ],
      [
        "What is the difference between area and perimeter?",
        "Area measures the space inside a shape (square units). Perimeter measures the length of its boundary (ordinary units).",
      ],
    ],
    related: [
      "perimeter-calculator",
      "triangle-calculator",
      "circle-calculator",
      "surface-area-calculator",
      "area-converter",
    ],
  },
  {
    slug: "perimeter-calculator",
    title: "Perimeter Calculator",
    description: "Perimeter and circumference of common 2D shapes.",
    keywords: [
      "perimeter",
      "circumference",
      "boundary",
      "fencing",
      "edge length",
    ],
    seoTitle: "Perimeter Calculator - Perimeter of Common Shapes",
    meta: "Calculate the perimeter of a rectangle, square, circle, triangle, parallelogram, ellipse, sector or regular polygon, with formulas and worked steps.",
    intro:
      "The perimeter is the total length around a shape — useful for fencing, skirting, borders and trims.",
    formulas: [
      ["Rectangle", "P = 2 × (length + width)"],
      ["Circle", "C = 2 π r"],
      ["Regular polygon", "P = number of sides × side length"],
      [
        "Ellipse (Ramanujan)",
        "P ≈ π (a + b)(1 + 3h ÷ (10 + √(4 − 3h))), h = (a − b)² ÷ (a + b)²",
      ],
    ],
    example: {
      title: "Example: fencing a 25 m × 18 m garden",
      steps: ["P = 2 × (25 + 18)", "P = 86 m of fencing"],
    },
    faq: [
      unitsFaq,
      [
        "Why is the ellipse perimeter approximate?",
        "There is no exact elementary formula for an ellipse's perimeter. Ramanujan's approximation is accurate to well under 0.01% for most shapes.",
      ],
      [
        "Do I need all sides of a trapezoid?",
        "Yes, the perimeter needs all four sides. Use the trapezoid calculator and fill in both legs.",
      ],
    ],
    related: [
      "area-calculator",
      "rectangle-calculator",
      "circle-calculator",
      "polygon-calculator",
    ],
  },
  {
    slug: "circle-calculator",
    title: "Circle Calculator",
    description:
      "Find radius, diameter, circumference and area from any one of them.",
    keywords: [
      "circle",
      "radius",
      "diameter",
      "circumference",
      "pi",
      "area of circle",
    ],
    seoTitle: "Circle Calculator - Radius, Diameter, Circumference, Area",
    meta: "Enter the radius, diameter, circumference or area of a circle and instantly get all the other measurements, with the formulas used.",
    intro:
      "Know one measurement of a circle? This calculator works out the other three.",
    formulas: [
      ["Diameter", "d = 2r"],
      ["Circumference", "C = 2πr = πd"],
      ["Area", "A = πr²"],
      ["Radius from area", "r = √(A ÷ π)"],
    ],
    example: {
      title: "Example: a circle with circumference 31.4159",
      steps: ["r = C ÷ 2π = 5", "d = 10", "A = π × 5² ≈ 78.54"],
    },
    faq: [
      [
        "What value of π is used?",
        "The full double-precision value (3.141592653589793…), not 3.14 or 22/7, so results are accurate to many decimal places.",
      ],
      [
        "What is the difference between radius and diameter?",
        "The radius runs from the centre to the edge; the diameter goes right across through the centre and is twice the radius.",
      ],
      unitsFaq,
    ],
    related: [
      "area-calculator",
      "sphere-calculator",
      "cylinder-calculator",
      "perimeter-calculator",
    ],
  },
  {
    slug: "triangle-calculator",
    title: "Triangle Calculator",
    description:
      "Area, perimeter, angles and type of a triangle from sides or angles.",
    keywords: [
      "triangle",
      "heron",
      "law of cosines",
      "angles",
      "scalene",
      "isosceles",
      "equilateral",
    ],
    seoTitle: "Triangle Calculator - Area, Perimeter and Angles",
    meta: "Solve a triangle from three sides, two sides and the included angle, or base and height. Get area, perimeter, all angles and the triangle type.",
    intro:
      "Solve a triangle from the information you have. With three sides or two sides and an angle, you also get all three angles and whether the triangle is acute, right or obtuse.",
    formulas: [
      ["Heron's formula", "A = √(s(s − a)(s − b)(s − c)), s = (a + b + c) ÷ 2"],
      ["Law of cosines", "c² = a² + b² − 2ab cos C"],
      ["Base and height", "A = ½ × base × height"],
    ],
    example: {
      title: "Example: sides 5, 6 and 7",
      steps: [
        "s = 9",
        "A = √(9 × 4 × 3 × 2) = √216 ≈ 14.70",
        "Angles ≈ 44.42°, 57.12°, 78.46° — a scalene, acute triangle",
      ],
    },
    faq: [
      [
        "Why does it say the sides cannot form a triangle?",
        "Each side must be shorter than the other two added together (the triangle inequality). 2, 3 and 6 fail because 2 + 3 < 6.",
      ],
      [
        "Can I enter an angle of 180°?",
        "No. A triangle's angles add up to 180°, so any single angle must be strictly between 0° and 180°.",
      ],
      unitsFaq,
    ],
    related: [
      "pythagorean-theorem-calculator",
      "area-calculator",
      "perimeter-calculator",
      "polygon-calculator",
    ],
  },
  {
    slug: "rectangle-calculator",
    title: "Rectangle Calculator",
    description: "Area, perimeter and diagonal of a rectangle.",
    keywords: ["rectangle", "area", "perimeter", "diagonal", "length width"],
    seoTitle: "Rectangle Calculator - Area, Perimeter and Diagonal",
    meta: "Enter a rectangle's length and width to get its area, perimeter and diagonal instantly, with the formulas and working shown step by step.",
    intro:
      "Rooms, plots, screens and sheets are usually rectangles. Enter the length and width to get the area, perimeter and diagonal.",
    formulas: [
      ["Area", "A = l × w"],
      ["Perimeter", "P = 2(l + w)"],
      ["Diagonal", "d = √(l² + w²)"],
    ],
    example: {
      title: "Example: an 8 × 5 rectangle",
      steps: ["A = 40", "P = 26", "d = √89 ≈ 9.434"],
    },
    faq: [
      unitsFaq,
      [
        "How do I find a room's area in square feet?",
        "Measure the length and width in feet and multiply. A 12 ft × 10 ft room is 120 sq ft.",
      ],
    ],
    related: [
      "square-area-calculator",
      "area-calculator",
      "flooring-calculator",
      "tile-calculator",
    ],
  },
  {
    slug: "square-area-calculator",
    title: "Square Area Calculator",
    description:
      "Area, side, perimeter and diagonal of a square from any one value.",
    keywords: ["square", "area of square", "side", "diagonal", "perimeter"],
    seoTitle: "Square Area Calculator - Area, Side, Perimeter, Diagonal",
    meta: "Calculate the area, side, perimeter and diagonal of a square from any one measurement. Includes the formulas and a worked example.",
    intro:
      "Enter a square's side, area, perimeter or diagonal and the calculator finds the rest.",
    formulas: [
      ["Area", "A = s²"],
      ["Perimeter", "P = 4s"],
      ["Diagonal", "d = s√2"],
      ["Side from area", "s = √A"],
    ],
    example: {
      title: "Example: a square with diagonal 10",
      steps: ["s = 10 ÷ √2 ≈ 7.071", "A = s² = 50", "P = 4s ≈ 28.284"],
    },
    faq: [
      unitsFaq,
      [
        "Is a square a rectangle?",
        "Yes — a square is a rectangle whose sides are all equal, so the rectangle formulas also work.",
      ],
    ],
    related: [
      "rectangle-calculator",
      "area-calculator",
      "perimeter-calculator",
      "pythagorean-theorem-calculator",
    ],
  },
  {
    slug: "trapezoid-calculator",
    title: "Trapezoid Calculator",
    description: "Area, midsegment and perimeter of a trapezoid (trapezium).",
    keywords: [
      "trapezoid",
      "trapezium",
      "area",
      "parallel sides",
      "midsegment",
    ],
    seoTitle: "Trapezoid Calculator - Area and Perimeter of a Trapezium",
    meta: "Find the area of a trapezoid (trapezium) from its parallel sides and height, plus the midsegment and the perimeter when you know both legs.",
    intro:
      "A trapezoid (called a trapezium in India and the UK) has one pair of parallel sides. Its area is the average of the parallel sides times the height.",
    formulas: [
      ["Area", "A = (a + b) ÷ 2 × h"],
      ["Midsegment", "m = (a + b) ÷ 2"],
      ["Perimeter", "P = a + b + c + d"],
    ],
    example: {
      title: "Example: a = 6, b = 10, h = 4, legs 5 and 5",
      steps: ["A = (6 + 10) ÷ 2 × 4 = 32", "P = 6 + 10 + 5 + 5 = 26"],
    },
    faq: [
      unitsFaq,
      [
        "Is the height the same as a leg?",
        "Only for a right trapezoid. The height is the perpendicular distance between the parallel sides, which is shorter than a slanted leg.",
      ],
    ],
    related: [
      "area-calculator",
      "triangle-calculator",
      "rectangle-calculator",
      "polygon-calculator",
    ],
  },
  {
    slug: "polygon-calculator",
    title: "Polygon Calculator",
    description:
      "Area, perimeter, angles, apothem and diagonals of a regular polygon.",
    keywords: [
      "polygon",
      "hexagon",
      "pentagon",
      "octagon",
      "regular polygon",
      "interior angle",
      "apothem",
    ],
    seoTitle: "Regular Polygon Calculator - Area, Angles and Apothem",
    meta: "Enter the number of sides and side length of a regular polygon to get its area, perimeter, interior and exterior angles, apothem, circumradius and diagonals.",
    intro:
      "A regular polygon has equal sides and equal angles: an equilateral triangle, square, pentagon, hexagon and so on.",
    formulas: [
      ["Apothem", "a = s ÷ (2 tan(180° ÷ n))"],
      ["Area", "A = ½ × perimeter × apothem"],
      ["Interior angle", "(n − 2) × 180° ÷ n"],
      ["Diagonals", "n(n − 3) ÷ 2"],
    ],
    example: {
      title: "Example: a regular hexagon with side 2",
      steps: [
        "Apothem = 2 ÷ (2 tan 30°) ≈ 1.732",
        "Area = ½ × 12 × 1.732 ≈ 10.392",
        "Interior angle = 120°",
      ],
    },
    faq: [
      unitsFaq,
      [
        "Does this work for irregular polygons?",
        "No. For an irregular polygon, split it into triangles or use the coordinates of its corners.",
      ],
    ],
    related: [
      "area-calculator",
      "perimeter-calculator",
      "triangle-calculator",
      "square-area-calculator",
    ],
  },
  {
    slug: "volume-calculator",
    title: "Volume Calculator",
    description:
      "Volume of cubes, boxes, cylinders, cones, spheres, pyramids and prisms.",
    keywords: ["volume", "capacity", "cubic", "3d shapes", "solid"],
    seoTitle: "Volume Calculator - Volume of 3D Shapes with Formulas",
    meta: "Calculate the volume of a cube, cuboid, cylinder, cone, sphere, hemisphere, square pyramid or triangular prism, with the formula and surface area.",
    intro:
      "Pick a 3D shape and enter its dimensions to find its volume. The surface area is shown too.",
    formulas: [
      ["Cuboid", "V = l × w × h"],
      ["Cylinder", "V = π r² h"],
      ["Cone", "V = ⅓ π r² h"],
      ["Sphere", "V = ⁴⁄₃ π r³"],
      ["Pyramid", "V = ⅓ × base area × h"],
    ],
    example: {
      title: "Example: a cylinder with radius 2 and height 5",
      steps: ["V = π × 2² × 5", "V = 20π ≈ 62.83 cubic units"],
    },
    faq: [
      unitsFaq,
      [
        "How do I convert cubic centimetres to litres?",
        "1 litre = 1,000 cm³, so divide by 1,000. 1 m³ is 1,000 litres.",
      ],
    ],
    related: [
      "surface-area-calculator",
      "cylinder-calculator",
      "sphere-calculator",
      "cone-calculator",
      "volume-converter",
    ],
  },
  {
    slug: "cylinder-calculator",
    title: "Cylinder Calculator",
    description:
      "Volume, curved surface area and total surface area of a cylinder.",
    keywords: ["cylinder", "tank volume", "curved surface area", "csa", "tsa"],
    seoTitle: "Cylinder Calculator - Volume and Surface Area",
    meta: "Find the volume, curved surface area (CSA) and total surface area (TSA) of a cylinder from its radius and height, with step-by-step working.",
    intro:
      "Cylinders are everywhere: tanks, pipes, cans and pillars. Enter the radius and height to get the volume and surface areas.",
    formulas: [
      ["Volume", "V = π r² h"],
      ["Curved surface area", "CSA = 2 π r h"],
      ["Total surface area", "TSA = 2 π r (r + h)"],
    ],
    example: {
      title: "Example: r = 2, h = 5",
      steps: ["V = 20π ≈ 62.83", "CSA = 20π ≈ 62.83", "TSA = 28π ≈ 87.96"],
    },
    faq: [
      unitsFaq,
      [
        "How many litres does a cylindrical tank hold?",
        "Measure the radius and height in metres, find the volume in m³ and multiply by 1,000.",
      ],
    ],
    related: [
      "cone-calculator",
      "volume-calculator",
      "pipe-volume-calculator",
      "surface-area-calculator",
    ],
  },
  {
    slug: "cone-calculator",
    title: "Cone Calculator",
    description:
      "Volume, slant height and surface area of a right circular cone.",
    keywords: ["cone", "slant height", "volume of cone", "surface area"],
    seoTitle: "Cone Calculator - Volume, Slant Height and Surface Area",
    meta: "Calculate a cone's volume, slant height, curved surface area and total surface area from its radius and height, with the formulas explained.",
    intro:
      "A cone's volume is exactly one third of a cylinder with the same base and height.",
    formulas: [
      ["Slant height", "l = √(r² + h²)"],
      ["Volume", "V = ⅓ π r² h"],
      ["Curved surface area", "CSA = π r l"],
      ["Total surface area", "TSA = π r (r + l)"],
    ],
    example: {
      title: "Example: r = 3, h = 4",
      steps: [
        "l = √(9 + 16) = 5",
        "V = ⅓ π × 9 × 4 = 12π ≈ 37.70",
        "TSA = π × 3 × 8 = 24π ≈ 75.40",
      ],
    },
    faq: [
      unitsFaq,
      [
        "What is the slant height?",
        "The distance from the tip down the side to the edge of the base. It is the hypotenuse of a right triangle with sides r and h.",
      ],
    ],
    related: [
      "cylinder-calculator",
      "volume-calculator",
      "sphere-calculator",
      "pythagorean-theorem-calculator",
    ],
  },
  {
    slug: "sphere-calculator",
    title: "Sphere Calculator",
    description:
      "Volume, surface area and diameter of a sphere from radius, volume or surface area.",
    keywords: ["sphere", "ball", "volume of sphere", "surface area", "radius"],
    seoTitle: "Sphere Calculator - Volume, Surface Area and Radius",
    meta: "Find a sphere's volume, surface area, diameter and circumference from its radius — or work back to the radius from the volume or surface area.",
    intro:
      "Enter the radius of a ball or sphere, or its volume or surface area, and get all the other measurements.",
    formulas: [
      ["Volume", "V = ⁴⁄₃ π r³"],
      ["Surface area", "SA = 4 π r²"],
      ["Radius from volume", "r = ∛(3V ÷ 4π)"],
    ],
    example: {
      title: "Example: r = 3",
      steps: ["V = ⁴⁄₃ π × 27 = 36π ≈ 113.10", "SA = 4π × 9 = 36π ≈ 113.10"],
    },
    faq: [
      unitsFaq,
      [
        "Why are volume and surface area equal when r = 3?",
        "Only numerically: 36π for both, in different units (cubic vs square). It is a coincidence of r = 3.",
      ],
    ],
    related: [
      "volume-calculator",
      "circle-calculator",
      "cylinder-calculator",
      "surface-area-calculator",
    ],
  },
  {
    slug: "pythagorean-theorem-calculator",
    title: "Pythagorean Theorem Calculator",
    description: "Find the hypotenuse or a missing leg of a right triangle.",
    keywords: [
      "pythagoras",
      "pythagorean theorem",
      "hypotenuse",
      "right triangle",
      "a2 b2 c2",
    ],
    seoTitle: "Pythagorean Theorem Calculator - Find the Missing Side",
    meta: "Use a² + b² = c² to find the hypotenuse or a missing side of a right-angled triangle, with step-by-step working, area and perimeter.",
    intro:
      "In a right-angled triangle, the square of the hypotenuse equals the sum of the squares of the other two sides.",
    formulas: [
      ["Hypotenuse", "c = √(a² + b²)"],
      ["Missing leg", "b = √(c² − a²)"],
    ],
    example: {
      title: "Example: legs 5 and 12",
      steps: ["c = √(25 + 144) = √169", "c = 13"],
    },
    faq: [
      [
        "What is a Pythagorean triple?",
        "Three whole numbers that satisfy a² + b² = c², such as 3-4-5, 5-12-13 and 8-15-17.",
      ],
      [
        "Does it work for any triangle?",
        "Only for right-angled triangles. For other triangles use the law of cosines (see the triangle calculator).",
      ],
    ],
    related: [
      "triangle-calculator",
      "coordinate-distance-calculator",
      "slope-calculator",
      "square-area-calculator",
    ],
  },
  {
    slug: "slope-calculator",
    title: "Slope Calculator",
    description:
      "Slope, angle, equation and distance for a line through two points.",
    keywords: [
      "slope",
      "gradient",
      "rise over run",
      "line equation",
      "y = mx + b",
    ],
    seoTitle: "Slope Calculator - Slope, Angle and Line Equation",
    meta: "Enter two points to find the slope (gradient), angle of inclination, y-intercept, line equation y = mx + b and the distance between the points.",
    intro:
      "The slope measures how steep a line is: how much it rises for each unit it runs to the right.",
    formulas: [
      ["Slope", "m = (y₂ − y₁) ÷ (x₂ − x₁)"],
      ["Intercept", "b = y₁ − m x₁"],
      ["Angle", "θ = tan⁻¹(m)"],
    ],
    example: {
      title: "Example: points (1, 2) and (3, 6)",
      steps: [
        "m = (6 − 2) ÷ (3 − 1) = 2",
        "b = 2 − 2 × 1 = 0",
        "y = 2x, angle ≈ 63.43°",
      ],
    },
    faq: [
      [
        "What does a negative slope mean?",
        "The line goes down from left to right. A slope of 0 is horizontal.",
      ],
      [
        "Why is the slope undefined?",
        "When x₂ = x₁ the line is vertical and the run is zero, so rise ÷ run cannot be calculated.",
      ],
    ],
    related: [
      "coordinate-distance-calculator",
      "pythagorean-theorem-calculator",
      "regression-calculator",
    ],
  },
  {
    slug: "coordinate-distance-calculator",
    title: "Coordinate Distance Calculator",
    description: "Distance and midpoint between two points in 2D or 3D.",
    keywords: [
      "distance formula",
      "midpoint",
      "coordinates",
      "2d",
      "3d",
      "points",
    ],
    seoTitle: "Distance Formula Calculator - 2D and 3D Points",
    meta: "Calculate the distance and midpoint between two points on a plane or in 3D space using the distance formula, with the working shown.",
    intro:
      "The distance formula comes from Pythagoras: the horizontal and vertical differences form the legs of a right triangle.",
    formulas: [
      ["2D distance", "d = √((x₂ − x₁)² + (y₂ − y₁)²)"],
      ["3D distance", "d = √((x₂ − x₁)² + (y₂ − y₁)² + (z₂ − z₁)²)"],
      ["Midpoint", "((x₁ + x₂) ÷ 2, (y₁ + y₂) ÷ 2)"],
    ],
    example: {
      title: "Example: (0, 0) to (3, 4)",
      steps: ["d = √(9 + 16) = 5", "Midpoint = (1.5, 2)"],
    },
    faq: [
      [
        "Can I use this for map coordinates?",
        "Not for latitude and longitude — the Earth is curved. Use the distance calculator, which applies the Haversine formula.",
      ],
    ],
    related: [
      "slope-calculator",
      "pythagorean-theorem-calculator",
      "distance-calculator",
    ],
  },
  {
    slug: "surface-area-calculator",
    title: "Surface Area Calculator",
    description:
      "Total surface area of cubes, boxes, cylinders, cones, spheres, pyramids and prisms.",
    keywords: ["surface area", "tsa", "3d shapes", "painting area", "wrapping"],
    seoTitle: "Surface Area Calculator - Surface Area of 3D Shapes",
    meta: "Find the total surface area of a cube, cuboid, cylinder, cone, sphere, hemisphere, square pyramid or triangular prism, with formulas and volume.",
    intro:
      "Surface area is the total area of all the faces of a 3D object — what you would need to paint or wrap it.",
    formulas: [
      ["Cube", "SA = 6a²"],
      ["Cuboid", "SA = 2(lw + wh + lh)"],
      ["Cylinder", "SA = 2πr(r + h)"],
      ["Sphere", "SA = 4πr²"],
      ["Cone", "SA = πr(r + l)"],
    ],
    example: {
      title: "Example: a box 4 × 3 × 2",
      steps: ["SA = 2(12 + 6 + 8)", "SA = 52 square units"],
    },
    faq: [
      unitsFaq,
      [
        "Does the hemisphere include the flat face?",
        "Yes: 3πr² is the curved surface (2πr²) plus the flat circular base (πr²).",
      ],
    ],
    related: [
      "volume-calculator",
      "cylinder-calculator",
      "cone-calculator",
      "sphere-calculator",
      "paint-calculator",
    ],
  },
]);
