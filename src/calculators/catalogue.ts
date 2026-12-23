import type { CategorySlug, PlannedCalculator } from "./types";

/**
 * The full roadmap of calculators, grouped by category.
 *
 * Each row is [title, short description, extra search keywords?]. Entries
 * stay "planned" (listed, not linked, not indexed) until a matching
 * implementation is registered in ./registry.ts.
 *
 * Calculators that the spec lists in more than one category live in one
 * primary category only, so every page has exactly one canonical URL.
 */
type Row = [title: string, description: string, keywords?: string[]];

const catalogue: Record<CategorySlug, Row[]> = {
  basic: [
    [
      "Standard Calculator",
      "Addition, subtraction, multiplication and division",
      ["basic", "arithmetic"],
    ],
    ["Fraction Calculator", "Add, subtract, multiply and divide fractions"],
    ["Decimal Calculator", "Arithmetic with decimal numbers"],
    [
      "Average Calculator",
      "Calculate the average of a list of values",
      ["mean"],
    ],
    ["Square Calculator", "Square any number", ["power", "x squared"]],
    [
      "Square Root Calculator",
      "Calculate the square root of a number",
      ["sqrt", "root"],
    ],
    ["Cube Calculator", "Cube any number", ["power"]],
    ["Cube Root Calculator", "Calculate the cube root of a number", ["root"]],
    [
      "Rounding Calculator",
      "Round numbers to decimal places or significant figures",
    ],
    ["Prime Number Checker", "Check whether a number is prime", ["prime"]],
    ["Factorial Calculator", "Calculate n!"],
    [
      "LCM Calculator",
      "Lowest common multiple of numbers",
      ["least common multiple"],
    ],
    [
      "HCF GCD Calculator",
      "Highest common factor of numbers",
      ["gcd", "greatest common divisor"],
    ],
    ["Modulo Calculator", "Remainder after division", ["mod", "remainder"]],
  ],
  scientific: [
    [
      "Scientific Calculator",
      "Advanced mathematical operations",
      ["sin", "cos", "log"],
    ],
    [
      "Trigonometry Calculator",
      "Sin, cos and tan in degrees or radians",
      ["sin", "cos", "tan"],
    ],
    [
      "Inverse Trigonometry Calculator",
      "asin, acos and atan",
      ["arcsin", "arccos", "arctan"],
    ],
    [
      "Logarithm Calculator",
      "Logarithms in any base and natural log",
      ["log", "ln"],
    ],
    ["Exponent Calculator", "Raise numbers to any power", ["power"]],
    [
      "Matrix Calculator",
      "Matrix addition, multiplication, determinant and inverse",
    ],
    ["Complex Number Calculator", "Arithmetic with complex numbers"],
    ["Permutation Calculator", "Calculate nPr", ["npr"]],
    ["Combination Calculator", "Calculate nCr", ["ncr"]],
    ["Probability Calculator", "Probability of single and multiple events"],
    ["Equation Solver", "Solve linear equations and systems"],
    ["Quadratic Equation Calculator", "Solve ax² + bx + c = 0", ["roots"]],
    [
      "Polynomial Calculator",
      "Add, subtract, multiply and evaluate polynomials",
    ],
    [
      "Derivative Calculator",
      "Differentiate functions",
      ["differentiation", "calculus"],
    ],
    ["Integral Calculator", "Integrate functions", ["integration", "calculus"]],
  ],
  age: [
    [
      "Age Calculator",
      "Calculate exact age in years, months and days",
      ["birthday", "dob", "date of birth"],
    ],
    ["Age in Days", "Total days lived", ["birthday"]],
    ["Age in Months", "Total months lived", ["birthday"]],
    ["Age in Hours", "Total hours lived"],
    ["Age in Minutes", "Total minutes lived"],
    ["Age in Seconds", "Total seconds lived"],
    [
      "Next Birthday Calculator",
      "Days remaining until your next birthday",
      ["birthday", "countdown"],
    ],
    [
      "Birthday Calculator",
      "Find the weekday you were born on",
      ["birthday", "weekday"],
    ],
    [
      "Zodiac Calculator",
      "Find your zodiac sign from your date of birth",
      ["birthday", "star sign"],
    ],
    ["Retirement Age Calculator", "Estimated retirement date", ["retirement"]],
    [
      "Age Difference Calculator",
      "Difference between two people's ages",
      ["birthday"],
    ],
    ["Historical Age Calculator", "Age on a past or future date"],
  ],
  "date-time": [
    [
      "Date Difference Calculator",
      "Difference between two dates",
      ["days between"],
    ],
    ["Date Addition Calculator", "Add days, months or years to a date"],
    [
      "Date Subtraction Calculator",
      "Subtract days, months or years from a date",
    ],
    ["Days Between Dates", "Total days between two dates"],
    [
      "Working Days Calculator",
      "Count weekdays between two dates",
      ["weekdays"],
    ],
    ["Business Days Calculator", "Exclude weekends and holidays", ["holidays"]],
    ["Time Duration Calculator", "Time between two clock times", ["hours"]],
    ["Time Addition Calculator", "Add hours and minutes"],
    ["Time Subtraction Calculator", "Subtract hours and minutes"],
    ["Countdown Calculator", "Countdown to a date and time"],
    ["Week Number Calculator", "ISO week number of a date"],
    ["Leap Year Calculator", "Check whether a year is a leap year"],
    ["Calendar Generator", "Generate a calendar for any month or year"],
    ["Time Zone Converter", "Convert times between time zones", ["timezone"]],
  ],
  finance: [
    [
      "EMI Calculator",
      "Monthly loan instalment",
      ["loan", "instalment", "installment"],
    ],
    ["Loan Calculator", "Loan repayment schedule", ["loan", "amortisation"]],
    ["Home Loan Calculator", "Housing loan EMI", ["loan", "mortgage", "house"]],
    ["Car Loan Calculator", "Vehicle loan EMI", ["loan", "auto", "vehicle"]],
    ["Personal Loan Calculator", "Personal loan EMI", ["loan"]],
    [
      "Loan Eligibility Calculator",
      "Estimate how much you can borrow",
      ["loan"],
    ],
    ["Interest Calculator", "Simple and compound interest"],
    [
      "Compound Interest Calculator",
      "Interest on accumulated amount",
      ["interest"],
    ],
    ["Simple Interest Calculator", "Basic interest calculation", ["interest"]],
    [
      "SIP Calculator",
      "Systematic investment plan returns",
      ["mutual fund", "investment"],
    ],
    [
      "Lumpsum Calculator",
      "One-time investment projection",
      ["mutual fund", "investment"],
    ],
    ["FD Calculator", "Fixed deposit maturity", ["fixed deposit", "bank"]],
    [
      "RD Calculator",
      "Recurring deposit maturity",
      ["recurring deposit", "bank"],
    ],
    ["PPF Calculator", "Public provident fund projection", ["provident fund"]],
    [
      "GST Calculator",
      "GST inclusive and exclusive amounts with CGST, SGST and IGST",
      ["tax", "gst"],
    ],
    ["Discount Calculator", "Price after discount", ["sale", "offer"]],
    ["Profit and Loss Calculator", "Business profit or loss"],
    ["Salary Calculator", "Salary breakdown", ["ctc", "pay"]],
    [
      "In-hand Salary Calculator",
      "Take-home salary from CTC",
      ["salary", "ctc", "take home"],
    ],
    [
      "Income Tax Calculator",
      "Income tax for the selected financial year",
      ["tax", "itr"],
    ],
    [
      "Old vs New Tax Regime Calculator",
      "Compare old and new income tax regimes",
      ["tax", "regime"],
    ],
    ["HRA Calculator", "House rent allowance exemption", ["rent", "tax"]],
    [
      "EPF Calculator",
      "Employee provident fund corpus",
      ["pf", "provident fund"],
    ],
    ["Gratuity Calculator", "Gratuity amount on leaving a job"],
    ["Professional Tax Calculator", "State professional tax", ["tax"]],
    ["TDS Calculator", "Tax deducted at source", ["tax"]],
    ["Leave Encashment Calculator", "Leave encashment amount"],
    ["Inflation Calculator", "Inflation-adjusted value"],
    ["CAGR Calculator", "Compound annual growth rate", ["growth"]],
    ["ROI Calculator", "Return on investment", ["return"]],
    [
      "Currency Converter",
      "Convert between currencies",
      ["exchange rate", "forex"],
    ],
  ],
  "unit-converters": [
    ["Length Converter", "mm, cm, m, km, inch, feet and mile", ["distance"]],
    ["Weight Converter", "mg, g, kg, tonne and pound", ["mass"]],
    ["Temperature Converter", "Celsius, Fahrenheit and Kelvin"],
    ["Area Converter", "Square metre, acre, hectare and more"],
    ["Volume Converter", "Litre, millilitre, gallon and more"],
    ["Speed Converter", "km/h, mph and m/s"],
    ["Time Converter", "Seconds, minutes, hours and days"],
    ["Data Storage Converter", "KB, MB, GB and TB", ["bytes"]],
    ["Pressure Converter", "Pascal, bar and PSI"],
    ["Energy Converter", "Joule, calorie and kWh"],
    ["Power Converter", "Watt, kilowatt and horsepower"],
    ["Force Converter", "Newton and kilonewton"],
    ["Angle Converter", "Degrees and radians"],
    ["Frequency Converter", "Hz, kHz, MHz and GHz"],
    ["Fuel Economy Converter", "km/L and MPG", ["mileage"]],
  ],
  travel: [
    [
      "Distance Calculator",
      "Distance between two coordinates",
      ["latitude", "longitude"],
    ],
    [
      "Straight Line Distance Calculator",
      "Direct geographical distance (Haversine)",
      ["haversine", "as the crow flies"],
    ],
    ["Driving Distance Calculator", "Road distance between places", ["route"]],
    ["Walking Distance Calculator", "Walking route distance", ["route"]],
    ["Speed Calculator", "Speed from distance and time"],
    ["Travel Time Calculator", "Estimated travel duration"],
    ["Fuel Cost Calculator", "Fuel expense for a trip", ["petrol", "diesel"]],
    ["Fuel Consumption Calculator", "Average fuel efficiency", ["mileage"]],
    ["Mileage Calculator", "Vehicle mileage", ["fuel"]],
    ["Trip Cost Calculator", "Overall travel cost"],
    ["Pace Calculator", "Running or walking pace", ["running", "exercise"]],
    [
      "Running Distance Calculator",
      "Distance from speed and time",
      ["running"],
    ],
  ],
  health: [
    ["BMI Calculator", "Body mass index", ["body mass index", "weight"]],
    ["BMR Calculator", "Basal metabolic rate", ["metabolism", "calories"]],
    ["TDEE Calculator", "Total daily energy expenditure", ["calories"]],
    ["Calorie Calculator", "Daily calorie estimate", ["diet"]],
    ["Ideal Weight Calculator", "Estimated healthy weight range", ["weight"]],
    ["Body Fat Calculator", "Body fat percentage estimate"],
    ["Waist-to-Height Ratio Calculator", "Health screening ratio"],
    ["Water Intake Calculator", "Daily hydration estimate", ["hydration"]],
    ["Protein Calculator", "Daily protein estimate", ["diet"]],
    ["Macro Calculator", "Protein, fat and carbohydrates", ["diet", "macros"]],
    ["Heart Rate Calculator", "Target heart rate zones", ["pulse", "exercise"]],
  ],
  geometry: [
    ["Area Calculator", "Area of common shapes"],
    ["Perimeter Calculator", "Perimeter of common shapes"],
    ["Circle Calculator", "Radius, diameter, circumference and area"],
    ["Triangle Calculator", "Triangle area and perimeter"],
    ["Rectangle Calculator", "Rectangle area and perimeter"],
    ["Square Area Calculator", "Square area and perimeter"],
    ["Trapezoid Calculator", "Trapezoid area"],
    ["Polygon Calculator", "Regular polygon area and perimeter"],
    ["Volume Calculator", "Volume of 3D shapes"],
    ["Cylinder Calculator", "Cylinder volume and surface area"],
    ["Cone Calculator", "Cone volume and surface area"],
    ["Sphere Calculator", "Sphere volume and surface area"],
    [
      "Pythagorean Theorem Calculator",
      "Find the missing side of a right triangle",
      ["pythagoras", "hypotenuse"],
    ],
    ["Slope Calculator", "Slope of a line through two points", ["gradient"]],
    [
      "Coordinate Distance Calculator",
      "Distance between two points on a plane",
    ],
    ["Surface Area Calculator", "Surface area of 3D shapes"],
  ],
  statistics: [
    ["Statistics Calculator", "Summary statistics for a data set"],
    ["Mean Calculator", "Arithmetic mean", ["average"]],
    ["Median Calculator", "Middle value of a data set"],
    ["Mode Calculator", "Most frequent value"],
    ["Standard Deviation Calculator", "Data dispersion", ["sd", "sigma"]],
    ["Variance Calculator", "Population and sample variance"],
    ["Range Calculator", "Maximum minus minimum"],
    ["Quartile Calculator", "Q1, Q2 and Q3", ["iqr"]],
    ["Percentile Calculator", "Percentile value of a data set"],
    ["Z-Score Calculator", "Standard score", ["standard score"]],
    ["Correlation Calculator", "Correlation coefficient", ["pearson"]],
    [
      "Regression Calculator",
      "Linear regression analysis",
      ["line of best fit"],
    ],
  ],
  percentage: [
    [
      "Percentage Calculator",
      "X% of Y, percentage of a total and percentage change",
      ["percent", "%"],
    ],
    ["Percentage Increase Calculator", "Increase as a percentage", ["percent"]],
    ["Percentage Decrease Calculator", "Decrease as a percentage", ["percent"]],
    [
      "Percentage Difference Calculator",
      "Difference between two values in percent",
      ["percent"],
    ],
    ["Percentage Change Calculator", "Change between two values", ["percent"]],
    ["Ratio Simplifier", "Simplify a ratio", ["ratio"]],
    ["Ratio Calculator", "Compare two or more quantities", ["ratio"]],
    ["Proportion Calculator", "Solve proportions", ["ratio"]],
    [
      "Fraction to Percentage Calculator",
      "Convert a fraction to a percentage",
      ["percent"],
    ],
    [
      "Percentage to Decimal Calculator",
      "Convert a percentage to a decimal",
      ["percent"],
    ],
    [
      "Discount Percentage Calculator",
      "Discount as a percentage of the price",
      ["sale", "offer"],
    ],
  ],
  education: [
    ["GPA Calculator", "Grade point average", ["grades"]],
    ["CGPA Calculator", "Cumulative grade point average", ["grades"]],
    ["Percentage to CGPA Calculator", "Convert a percentage to CGPA"],
    ["CGPA to Percentage Calculator", "Convert CGPA to a percentage"],
    ["Marks Percentage Calculator", "Exam percentage from marks", ["exam"]],
    ["Grade Calculator", "Calculate grades", ["exam"]],
    ["Attendance Calculator", "Attendance percentage", ["college"]],
    [
      "Required Attendance Calculator",
      "Classes needed for eligibility",
      ["college"],
    ],
    ["Exam Score Calculator", "Marks needed in remaining exams", ["exam"]],
    ["Weighted Average Calculator", "Weighted marks and averages"],
    ["Study Time Calculator", "Plan study hours"],
  ],
  business: [
    ["Revenue Calculator", "Total revenue"],
    ["Profit Margin Calculator", "Gross and net profit margin", ["margin"]],
    ["Markup Calculator", "Selling price from cost and markup"],
    ["Break-Even Calculator", "Break-even quantity and revenue"],
    ["Commission Calculator", "Sales commission"],
    ["Percentage Commission Calculator", "Commission as a percentage of sales"],
    ["VAT Calculator", "Value added tax", ["tax"]],
    ["Sales Tax Calculator", "Sales tax", ["tax"]],
    ["Invoice Calculator", "Invoice total with tax and discount"],
    ["Payroll Calculator", "Salary and deductions"],
    ["Overtime Calculator", "Overtime pay"],
    [
      "Hourly Wage Calculator",
      "Convert between hourly and annual pay",
      ["salary"],
    ],
  ],
  construction: [
    ["Concrete Calculator", "Concrete quantity"],
    ["Brick Calculator", "Number of bricks for a wall"],
    ["Cement Calculator", "Cement requirement"],
    ["Sand Calculator", "Sand quantity"],
    ["Tile Calculator", "Tiles required for a floor or wall"],
    ["Paint Calculator", "Paint required for walls"],
    ["Flooring Calculator", "Floor area and material"],
    ["Roofing Calculator", "Roof area"],
    ["Steel Weight Calculator", "Weight of steel bars and sections"],
    ["Pipe Volume Calculator", "Pipe capacity"],
    ["Electrical Calculator", "Voltage, current and resistance"],
    ["Ohm's Law Calculator", "V = IR", ["voltage", "current", "resistance"]],
    ["Watt Calculator", "Electrical power", ["power"]],
    ["Pressure Calculator", "Pressure from force and area"],
  ],
  digital: [
    ["Binary Calculator", "Arithmetic on binary numbers"],
    [
      "Decimal to Binary Converter",
      "Convert decimal numbers to binary",
      ["base"],
    ],
    [
      "Binary to Decimal Converter",
      "Convert binary numbers to decimal",
      ["base"],
    ],
    [
      "Hexadecimal Converter",
      "Convert to and from hexadecimal",
      ["hex", "base"],
    ],
    ["Octal Converter", "Convert to and from octal", ["base"]],
    ["ASCII Converter", "Text to ASCII codes and back"],
    ["Data Size Calculator", "File size calculations", ["bytes"]],
    ["Download Time Calculator", "Time to download a file", ["internet speed"]],
    ["Upload Time Calculator", "Time to upload a file", ["internet speed"]],
    ["Bandwidth Calculator", "Bandwidth requirements"],
    [
      "IP Subnet Calculator",
      "Subnet masks, ranges and hosts",
      ["cidr", "network"],
    ],
    ["Bitwise Calculator", "AND, OR, XOR and shifts"],
    ["Base Converter", "Convert numbers between any bases"],
  ],
  everyday: [
    ["Random Number Generator", "Generate random numbers in a range"],
    ["Dice Roller", "Roll virtual dice"],
    ["Anniversary Calculator", "Upcoming anniversary dates"],
    ["Wedding Countdown", "Days until the wedding"],
    ["Event Countdown", "Countdown to any event"],
    ["Work Hours Calculator", "Calculate hours worked", ["timesheet"]],
    ["Sleep Duration Calculator", "Hours slept"],
    ["Tip Calculator", "Calculate a tip", ["restaurant"]],
    ["Split Bill Calculator", "Divide a bill between people"],
    ["Electricity Bill Calculator", "Electricity cost from units used"],
    ["Water Bill Calculator", "Water usage cost"],
    ["Savings Goal Calculator", "Monthly savings needed for a goal"],
    ["Percentage Split Calculator", "Divide a value proportionally"],
  ],
};

const TERMINAL_WORDS =
  /(calculator|converter|checker|generator|roller|solver|simplifier|countdown)$/i;

/** "Age in Days" -> "age-in-days-calculator"; "Ohm's Law Calculator" -> "ohms-law-calculator". */
export function toSlug(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/'/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return TERMINAL_WORDS.test(title.trim()) ? base : `${base}-calculator`;
}

export const plannedCalculators: PlannedCalculator[] = Object.entries(
  catalogue,
).flatMap(([category, rows]) =>
  rows.map(([title, description, keywords = []]) => ({
    slug: toSlug(title),
    category: category as CategorySlug,
    title,
    description,
    keywords,
    status: "planned" as const,
  })),
);
