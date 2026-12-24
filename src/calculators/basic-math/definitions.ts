import { defineAll } from "../define";

export const basicMathCalculators = defineAll("basic", [
  {
    slug: "fraction-calculator",
    title: "Fraction Calculator",
    description:
      "Add, subtract, multiply and divide fractions and mixed numbers, with the simplified answer and steps.",
    keywords: [
      "fraction calculator",
      "adding fractions",
      "mixed numbers",
      "simplify fractions",
      "dividing fractions",
      "fraction to decimal",
    ],
    seoTitle: "Fraction Calculator - Add, Subtract, Multiply & Divide",
    meta: "Add, subtract, multiply or divide fractions and mixed numbers like 1 1/2 and 3/4. Get the simplified fraction, mixed number and decimal with steps.",
    intro:
      "Type two fractions, mixed numbers or decimals, choose an operation and get the answer in lowest terms. The result is also shown as a mixed number and a decimal, with recurring digits marked, and every step is explained.",
    formulas: [
      ["Add", "a/b + c/d = (a × d + c × b) / (b × d)"],
      ["Subtract", "a/b − c/d = (a × d − c × b) / (b × d)"],
      ["Multiply", "a/b × c/d = (a × c) / (b × d)"],
      [
        "Divide",
        "a/b ÷ c/d = a/b × d/c",
        "Dividing by a fraction is the same as multiplying by its reciprocal.",
      ],
      [
        "Mixed number",
        "w n/d = (w × d + n) / d",
        "For example, 1 1/2 = (1 × 2 + 1) / 2 = 3/2.",
      ],
    ],
    example: {
      title: "Example: 1 1/2 + 3/4",
      steps: [
        "1 1/2 = 3/2",
        "Common denominator 4: 3/2 = 6/4",
        "6/4 + 3/4 = 9/4",
        "9/4 = 2 1/4 = 2.25",
      ],
    },
    faq: [
      [
        "How do I type a mixed number?",
        "Leave a space between the whole number and the fraction, for example 2 3/4. For a negative mixed number put the minus sign first: -2 3/4.",
      ],
      [
        "Does it simplify the answer?",
        "Yes. The numerator and denominator are divided by their highest common factor, so the result is always in lowest terms.",
      ],
      [
        "Why does the decimal have digits in brackets?",
        "Some fractions never end as decimals. The bracketed block repeats forever, so 2/3 is shown as 0.(6), meaning 0.6666…",
      ],
      [
        "Can I mix fractions and decimals?",
        "Yes. A decimal such as 0.75 is converted to the exact fraction 3/4 before the calculation.",
      ],
    ],
    related: [
      "decimal-calculator",
      "fraction-to-percentage-calculator",
      "lcm-calculator",
      "hcf-gcd-calculator",
      "ratio-simplifier",
    ],
  },
  {
    slug: "decimal-calculator",
    title: "Decimal Calculator",
    description:
      "Exact decimal addition, subtraction, multiplication and division without floating-point errors.",
    keywords: [
      "decimal calculator",
      "decimal addition",
      "multiply decimals",
      "divide decimals",
      "recurring decimal",
      "exact arithmetic",
    ],
    seoTitle: "Decimal Calculator - Exact Decimal Arithmetic",
    meta: "Add, subtract, multiply and divide decimals exactly, with no floating-point errors. Round the result to any number of decimal places.",
    intro:
      "Many calculators and programs store numbers in binary, which is why 0.1 + 0.2 can come out as 0.30000000000000004. This calculator works digit by digit, so every sum, difference and product is exact, and division shows repeating decimals in full.",
    formulas: [
      [
        "Addition",
        "Line up the decimal points, then add as whole numbers",
        "0.1 + 0.2 = (1 + 2) tenths = 0.3",
      ],
      [
        "Multiplication",
        "Multiply as whole numbers, then count the decimal places",
        "1.5 × 0.25: 15 × 25 = 375, with 1 + 2 = 3 places, gives 0.375",
      ],
      [
        "Division",
        "a ÷ b = (a × 10ⁿ) ÷ (b × 10ⁿ)",
        "Move both decimal points until the divisor is a whole number.",
      ],
    ],
    example: {
      title: "Example: 1.005 × 3, rounded to 2 places",
      steps: [
        "1005 × 3 = 3015",
        "3 decimal places: 3.015",
        "Rounded half up: 3.02",
      ],
    },
    faq: [
      [
        "Why do other calculators show 0.30000000000000004?",
        "Computers usually store numbers in binary, where 0.1 has no exact form. The tiny error shows up after some operations. This calculator uses exact decimal arithmetic instead.",
      ],
      [
        "How is the result rounded?",
        "Leave the decimal places box empty for the exact answer. If you enter a number of places, the result is rounded half up (0.5 rounds away from zero). Use the rounding calculator for other modes.",
      ],
      [
        "What does 0.(3) mean?",
        "The digits in brackets repeat forever: 0.(3) is 0.3333…, which is 1/3 exactly.",
      ],
    ],
    related: [
      "rounding-calculator",
      "fraction-calculator",
      "standard-calculator",
      "scientific-calculator",
    ],
  },
  {
    slug: "average-calculator",
    title: "Average Calculator",
    description:
      "Average (mean), sum, count and median of a list of numbers, with an optional weighted average.",
    keywords: [
      "average calculator",
      "mean",
      "find the average",
      "weighted average",
      "average of numbers",
      "arithmetic mean",
    ],
    seoTitle: "Average Calculator - Mean, Sum, Count & Weighted Average",
    meta: "Paste a list of numbers to get the average, sum, count, median, smallest and largest value. Add weights for a weighted average.",
    intro:
      "Paste or type numbers separated by commas, spaces or new lines to find their average. Add a second list of weights to get a weighted average, for example marks with different credits. For spread and other measures, use the statistics calculator.",
    formulas: [
      ["Average (mean)", "mean = (x₁ + x₂ + … + xₙ) ÷ n"],
      ["Weighted average", "Σ(xᵢ × wᵢ) ÷ Σwᵢ"],
      [
        "Median",
        "Middle value of the sorted list",
        "With an even count it is the average of the two middle values.",
      ],
    ],
    example: {
      title: "Example: 12, 15, 18, 20 and 25",
      steps: ["Sum = 90", "Count = 5", "Average = 90 ÷ 5 = 18"],
    },
    faq: [
      [
        "What is the difference between average and median?",
        "The average adds all values and divides by the count, so one very large value pulls it up. The median is the middle value and is not affected by extremes.",
      ],
      [
        "When should I use a weighted average?",
        "When some values count more than others, such as subjects with different credits or purchases of different quantities. Each value is multiplied by its weight and the total is divided by the sum of the weights.",
      ],
      [
        "Can I paste a column from a spreadsheet?",
        "Yes. Values on separate lines are read correctly. Do not use thousands separators, because commas separate values.",
      ],
    ],
    related: [
      "mean-calculator",
      "median-calculator",
      "statistics-calculator",
      "weighted-average-calculator",
    ],
  },
  {
    slug: "square-calculator",
    title: "Square Calculator",
    description: "Square any number exactly, including decimals and negatives.",
    keywords: [
      "square calculator",
      "x squared",
      "square of a number",
      "power of 2",
      "squaring",
    ],
    seoTitle: "Square Calculator - Square of Any Number (x²)",
    meta: "Find the square of any number, x², exactly. Works with decimals and negative numbers and also shows the cube and scientific notation.",
    intro:
      "Enter a number to multiply it by itself. Decimals are squared exactly, so 1.1² is 1.21, and very large results are also shown in scientific notation.",
    formulas: [
      ["Square", "x² = x × x"],
      [
        "Negative numbers",
        "(−x)² = x²",
        "The square of any real number is never negative.",
      ],
    ],
    example: {
      title: "Example: 12.5²",
      steps: ["12.5 × 12.5", "= 156.25"],
    },
    faq: [
      [
        "Why is the square of a negative number positive?",
        "A negative times a negative is positive, so (−4)² = (−4) × (−4) = 16.",
      ],
      [
        "Is −4² the same as (−4)²?",
        "Not in standard notation. −4² means −(4²) = −16, while (−4)² = 16. Enter −4 here to get 16.",
      ],
      [
        "How do I undo a square?",
        "Take the square root. Remember that both 4 and −4 square to 16.",
      ],
    ],
    related: [
      "square-root-calculator",
      "cube-calculator",
      "exponent-calculator",
      "scientific-calculator",
    ],
  },
  {
    slug: "square-root-calculator",
    title: "Square Root Calculator",
    description:
      "Square root of any number, with the simplified radical form such as √72 = 6√2.",
    keywords: [
      "square root calculator",
      "sqrt",
      "simplify square root",
      "radical form",
      "perfect square",
      "root of a number",
    ],
    seoTitle: "Square Root Calculator - √x and Simplified Radical Form",
    meta: "Find the square root of any number to 10 decimal places. Whole numbers also get the simplified radical form, e.g. √72 = 6√2, and a perfect square check.",
    intro:
      "Enter a non-negative number to get its square root. For whole numbers the calculator also takes out the largest square factor to give the simplest radical form, and tells you whether the number is a perfect square.",
    formulas: [
      ["Square root", "√x = y where y² = x and y ≥ 0"],
      [
        "Simplifying",
        "√(a² × b) = a√b",
        "Factor out the largest perfect square: √72 = √(36 × 2) = 6√2.",
      ],
    ],
    example: {
      title: "Example: √72",
      steps: [
        "72 = 36 × 2, and 36 is a perfect square",
        "√72 = √36 × √2 = 6√2",
        "6√2 ≈ 8.4852813742",
      ],
    },
    faq: [
      [
        "What is a perfect square?",
        "A whole number whose square root is also a whole number, such as 1, 4, 9, 16 or 144.",
      ],
      [
        "Can I find the square root of a negative number?",
        "Not as a real number. √−x equals i√x, where i is the imaginary unit. Use the complex number calculator for that.",
      ],
      [
        "Why is only the positive root shown?",
        "The √ symbol means the principal (non-negative) root. Both 6√2 and −6√2 square to 72, but √72 refers to the positive one.",
      ],
    ],
    related: [
      "square-calculator",
      "cube-root-calculator",
      "exponent-calculator",
      "prime-number-checker",
    ],
  },
  {
    slug: "cube-calculator",
    title: "Cube Calculator",
    description:
      "Cube any number (x³) exactly, including decimals and negatives.",
    keywords: [
      "cube calculator",
      "x cubed",
      "cube of a number",
      "power of 3",
      "cubing",
    ],
    seoTitle: "Cube Calculator - Cube of Any Number (x³)",
    meta: "Find the cube of any number, x³ = x × x × x, exactly. Works with decimals and negatives, and shows the square and scientific notation too.",
    intro:
      "Enter a number to raise it to the third power. Cubes are used for volumes: a cube with 4 cm sides holds 4³ = 64 cm³.",
    formulas: [
      ["Cube", "x³ = x × x × x"],
      [
        "Negative numbers",
        "(−x)³ = −x³",
        "Unlike squares, cubes keep the sign.",
      ],
    ],
    example: { title: "Example: 4³", steps: ["4 × 4 × 4", "= 64"] },
    faq: [
      [
        "What is the cube of a negative number?",
        "It is negative: (−3)³ = (−3) × (−3) × (−3) = −27.",
      ],
      [
        "Where are cubes used?",
        "Mostly for volume. The volume of a cube is side³, so doubling the side multiplies the volume by 8.",
      ],
      ["How do I undo a cube?", "Take the cube root. For example ∛64 = 4."],
    ],
    related: [
      "cube-root-calculator",
      "square-calculator",
      "exponent-calculator",
      "volume-calculator",
    ],
  },
  {
    slug: "cube-root-calculator",
    title: "Cube Root Calculator",
    description:
      "Cube root of any number, including negatives, with the simplified radical form such as ∛54 = 3∛2.",
    keywords: [
      "cube root calculator",
      "cbrt",
      "third root",
      "simplify cube root",
      "perfect cube",
    ],
    seoTitle: "Cube Root Calculator - ∛x and Simplified Radical Form",
    meta: "Find the cube root of any number, including negatives, to 10 decimal places. Whole numbers also get the simplified form, e.g. ∛54 = 3∛2.",
    intro:
      "Enter any number to find the value that, multiplied by itself three times, gives it. Negative numbers have real cube roots, and whole numbers are checked for perfect cubes and simplified.",
    formulas: [
      ["Cube root", "∛x = y where y³ = x"],
      [
        "Simplifying",
        "∛(a³ × b) = a∛b",
        "Factor out the largest perfect cube: ∛54 = ∛(27 × 2) = 3∛2.",
      ],
    ],
    example: {
      title: "Example: ∛54",
      steps: ["54 = 27 × 2, and 27 = 3³", "∛54 = 3∛2", "3∛2 ≈ 3.7797631497"],
    },
    faq: [
      [
        "Can a cube root be negative?",
        "Yes. (−3)³ = −27, so ∛−27 = −3. This is different from square roots.",
      ],
      [
        "What is a perfect cube?",
        "A whole number whose cube root is a whole number: 1, 8, 27, 64, 125, 1000 and so on.",
      ],
      [
        "How do I find a cube root by hand?",
        "Find the perfect cubes on either side. For 54: 27 < 54 < 64, so the root is between 3 and 4, closer to 4.",
      ],
    ],
    related: [
      "cube-calculator",
      "square-root-calculator",
      "exponent-calculator",
      "logarithm-calculator",
    ],
  },
  {
    slug: "rounding-calculator",
    title: "Rounding Calculator",
    description:
      "Round to decimal places, significant figures or the nearest 10, 100 or 1,000, in any rounding mode.",
    keywords: [
      "rounding calculator",
      "round to decimal places",
      "significant figures",
      "round to nearest",
      "bankers rounding",
      "round half up",
    ],
    seoTitle: "Rounding Calculator - Decimal Places & Significant Figures",
    meta: "Round any number to decimal places, significant figures, or the nearest 10, 100, 1,000, lakh or crore. Compare half up, half even, up and down.",
    intro:
      "Round a number exactly, without floating-point surprises like 1.005 becoming 1.00. Choose decimal places, significant figures or a nearest unit, then pick a rounding mode. A table shows how every mode treats your number.",
    formulas: [
      [
        "Half up",
        "Round to the nearest; exact halves go away from zero",
        "2.345 → 2.35 and −2.345 → −2.35. This is the method taught in school.",
      ],
      [
        "Half to even (banker's)",
        "Round to the nearest; exact halves go to the even digit",
        "2.345 → 2.34 but 2.355 → 2.36. It avoids an upward bias when many values are added.",
      ],
      [
        "Up / down",
        "Up moves away from zero, down moves towards zero (truncates)",
        "2.341 up → 2.35; 2.349 down → 2.34.",
      ],
      [
        "Ceiling / floor",
        "Ceiling moves towards +∞, floor towards −∞",
        "They differ from up and down only for negative numbers.",
      ],
    ],
    example: {
      title: "Example: 2.345 to 2 decimal places",
      steps: [
        "The digit after the 2nd place is 5, an exact half",
        "Half up: 2.35",
        "Half to even: 4 is already even, so 2.34",
      ],
    },
    faq: [
      [
        "What are significant figures?",
        "The digits that carry meaning, counted from the first non-zero digit. 0.0045678 to 3 significant figures is 0.00457.",
      ],
      [
        "Why does my spreadsheet round 2.5 to 2?",
        "Some software uses half to even (banker's rounding), which rounds exact halves to the nearest even digit. Excel's ROUND uses half up; Python's round() uses half to even.",
      ],
      [
        "What is the difference between rounding down and floor?",
        "Down (truncate) moves towards zero, so −2.7 becomes −2. Floor moves towards minus infinity, so −2.7 becomes −3. For positive numbers they are the same.",
      ],
      [
        "Can I round to the nearest lakh or crore?",
        "Yes. In the 'Nearest' mode choose 1,00,000 for a lakh or 1,00,00,000 for a crore.",
      ],
    ],
    related: [
      "decimal-calculator",
      "standard-calculator",
      "scientific-calculator",
      "percentage-to-decimal-calculator",
    ],
  },
  {
    slug: "prime-number-checker",
    title: "Prime Number Checker",
    description:
      "Check whether a number is prime and see its prime factorisation, divisors and nearest primes.",
    keywords: [
      "prime number checker",
      "is it prime",
      "prime factorization",
      "prime factors",
      "next prime",
      "number of divisors",
    ],
    seoTitle: "Prime Number Checker - Is It Prime? Factors & Divisors",
    meta: "Check if any whole number up to 9 quadrillion is prime. See its prime factorisation, number of divisors, the divisor list and the nearest primes.",
    intro:
      "Enter a whole number to find out instantly whether it is prime. Composite numbers are broken into prime factors, and you also get the divisor count, the sum of divisors, small divisor lists and the primes just below and above.",
    formulas: [
      [
        "Prime",
        "n > 1 with exactly two divisors, 1 and n",
        "It is enough to test divisors up to √n.",
      ],
      [
        "Number of divisors",
        "If n = p₁^a × p₂^b × …, then d(n) = (a + 1)(b + 1)…",
      ],
      [
        "Sum of divisors",
        "σ(n) = Π (1 + p + p² + … + pᵃ) over each prime power",
      ],
    ],
    example: {
      title: "Example: 360",
      steps: [
        "360 = 2³ × 3² × 5, so it is composite",
        "Divisors = (3 + 1)(2 + 1)(1 + 1) = 24",
        "Nearest primes: 359 and 367",
      ],
    },
    faq: [
      [
        "Is 1 a prime number?",
        "No. A prime must have exactly two different divisors, and 1 has only one. 0 and 1 are neither prime nor composite.",
      ],
      [
        "How large a number can I check?",
        "Up to 9,007,199,254,740,991 (2^53 − 1), the largest whole number a browser can handle exactly as a normal number. The test is exact, not probabilistic, in this range.",
      ],
      [
        "Is 2 the only even prime?",
        "Yes. Every other even number is divisible by 2, so it has at least three divisors.",
      ],
      [
        "How is it so fast for big numbers?",
        "It uses the Miller–Rabin test with a fixed set of bases that is proven correct for numbers of this size, and Pollard's rho method to find factors.",
      ],
    ],
    related: [
      "hcf-gcd-calculator",
      "lcm-calculator",
      "factorial-calculator",
      "square-root-calculator",
    ],
  },
  {
    slug: "factorial-calculator",
    title: "Factorial Calculator",
    description:
      "Exact n! for n up to 1,000, with the digit count, trailing zeros and scientific notation.",
    keywords: [
      "factorial calculator",
      "n factorial",
      "n!",
      "factorial of 100",
      "trailing zeros",
    ],
    seoTitle: "Factorial Calculator - Exact n! up to 1000!",
    meta: "Calculate n! exactly for any whole number from 0 to 1,000. See every digit, the number of digits, trailing zeros and scientific notation.",
    intro:
      "The factorial n! is the product of all whole numbers from 1 to n. It grows very fast, so this calculator works with exact whole-number arithmetic and shows all digits, even the 2,568 digits of 1000!.",
    formulas: [
      ["Factorial", "n! = n × (n − 1) × … × 2 × 1"],
      [
        "Zero factorial",
        "0! = 1",
        "There is exactly one way to arrange nothing.",
      ],
      [
        "Trailing zeros",
        "⌊n/5⌋ + ⌊n/25⌋ + ⌊n/125⌋ + …",
        "Each zero comes from a factor 10 = 2 × 5, and fives are the scarcer factor.",
      ],
    ],
    example: {
      title: "Example: 20!",
      steps: [
        "20 × 19 × 18 × … × 1",
        "= 24,32,90,20,08,17,66,40,000 (19 digits)",
        "Trailing zeros = ⌊20/5⌋ = 4",
      ],
    },
    faq: [
      [
        "Why is 0! equal to 1?",
        "It keeps formulas consistent: n! = n × (n − 1)!, so 1! = 1 × 0! needs 0! = 1. It also counts the single way to arrange zero items.",
      ],
      [
        "Where are factorials used?",
        "In counting arrangements and selections: permutations (nPr), combinations (nCr) and probability.",
      ],
      [
        "Can I find the factorial of a decimal or negative number?",
        "Not with n!. The gamma function extends factorials to non-integers, but negative whole numbers have no factorial.",
      ],
    ],
    related: [
      "permutation-calculator",
      "combination-calculator",
      "probability-calculator",
      "prime-number-checker",
    ],
  },
  {
    slug: "lcm-calculator",
    title: "LCM Calculator",
    description:
      "Lowest common multiple of two or more whole numbers, with steps and prime factorisations.",
    keywords: [
      "lcm calculator",
      "least common multiple",
      "lowest common multiple",
      "lcm of numbers",
      "common denominator",
    ],
    seoTitle: "LCM Calculator - Least Common Multiple with Steps",
    meta: "Find the LCM (least common multiple) of up to 50 whole numbers, with working via HCF and a prime factorisation table for every number.",
    intro:
      "The LCM is the smallest positive number that every number in your list divides into. Use it to add fractions with different denominators or to find when repeating events line up again.",
    formulas: [
      ["Two numbers", "LCM(a, b) = |a × b| ÷ HCF(a, b)"],
      ["More numbers", "LCM(a, b, c) = LCM(LCM(a, b), c)"],
      [
        "Prime factors",
        "Take each prime at its highest power",
        "12 = 2² × 3 and 18 = 2 × 3², so LCM = 2² × 3² = 36.",
      ],
    ],
    example: {
      title: "Example: LCM of 12, 18 and 30",
      steps: [
        "LCM(12, 18) = 216 ÷ 6 = 36",
        "LCM(36, 30) = 1080 ÷ 6 = 180",
        "LCM = 180",
      ],
    },
    faq: [
      [
        "What is the difference between LCM and HCF?",
        "The HCF is the largest number that divides all of them; the LCM is the smallest number they all divide. For two numbers, HCF × LCM = a × b.",
      ],
      [
        "What is the LCM if one number is 0?",
        "By convention it is 0, since 0 is a multiple of every number.",
      ],
      [
        "How is LCM used with fractions?",
        "The LCM of the denominators is the lowest common denominator, which keeps the numbers small when adding or subtracting fractions.",
      ],
    ],
    related: [
      "hcf-gcd-calculator",
      "fraction-calculator",
      "prime-number-checker",
      "ratio-simplifier",
    ],
  },
  {
    slug: "hcf-gcd-calculator",
    title: "HCF GCD Calculator",
    description:
      "Highest common factor (greatest common divisor) of two or more numbers, with Euclid's algorithm.",
    keywords: [
      "hcf calculator",
      "gcd calculator",
      "greatest common divisor",
      "highest common factor",
      "gcf",
      "euclidean algorithm",
    ],
    seoTitle: "HCF & GCD Calculator - Greatest Common Divisor with Steps",
    meta: "Find the HCF or GCD of up to 50 whole numbers, with every step of Euclid's algorithm and the prime factorisation of each number.",
    intro:
      "The HCF (also called GCD or GCF) is the largest number that divides every number in the list without a remainder. It is used to simplify fractions and ratios and to split things into equal groups.",
    formulas: [
      [
        "Euclid's algorithm",
        "HCF(a, b) = HCF(b, a mod b), until the remainder is 0",
      ],
      ["More numbers", "HCF(a, b, c) = HCF(HCF(a, b), c)"],
      [
        "Prime factors",
        "Take each common prime at its lowest power",
        "48 = 2⁴ × 3 and 180 = 2² × 3² × 5, so HCF = 2² × 3 = 12.",
      ],
    ],
    example: {
      title: "Example: HCF of 48, 180 and 300",
      steps: [
        "180 = 3 × 48 + 36; 48 = 1 × 36 + 12; 36 = 3 × 12 + 0, so HCF(48, 180) = 12",
        "300 = 25 × 12 + 0, so HCF(12, 300) = 12",
        "HCF = 12",
      ],
    },
    faq: [
      [
        "Are HCF, GCD and GCF the same?",
        "Yes. Highest common factor, greatest common divisor and greatest common factor are three names for the same number.",
      ],
      [
        "What does co-prime mean?",
        "Two numbers are co-prime when their HCF is 1, like 8 and 15. They share no prime factor.",
      ],
      [
        "Does the sign matter?",
        "No. The HCF is always given as a positive number, so HCF(−12, 18) = 6.",
      ],
    ],
    related: [
      "lcm-calculator",
      "fraction-calculator",
      "ratio-simplifier",
      "prime-number-checker",
    ],
  },
  {
    slug: "modulo-calculator",
    title: "Modulo Calculator",
    description:
      "The remainder of a division (a mod n), including how negative numbers are handled in maths and code.",
    keywords: [
      "modulo calculator",
      "mod calculator",
      "remainder",
      "a mod n",
      "negative modulo",
      "modulus",
    ],
    seoTitle: "Modulo Calculator - a mod n with Negative Numbers",
    meta: "Find a mod n and the quotient for any numbers, including negatives and decimals. Compare floored, truncated and Euclidean remainders.",
    intro:
      "The modulo operation gives the remainder after division. For positive numbers everyone agrees, but with negatives, maths, Python and Excel give a different answer from C, Java and JavaScript. This calculator shows all three conventions.",
    formulas: [
      ["Division", "a = n × q + r"],
      [
        "Floored (maths, Python, Excel)",
        "q = ⌊a ÷ n⌋, r = a − n × q",
        "The remainder has the same sign as the divisor n.",
      ],
      [
        "Truncated (C, Java, JavaScript)",
        "q = trunc(a ÷ n), r = a − n × q",
        "The remainder has the same sign as the dividend a.",
      ],
      ["Euclidean", "0 ≤ r < |n|", "The remainder is never negative."],
    ],
    example: {
      title: "Example: −17 mod 5",
      steps: [
        "Floored: q = ⌊−3.4⌋ = −4, r = −17 − 5 × (−4) = 3",
        "Truncated: q = −3, r = −17 − 5 × (−3) = −2",
      ],
    },
    faq: [
      [
        "Why does JavaScript say −17 % 5 is −2?",
        "JavaScript's % is a truncated remainder, which keeps the sign of the dividend. The mathematical modulo (floored) gives 3. Both satisfy a = n × q + r; they just pick a different q.",
      ],
      [
        "Can I use decimals?",
        "Yes. 5.5 mod 2 = 1.5, because 5.5 = 2 × 2 + 1.5. The calculation is exact, without floating-point error.",
      ],
      [
        "What is mod used for?",
        "Clock arithmetic (14:00 is 2 o'clock because 14 mod 12 = 2), checking even and odd numbers, cycling through lists and check digits.",
      ],
    ],
    related: [
      "standard-calculator",
      "hcf-gcd-calculator",
      "decimal-calculator",
      "scientific-calculator",
    ],
  },
]);
