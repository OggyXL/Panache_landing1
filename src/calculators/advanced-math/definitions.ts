import { defineAll } from "../define";

const radiansFaq: [string, string] = [
  "Should I use degrees or radians?",
  "Use degrees for school geometry and everyday angles (a right angle is 90°). Use radians in calculus and physics formulas (a right angle is π/2 ≈ 1.5708). 180° = π radians, so multiply degrees by π/180 to get radians.",
];

export const advancedMathCalculators = defineAll("scientific", [
  {
    slug: "trigonometry-calculator",
    title: "Trigonometry Calculator",
    description:
      "Sin, cos, tan, csc, sec and cot of any angle in degrees or radians, with exact values for special angles.",
    keywords: [
      "sin cos tan calculator",
      "trig calculator",
      "sine",
      "cosine",
      "tangent",
      "exact trig values",
      "unit circle",
    ],
    seoTitle: "Trigonometry Calculator - Sin, Cos, Tan with Exact Values",
    meta: "Find sin, cos, tan, csc, sec and cot of any angle in degrees or radians. Shows exact values like √3/2 for special angles, the quadrant and the reference angle.",
    intro:
      "Enter an angle to get all six trigonometric functions at once. For multiples of 15° (such as 30°, 45°, 120° or π/6) you also get the exact surd form, and the steps show the quadrant, reference angle and sign rule used.",
    formulas: [
      ["Tangent", "tan θ = sin θ ÷ cos θ"],
      [
        "Reciprocal functions",
        "csc θ = 1/sin θ, sec θ = 1/cos θ, cot θ = 1/tan θ",
      ],
      ["Degrees to radians", "radians = degrees × π/180"],
      [
        "Reference angle",
        "Quadrant II: 180° − θ, III: θ − 180°, IV: 360° − θ",
        "The trig value equals the value at the reference angle, with a sign set by the quadrant (ASTC: All, Sin, Tan, Cos are positive in quadrants I to IV).",
      ],
    ],
    example: {
      title: "Trig values of 150°",
      steps: [
        "150° is in quadrant II, so the reference angle is 180° − 150° = 30°",
        "In quadrant II only sin and csc are positive",
        "sin 150° = sin 30° = 1/2",
        "cos 150° = −cos 30° = −√3/2 ≈ −0.8660",
        "tan 150° = −tan 30° = −√3/3 ≈ −0.5774",
      ],
    },
    faq: [
      [
        "Why is tan 90° undefined?",
        "tan θ = sin θ ÷ cos θ, and cos 90° = 0, so the division is by zero. The same happens at 270° and every 90° + 180°k. sec is undefined at the same angles, and csc and cot are undefined where sin θ = 0 (0°, 180°, 360°…).",
      ],
      [
        "Which angles have exact values?",
        "Multiples of 30° and 45° give values built from 1/2, √2/2 and √3/2. Multiples of 15° also have exact forms, such as sin 15° = (√6 − √2)/4. This calculator shows exact values for every multiple of 15°; other angles are shown as decimals.",
      ],
      radiansFaq,
      [
        "Can I type π in the angle?",
        "Yes. The angle box accepts expressions such as pi/6, 2pi/3 or 3.5*pi. Choose Radians as the unit when you type a multiple of π.",
      ],
    ],
    related: [
      "inverse-trigonometry-calculator",
      "scientific-calculator",
      "angle-converter",
      "triangle-calculator",
      "pythagorean-theorem-calculator",
    ],
  },
  {
    slug: "inverse-trigonometry-calculator",
    title: "Inverse Trigonometry Calculator",
    description:
      "asin, acos, atan, acsc, asec, acot and atan2, with answers in degrees and radians and domain errors explained.",
    keywords: [
      "arcsin calculator",
      "arccos",
      "arctan",
      "inverse sine",
      "sin inverse",
      "atan2",
      "inverse trig",
    ],
    seoTitle: "Inverse Trig Calculator - arcsin, arccos, arctan, atan2",
    meta: "Find arcsin, arccos, arctan and their reciprocals in degrees and radians, with the principal range, all solutions, and atan2 for the angle of a point.",
    intro:
      "Inverse trig functions answer the question “which angle has this sine (or cosine, or tangent)?”. Enter a value such as 0.5 or sqrt(3)/2 to get the principal angle in degrees and radians, plus the general solution. The atan2 mode finds the angle of a point (x, y) in the correct quadrant.",
    formulas: [
      ["Definition", "θ = asin(x) means sin θ = x, with −90° ≤ θ ≤ 90°"],
      ["Ranges", "acos: 0° to 180°; atan: −90° to 90° (exclusive)"],
      ["Reciprocals", "acsc(x) = asin(1/x), asec(x) = acos(1/x)"],
      [
        "atan2",
        "θ = atan2(y, x)",
        "Like atan(y/x) but uses the signs of x and y to place the angle in the right quadrant, giving −180° < θ ≤ 180°.",
      ],
    ],
    example: {
      title: "acos(−√3/2)",
      steps: [
        "Find the angle between 0° and 180° whose cosine is −√3/2 ≈ −0.8660",
        "cos 30° = √3/2, and cosine is negative in quadrant II",
        "θ = 180° − 30° = 150° = 5π/6 ≈ 2.6180 rad",
        "All solutions: θ = ±150° + 360°k",
      ],
    },
    faq: [
      [
        "Why does asin(2) give an error?",
        "Sine of a real angle is always between −1 and 1, so no real angle has sine 2. asin and acos therefore accept only −1 ≤ x ≤ 1. acsc and asec need x ≤ −1 or x ≥ 1 for the same reason.",
      ],
      [
        "Why do I get only one angle when many angles have the same sine?",
        "Each inverse function returns its principal value, the one in a fixed range. The calculator also shows the general solution, e.g. for sine: θ = α + 360°k or 180° − α + 360°k, where k is any integer.",
      ],
      [
        "Is sin⁻¹(x) the same as 1/sin(x)?",
        "No. sin⁻¹(x) means the inverse function arcsin(x), an angle. 1/sin(x) is csc(x), a ratio.",
      ],
      radiansFaq,
    ],
    related: [
      "trigonometry-calculator",
      "scientific-calculator",
      "angle-converter",
      "triangle-calculator",
    ],
  },
  {
    slug: "logarithm-calculator",
    title: "Logarithm Calculator",
    description:
      "Logarithms in any base, plus ln, log₁₀ and log₂, and solving log_b(x) = y for x or for the base.",
    keywords: [
      "log calculator",
      "ln",
      "natural log",
      "log base 2",
      "antilog",
      "log10",
    ],
    seoTitle: "Logarithm Calculator - Log Any Base, ln, log10, log2",
    meta: "Calculate log base b of any number, the natural log ln, log10 and log2. Also find the antilog or the unknown base, with change-of-base steps.",
    intro:
      "A logarithm tells you the power a base must be raised to to give a number: log₂(8) = 3 because 2³ = 8. Use this calculator for any base, to undo a logarithm (antilog) or to find the base when you know the number and the log.",
    formulas: [
      ["Definition", "log_b(x) = y ⇔ b^y = x"],
      ["Change of base", "log_b(x) = ln(x) ÷ ln(b)"],
      [
        "Product and quotient",
        "log(xy) = log x + log y, log(x/y) = log x − log y",
      ],
      ["Power", "log(xⁿ) = n·log x"],
    ],
    example: {
      title: "log base 2 of 1024",
      steps: [
        "log₂(1024) = ln(1024) ÷ ln(2)",
        "= 6.931471806 ÷ 0.6931471806",
        "= 10, and indeed 2¹⁰ = 1024",
      ],
    },
    faq: [
      [
        "Why can't I take the log of 0 or a negative number?",
        "A positive base raised to any real power is always positive, so no exponent gives 0 or a negative result. Logarithms of such numbers are undefined in the real numbers.",
      ],
      [
        "What is the difference between log and ln?",
        "ln is the natural logarithm, base e ≈ 2.71828. On most calculators and in school textbooks, log means base 10. In some programming languages and advanced maths texts, log means ln, so check the context.",
      ],
      [
        "What is an antilog?",
        "The antilog undoes a logarithm: if log_b(x) = y then x = b^y. For base 10, the antilog of 3 is 10³ = 1000.",
      ],
      [
        "Why can't the base be 1?",
        "1 raised to any power is 1, so log₁(x) would have no answer for x ≠ 1 and every answer for x = 1.",
      ],
    ],
    related: [
      "exponent-calculator",
      "scientific-calculator",
      "compound-interest-calculator",
      "square-root-calculator",
    ],
  },
  {
    slug: "exponent-calculator",
    title: "Exponent Calculator",
    description:
      "Raise a number to any power, including negative and fractional exponents, or solve for the base or the exponent.",
    keywords: [
      "power calculator",
      "exponent",
      "x to the power y",
      "fractional exponent",
      "negative exponent",
      "indices",
    ],
    seoTitle: "Exponent Calculator - Negative & Fractional Powers",
    meta: "Calculate a^b for any base and exponent, including negative and fractional powers like (−8)^(2/3). Exact big results, and solve for the base or the exponent.",
    intro:
      "Work out powers such as 2¹⁰, 5⁻³ or 27^(2/3). Whole-number powers of whole numbers are exact even when they have thousands of digits. Type fractional exponents as fractions (2/3) so the calculator can tell when a negative base has a real answer.",
    formulas: [
      ["Negative exponent", "a^(−n) = 1 ÷ aⁿ"],
      ["Fractional exponent", "a^(p/q) = (q-th root of a)^p"],
      ["Zero exponent", "a⁰ = 1 for any a ≠ 0"],
      ["Solving for the exponent", "a^x = y ⇒ x = ln(y) ÷ ln(a)"],
      ["Solving for the base", "x^b = y ⇒ x = y^(1/b)"],
    ],
    example: {
      title: "(−8)^(2/3)",
      steps: [
        "2/3 means the cube root, then square",
        "The cube root of −8 is −2 (cube roots of negatives are real)",
        "(−2)² = 4, so (−8)^(2/3) = 4",
      ],
    },
    faq: [
      [
        "When is a negative number to a fractional power real?",
        "Write the exponent as a fraction in lowest terms, p/q. If q is odd, the q-th root of a negative number is real, so the power is real: (−8)^(1/3) = −2. If q is even, as in (−8)^(1/2), there is no real answer; the calculator shows the principal complex value instead.",
      ],
      [
        "What is 0 to the power 0?",
        "Most algebra and combinatorics texts define 0⁰ = 1, and this calculator uses that convention. In calculus, 0⁰ is sometimes called an indeterminate form because limits of the shape f(x)^g(x) can approach different values.",
      ],
      [
        "Why type 2/3 instead of 0.6667?",
        "0.6667 is a different exponent (6667/10000), whose denominator is even, so a negative base would have no real result. The fraction 2/3 is exact. Decimals like 0.5 or 0.2 are read exactly as 1/2 and 1/5.",
      ],
      [
        "How large can the answer be?",
        "Whole-number powers of whole numbers are shown exactly up to 3,000 digits. Other results beyond about 10³⁰⁸ are shown in scientific notation using logarithms.",
      ],
    ],
    related: [
      "logarithm-calculator",
      "square-calculator",
      "cube-calculator",
      "square-root-calculator",
      "scientific-calculator",
    ],
  },
  {
    slug: "matrix-calculator",
    title: "Matrix Calculator",
    description:
      "Add, subtract and multiply matrices, and find the determinant, inverse, transpose and rank, with exact fractions.",
    keywords: [
      "matrix calculator",
      "determinant calculator",
      "inverse matrix",
      "matrix multiplication",
      "rank of matrix",
      "transpose",
    ],
    seoTitle: "Matrix Calculator - Determinant, Inverse, Multiply, Rank",
    meta: "Find the determinant, inverse, rank or transpose of a matrix up to 6×6, or add, subtract and multiply matrices. Exact fractions with row-operation steps.",
    intro:
      "Type a matrix with one row per line and values separated by spaces or commas. All arithmetic is done with exact fractions, so an inverse like 1/3 is never rounded to 0.3333 and a singular matrix is detected exactly. Sizes up to 6×6 are supported.",
    formulas: [
      ["2×2 determinant", "det [[a, b], [c, d]] = ad − bc"],
      [
        "2×2 inverse",
        "A⁻¹ = (1/(ad − bc)) × [[d, −b], [−c, a]]",
        "Larger matrices are inverted by row-reducing [A | I] to [I | A⁻¹] (Gauss–Jordan elimination).",
      ],
      ["Product", "(AB)ᵢⱼ = Σₖ aᵢₖ·bₖⱼ, needs columns of A = rows of B"],
      ["Rank", "Number of non-zero rows after row reduction"],
    ],
    example: {
      title: "Inverse of A = [[4, 7], [2, 6]]",
      steps: [
        "det A = 4 × 6 − 7 × 2 = 10",
        "Swap a and d, negate b and c: [[6, −7], [−2, 4]]",
        "Divide by 10: A⁻¹ = [[3/5, −7/10], [−1/5, 2/5]]",
      ],
    },
    faq: [
      [
        "Why does the calculator say my matrix is singular?",
        "A singular matrix has determinant 0. Its rows (and columns) are linearly dependent, for example one row is a multiple of another, so it has no inverse.",
      ],
      [
        "Why is A × B not the same as B × A?",
        "Matrix multiplication is not commutative. Each entry of AB combines rows of A with columns of B, which generally differs from combining rows of B with columns of A. Often only one of the two products is even defined.",
      ],
      [
        "Can I enter fractions or decimals?",
        "Yes. Values like 1/2, -0.75 or 2.5 are read exactly. Choose Decimals under Show results as if you prefer decimal output.",
      ],
      [
        "What does the rank tell me?",
        "The rank is the number of linearly independent rows. A square n×n matrix has an inverse exactly when its rank is n. In a system of equations, the rank tells you how many equations are truly independent.",
      ],
    ],
    related: [
      "equation-solver",
      "complex-number-calculator",
      "scientific-calculator",
      "polynomial-calculator",
    ],
  },
  {
    slug: "complex-number-calculator",
    title: "Complex Number Calculator",
    description:
      "Add, subtract, multiply, divide and raise complex numbers to powers, and find the modulus, argument, conjugate and polar form.",
    keywords: [
      "complex number calculator",
      "imaginary numbers",
      "a+bi",
      "polar form",
      "modulus and argument",
      "de moivre",
    ],
    seoTitle: "Complex Number Calculator - a+bi, Polar Form, Powers",
    meta: "Calculate with complex numbers like 3+4i: add, subtract, multiply, divide, powers by De Moivre's theorem, modulus, argument and polar form, with steps.",
    intro:
      "Type complex numbers in the form a+bi, such as 3+4i, -2i or 5. Choose an operation to get the result in rectangular form together with its modulus and polar form. Steps show the conjugate trick for division and De Moivre's theorem for powers.",
    formulas: [
      ["Multiplication", "(a + bi)(c + di) = (ac − bd) + (ad + bc)i"],
      [
        "Division",
        "(a + bi)/(c + di) = [(ac + bd) + (bc − ad)i] ÷ (c² + d²)",
        "Multiply top and bottom by the conjugate c − di.",
      ],
      ["Modulus", "|a + bi| = √(a² + b²)"],
      ["Argument", "θ = atan2(b, a)"],
      ["De Moivre", "(r(cos θ + i sin θ))ⁿ = rⁿ(cos nθ + i sin nθ)"],
    ],
    example: {
      title: "(3 + 4i) ÷ (1 − 2i)",
      steps: [
        "Multiply top and bottom by 1 + 2i, the conjugate of 1 − 2i",
        "Top: (3 + 4i)(1 + 2i) = 3 + 6i + 4i + 8i² = −5 + 10i",
        "Bottom: 1² + 2² = 5",
        "Result: (−5 + 10i) ÷ 5 = −1 + 2i",
      ],
    },
    faq: [
      [
        "What is i?",
        "i is the imaginary unit, defined by i² = −1. A complex number a + bi has a real part a and an imaginary part b.",
      ],
      [
        "What is the polar form?",
        "Any complex number can be written as r(cos θ + i sin θ) = r·e^(iθ), where r is the distance from 0 (the modulus) and θ is the angle from the positive real axis (the argument). Polar form makes multiplication and powers easy: multiply the moduli and add the angles.",
      ],
      [
        "Which range does the argument use?",
        "The principal argument, from −180° to 180° (−π to π radians), as returned by atan2(b, a). Add 360° to a negative angle if you need 0° to 360°.",
      ],
      [
        "Can I use j instead of i?",
        "Yes. Engineers often write j, so 3+4j is read the same as 3+4i.",
      ],
    ],
    related: [
      "quadratic-equation-calculator",
      "polynomial-calculator",
      "matrix-calculator",
      "trigonometry-calculator",
    ],
  },
  {
    slug: "permutation-calculator",
    title: "Permutation Calculator",
    description:
      "Calculate nPr, the number of ordered arrangements of r items from n, with or without repetition, exactly.",
    keywords: [
      "npr calculator",
      "permutations",
      "arrangements",
      "npr formula",
      "ordered selections",
    ],
    seoTitle: "Permutation Calculator (nPr) - With and Without Repetition",
    meta: "Find nPr, the number of ways to arrange r items out of n when order matters, with or without repetition. Exact results for n up to 1000, with steps.",
    intro:
      "Use permutations when order matters: ranking finishers in a race, forming codes or seating people in a row. Results are exact whole numbers even when they have hundreds of digits.",
    formulas: [
      [
        "Without repetition",
        "nPr = n! ÷ (n − r)! = n × (n − 1) × … × (n − r + 1)",
      ],
      ["With repetition", "nʳ"],
      ["Link to combinations", "nPr = nCr × r!"],
    ],
    example: {
      title: "Gold, silver and bronze among 10 runners",
      steps: [
        "Order matters and no runner can win two medals, so use 10P3",
        "10P3 = 10 × 9 × 8 = 720 possible podiums",
        "With repetition (e.g. a 3-digit code from 10 digits) it would be 10³ = 1,000",
      ],
    },
    faq: [
      [
        "What is the difference between a permutation and a combination?",
        "In a permutation the order matters (ABC and CBA are different). In a combination only the group matters (ABC and CBA are the same). For the same n and r, nPr is r! times larger than nCr.",
      ],
      ["What is nP0?", "nP0 = 1: there is exactly one way to arrange nothing."],
      [
        "Why can't r be larger than n without repetition?",
        "You cannot arrange more distinct items than you have. With repetition allowed, any r works, since items can be reused.",
      ],
      [
        "How large can n be?",
        "Up to 1,000. 1000P1000 = 1000! has 2,568 digits; the calculator shows it in scientific notation and lists every digit in a table.",
      ],
    ],
    related: [
      "combination-calculator",
      "factorial-calculator",
      "probability-calculator",
      "scientific-calculator",
    ],
  },
  {
    slug: "combination-calculator",
    title: "Combination Calculator",
    description:
      "Calculate nCr, the number of ways to choose r items from n when order does not matter, with or without repetition.",
    keywords: [
      "ncr calculator",
      "combinations",
      "binomial coefficient",
      "n choose r",
      "selections",
      "lottery odds",
    ],
    seoTitle: "Combination Calculator (nCr) - n Choose r, Exact",
    meta: "Find nCr (n choose r), the number of ways to choose r items from n when order does not matter, with or without repetition. Exact results up to n = 1000.",
    intro:
      "Use combinations when only the group matters, such as choosing a committee, a hand of cards or lottery numbers. The answer is exact, so even C(1000, 500), a 300-digit number, is shown in full.",
    formulas: [
      ["Without repetition", "nCr = n! ÷ (r! × (n − r)!)"],
      [
        "With repetition",
        "C(n + r − 1, r)",
        "Choosing r items from n types when types can repeat, like scoops of ice cream.",
      ],
      ["Symmetry", "nCr = nC(n − r)"],
    ],
    example: {
      title: "Five-card hands from a 52-card deck",
      steps: [
        "Order does not matter in a hand, so use 52C5",
        "52C5 = (52 × 51 × 50 × 49 × 48) ÷ 5!",
        "= 31,18,75,200 ÷ 120 = 25,98,960 hands",
      ],
    },
    faq: [
      [
        "When do I use combinations instead of permutations?",
        "Use combinations when rearranging the chosen items does not create a new outcome, such as a team or a set of lottery numbers. Use permutations when order matters, such as a ranking or a PIN.",
      ],
      [
        "What does “with repetition” mean?",
        "Each type can be chosen more than once, like picking 3 sweets from 5 flavours where you may take two of the same flavour. The count is C(n + r − 1, r); for 5 flavours and 3 sweets that is C(7, 3) = 35.",
      ],
      [
        "What are nCr values used for?",
        "They are the binomial coefficients in (a + b)ⁿ, the entries of Pascal's triangle, and the counts used in probability, for example the binomial distribution.",
      ],
    ],
    related: [
      "permutation-calculator",
      "probability-calculator",
      "factorial-calculator",
      "statistics-calculator",
    ],
  },
  {
    slug: "probability-calculator",
    title: "Probability Calculator",
    description:
      "Probability of a single event, of A and B, A or B, not A, and of something happening at least once in n trials.",
    keywords: [
      "probability calculator",
      "p(a and b)",
      "p(a or b)",
      "independent events",
      "mutually exclusive",
      "at least once",
      "odds",
    ],
    seoTitle: "Probability Calculator - And, Or, Not, At Least Once",
    meta: "Probabilities for single events, P(A and B), P(A or B) and P(not A) for independent or exclusive events, and the chance of at least one success in n trials.",
    intro:
      "Pick the type of problem: a single event from counts of outcomes, two events A and B, or repeated independent trials. Enter probabilities as decimals between 0 and 1 (0.25 for 25%). Steps show which rule was used.",
    formulas: [
      ["Single event", "P(A) = favourable outcomes ÷ total outcomes"],
      ["Complement", "P(not A) = 1 − P(A)"],
      ["Independent events", "P(A and B) = P(A) × P(B)"],
      ["Addition rule", "P(A or B) = P(A) + P(B) − P(A and B)"],
      ["At least once in n trials", "1 − (1 − p)ⁿ"],
    ],
    example: {
      title: "A 10% chance tried 10 times",
      steps: [
        "Chance of failing once: 1 − 0.1 = 0.9",
        "Chance of failing all 10 times: 0.9¹⁰ = 0.3487",
        "Chance of at least one success: 1 − 0.3487 = 0.6513, about 65%, not 100%",
      ],
    },
    faq: [
      [
        "What is the difference between independent and mutually exclusive?",
        "Independent events do not affect each other (two coin tosses), so P(A and B) = P(A) × P(B). Mutually exclusive events cannot happen together (rolling a 1 and a 6 on one die), so P(A and B) = 0 and P(A or B) = P(A) + P(B).",
      ],
      [
        "Why isn't a 10% chance certain after 10 tries?",
        "Each try is independent, so failures can repeat. The chance of at least one success in 10 tries is 1 − 0.9¹⁰ ≈ 65%. You would need 29 tries for a 95% chance.",
      ],
      [
        "How do I convert odds to probability?",
        "Odds of a : b in favour mean a favourable outcomes for every b unfavourable ones, so P = a ÷ (a + b). Odds of 1 : 5 give P = 1/6.",
      ],
    ],
    related: [
      "combination-calculator",
      "permutation-calculator",
      "percentage-calculator",
      "z-score-calculator",
      "statistics-calculator",
    ],
  },
  {
    slug: "equation-solver",
    title: "Equation Solver",
    description:
      "Solve a linear equation in x typed as text, or a system of 2 or 3 linear equations, with exact fractions and steps.",
    keywords: [
      "equation solver",
      "linear equation calculator",
      "system of equations",
      "simultaneous equations",
      "solve for x",
      "gaussian elimination",
    ],
    seoTitle: "Equation Solver - Linear Equations & Systems with Steps",
    meta: "Solve linear equations like 3x + 5 = 2x − 7 and systems of 2 or 3 simultaneous equations. Exact fraction answers, with no-solution and infinite cases explained.",
    intro:
      "Type a linear equation in x, with brackets and fractions if you like, and get x as an exact fraction. For simultaneous equations, enter the coefficients and the solver uses Gauss–Jordan elimination, explaining when there is no solution or infinitely many.",
    formulas: [
      ["Linear equation", "ax + b = cx + d ⇒ x = (d − b) ÷ (a − c)"],
      [
        "2×2 system (Cramer's rule)",
        "x = (c₁b₂ − c₂b₁) ÷ D, y = (a₁c₂ − a₂c₁) ÷ D, D = a₁b₂ − a₂b₁",
        "For a₁x + b₁y = c₁ and a₂x + b₂y = c₂. If D = 0 there is no unique solution.",
      ],
      [
        "Gauss–Jordan elimination",
        "Row-reduce [A | b] until A becomes the identity",
      ],
    ],
    example: {
      title: "Solve 3x + 5 = 2x − 7",
      steps: [
        "Move the x terms to the left and numbers to the right: 3x − 2x = −7 − 5",
        "x = −12",
        "Check: 3(−12) + 5 = −31 and 2(−12) − 7 = −31",
      ],
    },
    faq: [
      [
        "When does a system have no solution?",
        "When the equations contradict each other, for example x + y = 2 and x + y = 3. Geometrically the lines are parallel. Row reduction then produces a row 0 = (non-zero number).",
      ],
      [
        "When are there infinitely many solutions?",
        "When some equations are combinations of others, like x + 2y = 3 and 2x + 4y = 6. The solver then gives a general solution in terms of a parameter t, for example x = 3 − 2t, y = t.",
      ],
      [
        "Can it solve x² or other non-linear equations?",
        "No, this solver is for linear equations. Use the quadratic equation calculator for ax² + bx + c = 0 and the polynomial calculator for higher powers.",
      ],
    ],
    related: [
      "quadratic-equation-calculator",
      "matrix-calculator",
      "polynomial-calculator",
      "fraction-calculator",
    ],
  },
  {
    slug: "quadratic-equation-calculator",
    title: "Quadratic Equation Calculator",
    description:
      "Solve ax² + bx + c = 0 with real or complex roots, the discriminant, vertex and factored form, step by step.",
    keywords: [
      "quadratic formula calculator",
      "solve quadratic",
      "roots of quadratic",
      "discriminant",
      "vertex",
      "shridharacharya formula",
    ],
    seoTitle: "Quadratic Equation Calculator - Roots, Discriminant, Vertex",
    meta: "Solve ax² + bx + c = 0 using the quadratic formula. Get real or complex roots in exact surd form, the discriminant, vertex, axis of symmetry and factored form.",
    intro:
      "Enter a, b and c to solve any quadratic equation. The calculator shows the discriminant and what it says about the roots, the exact roots (such as (3 ± √5)/2 or −1 ± 2i) when the coefficients are whole numbers, and the vertex of the parabola.",
    formulas: [
      [
        "Quadratic formula",
        "x = (−b ± √(b² − 4ac)) ÷ 2a",
        "In India this is often taught as Shridharacharya's formula.",
      ],
      [
        "Discriminant",
        "D = b² − 4ac: D > 0 two real roots, D = 0 one repeated root, D < 0 complex roots",
      ],
      ["Vertex", "x = −b/2a, y = c − b²/4a"],
      ["Sum and product of roots", "α + β = −b/a, αβ = c/a"],
    ],
    example: {
      title: "Solve x² − 3x + 2 = 0",
      steps: [
        "D = (−3)² − 4 × 1 × 2 = 1, so there are two real roots",
        "x = (3 ± 1) ÷ 2, so x = 1 or x = 2",
        "Factored form: (x − 1)(x − 2); vertex (1.5, −0.25)",
      ],
    },
    faq: [
      [
        "What if the discriminant is negative?",
        "There are no real roots, and the parabola does not cross the x-axis. The roots are complex conjugates p ± qi, which the calculator shows.",
      ],
      [
        "What if a = 0?",
        "Then the equation is bx + c = 0, which is linear, not quadratic. Use the equation solver for that.",
      ],
      [
        "Why are my roots shown with √?",
        "When a, b and c are whole numbers, the calculator simplifies the exact roots, for example x = (3 ± √5)/2, alongside decimal values. Surds stay exact, while decimals are rounded.",
      ],
    ],
    related: [
      "polynomial-calculator",
      "equation-solver",
      "complex-number-calculator",
      "square-root-calculator",
    ],
  },
  {
    slug: "polynomial-calculator",
    title: "Polynomial Calculator",
    description:
      "Add, subtract, multiply and divide polynomials, evaluate them, differentiate them and find their roots.",
    keywords: [
      "polynomial calculator",
      "polynomial long division",
      "roots of polynomial",
      "cubic equation solver",
      "multiply polynomials",
      "evaluate polynomial",
    ],
    seoTitle: "Polynomial Calculator - Divide, Multiply, Roots, Evaluate",
    meta: "Add, subtract, multiply or long-divide polynomials like 3x^3 − 2x + 1, evaluate them at x, differentiate, or find real and complex roots up to degree 6.",
    intro:
      "Enter polynomials in x using terms such as 3x^2, -x and 5. You can combine two polynomials, divide with quotient and remainder, evaluate with Horner's method, or find all roots (real and complex) of polynomials up to degree 6.",
    formulas: [
      [
        "Division",
        "P(x) = Q(x) × quotient + remainder, with deg(remainder) < deg(Q)",
      ],
      ["Remainder theorem", "The remainder of P(x) ÷ (x − a) is P(a)"],
      ["Horner's method", "a₃x³ + a₂x² + a₁x + a₀ = ((a₃x + a₂)x + a₁)x + a₀"],
      ["Derivative", "d/dx (a·xⁿ) = n·a·xⁿ⁻¹"],
    ],
    example: {
      title: "Roots of x³ − 6x² + 11x − 6",
      steps: [
        "Try x = 1: 1 − 6 + 11 − 6 = 0, so (x − 1) is a factor",
        "Divide: (x³ − 6x² + 11x − 6) ÷ (x − 1) = x² − 5x + 6, remainder 0",
        "x² − 5x + 6 = (x − 2)(x − 3), so the roots are 1, 2 and 3",
      ],
    },
    faq: [
      [
        "How are the roots found?",
        "Numerically. The real roots are bracketed between turning points (where the derivative is 0) and refined by bisection; complex roots come from the Durand–Kerner method. Results are accurate to about 10 significant figures, and repeated roots are listed once.",
      ],
      [
        "Why is there a degree limit?",
        "Polynomials of degree 5 and higher have no general formula in radicals, so roots must be found numerically, and very high degrees become sensitive to rounding. Limits keep answers reliable: degree 20 for arithmetic and degree 6 for roots.",
      ],
      [
        "Can I use negative or fractional powers?",
        "No. Polynomials only have whole-number powers of x. Expressions like x^-1 or x^0.5 are not polynomials.",
      ],
    ],
    related: [
      "quadratic-equation-calculator",
      "derivative-calculator",
      "equation-solver",
      "integral-calculator",
    ],
  },
  {
    slug: "derivative-calculator",
    title: "Derivative Calculator",
    description:
      "Differentiate a function of x symbolically, up to the third derivative, and evaluate the derivative and tangent line at a point.",
    keywords: [
      "derivative calculator",
      "differentiation",
      "differentiate",
      "dy/dx",
      "second derivative",
      "tangent line",
      "calculus",
    ],
    seoTitle: "Derivative Calculator - Differentiate with Rules & Steps",
    meta: "Find the first, second or third derivative of a function such as x^2·sin(x), see the rules used, and get the slope and tangent line at any point.",
    intro:
      "Type a function of x using +, −, *, /, ^ and functions like sin, cos, ln, exp and sqrt. The calculator applies the standard rules (power, product, quotient, chain…) to give a simplified formula for the derivative, and lists the rules it used so you can follow along.",
    formulas: [
      ["Power rule", "d/dx xⁿ = n·xⁿ⁻¹"],
      ["Product rule", "(uv)′ = u′v + uv′"],
      ["Quotient rule", "(u/v)′ = (u′v − uv′) ÷ v²"],
      ["Chain rule", "d/dx f(g(x)) = f′(g(x))·g′(x)"],
      [
        "Common derivatives",
        "(sin x)′ = cos x, (cos x)′ = −sin x, (eˣ)′ = eˣ, (ln x)′ = 1/x",
      ],
    ],
    example: {
      title: "f(x) = x²·sin(x)",
      steps: [
        "Product rule with u = x², v = sin(x): u′ = 2x, v′ = cos(x)",
        "f′(x) = 2x·sin(x) + x²·cos(x)",
        "At x = 1: 2 sin(1) + cos(1) ≈ 1.6829 + 0.5403 = 2.2232",
      ],
    },
    faq: [
      [
        "Are angles in degrees or radians?",
        "Radians. The rule (sin x)′ = cos x is only true when x is in radians, which is the standard in calculus.",
      ],
      [
        "Which functions are supported?",
        "Polynomials and powers, e, π, exp, ln, log (base 10), log2, sqrt, cbrt, abs, sin, cos, tan, asin, acos, atan, sinh, cosh and tanh, combined in any way. Factorials, percentages and rounding functions are not differentiable in the usual sense and are rejected.",
      ],
      [
        "Why does my answer look different from my textbook's?",
        "The same derivative can be written in many equivalent forms, e.g. 1/cos(x)^2 and sec²(x). The calculator simplifies, but not always into the same form. Evaluating both at a point is a quick way to check they agree.",
      ],
      [
        "Is the answer checked?",
        "The derivative is built with exact symbolic rules. Its value at a point can be cross-checked against a numerical slope (f(x + h) − f(x − h)) ÷ 2h, which is how this calculator is tested.",
      ],
    ],
    related: [
      "integral-calculator",
      "polynomial-calculator",
      "slope-calculator",
      "scientific-calculator",
    ],
  },
  {
    slug: "integral-calculator",
    title: "Integral Calculator",
    description:
      "Evaluate definite integrals numerically, including infinite limits, with an error estimate and exact antiderivatives for polynomials.",
    keywords: [
      "integral calculator",
      "definite integral",
      "integration",
      "area under curve",
      "antiderivative",
      "numerical integration",
    ],
    seoTitle: "Integral Calculator - Definite Integrals with Error Estimate",
    meta: "Compute definite integrals of f(x) between any limits, including ∞, with an error estimate. Polynomials also get the exact antiderivative F(x).",
    intro:
      "Enter f(x) and the limits a and b to get the definite integral, which is the signed area under the curve. The value is computed numerically to high accuracy with an error estimate. For polynomials you also get the exact antiderivative F(x). General symbolic integration (finding F(x) for any function) is not supported.",
    formulas: [
      ["Fundamental theorem", "∫ₐᵇ f(x) dx = F(b) − F(a), where F′ = f"],
      ["Power rule for integrals", "∫ xⁿ dx = xⁿ⁺¹/(n + 1) + C, n ≠ −1"],
      [
        "Gauss–Kronrod quadrature",
        "∫ f ≈ Σ wᵢ·f(xᵢ)",
        "A weighted sum of f at carefully chosen points. Comparing a 7-point and a 15-point rule estimates the error, and the worst intervals are split until it is tiny.",
      ],
    ],
    example: {
      title: "∫₀³ x² dx",
      steps: [
        "Antiderivative: F(x) = x³/3",
        "F(3) − F(0) = 27/3 − 0 = 9",
        "The numerical (Gauss–Kronrod) value agrees: 9",
      ],
    },
    faq: [
      [
        "Can it find the indefinite integral (antiderivative)?",
        "Only for polynomials. For other functions it gives the definite integral as a number. Many functions, such as e^(−x²), have no antiderivative in elementary functions at all, but their definite integrals can still be computed numerically.",
      ],
      [
        "Can I use infinity as a limit?",
        "Yes, type inf or -inf. For example ∫ from −inf to inf of e^(−x^2) gives √π ≈ 1.7725. The calculator substitutes x = t/(1 − t) to map the infinite range onto a finite one.",
      ],
      [
        "What happens if the integral diverges?",
        "If f is undefined or infinite at a point inside the interval (like 1/x at 0), or the integral does not settle (like ∫₁^∞ 1/x dx), you get a message instead of a misleading number. Split the interval at the problem point, or check whether the integral really exists.",
      ],
      [
        "Why is the result negative?",
        "Area below the x-axis counts as negative, and swapping the limits changes the sign: ∫ₐᵇ f = −∫ᵦᵃ f.",
      ],
    ],
    related: [
      "derivative-calculator",
      "polynomial-calculator",
      "area-calculator",
      "scientific-calculator",
    ],
  },
]);
