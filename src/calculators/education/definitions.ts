import { defineAll } from "../define";

const rulesFaq: [string, string] = [
  "Which formula does my university use?",
  "Rules differ between boards and universities. Check your mark sheet, prospectus or the institution's academic regulations, and choose the matching option.",
];

export const educationCalculators = defineAll("education", [
  {
    slug: "gpa-calculator",
    title: "GPA Calculator",
    description:
      "Credit-weighted grade point average on a 10-point or 4.0 scale.",
    keywords: ["gpa", "sgpa", "grade point average", "credits", "semester gpa"],
    seoTitle: "GPA Calculator - Semester GPA on 10-Point or 4.0 Scale",
    meta: "Calculate your semester GPA (SGPA) from course credits and grades on a 10-point (O, A+, A…) or 4.0 (A, A−, B+…) scale, or enter grade points directly.",
    intro:
      "Your GPA is the credit-weighted average of your grade points: courses with more credits count for more.",
    formulas: [["GPA", "GPA = Σ(credits × grade points) ÷ Σ credits"]],
    example: {
      title: "Example: 4-credit A+ (9), 3-credit A (8), 2-credit O (10)",
      steps: [
        "Σ = 4 × 9 + 3 × 8 + 2 × 10 = 80",
        "Σ credits = 9",
        "GPA = 80 ÷ 9 ≈ 8.89",
      ],
    },
    faq: [
      [
        "My university uses different grade points. Can I still use this?",
        "Yes. Choose 'Grade points (custom scale)' and type the points from your grade card for each course.",
      ],
      [
        "Do failed courses count?",
        "Usually yes: an F carries 0 points but its credits still count, lowering the GPA until the course is cleared. Check your university's rules.",
      ],
      rulesFaq,
    ],
    related: [
      "cgpa-calculator",
      "cgpa-to-percentage-calculator",
      "grade-calculator",
      "weighted-average-calculator",
    ],
  },
  {
    slug: "cgpa-calculator",
    title: "CGPA Calculator",
    description:
      "Cumulative GPA across semesters, credit-weighted or simple average.",
    keywords: ["cgpa", "cumulative gpa", "overall gpa", "semester", "sgpa"],
    seoTitle: "CGPA Calculator - Cumulative GPA Across Semesters",
    meta: "Calculate your CGPA from semester SGPAs. Use credit weighting if your university does, or leave credits blank for a simple average of semesters.",
    intro:
      "CGPA combines your results across semesters. Most universities weight each semester by its credits; some take a simple average.",
    formulas: [
      ["Credit-weighted", "CGPA = Σ(SGPA × credits) ÷ Σ credits"],
      ["Simple average", "CGPA = Σ SGPA ÷ number of semesters"],
    ],
    example: {
      title: "Example: SGPAs 8.2 (22 credits), 8.6 (24), 7.9 (20), 9.0 (24)",
      steps: [
        "Σ(SGPA × credits) = 180.4 + 206.4 + 158 + 216 = 760.8",
        "Σ credits = 90",
        "CGPA = 760.8 ÷ 90 ≈ 8.45",
      ],
    },
    faq: [
      rulesFaq,
      [
        "How do I convert CGPA to a percentage?",
        "Use the CGPA to percentage calculator and pick your board's or university's formula.",
      ],
    ],
    related: [
      "gpa-calculator",
      "cgpa-to-percentage-calculator",
      "percentage-to-cgpa-calculator",
    ],
  },
  {
    slug: "percentage-to-cgpa-calculator",
    title: "Percentage to CGPA Calculator",
    description:
      "Convert a percentage to CGPA using CBSE, AICTE or a custom formula.",
    keywords: [
      "percentage to cgpa",
      "marks to cgpa",
      "convert percentage",
      "cbse",
      "aicte",
    ],
    seoTitle: "Percentage to CGPA Calculator - CBSE, AICTE and Custom",
    meta: "Convert your percentage to a CGPA on a 10-point scale using the CBSE (÷ 9.5), AICTE or simple ÷ 10 formula, or your university's own multiplier.",
    intro:
      "Applications and forms often ask for a CGPA when you only have a percentage, or the other way round. The right formula depends on the institution.",
    formulas: [
      ["CBSE", "CGPA = percentage ÷ 9.5"],
      ["AICTE", "CGPA = percentage ÷ 10 + 0.75"],
      ["Custom", "CGPA = percentage ÷ multiplier"],
    ],
    example: {
      title: "Example: 80% using the CBSE formula",
      steps: ["CGPA = 80 ÷ 9.5", "CGPA ≈ 8.42"],
    },
    faq: [
      rulesFaq,
      [
        "Why 9.5 for CBSE?",
        "CBSE found that the average of students scoring in the 90–100 band was about 95%, so it uses 9.5 as the multiplier for its 10-point grades.",
      ],
    ],
    related: [
      "cgpa-to-percentage-calculator",
      "cgpa-calculator",
      "marks-percentage-calculator",
    ],
  },
  {
    slug: "cgpa-to-percentage-calculator",
    title: "CGPA to Percentage Calculator",
    description:
      "Convert CGPA to a percentage using CBSE, AICTE or a custom formula.",
    keywords: [
      "cgpa to percentage",
      "gpa to percentage",
      "convert cgpa",
      "cbse 9.5",
      "aicte formula",
    ],
    seoTitle: "CGPA to Percentage Calculator - CBSE, AICTE, Custom",
    meta: "Convert CGPA to a percentage with the CBSE (× 9.5), AICTE ((CGPA − 0.75) × 10) or simple × 10 formula, or enter your university's own multiplier.",
    intro:
      "Employers and admissions forms often ask for a percentage. Use the formula your board or university specifies; results from other common formulas are shown for comparison.",
    formulas: [
      ["CBSE", "percentage = CGPA × 9.5"],
      ["AICTE", "percentage = (CGPA − 0.75) × 10"],
      ["Simple", "percentage = CGPA × 10"],
    ],
    example: {
      title: "Example: CGPA 8.4",
      steps: [
        "CBSE: 8.4 × 9.5 = 79.8%",
        "AICTE: (8.4 − 0.75) × 10 = 76.5%",
        "Simple: 84%",
      ],
    },
    faq: [
      rulesFaq,
      [
        "Can I write the converted percentage on applications?",
        "Only if the institution accepts it. Many ask for the conversion formula from your university's regulations or a certificate.",
      ],
    ],
    related: [
      "percentage-to-cgpa-calculator",
      "cgpa-calculator",
      "gpa-calculator",
    ],
  },
  {
    slug: "marks-percentage-calculator",
    title: "Marks Percentage Calculator",
    description: "Overall exam percentage from subject marks.",
    keywords: [
      "marks percentage",
      "exam percentage",
      "percentage of marks",
      "board exam",
      "total marks",
    ],
    seoTitle: "Marks Percentage Calculator - Exam Percentage by Subject",
    meta: "Add your marks for each subject to get the overall percentage, total marks and each subject's percentage. Works with different maximum marks per subject.",
    intro:
      "Enter the marks obtained and maximum marks for each subject. Subjects can have different maximums, such as 80 + 20 for theory and practical.",
    formulas: [
      [
        "Percentage",
        "percentage = total marks obtained ÷ total maximum marks × 100",
      ],
    ],
    example: {
      title: "Example: five subjects out of 100: 88, 92, 76, 81, 95",
      steps: ["Total = 432 out of 500", "Percentage = 432 ÷ 500 × 100 = 86.4%"],
    },
    faq: [
      [
        "Is 'best of five' different?",
        "Yes. Some boards calculate the percentage from your best five subjects. Enter only those subjects to get that figure.",
      ],
      rulesFaq,
    ],
    related: [
      "percentage-calculator",
      "grade-calculator",
      "percentage-to-cgpa-calculator",
    ],
  },
  {
    slug: "grade-calculator",
    title: "Grade Calculator",
    description: "Letter grade and grade points from marks.",
    keywords: [
      "grade",
      "letter grade",
      "marks to grade",
      "grade points",
      "grading scale",
    ],
    seoTitle: "Grade Calculator - Letter Grade From Marks",
    meta: "Convert marks into a percentage and letter grade on a 10-point (O, A+, A…) or 4.0 (A, A−, B+…) scale, and see how many marks you need for the next grade.",
    intro:
      "Turn a score into a letter grade and grade points, and see how close you are to the next grade boundary.",
    formulas: [
      ["Percentage", "marks ÷ maximum × 100"],
      ["Grade", "The highest grade whose minimum percentage you meet"],
    ],
    example: {
      title: "Example: 78 out of 100 on the 10-point scale",
      steps: [
        "78%",
        "Grade A (8 points), since A needs 70%",
        "2 more marks for A+ (80%)",
      ],
    },
    faq: [
      rulesFaq,
      [
        "Why isn't A+ worth more than A on the 4.0 scale?",
        "Most US institutions cap the GPA scale at 4.0, so A+ and A both earn 4.0 points.",
      ],
    ],
    related: [
      "gpa-calculator",
      "marks-percentage-calculator",
      "exam-score-calculator",
    ],
  },
  {
    slug: "attendance-calculator",
    title: "Attendance Calculator",
    description: "Attendance percentage and how many classes you can miss.",
    keywords: [
      "attendance",
      "attendance percentage",
      "bunk",
      "classes missed",
      "75 percent",
    ],
    seoTitle: "Attendance Calculator - Percentage and Classes You Can Miss",
    meta: "Calculate your attendance percentage and see how many classes you can miss while staying above 75% — or how many you must attend to get back above it.",
    intro:
      "Many colleges require 75% attendance to sit exams. Check where you stand and how much margin you have.",
    formulas: [
      ["Attendance", "attended ÷ total × 100"],
      [
        "Classes you can miss",
        "largest x with attended ÷ (total + x) ≥ required",
      ],
    ],
    example: {
      title: "Example: 45 of 60 classes, 75% required",
      steps: [
        "Attendance = 75%",
        "You can miss 0 more classes",
        "Attending 1 more class raises it to 75.4%",
      ],
    },
    faq: [
      [
        "What if I'm below 75%?",
        "The calculator shows how many classes in a row you need to attend to recover. Ask your institution about medical or condonation rules.",
      ],
    ],
    related: [
      "required-attendance-calculator",
      "percentage-calculator",
      "study-time-calculator",
    ],
  },
  {
    slug: "required-attendance-calculator",
    title: "Required Attendance Calculator",
    description:
      "Classes needed to reach the required attendance, and whether it's still possible.",
    keywords: [
      "required attendance",
      "classes needed",
      "attendance shortage",
      "eligibility",
      "75 attendance",
    ],
    seoTitle: "Required Attendance Calculator - Classes Needed for 75%",
    meta: "Find how many consecutive classes you must attend to reach 75% (or any requirement), and whether it is still possible with the classes left this term.",
    intro:
      "Short of the attendance requirement? Work out exactly how many classes you need and whether the remaining term is long enough.",
    formulas: [
      [
        "Classes needed",
        "x = ⌈(required × total − 100 × attended) ÷ (100 − required)⌉",
      ],
      ["Best possible", "(attended + remaining) ÷ (total + remaining) × 100"],
    ],
    example: {
      title: "Example: 30 of 50 attended, 75% needed, 40 classes left",
      steps: [
        "Current: 60%",
        "Need 30 classes in a row: 60 ÷ 80 = 75%",
        "Best possible: 70 ÷ 90 ≈ 77.8%, so it's achievable",
      ],
    },
    faq: [
      [
        "Does this include classes I will miss?",
        "It assumes you attend every class until you reach the target. Missing any extends the number needed.",
      ],
    ],
    related: [
      "attendance-calculator",
      "study-time-calculator",
      "exam-score-calculator",
    ],
  },
  {
    slug: "exam-score-calculator",
    title: "Exam Score Calculator",
    description: "Score needed in the final exam to reach a target grade.",
    keywords: [
      "final exam",
      "required score",
      "what do i need",
      "final grade",
      "exam weight",
    ],
    seoTitle: "Exam Score Calculator - Marks Needed in the Final Exam",
    meta: "Find the score you need in your final exam to reach a target overall grade, from your current grade and the final exam's weight.",
    intro:
      "If the final exam is worth part of your overall grade, work out exactly what you need to score to hit your target.",
    formulas: [
      ["Required score", "needed = (target − current × (1 − weight)) ÷ weight"],
    ],
    example: {
      title: "Example: current 78%, final worth 40%, target 85%",
      steps: ["needed = (85 − 78 × 0.6) ÷ 0.4", "= (85 − 46.8) ÷ 0.4 = 95.5%"],
    },
    faq: [
      [
        "What if the result is over 100%?",
        "Then the target can't be reached even with full marks; the calculator says so and shows your best possible grade.",
      ],
    ],
    related: [
      "grade-calculator",
      "weighted-average-calculator",
      "study-time-calculator",
    ],
  },
  {
    slug: "weighted-average-calculator",
    title: "Weighted Average Calculator",
    description: "Weighted mean of scores or values with any weights.",
    keywords: [
      "weighted average",
      "weighted mean",
      "weights",
      "weighted marks",
      "weighted score",
    ],
    seoTitle: "Weighted Average Calculator - Weighted Mean of Scores",
    meta: "Calculate a weighted average of marks, scores or prices with any weights — percentages, credits or quantities — with the working shown step by step.",
    intro:
      "In a weighted average some values count more than others, for example a final exam worth 50% and assignments worth 20%.",
    formulas: [["Weighted average", "Σ(value × weight) ÷ Σ weights"]],
    example: {
      title: "Example: assignments 85 (20%), midterm 72 (30%), final 90 (50%)",
      steps: [
        "Σ = 85 × 20 + 72 × 30 + 90 × 50 = 8,360",
        "Σ weights = 100",
        "Weighted average = 83.6",
      ],
    },
    faq: [
      [
        "Do the weights need to add up to 100?",
        "No. The calculator divides by the total weight, so 2, 3 and 5 give the same answer as 20%, 30% and 50%.",
      ],
    ],
    related: ["mean-calculator", "gpa-calculator", "exam-score-calculator"],
  },
  {
    slug: "study-time-calculator",
    title: "Study Time Calculator",
    description:
      "Daily study hours needed to cover the syllabus before an exam.",
    keywords: [
      "study time",
      "study plan",
      "study hours",
      "exam preparation",
      "timetable",
    ],
    seoTitle: "Study Time Calculator - Daily Hours to Finish Your Syllabus",
    meta: "Plan exam preparation: enter the topics left, hours per topic, days available, rest days and revision time to see how many hours to study each day.",
    intro:
      "Break your syllabus into topics and estimate how long each takes. The calculator spreads the work, plus revision, over the days you have.",
    formulas: [
      ["Total hours", "topics × hours per topic × (1 + revision %)"],
      ["Per day", "total hours ÷ (days − rest days)"],
    ],
    example: {
      title: "Example: 20 topics × 3 h, 25% revision, 30 days with 4 rest days",
      steps: [
        "Learning = 60 h, revision = 15 h",
        "Total = 75 h over 26 days",
        "≈ 2.9 hours a day",
      ],
    },
    faq: [
      [
        "How long should a study session be?",
        "Many students find 45–60 minute blocks with short breaks work well. Spaced revision beats last-minute cramming.",
      ],
    ],
    related: [
      "exam-score-calculator",
      "attendance-calculator",
      "time-converter",
    ],
  },
]);
