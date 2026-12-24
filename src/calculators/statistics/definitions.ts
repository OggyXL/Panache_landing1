import { defineAll } from "../define";

const dataFaq: [string, string] = [
  "How should I enter my data?",
  "Type or paste numbers separated by commas, spaces, semicolons or new lines — you can paste a column straight from a spreadsheet. Don't use thousands separators such as 1,000, because commas separate values.",
];
const sampleFaq: [string, string] = [
  "Sample or population — which should I choose?",
  "Choose population if your data includes every member of the group you care about. Choose sample if it is a subset used to estimate the whole group; dividing by n − 1 (Bessel's correction) corrects the bias.",
];

const describeRelated = [
  "statistics-calculator",
  "mean-calculator",
  "median-calculator",
  "standard-deviation-calculator",
  "quartile-calculator",
];

export const statisticsCalculators = defineAll("statistics", [
  {
    slug: "statistics-calculator",
    title: "Statistics Calculator",
    description:
      "Mean, median, mode, standard deviation, variance, range and more for a data set.",
    keywords: [
      "statistics",
      "descriptive statistics",
      "summary statistics",
      "data set",
      "average",
    ],
    seoTitle: "Statistics Calculator - Mean, Median, Mode, SD, Variance",
    meta: "Paste a list of numbers to get the mean, median, mode, standard deviation, variance, range, count, sum, minimum and maximum, with working.",
    intro:
      "Get all the common descriptive statistics for a data set in one go. Paste numbers from a spreadsheet or type them in.",
    formulas: [
      ["Mean", "x̄ = Σx ÷ n"],
      ["Sample variance", "s² = Σ(x − x̄)² ÷ (n − 1)"],
      ["Standard deviation", "s = √s²"],
    ],
    example: {
      title: "Example: 2, 4, 4, 4, 5, 5, 7, 9",
      steps: [
        "Mean = 40 ÷ 8 = 5",
        "Median = (4 + 5) ÷ 2 = 4.5",
        "Mode = 4",
        "Population SD = 2; sample SD ≈ 2.138",
      ],
    },
    faq: [
      dataFaq,
      sampleFaq,
      [
        "How many numbers can I enter?",
        "Up to 10,000 values. Everything is calculated in your browser.",
      ],
    ],
    related: [
      "mean-calculator",
      "standard-deviation-calculator",
      "quartile-calculator",
      "z-score-calculator",
    ],
  },
  {
    slug: "mean-calculator",
    title: "Mean Calculator",
    description: "Arithmetic mean (average) of a list of numbers.",
    keywords: ["mean", "average", "arithmetic mean", "avg"],
    seoTitle: "Mean Calculator - Find the Average of Numbers",
    meta: "Calculate the arithmetic mean (average) of any list of numbers, with the sum, count and step-by-step working, plus median, mode and spread.",
    intro:
      "The mean is what most people call the average: add all the values and divide by how many there are.",
    formulas: [["Arithmetic mean", "x̄ = (x₁ + x₂ + … + xₙ) ÷ n"]],
    example: {
      title: "Example: 12, 15, 18, 22, 22, 30",
      steps: ["Sum = 119", "Count = 6", "Mean = 119 ÷ 6 ≈ 19.83"],
    },
    faq: [
      dataFaq,
      [
        "When is the median better than the mean?",
        "When the data is skewed or has outliers, such as incomes or house prices. One very large value pulls the mean up but barely moves the median.",
      ],
      [
        "What is a weighted mean?",
        "Each value counts according to its weight, as in GPA calculations. Use the weighted average calculator.",
      ],
    ],
    related: [
      "median-calculator",
      "mode-calculator",
      "weighted-average-calculator",
      "statistics-calculator",
    ],
  },
  {
    slug: "median-calculator",
    title: "Median Calculator",
    description: "The middle value of a data set.",
    keywords: ["median", "middle value", "50th percentile", "central tendency"],
    seoTitle: "Median Calculator - Find the Middle Value of a Data Set",
    meta: "Find the median of a list of numbers. The calculator sorts your data, explains whether n is odd or even and shows the mean and mode too.",
    intro:
      "The median is the middle value when the data is sorted. Half the values are below it and half above.",
    formulas: [
      ["Odd n", "Median = value at position (n + 1) ÷ 2"],
      [
        "Even n",
        "Median = average of the values at positions n ÷ 2 and n ÷ 2 + 1",
      ],
    ],
    example: {
      title: "Example: 7, 1, 3, 9, 5, 11",
      steps: [
        "Sorted: 1, 3, 5, 7, 9, 11",
        "n = 6 (even), middle values 5 and 7",
        "Median = 6",
      ],
    },
    faq: [
      dataFaq,
      [
        "Is the median the same as Q2?",
        "Yes. The median is the second quartile and the 50th percentile.",
      ],
    ],
    related: [
      "mean-calculator",
      "quartile-calculator",
      "percentile-calculator",
      "mode-calculator",
    ],
  },
  {
    slug: "mode-calculator",
    title: "Mode Calculator",
    description: "Most frequent value(s) with a frequency table.",
    keywords: ["mode", "most frequent", "frequency", "bimodal", "multimodal"],
    seoTitle: "Mode Calculator - Most Frequent Value and Frequency Table",
    meta: "Find the mode of a data set — the value that appears most often — including bimodal and multimodal data, with a full frequency table.",
    intro:
      "The mode is the value that occurs most often. A data set can have one mode, several modes, or none at all.",
    formulas: [["Mode", "The value(s) with the highest frequency"]],
    example: {
      title: "Example: 3, 7, 7, 2, 9, 3, 7",
      steps: ["7 appears 3 times, 3 appears twice", "Mode = 7"],
    },
    faq: [
      dataFaq,
      [
        "What if every value appears once?",
        "Then there is no mode. The calculator says so rather than listing every value.",
      ],
      [
        "Can there be two modes?",
        "Yes. If two values tie for the highest frequency the data is bimodal, and both are shown.",
      ],
    ],
    related: ["mean-calculator", "median-calculator", "statistics-calculator"],
  },
  {
    slug: "standard-deviation-calculator",
    title: "Standard Deviation Calculator",
    description: "Sample or population standard deviation with full working.",
    keywords: ["standard deviation", "sd", "sigma", "spread", "dispersion"],
    seoTitle: "Standard Deviation Calculator - Sample and Population",
    meta: "Calculate the sample or population standard deviation of a data set, with the mean, sum of squared deviations and variance shown step by step.",
    intro:
      "Standard deviation measures how spread out values are around the mean. A small SD means values cluster tightly; a large SD means they are widely spread.",
    formulas: [
      ["Population", "σ = √(Σ(x − μ)² ÷ N)"],
      ["Sample", "s = √(Σ(x − x̄)² ÷ (n − 1))"],
    ],
    example: {
      title: "Example: 2, 4, 4, 4, 5, 5, 7, 9 (population)",
      steps: ["Mean = 5", "Σ(x − 5)² = 32", "σ² = 32 ÷ 8 = 4", "σ = 2"],
    },
    faq: [
      sampleFaq,
      dataFaq,
      [
        "What does one standard deviation mean?",
        "For roughly normal data, about 68% of values lie within one SD of the mean and about 95% within two.",
      ],
    ],
    related: [
      "variance-calculator",
      "z-score-calculator",
      ...describeRelated.slice(0, 2),
    ],
  },
  {
    slug: "variance-calculator",
    title: "Variance Calculator",
    description: "Sample and population variance of a data set.",
    keywords: ["variance", "s squared", "sigma squared", "dispersion"],
    seoTitle: "Variance Calculator - Sample and Population Variance",
    meta: "Find the sample or population variance of a list of numbers, with the mean, squared deviations and standard deviation worked out step by step.",
    intro:
      "Variance is the average of the squared distances from the mean. Its square root is the standard deviation.",
    formulas: [
      ["Population variance", "σ² = Σ(x − μ)² ÷ N"],
      ["Sample variance", "s² = Σ(x − x̄)² ÷ (n − 1)"],
    ],
    example: {
      title: "Example: 4, 8, 6, 2 (sample)",
      steps: [
        "Mean = 5",
        "Squared deviations: 1, 9, 1, 9 → sum 20",
        "s² = 20 ÷ 3 ≈ 6.667",
      ],
    },
    faq: [
      sampleFaq,
      [
        "Why square the deviations?",
        "So that values above and below the mean don't cancel out, and so larger deviations count more.",
      ],
    ],
    related: [
      "standard-deviation-calculator",
      "statistics-calculator",
      "mean-calculator",
      "range-calculator",
    ],
  },
  {
    slug: "range-calculator",
    title: "Range Calculator",
    description: "Range, minimum and maximum of a data set.",
    keywords: ["range", "maximum", "minimum", "spread", "max min"],
    seoTitle: "Range Calculator - Maximum Minus Minimum",
    meta: "Find the range of a data set — the difference between the largest and smallest values — together with the minimum, maximum, mean and median.",
    intro:
      "The range is the simplest measure of spread: the largest value minus the smallest.",
    formulas: [["Range", "Range = maximum − minimum"]],
    example: {
      title: "Example: 14, 3, 27, 9, 18",
      steps: ["Maximum = 27, minimum = 3", "Range = 24"],
    },
    faq: [
      dataFaq,
      [
        "Why is the range sensitive to outliers?",
        "It uses only the two extreme values. The interquartile range (IQR) ignores the top and bottom quarters and is more robust.",
      ],
    ],
    related: [
      "quartile-calculator",
      "standard-deviation-calculator",
      "statistics-calculator",
    ],
  },
  {
    slug: "quartile-calculator",
    title: "Quartile Calculator",
    description: "Q1, Q2, Q3, interquartile range and outliers.",
    keywords: [
      "quartile",
      "q1",
      "q3",
      "iqr",
      "interquartile range",
      "box plot",
      "outliers",
    ],
    seoTitle: "Quartile Calculator - Q1, Q3, IQR and Outliers",
    meta: "Find the first, second and third quartiles, the interquartile range and outliers of a data set using the school method or Excel's interpolation method.",
    intro:
      "Quartiles split sorted data into four equal parts. The interquartile range (Q3 − Q1) covers the middle half of the data and is used to spot outliers.",
    formulas: [
      ["Interquartile range", "IQR = Q3 − Q1"],
      ["Outlier fences", "Below Q1 − 1.5 × IQR or above Q3 + 1.5 × IQR"],
    ],
    example: {
      title: "Example: 1 to 9 (median of halves)",
      steps: [
        "Median Q2 = 5",
        "Lower half 1–4 → Q1 = 2.5",
        "Upper half 6–9 → Q3 = 7.5",
        "IQR = 5",
      ],
    },
    faq: [
      [
        "Why do calculators give different quartiles?",
        "There are several accepted methods. 'Median of halves' is taught in most schools; 'Interpolated' matches Excel's QUARTILE.INC. Pick the one your course or software uses.",
      ],
      dataFaq,
    ],
    related: [
      "percentile-calculator",
      "median-calculator",
      "range-calculator",
      "statistics-calculator",
    ],
  },
  {
    slug: "percentile-calculator",
    title: "Percentile Calculator",
    description: "Value at a percentile, or the percentile rank of a value.",
    keywords: ["percentile", "percentile rank", "90th percentile", "rank"],
    seoTitle: "Percentile Calculator - Percentile Value and Rank",
    meta: "Find the value at any percentile of a data set (Excel PERCENTILE.INC method), or the percentile rank of a particular value within the data.",
    intro:
      "The pth percentile is the value below which p% of the data falls. You can also go the other way and find what percentile a value sits at.",
    formulas: [
      [
        "Position (0-based)",
        "h = (n − 1) × p ÷ 100, then interpolate between neighbours",
      ],
      ["Percentile rank", "(values below + ½ × values equal) ÷ n × 100"],
    ],
    example: {
      title: "Example: 40th percentile of 15, 20, 35, 40, 50",
      steps: [
        "h = 4 × 0.4 = 1.6",
        "Between 20 (position 1) and 35 (position 2)",
        "20 + 0.6 × 15 = 29",
      ],
    },
    faq: [
      [
        "Is percentile the same as percentage?",
        "No. A percentage is a score out of 100; a percentile tells you what share of people scored below you.",
      ],
      dataFaq,
    ],
    related: ["quartile-calculator", "z-score-calculator", "median-calculator"],
  },
  {
    slug: "z-score-calculator",
    title: "Z-Score Calculator",
    description: "Standard score and normal-distribution probabilities.",
    keywords: [
      "z score",
      "standard score",
      "normal distribution",
      "probability",
      "bell curve",
    ],
    seoTitle: "Z-Score Calculator - Standard Score and Probability",
    meta: "Calculate the z-score of a value from the mean and standard deviation, plus the probability to the left, to the right and between ±z on the normal curve.",
    intro:
      "A z-score tells you how many standard deviations a value is from the mean. With a normal distribution it converts directly into a probability.",
    formulas: [
      ["Z-score", "z = (x − μ) ÷ σ"],
      ["Left-tail probability", "P(Z < z) = Φ(z)"],
    ],
    example: {
      title: "Example: a score of 85 with mean 70 and SD 10",
      steps: [
        "z = (85 − 70) ÷ 10 = 1.5",
        "P(Z < 1.5) ≈ 93.32%, so the score beats about 93% of results",
      ],
    },
    faq: [
      [
        "What is a good z-score?",
        "It depends on context. Positive means above average; beyond ±2 is unusual (about 5% of values) and beyond ±3 is rare.",
      ],
      [
        "Do I need normally distributed data?",
        "The z-score itself works for any data, but the probabilities assume a normal distribution.",
      ],
    ],
    related: [
      "standard-deviation-calculator",
      "percentile-calculator",
      "mean-calculator",
    ],
  },
  {
    slug: "correlation-calculator",
    title: "Correlation Calculator",
    description: "Pearson correlation coefficient (r) and r² for paired data.",
    keywords: [
      "correlation",
      "pearson",
      "r",
      "coefficient",
      "relationship",
      "r squared",
    ],
    seoTitle: "Correlation Calculator - Pearson Correlation Coefficient",
    meta: "Calculate the Pearson correlation coefficient r and r² for two lists of paired numbers, with a plain-language description of the strength and direction.",
    intro:
      "Correlation measures how closely two variables move together in a straight-line relationship, from −1 (perfect negative) to +1 (perfect positive).",
    formulas: [["Pearson r", "r = Σ(x − x̄)(y − ȳ) ÷ √(Σ(x − x̄)² × Σ(y − ȳ)²)"]],
    example: {
      title: "Example: X = 1, 2, 3, 4, 5 and Y = 2, 4, 5, 4, 5",
      steps: [
        "Σ(x − x̄)(y − ȳ) = 6",
        "Σ(x − x̄)² = 10, Σ(y − ȳ)² = 6",
        "r = 6 ÷ √60 ≈ 0.775 — strong positive",
      ],
    },
    faq: [
      [
        "Does correlation mean causation?",
        "No. Two things can move together because of a third factor or by chance. Correlation only shows association.",
      ],
      [
        "Why is r undefined?",
        "If all X values (or all Y values) are identical there is no variation to correlate.",
      ],
      dataFaq,
    ],
    related: [
      "regression-calculator",
      "statistics-calculator",
      "slope-calculator",
    ],
  },
  {
    slug: "regression-calculator",
    title: "Regression Calculator",
    description:
      "Least-squares linear regression line, r², residuals and predictions.",
    keywords: [
      "regression",
      "linear regression",
      "line of best fit",
      "least squares",
      "trend line",
      "prediction",
    ],
    seoTitle: "Linear Regression Calculator - Line of Best Fit",
    meta: "Fit a least-squares regression line y = a + bx to paired data. Get the slope, intercept, r², standard error, residuals and predictions for new x values.",
    intro:
      "Linear regression finds the straight line that best fits your data by minimising the squared vertical distances from the points to the line.",
    formulas: [
      ["Slope", "b = Σ(x − x̄)(y − ȳ) ÷ Σ(x − x̄)²"],
      ["Intercept", "a = ȳ − b x̄"],
      ["Coefficient of determination", "r² = 1 − SS_residual ÷ SS_total"],
    ],
    example: {
      title: "Example: X = 1, 2, 3, 4 and Y = 3, 5, 7, 9",
      steps: [
        "b = 2, a = 1",
        "y = 2x + 1, r² = 1 (a perfect fit)",
        "Prediction at x = 10: y = 21",
      ],
    },
    faq: [
      [
        "How far can I trust a prediction?",
        "Predictions are most reliable inside the range of your X data. Extrapolating far beyond it assumes the straight-line pattern continues.",
      ],
      [
        "What does r² tell me?",
        "The share of the variation in Y explained by the line. 0.8 means 80% is explained.",
      ],
      dataFaq,
    ],
    related: [
      "correlation-calculator",
      "slope-calculator",
      "statistics-calculator",
    ],
  },
]);
