import { defineAll } from "../define";

const estimateFaq: [string, string] = [
  "How accurate is this?",
  "It is an estimate based on population averages. Individual results vary with genetics, muscle mass, health conditions and medication. Use it as a starting point and talk to a doctor or registered dietitian for personal advice.",
];

export const healthCalculators = defineAll("health", [
  {
    slug: "bmi-calculator",
    title: "BMI Calculator",
    description: "Body mass index with WHO category and healthy weight range.",
    keywords: [
      "bmi",
      "body mass index",
      "overweight",
      "obese",
      "healthy weight",
    ],
    seoTitle: "BMI Calculator - Body Mass Index for Adults",
    meta: "Calculate your BMI in metric or imperial units, see your WHO weight category and the healthy weight range for your height. Includes Asian BMI cut-offs.",
    intro:
      "Body mass index (BMI) compares your weight with your height. It is a quick screening tool for adults, not a measure of body fat or health on its own.",
    formulas: [
      ["BMI", "BMI = weight (kg) ÷ height (m)²"],
      ["Imperial", "BMI = 703 × weight (lb) ÷ height (in)²"],
    ],
    example: {
      title: "Example: 70 kg and 175 cm",
      steps: [
        "Height = 1.75 m, squared = 3.0625",
        "BMI = 70 ÷ 3.0625 ≈ 22.9",
        "Category: normal weight (18.5–24.9)",
      ],
    },
    faq: [
      [
        "What BMI is healthy for Indians?",
        "Indian and other Asian guidelines use lower cut-offs because health risks start at lower BMIs: 18.5–22.9 normal, 23–24.9 overweight and 25 or more obese.",
      ],
      [
        "Is BMI accurate for athletes?",
        "Not always. Muscle is dense, so muscular people can have a high BMI without excess fat. Waist measurements or body-fat estimates add context.",
      ],
      [
        "Can children use this calculator?",
        "No. Children and teenagers need age- and sex-specific BMI percentiles.",
      ],
    ],
    related: [
      "ideal-weight-calculator",
      "body-fat-calculator",
      "waist-to-height-ratio-calculator",
      "calorie-calculator",
      "bmr-calculator",
    ],
  },
  {
    slug: "bmr-calculator",
    title: "BMR Calculator",
    description:
      "Basal metabolic rate using Mifflin-St Jeor, Harris-Benedict and Katch-McArdle.",
    keywords: [
      "bmr",
      "basal metabolic rate",
      "resting metabolism",
      "mifflin st jeor",
      "harris benedict",
    ],
    seoTitle: "BMR Calculator - Basal Metabolic Rate (Mifflin-St Jeor)",
    meta: "Estimate your basal metabolic rate — the calories your body burns at rest — with the Mifflin-St Jeor, revised Harris-Benedict and Katch-McArdle equations.",
    intro:
      "Your BMR is the energy your body needs at complete rest to keep you alive: breathing, circulation and cell repair. It is usually the largest part of daily energy use.",
    formulas: [
      ["Mifflin-St Jeor (men)", "BMR = 10W + 6.25H − 5A + 5"],
      [
        "Mifflin-St Jeor (women)",
        "BMR = 10W + 6.25H − 5A − 161",
        "W = weight in kg, H = height in cm, A = age in years.",
      ],
      ["Katch-McArdle", "BMR = 370 + 21.6 × lean body mass (kg)"],
    ],
    example: {
      title: "Example: man, 30 years, 70 kg, 175 cm",
      steps: [
        "10 × 70 = 700",
        "6.25 × 175 = 1,093.75",
        "− 5 × 30 = −150, + 5",
        "BMR ≈ 1,649 kcal/day",
      ],
    },
    faq: [
      [
        "Which formula is best?",
        "Mifflin-St Jeor is generally the most accurate for most adults. Katch-McArdle can be better if you know your body-fat percentage.",
      ],
      estimateFaq,
    ],
    related: [
      "tdee-calculator",
      "calorie-calculator",
      "macro-calculator",
      "bmi-calculator",
    ],
  },
  {
    slug: "tdee-calculator",
    title: "TDEE Calculator",
    description: "Total daily energy expenditure from BMR and activity level.",
    keywords: [
      "tdee",
      "maintenance calories",
      "daily energy expenditure",
      "activity level",
    ],
    seoTitle: "TDEE Calculator - Total Daily Energy Expenditure",
    meta: "Estimate your total daily energy expenditure (maintenance calories) from your BMR and activity level, with a table for every activity level.",
    intro:
      "TDEE is the total number of calories you burn in a day, including exercise and everyday movement. Eating this amount maintains your weight.",
    formulas: [
      ["TDEE", "TDEE = BMR × activity multiplier"],
      [
        "Multipliers",
        "1.2 sedentary · 1.375 light · 1.55 moderate · 1.725 very active · 1.9 extra active",
      ],
    ],
    example: {
      title: "Example: BMR 1,649 kcal, moderately active",
      steps: ["TDEE = 1,649 × 1.55", "TDEE ≈ 2,556 kcal/day"],
    },
    faq: [
      [
        "Which activity level should I pick?",
        "Most people overestimate. If you have a desk job and work out three times a week, 'lightly' or 'moderately active' is usually right.",
      ],
      estimateFaq,
    ],
    related: [
      "bmr-calculator",
      "calorie-calculator",
      "macro-calculator",
      "protein-calculator",
    ],
  },
  {
    slug: "calorie-calculator",
    title: "Calorie Calculator",
    description: "Daily calories to maintain, lose or gain weight.",
    keywords: [
      "calories",
      "calorie deficit",
      "weight loss calories",
      "daily calories",
      "diet",
    ],
    seoTitle: "Calorie Calculator - Daily Calories to Lose or Gain Weight",
    meta: "Estimate how many calories you need each day to maintain, lose or gain weight, based on your BMR, activity level and goal, with safe minimum limits.",
    intro:
      "This calculator estimates your maintenance calories and adjusts them for your goal. A moderate deficit or surplus is easier to sustain than extreme changes.",
    formulas: [
      ["Maintenance", "TDEE = BMR (Mifflin-St Jeor) × activity factor"],
      [
        "Goal",
        "Target = TDEE − 250 to 500 kcal (loss) or + 250 to 500 kcal (gain)",
      ],
    ],
    example: {
      title:
        "Example: woman, 28, 60 kg, 165 cm, lightly active, aiming to lose weight",
      steps: [
        "BMR ≈ 1,330 kcal",
        "TDEE ≈ 1,829 kcal",
        "Target = 1,829 − 500 ≈ 1,329 kcal/day",
      ],
    },
    faq: [
      [
        "Why won't it go below 1,200 or 1,500 kcal?",
        "Very low-calorie diets can lack nutrients and should be medically supervised. The calculator shows a commonly used minimum instead and explains why.",
      ],
      [
        "How fast will I lose weight?",
        "A 500 kcal daily deficit is often quoted as about 0.5 kg a week, but water, hormones and metabolic adaptation make real progress uneven.",
      ],
      estimateFaq,
    ],
    related: [
      "tdee-calculator",
      "macro-calculator",
      "protein-calculator",
      "bmi-calculator",
    ],
  },
  {
    slug: "ideal-weight-calculator",
    title: "Ideal Weight Calculator",
    description:
      "Healthy weight range and Devine, Robinson, Miller and Hamwi formulas.",
    keywords: [
      "ideal weight",
      "ideal body weight",
      "healthy weight",
      "ibw",
      "devine",
    ],
    seoTitle: "Ideal Weight Calculator - Healthy Weight for Your Height",
    meta: "Find a healthy weight range for your height based on BMI, plus ideal body weight estimates from the Devine, Robinson, Miller and Hamwi formulas.",
    intro:
      "There is no single perfect weight. This calculator shows the BMI-based healthy range for your height alongside four classic ideal-body-weight formulas.",
    formulas: [
      ["Devine (men)", "50 kg + 2.3 kg per inch over 5 ft"],
      ["Devine (women)", "45.5 kg + 2.3 kg per inch over 5 ft"],
      ["BMI range", "18.5 × height² to 24.9 × height²"],
    ],
    example: {
      title: "Example: man, 5 ft 10 in (177.8 cm)",
      steps: [
        "10 inches over 5 ft",
        "Devine: 50 + 23 = 73 kg",
        "BMI range: 58.5 – 78.7 kg",
      ],
    },
    faq: [
      [
        "Why do the formulas disagree?",
        "They were fitted to different populations, many for medication dosing. Treat them as a range, not a target.",
      ],
      [
        "Is the range different for Asians?",
        "Asian guidelines treat BMI 23 as the start of overweight, so aim for the lower part of the range.",
      ],
      estimateFaq,
    ],
    related: ["bmi-calculator", "body-fat-calculator", "calorie-calculator"],
  },
  {
    slug: "body-fat-calculator",
    title: "Body Fat Calculator",
    description: "Body fat percentage using the U.S. Navy tape-measure method.",
    keywords: ["body fat", "body fat percentage", "navy method", "lean mass"],
    seoTitle: "Body Fat Calculator - U.S. Navy Method",
    meta: "Estimate your body fat percentage from height, neck, waist and hip measurements using the U.S. Navy formula, with the ACE fitness category.",
    intro:
      "The U.S. Navy method estimates body fat from a few tape measurements. It needs no special equipment and is reasonably accurate for most adults.",
    formulas: [
      [
        "Men",
        "%BF = 495 ÷ (1.0324 − 0.19077 log₁₀(waist − neck) + 0.15456 log₁₀(height)) − 450",
      ],
      [
        "Women",
        "%BF = 495 ÷ (1.29579 − 0.35004 log₁₀(waist + hip − neck) + 0.221 log₁₀(height)) − 450",
        "All measurements in centimetres.",
      ],
    ],
    example: {
      title: "Example: man, 178 cm, waist 85 cm, neck 38 cm",
      steps: [
        "waist − neck = 47",
        "%BF = 495 ÷ (1.0324 − 0.3190 + 0.3478) − 450",
        "%BF ≈ 16.4% (fitness range)",
      ],
    },
    faq: [
      [
        "How do I measure correctly?",
        "Measure the neck just below the larynx, the waist at the navel (men) or narrowest point (women), and the hips at their widest. Keep the tape level and snug, not tight.",
      ],
      estimateFaq,
    ],
    related: [
      "bmi-calculator",
      "waist-to-height-ratio-calculator",
      "ideal-weight-calculator",
      "bmr-calculator",
    ],
  },
  {
    slug: "waist-to-height-ratio-calculator",
    title: "Waist-to-Height Ratio Calculator",
    description: "Waist-to-height ratio and health risk category.",
    keywords: [
      "waist to height ratio",
      "whtr",
      "central obesity",
      "belly fat",
      "waist",
    ],
    seoTitle: "Waist-to-Height Ratio Calculator - Health Risk Check",
    meta: "Divide your waist by your height to check for central obesity. Keeping your waist below half your height is linked to lower health risk.",
    intro:
      "Fat around the middle is linked to heart disease and type 2 diabetes. The waist-to-height ratio is a simple screening measure that works across heights and ethnic groups.",
    formulas: [
      ["Ratio", "WHtR = waist ÷ height"],
      ["Guide", "0.4–0.49 healthy · 0.5–0.59 increased risk · 0.6+ high risk"],
    ],
    example: {
      title: "Example: waist 80 cm, height 175 cm",
      steps: ["80 ÷ 175 ≈ 0.46", "Healthy range"],
    },
    faq: [
      [
        "Why is this better than BMI alone?",
        "BMI can't tell where fat is stored. Waist size captures abdominal fat, which carries more health risk.",
      ],
      estimateFaq,
    ],
    related: [
      "bmi-calculator",
      "body-fat-calculator",
      "ideal-weight-calculator",
    ],
  },
  {
    slug: "water-intake-calculator",
    title: "Water Intake Calculator",
    description: "Estimated daily fluid needs from body weight and exercise.",
    keywords: [
      "water intake",
      "hydration",
      "how much water",
      "litres per day",
      "fluid",
    ],
    seoTitle: "Water Intake Calculator - How Much Water to Drink a Day",
    meta: "Estimate how much water to drink each day based on your body weight and exercise, in litres, glasses and fluid ounces. Includes when you may need more.",
    intro:
      "A common rule of thumb is 30–35 ml of fluid per kg of body weight, plus extra for exercise. Food and other drinks count towards the total.",
    formulas: [
      [
        "Daily fluids",
        "30–35 ml × body weight (kg) + about 500 ml per hour of exercise",
      ],
    ],
    example: {
      title: "Example: 70 kg, 45 minutes of exercise",
      steps: [
        "Base: 2.1 – 2.45 L",
        "Exercise: + 0.375 L",
        "Total ≈ 2.5 – 2.8 L",
      ],
    },
    faq: [
      [
        "Do tea and coffee count?",
        "Yes. Most drinks count towards fluid intake, and food such as fruit and dal provides some water too.",
      ],
      [
        "Can I drink too much?",
        "Yes. Drinking far more than you need can dilute blood sodium. Spread intake over the day and drink to thirst.",
      ],
      estimateFaq,
    ],
    related: ["calorie-calculator", "protein-calculator", "bmi-calculator"],
  },
  {
    slug: "protein-calculator",
    title: "Protein Calculator",
    description: "Daily protein needs by body weight and activity goal.",
    keywords: [
      "protein",
      "protein intake",
      "grams of protein",
      "muscle gain",
      "rda",
    ],
    seoTitle: "Protein Calculator - How Much Protein Do You Need?",
    meta: "Work out how many grams of protein to eat each day based on your weight and goal, from the 0.8 g/kg adult minimum to 1.6–2.2 g/kg for muscle gain.",
    intro:
      "Protein needs scale with body weight. The adult minimum is 0.8 g per kg; active people, older adults and anyone building muscle benefit from more.",
    formulas: [["Protein", "Daily grams = body weight (kg) × grams per kg"]],
    example: {
      title: "Example: 70 kg, strength training",
      steps: [
        "70 × 1.6 = 112 g",
        "70 × 2.2 = 154 g",
        "Target: 112–154 g a day, about 37–51 g per meal",
      ],
    },
    faq: [
      [
        "Is too much protein harmful?",
        "For healthy people, intakes up to about 2 g/kg are considered safe. People with kidney disease should follow medical advice.",
      ],
      [
        "What are good vegetarian sources?",
        "Dal, chana, rajma, paneer, curd, soy, tofu, milk, nuts and seeds. Combining pulses and grains improves protein quality.",
      ],
      estimateFaq,
    ],
    related: ["macro-calculator", "calorie-calculator", "tdee-calculator"],
  },
  {
    slug: "macro-calculator",
    title: "Macro Calculator",
    description:
      "Split daily calories into grams of protein, carbohydrates and fat.",
    keywords: [
      "macros",
      "macronutrients",
      "protein carbs fat",
      "iifym",
      "diet plan",
    ],
    seoTitle: "Macro Calculator - Protein, Carbs and Fat in Grams",
    meta: "Turn a daily calorie target into grams of protein, carbohydrate and fat using balanced, high-protein, low-carb or custom splits.",
    intro:
      "Macronutrients are protein, carbohydrates and fat. Protein and carbs provide 4 kcal per gram and fat 9 kcal per gram.",
    formulas: [
      ["Protein (g)", "calories × protein% ÷ 4"],
      ["Carbs (g)", "calories × carbs% ÷ 4"],
      ["Fat (g)", "calories × fat% ÷ 9"],
    ],
    example: {
      title: "Example: 2,000 kcal, balanced 30/40/30",
      steps: [
        "Protein: 600 kcal ÷ 4 = 150 g",
        "Carbs: 800 kcal ÷ 4 = 200 g",
        "Fat: 600 kcal ÷ 9 ≈ 67 g",
      ],
    },
    faq: [
      [
        "Which split is best?",
        "The best split is one you can stick to while meeting your protein needs. Total calories matter most for weight change.",
      ],
      estimateFaq,
    ],
    related: ["calorie-calculator", "protein-calculator", "tdee-calculator"],
  },
  {
    slug: "heart-rate-calculator",
    title: "Heart Rate Calculator",
    description:
      "Maximum heart rate and training zones (Karvonen or % of max).",
    keywords: [
      "heart rate",
      "target heart rate",
      "max heart rate",
      "heart rate zones",
      "karvonen",
      "cardio",
    ],
    seoTitle: "Heart Rate Calculator - Max Heart Rate and Training Zones",
    meta: "Estimate your maximum heart rate and five training zones from your age. Add your resting heart rate for personalised Karvonen zones.",
    intro:
      "Training zones help you exercise at the right intensity — easy for recovery and endurance, harder for fitness gains.",
    formulas: [
      ["Maximum heart rate", "HRmax = 220 − age (Tanaka: 208 − 0.7 × age)"],
      ["Karvonen target", "Target = resting + (HRmax − resting) × intensity"],
    ],
    example: {
      title: "Example: age 40, resting 60 bpm, 70% intensity",
      steps: [
        "HRmax = 180",
        "Reserve = 120",
        "Target = 60 + 120 × 0.7 = 144 bpm",
      ],
    },
    faq: [
      [
        "How do I measure resting heart rate?",
        "Count your pulse for 60 seconds just after waking, before getting up. Average it over a few mornings.",
      ],
      [
        "Is it safe to train at maximum?",
        "Check with a doctor before starting vigorous exercise, especially if you have a heart condition or take medication.",
      ],
      estimateFaq,
    ],
    related: ["pace-calculator", "calorie-calculator", "tdee-calculator"],
  },
]);
