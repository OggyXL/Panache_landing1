import { defineAll } from "../define";

const siteFaq: [string, string] = [
  "Can I order materials from this estimate?",
  "Use it for budgeting and rough ordering. Actual quantities depend on site conditions, material quality and workmanship, so confirm with your engineer or contractor before buying.",
];
const mixFaq: [string, string] = [
  "Why multiply the wet volume by 1.54?",
  "Dry materials shrink when mixed with water because sand fills the gaps between aggregate and cement fills the gaps in sand. 1.54 (about 54% extra) is the standard allowance for concrete; 1.33 is used for mortar.",
];
const electricalFaq: [string, string] = [
  "Is it safe to work on mains wiring?",
  "These calculators are for learning and planning. Household mains (230 V in India) can kill — leave wiring work to a licensed electrician.",
];

export const constructionCalculators = defineAll("construction", [
  {
    slug: "concrete-calculator",
    title: "Concrete Calculator",
    description:
      "Concrete volume with cement bags, sand and aggregate for M10–M25 mixes.",
    keywords: [
      "concrete",
      "rcc",
      "pcc",
      "slab",
      "m20",
      "cubic metre",
      "ready mix",
    ],
    seoTitle: "Concrete Calculator - Volume, Cement, Sand and Aggregate",
    meta: "Calculate concrete volume for slabs, footings and columns, plus cement bags, sand and aggregate for M10, M15, M20 and M25 nominal mixes.",
    intro:
      "Work out how much concrete a slab, footing, beam or column needs, and the cement, sand and aggregate for a nominal mix.",
    formulas: [
      ["Slab volume", "V = length × width × thickness"],
      ["Column volume", "V = π × (d ÷ 2)² × height"],
      ["Dry volume", "dry = wet volume × 1.54"],
      ["Each material", "dry × (its share of the ratio)"],
    ],
    example: {
      title: "Example: 1 m³ of M20 (1 : 1.5 : 3)",
      steps: [
        "Dry volume = 1.54 m³, 5.5 parts",
        "Cement = 0.28 m³ × 1,440 kg/m³ = 403 kg ≈ 8.1 bags",
        "Sand = 0.42 m³, aggregate = 0.84 m³",
      ],
    },
    faq: [
      mixFaq,
      [
        "What thickness is a typical house slab?",
        "Residential roof slabs are often 100–150 mm (4–6 in). Your structural drawings specify the exact thickness and reinforcement.",
      ],
      siteFaq,
    ],
    related: [
      "cement-calculator",
      "sand-calculator",
      "steel-weight-calculator",
      "brick-calculator",
    ],
  },
  {
    slug: "brick-calculator",
    title: "Brick Calculator",
    description: "Number of bricks and mortar for a wall.",
    keywords: [
      "brick",
      "bricks",
      "brickwork",
      "wall",
      "mortar",
      "how many bricks",
    ],
    seoTitle: "Brick Calculator - How Many Bricks for a Wall",
    meta: "Estimate the number of bricks for a 9-inch or 4.5-inch wall, with openings and wastage, plus the mortar, cement bags and sand needed.",
    intro:
      "Enter the wall size and brick size to estimate bricks and mortar. Standard modular bricks (190 × 90 × 90 mm with a 10 mm joint) work out to 500 bricks per m³.",
    formulas: [
      ["Bricks", "wall volume ÷ (brick + joint volume)"],
      ["Mortar", "wall volume − bricks × brick volume"],
    ],
    example: {
      title: "Example: 10 m × 3 m, 9-inch wall, 2 m² of openings",
      steps: [
        "Net area = 28 m², volume = 5.6 m³",
        "Bricks = 5.6 × 500 = 2,800",
        "+ 5% wastage = 2,940 bricks",
      ],
    },
    faq: [
      [
        "What size is a standard Indian brick?",
        "The modular brick is 190 × 90 × 90 mm (200 × 100 × 100 mm with mortar). Traditional bricks are often around 230 × 110 × 75 mm — enter your own size.",
      ],
      siteFaq,
    ],
    related: [
      "cement-calculator",
      "sand-calculator",
      "concrete-calculator",
      "paint-calculator",
    ],
  },
  {
    slug: "cement-calculator",
    title: "Cement Calculator",
    description: "Cement bags for concrete or mortar and plaster.",
    keywords: ["cement", "cement bags", "50 kg bag", "plaster", "mortar"],
    seoTitle: "Cement Calculator - Bags of Cement for Concrete or Plaster",
    meta: "Find how many 50 kg cement bags you need for concrete (M10–M25) or for mortar and plaster in 1:3 to 1:6 mixes, with sand and aggregate quantities.",
    intro:
      "Estimate cement for concrete work or for brickwork mortar and plastering. One bag is 50 kg, about 0.0347 m³.",
    formulas: [
      ["Concrete", "cement = wet volume × 1.54 × cement parts ÷ total parts"],
      ["Mortar", "cement = wet volume × 1.33 × cement parts ÷ total parts"],
      ["Bags", "cement volume × 1,440 kg/m³ ÷ 50 kg"],
    ],
    example: {
      title: "Example: 12 mm plaster on 100 m² in 1 : 4",
      steps: [
        "Wet mortar = 100 × 0.012 = 1.2 m³",
        "Dry = 1.6 m³; cement = 1.6 ÷ 5 = 0.32 m³",
        "≈ 9.2 bags (plus wastage)",
      ],
    },
    faq: [mixFaq, siteFaq],
    related: ["concrete-calculator", "sand-calculator", "brick-calculator"],
  },
  {
    slug: "sand-calculator",
    title: "Sand Calculator",
    description:
      "Sand quantity for concrete, mortar and plaster in m³, cft and tonnes.",
    keywords: ["sand", "sand quantity", "cft", "brass", "m sand", "river sand"],
    seoTitle: "Sand Calculator - Sand for Concrete, Mortar and Plaster",
    meta: "Estimate the sand needed for concrete, brickwork mortar or plaster in cubic metres, cubic feet and tonnes, together with the cement required.",
    intro:
      "Sand is often sold by the cubic foot (cft), by the brass (100 cft) or by the tonne. This calculator gives all three.",
    formulas: [
      ["Sand", "dry volume × sand parts ÷ total parts"],
      ["Weight", "volume × about 1,600 kg/m³"],
      ["Units", "1 m³ = 35.31 cft; 1 brass = 100 cft"],
    ],
    example: {
      title: "Example: 1 m³ of M20 concrete",
      steps: [
        "Dry volume 1.54 m³",
        "Sand = 1.54 × 1.5 ÷ 5.5 = 0.42 m³",
        "≈ 14.8 cft or 0.67 t",
      ],
    },
    faq: [
      [
        "Why is the weight approximate?",
        "Sand density depends on moisture and grading — typically 1,450–1,700 kg/m³. Damp sand also bulks up in volume.",
      ],
      mixFaq,
      siteFaq,
    ],
    related: ["cement-calculator", "concrete-calculator", "brick-calculator"],
  },
  {
    slug: "tile-calculator",
    title: "Tile Calculator",
    description: "Number of tiles and boxes for a floor or wall.",
    keywords: ["tiles", "floor tiles", "wall tiles", "tile boxes", "vitrified"],
    seoTitle: "Tile Calculator - Tiles and Boxes for Floor or Wall",
    meta: "Calculate how many tiles and boxes you need for a floor or wall from the room size and tile size, with a wastage allowance for cuts and breakage.",
    intro:
      "Enter the area to tile and the tile size. A wastage allowance covers cutting, breakage and future repairs.",
    formulas: [
      ["Tiles", "⌈area ÷ tile area × (1 + wastage %)⌉"],
      ["Boxes", "⌈tiles ÷ tiles per box⌉"],
    ],
    example: {
      title:
        "Example: 4 m × 3 m floor, 60 × 60 cm tiles, 10% wastage, 4 per box",
      steps: [
        "Area = 12 m²; tile = 0.36 m²",
        "12 ÷ 0.36 = 33.3 → +10% → 37 tiles",
        "10 boxes",
      ],
    },
    faq: [
      [
        "Should I buy extra tiles?",
        "Yes — keep a few spare from the same batch. Shades vary between batches, so matching later can be hard.",
      ],
      siteFaq,
    ],
    related: [
      "flooring-calculator",
      "paint-calculator",
      "rectangle-calculator",
    ],
  },
  {
    slug: "paint-calculator",
    title: "Paint Calculator",
    description: "Litres of paint for a room's walls and ceiling.",
    keywords: [
      "paint",
      "wall paint",
      "litres of paint",
      "emulsion",
      "painting cost",
    ],
    seoTitle: "Paint Calculator - How Much Paint for a Room",
    meta: "Estimate the litres of paint needed for a room's walls and ceiling, allowing for doors, windows, the number of coats and the paint's coverage.",
    intro:
      "Measure the room, count the doors and windows, and check the coverage on the paint tin.",
    formulas: [
      ["Wall area", "2 × (length + width) × height − openings (+ ceiling)"],
      ["Paint", "area × coats ÷ coverage per litre"],
    ],
    example: {
      title:
        "Example: 4 × 3.5 × 3 m room, 1 door, 2 windows, ceiling, 2 coats, 10 m²/L",
      steps: [
        "Walls = 45 m² − 4.9 m² openings",
        "+ ceiling 14 m² = 54.1 m²",
        "Paint = 54.1 × 2 ÷ 10 ≈ 10.8 L",
      ],
    },
    faq: [
      [
        "How much does a litre cover?",
        "Interior emulsions typically cover 9–12 m² per litre per coat on smooth, primed walls. Rough or porous surfaces use more.",
      ],
      siteFaq,
    ],
    related: [
      "tile-calculator",
      "flooring-calculator",
      "surface-area-calculator",
    ],
  },
  {
    slug: "flooring-calculator",
    title: "Flooring Calculator",
    description: "Flooring area with wastage and estimated cost.",
    keywords: [
      "flooring",
      "floor area",
      "laminate",
      "wooden flooring",
      "carpet",
      "sq ft",
    ],
    seoTitle: "Flooring Calculator - Floor Area, Wastage and Cost",
    meta: "Work out how much flooring to buy in m² or sq ft for a room, including a wastage allowance, and estimate the cost from the price per unit area.",
    intro:
      "Laminate, vinyl, wood and carpet are sold by area. Add wastage for cuts, especially in rooms with many corners.",
    formulas: [
      ["Area", "length × width"],
      ["To buy", "area × (1 + wastage %)"],
      ["Cost", "area to buy × price per unit"],
    ],
    example: {
      title: "Example: 5 m × 4 m room, 10% wastage, ₹900 per m²",
      steps: ["Area = 20 m²", "To buy = 22 m²", "Cost ≈ ₹19,800"],
    },
    faq: [
      [
        "How do I handle L-shaped rooms?",
        "Split the room into rectangles, calculate each and add them together.",
      ],
      siteFaq,
    ],
    related: ["tile-calculator", "area-calculator", "area-converter"],
  },
  {
    slug: "roofing-calculator",
    title: "Roofing Calculator",
    description: "Roof surface area from footprint, pitch and overhang.",
    keywords: [
      "roofing",
      "roof area",
      "roof pitch",
      "sheets",
      "roofing squares",
    ],
    seoTitle: "Roofing Calculator - Roof Area From Pitch and Footprint",
    meta: "Calculate roof surface area from the building footprint, overhang and pitch (rise per 12 or degrees), with roofing squares and a wastage allowance.",
    intro:
      "A sloped roof has more surface area than the floor it covers. The steeper the pitch, the bigger the difference.",
    formulas: [
      ["Plan area", "(length + 2 × overhang) × (width + 2 × overhang)"],
      ["Roof area", "plan area ÷ cos(pitch angle)"],
      ["Pitch angle", "tan⁻¹(rise ÷ 12)"],
    ],
    example: {
      title: "Example: 12 × 8 m, 0.5 m overhang, 6/12 pitch",
      steps: [
        "Plan = 13 × 9 = 117 m²",
        "Angle = 26.6°, factor 1.118",
        "Roof ≈ 130.8 m², + 10% ≈ 143.9 m²",
      ],
    },
    faq: [
      [
        "What is a roofing square?",
        "A unit used for roofing materials equal to 100 sq ft (about 9.29 m²).",
      ],
      siteFaq,
    ],
    related: ["area-calculator", "paint-calculator", "triangle-calculator"],
  },
  {
    slug: "steel-weight-calculator",
    title: "Steel Weight Calculator",
    description: "Weight of TMT bars, plates and tubes.",
    keywords: [
      "steel weight",
      "tmt bar",
      "rebar",
      "d2/162",
      "unit weight",
      "plate weight",
    ],
    seoTitle: "Steel Weight Calculator - TMT Bar, Plate and Pipe Weight",
    meta: "Calculate the weight of TMT bars by diameter and length (the D²/162 rule), steel plates and round tubes, using a steel density of 7,850 kg/m³.",
    intro:
      "Steel is bought by weight but specified by size. Convert bar diameters and lengths, plates or tubes into kilograms.",
    formulas: [
      ["Round bar", "kg/m = D² ÷ 162 (D in mm)"],
      ["Plate", "kg = L × W × t × 7,850"],
      ["Tube", "kg/m = 7,850 × π (OD² − ID²) ÷ 4"],
    ],
    example: {
      title: "Example: 10 bars of 16 mm, 12 m each",
      steps: [
        "kg/m = 16² ÷ 162 ≈ 1.58",
        "Per bar ≈ 18.9 kg",
        "Total ≈ 189.4 kg",
      ],
    },
    faq: [
      [
        "Where does D²/162 come from?",
        "Steel weighs 7,850 kg/m³. A 1 m bar of diameter D mm has volume π D² ÷ 4 × 10⁻⁶ m³, giving 0.006165 D² kg — about D² ÷ 162.",
      ],
      siteFaq,
    ],
    related: [
      "concrete-calculator",
      "pipe-volume-calculator",
      "weight-converter",
    ],
  },
  {
    slug: "pipe-volume-calculator",
    title: "Pipe Volume Calculator",
    description: "Water capacity of a pipe in litres.",
    keywords: [
      "pipe volume",
      "pipe capacity",
      "litres in pipe",
      "water in pipe",
      "plumbing",
    ],
    seoTitle: "Pipe Volume Calculator - Capacity in Litres",
    meta: "Calculate how much water a pipe holds from its inner diameter (or outer diameter and wall thickness) and length, in litres, m³ and gallons.",
    intro:
      "Useful for plumbing, irrigation and flushing lines: find how much liquid a length of pipe holds.",
    formulas: [
      ["Volume", "V = π × (inner diameter ÷ 2)² × length"],
      ["Inner diameter", "outer diameter − 2 × wall thickness"],
    ],
    example: {
      title: "Example: 100 mm inner diameter, 10 m long",
      steps: ["V = π × 0.05² × 10 = 0.0785 m³", "≈ 78.5 litres"],
    },
    faq: [
      [
        "Should I use the nominal pipe size?",
        "Use the actual inner diameter if possible. Nominal sizes (such as 110 mm PVC) usually refer to the outer diameter.",
      ],
    ],
    related: [
      "cylinder-calculator",
      "volume-converter",
      "steel-weight-calculator",
    ],
  },
  {
    slug: "electrical-calculator",
    title: "Electrical Calculator",
    description: "Voltage, current, resistance and power from any two values.",
    keywords: [
      "electrical",
      "voltage",
      "current",
      "resistance",
      "power",
      "ohm wheel",
    ],
    seoTitle: "Electrical Calculator - Voltage, Current, Resistance, Power",
    meta: "Enter any two of voltage, current, resistance and power to get the other two, using Ohm's law and the power formulas, with the working shown.",
    intro:
      "Voltage (V), current (I), resistance (R) and power (P) are linked. Know any two and you can find the rest.",
    formulas: [
      ["Ohm's law", "V = I × R"],
      ["Power", "P = V × I = I² R = V² ÷ R"],
    ],
    example: {
      title: "Example: 230 V and 1,000 W",
      steps: ["I = P ÷ V = 4.35 A", "R = V² ÷ P = 52.9 Ω"],
    },
    faq: [
      electricalFaq,
      [
        "Does this work for AC?",
        "For resistive loads such as heaters and incandescent bulbs, yes. Motors and electronics have a power factor, so real current can be higher.",
      ],
    ],
    related: ["ohms-law-calculator", "watt-calculator", "pressure-calculator"],
  },
  {
    slug: "ohms-law-calculator",
    title: "Ohm's Law Calculator",
    description: "Solve V = I × R for voltage, current or resistance.",
    keywords: ["ohms law", "v=ir", "voltage", "current", "resistance", "amps"],
    seoTitle: "Ohm's Law Calculator - V = I × R",
    meta: "Use Ohm's law (V = I × R) to find voltage, current or resistance from the other two values, plus the power dissipated, with step-by-step working.",
    intro:
      "Ohm's law says the current through a conductor is proportional to the voltage across it: V = I × R.",
    formulas: [
      ["Voltage", "V = I × R"],
      ["Current", "I = V ÷ R"],
      ["Resistance", "R = V ÷ I"],
    ],
    example: {
      title: "Example: 12 V across 6 Ω",
      steps: ["I = 12 ÷ 6 = 2 A", "P = 12 × 2 = 24 W"],
    },
    faq: [
      electricalFaq,
      [
        "Which LED resistor do I need?",
        "R = (supply voltage − LED forward voltage) ÷ LED current. For 5 V, a 2 V LED and 20 mA: (5 − 2) ÷ 0.02 = 150 Ω.",
      ],
    ],
    related: ["electrical-calculator", "watt-calculator"],
  },
  {
    slug: "watt-calculator",
    title: "Watt Calculator",
    description: "Electrical power and appliance running cost.",
    keywords: [
      "watt",
      "power",
      "kwh",
      "electricity bill",
      "units",
      "appliance cost",
    ],
    seoTitle: "Watt Calculator - Power and Electricity Cost",
    meta: "Calculate electrical power in watts from volts, amps or ohms, and estimate an appliance's monthly kWh (units) and electricity cost from its wattage.",
    intro:
      "Find power from voltage and current, or estimate how much an appliance adds to your electricity bill.",
    formulas: [
      ["Power", "P = V × I = I² R = V² ÷ R"],
      ["Energy", "kWh = watts × hours ÷ 1,000"],
      ["Cost", "kWh × rate per unit"],
    ],
    example: {
      title: "Example: 1.5 kW AC for 8 hours a day at ₹7 per unit",
      steps: ["12 kWh a day", "360 kWh (units) a month", "≈ ₹2,520 a month"],
    },
    faq: [
      [
        "What is a unit of electricity?",
        "On Indian bills, one unit is 1 kWh — 1,000 watts used for one hour.",
      ],
      [
        "Why is my bill different?",
        "Tariffs are slab-based and include fixed charges and duties, and appliances such as ACs and fridges cycle on and off.",
      ],
      electricalFaq,
    ],
    related: [
      "electrical-calculator",
      "ohms-law-calculator",
      "power-converter",
      "energy-converter",
    ],
  },
  {
    slug: "pressure-calculator",
    title: "Pressure Calculator",
    description: "Solve P = F ÷ A for pressure, force or area.",
    keywords: ["pressure", "force", "area", "pascal", "psi", "bar"],
    seoTitle: "Pressure Calculator - Pressure, Force and Area (P = F/A)",
    meta: "Calculate pressure from force and area, or force or area from the other two, with results in Pa, kPa, MPa, bar, psi and atm.",
    intro:
      "Pressure is force spread over an area. The same force on a smaller area gives a higher pressure — which is why knives are sharp.",
    formulas: [
      ["Pressure", "P = F ÷ A"],
      ["Force", "F = P × A"],
      ["Area", "A = F ÷ P"],
    ],
    example: {
      title: "Example: 500 N on 25 cm²",
      steps: [
        "A = 0.0025 m²",
        "P = 500 ÷ 0.0025 = 200,000 Pa",
        "= 200 kPa = 2 bar ≈ 29 psi",
      ],
    },
    faq: [
      [
        "What is 1 bar?",
        "100,000 Pa — close to atmospheric pressure at sea level (1 atm = 101,325 Pa).",
      ],
    ],
    related: ["pressure-converter", "force-converter", "electrical-calculator"],
  },
]);
