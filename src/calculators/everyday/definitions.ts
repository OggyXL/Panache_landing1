import { defineAll } from "../define";

const randomFaq: [string, string] = [
  "Is it truly random?",
  "It uses your browser's cryptographically secure random number generator, the same kind of source used for security keys. Every press gives new results, so they cannot be reproduced or predicted, and nothing is sent to a server.",
];
const liveFaq: [string, string] = [
  "Which time zone does the countdown use?",
  "Your device's own clock and time zone. If the event is in another time zone, enter its time converted to yours.",
];
const tariffFaq: [string, string] = [
  "What is a telescopic slab tariff?",
  "Each slab's rate applies only to the units inside that slab. With “100 @ 3.5, 200 @ 5, rest @ 7”, 310 units cost 100 × 3.5 + 200 × 5 + 10 × 7. Some tariffs instead charge all units at a higher rate once you cross a limit; check how your bill is worked out.",
];

export const everydayCalculators = defineAll("everyday", [
  {
    slug: "random-number-generator",
    title: "Random Number Generator",
    description:
      "Random whole or decimal numbers in any range, with or without repeats.",
    keywords: [
      "random number generator",
      "random number",
      "pick a number",
      "rng",
      "lottery number generator",
      "random number between 1 and 100",
    ],
    seoTitle: "Random Number Generator - Any Range, Unique or Not",
    meta: "Generate up to 1,000 random numbers between any minimum and maximum, as whole numbers or decimals, with or without repeats, in your browser.",
    intro:
      "Choose a range and how many numbers you want, whether repeats are allowed, and how many decimal places. Use it for draws, picking winners, sampling or games. Numbers are created in your browser and are different every time.",
    formulas: [
      [
        "Uniform draw",
        "n = min + ⌊r × (max − min + 1)⌋",
        "r is a uniform random number from 0 up to 1, so every whole number in the range is equally likely.",
      ],
      [
        "Without repeats",
        "Shuffle-and-pick (Fisher–Yates)",
        "Each drawn number is removed from the pool, so it cannot come up again.",
      ],
    ],
    example: {
      title: "Example: 5 unique numbers from 1 to 100",
      steps: [
        "Range 1–100 has 100 possible values",
        "Draw 5 without repeats, e.g. 61, 46, 86, 68, 21 (yours will differ)",
        "Sum, smallest and largest are shown for quick checks",
      ],
    },
    faq: [
      randomFaq,
      [
        "Why can't I get more unique numbers than the range?",
        "Without repeats, each value can appear once, so 1 to 10 has only 10 unique numbers. Widen the range, add decimal places or allow repeats.",
      ],
      [
        "How do decimals work?",
        "With 2 decimal places, numbers are drawn from 0.01-steps within the range (for example 1.00, 1.01 … 2.00), each equally likely.",
      ],
      [
        "Is there a limit?",
        "Up to 1,000 numbers per press, to keep the page fast.",
      ],
    ],
    related: [
      "dice-roller",
      "probability-calculator",
      "percentage-split-calculator",
    ],
  },
  {
    slug: "dice-roller",
    title: "Dice Roller",
    description:
      "Roll up to 100 virtual dice (d4 to d100 or custom) with totals and each roll.",
    keywords: [
      "dice roller",
      "roll dice",
      "virtual dice",
      "d20 roller",
      "online dice",
      "ludo dice",
    ],
    seoTitle: "Dice Roller - Roll d4, d6, d8, d10, d12, d20, d100",
    meta: "Roll virtual dice online: choose how many dice and sides (d4 to d100 or custom), add a modifier, and see every roll, the total and the expected average.",
    intro:
      "Pick the number of dice and the type, add an optional modifier, and roll. You see each die, the total, the possible range and the average you would expect, which is handy for board games, ludo, role-playing games and classroom probability.",
    formulas: [
      ["Total", "Total = sum of the rolls + modifier"],
      ["Expected average", "E = N × (S + 1) ÷ 2 + modifier"],
      ["Range", "N + modifier to N × S + modifier"],
    ],
    example: {
      title: "Example: 2d6",
      steps: [
        "Two six-sided dice, no modifier",
        "Possible totals 2 to 12; expected average 2 × 7 ÷ 2 = 7",
        "A roll might show 4 and 3, total 7",
      ],
    },
    faq: [
      [
        "Are the dice fair?",
        "Yes. Every face is equally likely; rolls use your browser's cryptographically secure random source.",
      ],
      [
        "What does 3d8+2 mean?",
        "Roll three eight-sided dice and add 2 to the total. Enter 3 dice, choose d8 and set the modifier to 2.",
      ],
      [
        "Why is 7 the most common total with two dice?",
        "There are 6 ways to make 7 out of 36 combinations (1+6, 2+5, 3+4 and the reverses), more than any other total.",
      ],
    ],
    related: [
      "random-number-generator",
      "probability-calculator",
      "percentage-split-calculator",
    ],
  },
  {
    slug: "anniversary-calculator",
    title: "Anniversary Calculator",
    description:
      "Your next anniversary date, years completed, days to go and traditional gift theme.",
    keywords: [
      "anniversary calculator",
      "wedding anniversary",
      "next anniversary",
      "years married",
      "anniversary gift by year",
      "work anniversary",
    ],
    seoTitle: "Anniversary Calculator - Next Date, Years & Gift Theme",
    meta: "Find your next wedding or work anniversary, how many years are completed, days to go, total days together and the traditional gift theme for milestones.",
    intro:
      "Enter a wedding date (or the start of a job or relationship) to see which anniversary comes next, on what date and weekday, how many days are left and how many days have passed in total. For weddings, the traditional gift theme is shown for well-known milestones.",
    formulas: [
      [
        "Next anniversary",
        "Same day and month in the next year it has not yet passed",
      ],
      ["Years completed", "Whole years from the start date to today"],
    ],
    example: {
      title: "Example: married on 15 August 2001, checked on 24 December 2026",
      steps: [
        "25 years completed (silver anniversary was 15 August 2026)",
        "Next: 26th anniversary on 15 August 2027, a Sunday",
        "234 days to go; 9,262 days since the wedding",
      ],
    },
    faq: [
      [
        "Which anniversaries have traditional gifts?",
        "Widely agreed themes include 1st paper, 2nd cotton, 3rd leather, 5th wood, 10th tin, 15th crystal, 20th china, 25th silver, 30th pearl, 40th ruby, 50th gold and 60th diamond. Lists for other years differ by country, so they are not shown.",
      ],
      [
        "What if the date is 29 February?",
        "In years without 29 February the anniversary is counted on 28 February.",
      ],
      [
        "Can I check a past or future date?",
        "Yes. Set the “As of” date to see the position on any day; leave it empty for today.",
      ],
    ],
    related: [
      "wedding-countdown",
      "age-calculator",
      "date-difference-calculator",
      "event-countdown",
    ],
  },
  {
    slug: "wedding-countdown",
    title: "Wedding Countdown",
    description:
      "A live countdown in days, hours, minutes and seconds to the wedding.",
    keywords: [
      "wedding countdown",
      "days until wedding",
      "how many days to my wedding",
      "shaadi countdown",
      "wedding day timer",
    ],
    seoTitle: "Wedding Countdown - Days, Hours & Minutes to the Big Day",
    meta: "Count down to your wedding or muhurat time live, in days, hours, minutes and seconds, with the total days, weeks and calendar months left.",
    intro:
      "Enter the wedding date and, if you know it, the muhurat or ceremony time. The countdown updates every second and also shows the weeks and calendar months left, useful for planning invitations, shopping and bookings.",
    formulas: [
      ["Time left", "Wedding date-time − current date-time"],
      ["Weeks", "Whole days ÷ 7, with the remaining days"],
    ],
    example: {
      title:
        "Example: wedding on 14 February 2027 at 7:30 PM, checked 24 December 2026 at 10:30 AM",
      steps: [
        "52 days, 9 hours and 0 minutes to go",
        "That is 7 weeks 3 days",
        "Calendar view: 1 month 21 days",
      ],
    },
    faq: [
      liveFaq,
      [
        "What if I don't know the exact time yet?",
        "Leave the time empty; the countdown runs to the start (midnight) of the wedding day.",
      ],
      [
        "What happens after the date?",
        "The calculator shows how long it has been since the wedding instead. For yearly dates, use the anniversary calculator.",
      ],
    ],
    related: [
      "event-countdown",
      "anniversary-calculator",
      "date-difference-calculator",
      "split-bill-calculator",
    ],
  },
  {
    slug: "event-countdown",
    title: "Event Countdown",
    description:
      "A live countdown to any date and time: exams, trips, festivals or launches.",
    keywords: [
      "countdown timer",
      "event countdown",
      "days until",
      "countdown to date",
      "how many days left",
      "exam countdown",
    ],
    seoTitle: "Event Countdown - Live Timer to Any Date & Time",
    meta: "Count down live to any event, such as an exam, trip, festival or launch, in days, hours, minutes and seconds, plus total days, weeks and hours left.",
    intro:
      "Give the event a name and enter its date and time. The countdown updates every second and shows the total days, weeks and hours left. After the event it switches to showing the time since.",
    formulas: [["Time left", "Event date-time − current date-time"]],
    example: {
      title: "Example: New Year 2027, checked 24 December 2026 at 10:30 AM",
      steps: [
        "Event: 1 January 2027 at 00:00",
        "Time left: 7 days 13 h 30 min 0 s",
        "Total: about 7.56 days or 181 hours",
      ],
    },
    faq: [
      liveFaq,
      [
        "Does the countdown keep running if I leave the page open?",
        "Yes, it recalculates every second while the result is showing. It runs only in your browser; nothing is stored on a server.",
      ],
      [
        "How do I count only working days?",
        "This shows calendar time. Use the date difference calculator to count days between two dates.",
      ],
    ],
    related: [
      "wedding-countdown",
      "date-difference-calculator",
      "time-converter",
      "anniversary-calculator",
    ],
  },
  {
    slug: "work-hours-calculator",
    title: "Work Hours Calculator",
    description:
      "Hours worked from start and end times with breaks, or a weekly timesheet with overtime and pay.",
    keywords: [
      "work hours calculator",
      "timesheet calculator",
      "hours worked",
      "overtime calculator",
      "shift hours",
      "working hours",
    ],
    seoTitle: "Work Hours Calculator - Timesheet, Overtime & Pay",
    meta: "Calculate hours worked from start and end times minus breaks, including night shifts, or total a weekly timesheet with daily or weekly overtime and pay.",
    intro:
      "Work out one day's hours from start and end times less unpaid breaks, including shifts past midnight. Or paste a simple weekly timesheet, one line per shift, to get total hours, overtime beyond your daily or weekly limits, and pay at your hourly rate.",
    formulas: [
      [
        "Hours worked",
        "End − start − break (add 24 h if the shift crosses midnight)",
      ],
      [
        "Overtime",
        "Hours over the daily limit in each shift + remaining hours over the weekly limit",
      ],
      ["Pay", "Regular hours × rate + overtime hours × rate × multiplier"],
    ],
    example: {
      title: "Example: the default weekly timesheet",
      steps: [
        "Mon 8 h, Tue 8 h 30 min, Wed 8 h, Thu 9 h 15 min, Fri 7 h 30 min, Sat 4 h",
        "Total 45 h 15 min (45.25 h)",
        "With limits of 9 h a day and 48 h a week, overtime is 15 min (Thursday)",
      ],
    },
    faq: [
      [
        "How do I write the timesheet?",
        "One shift per line: an optional label, the start and end in 24-hour time, then the break in minutes, e.g. “Mon 09:00-17:30 30”. Night shifts like “22:00-06:00” are counted across midnight. Lines starting with # are ignored.",
      ],
      [
        "What overtime limits apply in India?",
        "For factory workers covered by the Factories Act, 1948, overtime is work beyond 9 hours in a day or 48 hours in a week, paid at twice the ordinary rate. Shops, offices and other workplaces follow state Shops and Establishments Acts or your contract, and the new labour codes may change the rules, so check what applies to you.",
      ],
      [
        "How do I convert minutes to decimal hours?",
        "Divide minutes by 60: 7 h 30 min is 7.5 h and 8 h 15 min is 8.25 h. The calculator shows both forms.",
      ],
    ],
    related: [
      "time-converter",
      "date-difference-calculator",
      "sleep-duration-calculator",
      "salary-calculator",
    ],
  },
  {
    slug: "sleep-duration-calculator",
    title: "Sleep Duration Calculator",
    description:
      "Hours slept between bedtime and wake time, and bedtimes that fit 90-minute sleep cycles.",
    keywords: [
      "sleep calculator",
      "sleep duration",
      "hours of sleep",
      "bedtime calculator",
      "sleep cycle calculator",
      "when to wake up",
    ],
    seoTitle: "Sleep Duration Calculator - Hours Slept & Sleep Cycles",
    meta: "Work out how long you slept from bedtime to wake time, or find bedtimes and wake-up times that fit whole 90-minute sleep cycles. For information only.",
    intro:
      "Enter when you went to bed and woke up to see how long you slept, even across midnight. Or enter a wake-up time to get bedtimes that fit whole sleep cycles of about 90 minutes, allowing time to fall asleep. This is general information, not medical advice.",
    formulas: [
      [
        "Duration",
        "Wake time − bedtime (+24 h if past midnight) − time to fall asleep",
      ],
      ["Bedtime", "Wake time − cycles × 90 min − time to fall asleep"],
    ],
    example: {
      title: "Example: wake at 6:30 AM, 15 minutes to fall asleep",
      steps: [
        "5 cycles = 7 h 30 min: bed at 10:45 PM",
        "6 cycles = 9 h: bed at 9:15 PM",
        "4 cycles = 6 h: bed at 12:15 AM",
      ],
    },
    faq: [
      [
        "How much sleep do adults need?",
        "Health bodies such as the US Centers for Disease Control and Prevention recommend at least 7 hours a night for adults; needs vary by age and person.",
      ],
      [
        "Are sleep cycles always 90 minutes?",
        "No. About 90 minutes is a common average, but cycles vary between people and through the night, so treat the suggested times as a rough guide.",
      ],
      [
        "Is this medical advice?",
        "No. If you regularly sleep badly, snore heavily or feel tired despite enough sleep, speak to a doctor.",
      ],
    ],
    related: ["work-hours-calculator", "time-converter", "age-calculator"],
  },
  {
    slug: "tip-calculator",
    title: "Tip Calculator",
    description:
      "The tip and total for a bill, split between people, with optional rounding up.",
    keywords: [
      "tip calculator",
      "restaurant tip",
      "how much to tip",
      "tip percentage",
      "gratuity calculator",
      "tip split",
    ],
    seoTitle: "Tip Calculator - Tip Amount, Total & Per Person",
    meta: "Calculate the tip and total for a restaurant, cab or delivery bill in rupees, split it between people and round each share up to a convenient amount.",
    intro:
      "Enter the bill and a tip percentage to see the tip and the total, plus a quick table of other percentages. Split between several people and round each share up to the next ₹10 or ₹50 if you like; the actual tip after rounding is shown too.",
    formulas: [
      ["Tip", "Tip = bill × tip% ÷ 100"],
      ["Per person", "(Bill + tip) ÷ people, rounded up if chosen"],
    ],
    example: {
      title: "Example: ₹1,850 bill with a 10% tip",
      steps: ["Tip = 1,850 × 10% = ₹185", "Total = 1,850 + 185 = ₹2,035"],
    },
    faq: [
      [
        "Is tipping compulsory in India?",
        "No, tipping is voluntary. Under the Central Consumer Protection Authority's guidelines of July 2022, restaurants and hotels may not add a service charge to the bill automatically or by default. If a service charge is already on the bill, you may not want to tip again.",
      ],
      [
        "Should I tip on the amount before or after GST?",
        "It is your choice; many people tip on the food amount before tax. Enter whichever amount you prefer as the bill.",
      ],
      [
        "Why is the actual tip higher after rounding?",
        "Rounding each share up adds a little to the total, and that extra effectively becomes part of the tip. The calculator shows the real tip and percentage after rounding.",
      ],
    ],
    related: [
      "split-bill-calculator",
      "percentage-calculator",
      "gst-calculator",
      "percentage-split-calculator",
    ],
  },
  {
    slug: "split-bill-calculator",
    title: "Split Bill Calculator",
    description:
      "Split a bill equally with optional tax and tip, rounding each share up to a convenient amount.",
    keywords: [
      "split bill calculator",
      "bill splitter",
      "split the bill",
      "divide bill between friends",
      "share expenses",
      "split restaurant bill",
    ],
    seoTitle: "Split Bill Calculator - Equal Shares With Tax & Tip",
    meta: "Split a restaurant or trip bill equally between friends, adding tax and tip if needed and rounding each share up to the next ₹1, ₹10, ₹50 or ₹100.",
    intro:
      "Enter the bill, the number of people and any tax or tip to add. Each person's share is worked out to the paisa and can be rounded up to a convenient amount for cash or UPI, with the extra collected shown so nobody is short.",
    formulas: [
      ["Total", "Bill + bill × tax% + tip"],
      ["Tip", "Tip% of the amount before tax (or including tax, if chosen)"],
      ["Share", "Total ÷ people, rounded up"],
    ],
    example: {
      title: "Example: ₹3,400 among 4, 5% tax, 10% tip, round to ₹10",
      steps: [
        "Tax = ₹170, tip = ₹340, total = ₹3,910",
        "₹3,910 ÷ 4 = ₹977.50 each",
        "Rounded up to ₹980 each; ₹10 extra collected",
      ],
    },
    faq: [
      [
        "Should I add GST here?",
        "Only if the bill you enter does not already include it. Most restaurant bills show GST separately; enter the final payable amount and leave tax at 0, or enter the food amount and add the tax rate shown on the bill.",
      ],
      [
        "Why round up instead of to the nearest?",
        "Rounding up means the group always collects at least the full bill. The small surplus can go towards the tip or back to whoever paid.",
      ],
      [
        "Can I split unequally?",
        "Use the percentage split calculator to divide an amount by percentages or ratios, with paise rounded so the parts add up exactly.",
      ],
    ],
    related: [
      "tip-calculator",
      "percentage-split-calculator",
      "gst-calculator",
      "percentage-calculator",
    ],
  },
  {
    slug: "electricity-bill-calculator",
    title: "Electricity Bill Calculator",
    description:
      "Estimate an electricity bill from units or meter readings with your own slab tariff, fixed charge and duty.",
    keywords: [
      "electricity bill calculator",
      "bijli bill calculator",
      "electricity unit calculator",
      "slab rate",
      "kwh cost",
      "light bill calculator",
    ],
    seoTitle: "Electricity Bill Calculator - Slab Tariff, Units & Duty",
    meta: "Estimate your electricity bill from meter readings or units (kWh) using your DISCOM's slab rates, fixed charge and electricity duty, with a slab-wise breakdown.",
    intro:
      "Enter units used, or the previous and current meter readings, then the slab rates from your electricity bill, the fixed charge and the duty percentage. You get the estimated bill with a slab-by-slab breakdown. To estimate units from appliances, use the watt calculator.",
    formulas: [
      ["Units", "Units (kWh) = current reading − previous reading"],
      ["Energy charge", "Σ units in each slab × that slab's rate"],
      ["Bill", "Energy charge + fixed charge + duty% × energy charge"],
    ],
    example: {
      title:
        "Example: 310 units with sample slabs “100 @ 3.5, 200 @ 5, rest @ 7”",
      steps: [
        "100 × 3.5 + 200 × 5 + 10 × 7 = ₹1,420",
        "Fixed charge ₹50; duty 5% of ₹1,420 = ₹71",
        "Estimated bill = ₹1,541 (about ₹4.97 a unit)",
      ],
    },
    faq: [
      [
        "Why are the default rates not my state's?",
        "Tariffs are set by each State Electricity Regulatory Commission and differ by state, DISCOM, consumer category and year, and some states give subsidies or free units. The defaults are only a sample: copy the slabs, fixed charge and duty from your own bill or your DISCOM's current tariff order.",
      ],
      tariffFaq,
      [
        "What is a unit of electricity?",
        "One unit is one kilowatt-hour (kWh): a 1,000 W appliance running for one hour, or a 100 W bulb for ten hours.",
      ],
      [
        "Why is my actual bill different?",
        "Bills can include items not modelled here, such as fuel or power purchase cost adjustments, meter rent, minimum charges, subsidies, arrears and rounding. Use this as an estimate.",
      ],
    ],
    related: [
      "watt-calculator",
      "electrical-calculator",
      "water-bill-calculator",
      "percentage-calculator",
    ],
  },
  {
    slug: "water-bill-calculator",
    title: "Water Bill Calculator",
    description:
      "Estimate a water bill from kilolitres or litres with slab or flat rates, fixed charge and sewerage surcharge.",
    keywords: [
      "water bill calculator",
      "water tariff",
      "kilolitre rate",
      "water charges",
      "water usage cost",
      "sewerage charge",
    ],
    seoTitle: "Water Bill Calculator - Slab or Flat Rate per Kilolitre",
    meta: "Estimate a water bill from usage in kilolitres or litres, or meter readings, using your city's slab or flat rate, a fixed charge and a sewerage surcharge.",
    intro:
      "Enter the water used (or meter readings) and the rates from your water bill, either as slabs or a single flat rate per kilolitre. Add the fixed or meter charge and any sewerage surcharge to get the estimated bill with a slab-wise breakdown.",
    formulas: [
      ["Usage", "1 kL = 1,000 litres = 1 m³"],
      ["Water charge", "Σ kL in each slab × that slab's rate"],
      ["Bill", "Water charge + fixed charge + surcharge% × water charge"],
    ],
    example: {
      title: "Example: 25 kL with sample slabs “10 @ 7, 10 @ 15, rest @ 25”",
      steps: [
        "10 × 7 + 10 × 15 + 5 × 25 = ₹345",
        "Plus fixed charge ₹60",
        "Estimated bill = ₹405",
      ],
    },
    faq: [
      [
        "Where do I find my water tariff?",
        "On your water bill or your municipal corporation's or water board's website. Rates differ by city, domestic or commercial use and sometimes by building type, and they are revised from time to time; the defaults here are only a sample.",
      ],
      tariffFaq,
      [
        "How much water does a household use?",
        "It varies widely with family size, fittings and habits. Your meter readings over a month are the most reliable guide.",
      ],
    ],
    related: [
      "electricity-bill-calculator",
      "volume-converter",
      "split-bill-calculator",
    ],
  },
  {
    slug: "savings-goal-calculator",
    title: "Savings Goal Calculator",
    description:
      "How much to save each month to reach a goal by a date, with optional interest.",
    keywords: [
      "savings goal calculator",
      "monthly savings calculator",
      "how much to save per month",
      "saving plan",
      "goal planner",
      "target savings",
    ],
    seoTitle: "Savings Goal Calculator - Monthly Saving Needed (₹)",
    meta: "Find how much to save each month to reach a savings goal in rupees by a date or in a number of months, counting what you have saved and optional interest.",
    intro:
      "Enter your goal, what you have already saved and either the number of months or a target date. Add an expected interest rate (such as an RD rate) to see how interest reduces the monthly amount. A month-by-month balance shows the plan.",
    formulas: [
      [
        "With interest",
        "PMT = (Goal − PV × (1 + i)ⁿ) × i ÷ ((1 + i)ⁿ − 1)",
        "i = annual rate ÷ 12, n = months, PV = current savings; deposits at the end of each month.",
      ],
      ["Without interest", "PMT = (Goal − current savings) ÷ months"],
    ],
    example: {
      title: "Example: ₹5 lakh in 24 months, ₹50,000 saved, 7% a year",
      steps: [
        "i = 7% ÷ 12 = 0.5833% a month",
        "₹50,000 grows to about ₹57,490",
        "Monthly saving ≈ ₹17,231 (₹4.14 lakh paid in, about ₹36,456 interest)",
      ],
    },
    faq: [
      [
        "Which interest rate should I use?",
        "Use the rate of where you will actually save, such as your bank's recurring deposit rate. Leave it at 0 for a cash or savings-account plan. Market-linked returns are not guaranteed, so a lower rate gives a safer plan.",
      ],
      [
        "Does it include tax on interest?",
        "No. Interest from deposits is taxable at your slab rate, so the real amount you keep may be lower.",
      ],
      [
        "How are months counted from a target date?",
        "Whole calendar months from today to the target date, with a minimum of one month.",
      ],
    ],
    related: [
      "rd-calculator",
      "sip-calculator",
      "fd-calculator",
      "compound-interest-calculator",
    ],
  },
  {
    slug: "percentage-split-calculator",
    title: "Percentage Split Calculator",
    description:
      "Divide an amount by percentages or ratios, with rounding so the parts add up exactly.",
    keywords: [
      "percentage split calculator",
      "divide by percentage",
      "ratio split",
      "split amount by ratio",
      "proportional split",
      "budget split",
    ],
    seoTitle: "Percentage Split Calculator - Divide by % or Ratio",
    meta: "Split an amount into parts by percentages or ratios, such as a budget or shared expense, with paise rounded so the parts always add up exactly to the total.",
    intro:
      "Enter an amount and the shares, such as “Rent 40, Food 25, Savings 35” or a ratio like “2, 3, 5”. Each part is calculated and rounded with the largest-remainder method so the rounded parts add up exactly to the original amount, with no paisa lost or gained.",
    formulas: [
      ["Part", "Part = amount × share ÷ total of shares"],
      [
        "Largest remainder",
        "Round every part down, then give the leftover units one each to the parts with the largest remainders",
      ],
    ],
    example: {
      title: "Example: ₹100 split equally three ways",
      steps: [
        "Exact share = 33.3333… each",
        "Rounded down: 33.33 × 3 = 99.99, leaving 1 paisa",
        "The leftover paisa goes to one part: 33.34, 33.33, 33.33 (total exactly 100)",
      ],
    },
    faq: [
      [
        "What is the difference between percentages and weights?",
        "Percentages must add up to 100. Weights (ratios) can add up to anything: “2, 3, 5” means 20%, 30% and 50%.",
      ],
      [
        "Why not just round each part normally?",
        "Rounding each part separately can make the total off by a paisa or more (33.33 × 3 = 99.99). The largest-remainder method fixes this fairly.",
      ],
      [
        "Can I use it for profit sharing between partners?",
        "Yes. Enter the profit and each partner's ratio. Check your partnership deed for how profits are actually to be shared.",
      ],
    ],
    related: [
      "split-bill-calculator",
      "percentage-calculator",
      "ratio-calculator",
      "tip-calculator",
    ],
  },
]);
