import { defineAll } from "../define";

const leapFaq: [string, string] = [
  "What if I was born on 29 February?",
  "In non-leap years there is no 29 February, so you can choose to count the birthday on 28 February or on 1 March. Laws and customs differ between countries; this calculator lets you pick.",
];

const privacyFaq: [string, string] = [
  "Is my date of birth stored or sent anywhere?",
  "No. Every calculation runs in your browser and nothing you type is sent to a server.",
];

export const ageCalculators = defineAll("age", [
  {
    slug: "age-in-days-calculator",
    title: "Age in Days",
    description:
      "Find out exactly how many days old you are, plus your age in weeks and months.",
    keywords: [
      "age in days",
      "how many days old am i",
      "days lived",
      "days since birth",
      "days alive",
    ],
    seoTitle: "Age in Days Calculator - How Many Days Old Am I?",
    meta: "Find your age in days from your date of birth, with weeks and days, exact age in years, months and days, and days until your next birthday.",
    intro:
      "Enter a date of birth to count the days lived up to today, or choose any other date. Leap years and different month lengths are handled automatically.",
    formulas: [
      [
        "Age in days",
        "Days = as-of date − date of birth",
        "The birth date is not counted and the 'as of' date is.",
      ],
      ["Age in weeks", "Weeks = days ÷ 7, with the remainder in days"],
    ],
    example: {
      title: "Example: born 15 August 2000, as of 24 December 2026",
      steps: [
        "Exact age = 26 years, 4 months, 9 days",
        "Calendar days from 15 Aug 2000 to 24 Dec 2026 = 9,627 days",
        "9,627 ÷ 7 = 1,375 weeks 2 days",
      ],
    },
    faq: [
      [
        "Are leap years included?",
        "Yes. The count uses real calendar dates, so every 29 February you have lived through adds one day.",
      ],
      [
        "Why is my age in days not just years × 365?",
        "Because of leap days and the days since your last birthday. Someone aged 26 has lived through six or seven leap days, depending on their birth date.",
      ],
      [
        "When will I be 10,000 days old?",
        "Use the Date Addition Calculator: add 10,000 days to your date of birth. That is about 27 years and 4 months.",
      ],
      privacyFaq,
    ],
    related: [
      "age-calculator",
      "age-in-months-calculator",
      "age-in-hours-calculator",
      "days-between-dates-calculator",
      "date-addition-calculator",
    ],
  },
  {
    slug: "age-in-months-calculator",
    title: "Age in Months",
    description:
      "Your age in completed months and days, useful for babies, toddlers and forms.",
    keywords: [
      "age in months",
      "baby age in months",
      "months old",
      "how many months old",
      "months since birth",
    ],
    seoTitle: "Age in Months Calculator - Baby & Adult Age in Months",
    meta: "Calculate age in completed months and days from a date of birth. Ideal for a baby's age, vaccination schedules and forms that ask for age in months.",
    intro:
      "Doctors, schools and forms often ask for age in months, especially for babies. Enter a date of birth to get completed months plus the extra days, as of today or any date.",
    formulas: [
      ["Completed months", "Months = years × 12 + months of the exact age"],
      [
        "Extra days",
        "Days since the last monthly anniversary of the birth date",
        "If the birth day does not exist in a month (such as the 31st), the last day of that month is used.",
      ],
    ],
    example: {
      title: "Example: born 15 August 2000, as of 24 December 2026",
      steps: [
        "Exact age = 26 years, 4 months, 9 days",
        "Months = 26 × 12 + 4 = 316",
        "Age = 316 months 9 days",
      ],
    },
    faq: [
      [
        "How do I write a baby's age in months?",
        "Count completed months from the birth date. A baby born on 10 March is 3 months old from 10 June until 9 July.",
      ],
      [
        "Up to what age are months usually used?",
        "Paediatric charts and many health records use months up to about 24 months (2 years), then years and months.",
      ],
      [
        "Is a month counted as 30 days?",
        "No. Months are counted on the calendar, from one date to the same date next month, so month lengths are always correct.",
      ],
      privacyFaq,
    ],
    related: [
      "age-calculator",
      "age-in-days-calculator",
      "next-birthday-calculator",
      "date-difference-calculator",
    ],
  },
  {
    slug: "age-in-hours-calculator",
    title: "Age in Hours",
    description:
      "How many hours you have been alive, using your birth time if you know it.",
    keywords: [
      "age in hours",
      "hours alive",
      "how many hours old am i",
      "hours since birth",
      "hours lived",
    ],
    seoTitle: "Age in Hours Calculator - How Many Hours Have I Lived?",
    meta: "Find how many hours you have been alive from your date and time of birth, with age in minutes, seconds and days. Works with or without a birth time.",
    intro:
      "Enter your date of birth and, if you know it, the time you were born. The calculator counts the hours to the current moment or to any date and time you choose.",
    formulas: [
      ["Elapsed seconds", "now − (birth date + birth time)"],
      ["Hours", "Hours = elapsed seconds ÷ 3,600, rounded down"],
    ],
    example: {
      title:
        "Example: born 1 January 2026 at midnight, as of 24 December 2026, 10:30",
      steps: [
        "Days between = 357",
        "357 × 24 = 8,568 hours, plus 10 hours 30 minutes",
        "Age = 8,578 completed hours",
      ],
    },
    faq: [
      [
        "What if I don't know my birth time?",
        "Midnight is assumed, so the result may be up to 24 hours too high. Your birth certificate or hospital record usually shows the time.",
      ],
      [
        "Does daylight saving time matter?",
        "Times are compared as local clock times. India does not use daylight saving, so results for India are exact. In countries that do, a change can shift the result by one hour.",
      ],
      [
        "How many hours old is a 30-year-old?",
        "About 263,000 hours: 30 years is roughly 10,957 days, and 10,957 × 24 = 262,968 hours.",
      ],
      privacyFaq,
    ],
    related: [
      "age-in-minutes-calculator",
      "age-in-seconds-calculator",
      "age-in-days-calculator",
      "time-converter",
    ],
  },
  {
    slug: "age-in-minutes-calculator",
    title: "Age in Minutes",
    description:
      "How many minutes you have been alive, from your date and time of birth.",
    keywords: [
      "age in minutes",
      "minutes alive",
      "how many minutes old am i",
      "minutes since birth",
    ],
    seoTitle: "Age in Minutes Calculator - Minutes Since You Were Born",
    meta: "Count the minutes you have been alive from your date and optional time of birth, with your age in hours, seconds and days as well.",
    intro:
      "Enter your date of birth and birth time for an exact count of minutes lived. Without a birth time, midnight is assumed and the result is approximate.",
    formulas: [
      ["Minutes", "Minutes = elapsed seconds ÷ 60, rounded down"],
      ["Per day", "1 day = 24 × 60 = 1,440 minutes"],
    ],
    example: {
      title:
        "Example: born 1 January 2026 at midnight, as of 24 December 2026, 10:30",
      steps: [
        "357 days × 1,440 = 514,080 minutes",
        "Plus 10 h 30 min = 630 minutes",
        "Age = 514,710 minutes",
      ],
    },
    faq: [
      [
        "How accurate is the result without a birth time?",
        "It can be up to 1,440 minutes (one day) too high, because midnight at the start of your birth date is assumed.",
      ],
      [
        "When will I be one million minutes old?",
        "One million minutes is about 694 days and 10 hours, so a little under 1 year and 11 months after birth.",
      ],
      privacyFaq,
    ],
    related: [
      "age-in-hours-calculator",
      "age-in-seconds-calculator",
      "age-in-days-calculator",
      "time-converter",
    ],
  },
  {
    slug: "age-in-seconds-calculator",
    title: "Age in Seconds",
    description:
      "A live count of the seconds you have been alive, updated every second.",
    keywords: [
      "age in seconds",
      "seconds alive",
      "how many seconds old am i",
      "seconds since birth",
      "live age counter",
    ],
    seoTitle: "Age in Seconds Calculator - Live Seconds Since Birth",
    meta: "See how many seconds you have been alive, counting up live every second. Add your birth time for an exact figure, with hours and minutes too.",
    intro:
      "Enter your date of birth and optional birth time and watch your age in seconds tick up live. You can also choose a fixed date and time to compare.",
    formulas: [
      ["Seconds", "Seconds = now − moment of birth"],
      ["Per day", "1 day = 86,400 seconds"],
    ],
    example: {
      title:
        "Example: born 15 August 2000 at 06:30, as of 24 December 2026, 10:30",
      steps: [
        "9,627 days × 86,400 = 831,772,800 seconds",
        "Plus 4 hours = 14,400 seconds",
        "Age = 831,787,200 seconds",
      ],
    },
    faq: [
      [
        "When do people turn one billion seconds old?",
        "One billion seconds is 11,574 days and a few hours, which is about 31 years and 8 months.",
      ],
      [
        "Why does the number keep changing?",
        "When no 'as of' time is entered, the result uses your device's clock and updates every second.",
      ],
      [
        "Are leap seconds counted?",
        "No. Like most clocks and computers, the calculator treats every day as exactly 86,400 seconds.",
      ],
      privacyFaq,
    ],
    related: [
      "age-in-minutes-calculator",
      "age-in-hours-calculator",
      "age-calculator",
      "countdown-calculator",
    ],
  },
  {
    slug: "next-birthday-calculator",
    title: "Next Birthday Calculator",
    description:
      "Days until your next birthday, the weekday it falls on and the age you will turn.",
    keywords: [
      "next birthday",
      "days until birthday",
      "birthday countdown",
      "how many days to my birthday",
      "birthday weekday",
    ],
    seoTitle: "Next Birthday Calculator - Days Until Your Birthday",
    meta: "Find how many days are left until your next birthday, which weekday it falls on and how old you will turn. Handles 29 February birthdays.",
    intro:
      "Enter a date of birth to count down to the next birthday from today or any date. You also see the weekday of the birthday and the age being reached.",
    formulas: [
      [
        "Next birthday",
        "This year's birthday if it has not passed yet, otherwise next year's",
      ],
      ["Days left", "Days = next birthday − today"],
    ],
    example: {
      title: "Example: born 29 February 2000, as of 24 December 2026",
      steps: [
        "2027 is not a leap year, so the birthday is taken as 28 February 2027",
        "Days from 24 Dec 2026 to 28 Feb 2027 = 7 + 31 + 28 = 66",
        "It is a Sunday, and the person turns 27 (67 days, Monday 1 March, with the 1 March option)",
      ],
    },
    faq: [
      leapFaq,
      [
        "What if my birthday is today?",
        "The calculator shows 0 days and the age you turn today. The countdown to the following birthday starts tomorrow.",
      ],
      [
        "Does my time zone matter?",
        "Only for which date counts as 'today'. The calculation uses your device's date, so it rolls over at your local midnight.",
      ],
      privacyFaq,
    ],
    related: [
      "birthday-calculator",
      "age-calculator",
      "countdown-calculator",
      "zodiac-calculator",
    ],
  },
  {
    slug: "birthday-calculator",
    title: "Birthday Calculator",
    description:
      "The weekday you were born on and the weekdays of your birthdays in coming years.",
    keywords: [
      "what day was i born",
      "day of birth",
      "birthday weekday",
      "birthday calendar",
      "future birthdays",
    ],
    seoTitle: "Birthday Calculator - What Day Was I Born?",
    meta: "Find the day of the week you were born and see which weekday your birthday falls on for up to 100 coming years, with your age on each birthday.",
    intro:
      "Enter a date of birth to learn the weekday you were born on and the day of the year. A table lists your upcoming birthdays with their weekdays, so you can plan parties ahead.",
    formulas: [
      [
        "Weekday",
        "Count days from a known reference date and take the remainder after dividing by 7",
        "Equivalent to Zeller's congruence for the Gregorian calendar.",
      ],
      [
        "Birthday shift",
        "A birthday moves one weekday later each year, or two after 29 February",
      ],
    ],
    example: {
      title: "Example: born 12 June 1995",
      steps: [
        "1 January 1995 was a Sunday; 12 June is day 163 of the year",
        "162 days later: 162 ÷ 7 leaves 1, so Sunday + 1 = Monday",
        "The 2027 birthday (age 32) falls on a Saturday",
      ],
    },
    faq: [
      [
        "Why does my birthday move to a different weekday each year?",
        "A common year has 365 days, which is 52 weeks and 1 day, so the weekday moves forward by one. Crossing a 29 February moves it by two.",
      ],
      [
        "When will my birthday fall on the same weekday as the day I was born?",
        "Look for your birth weekday in the table. The pattern repeats every 28 years in most centuries.",
      ],
      leapFaq,
      privacyFaq,
    ],
    related: [
      "next-birthday-calculator",
      "age-calculator",
      "zodiac-calculator",
      "calendar-generator",
    ],
  },
  {
    slug: "zodiac-calculator",
    title: "Zodiac Calculator",
    description:
      "Your Western sun sign and approximate Chinese zodiac animal from your date of birth.",
    keywords: [
      "zodiac sign",
      "star sign",
      "sun sign calculator",
      "what is my zodiac sign",
      "chinese zodiac",
      "horoscope sign",
    ],
    seoTitle: "Zodiac Sign Calculator - Find Your Sun Sign & Chinese Zodiac",
    meta: "Find your Western zodiac (sun) sign and its element from your date of birth, plus your Chinese zodiac animal, with the exact date ranges used.",
    intro:
      "Enter your date of birth to find your Western (tropical) sun sign and element, and your Chinese zodiac animal. The date ranges used are listed, because sources differ by a day at some boundaries.",
    formulas: [
      [
        "Sun sign",
        "Look up the month and day in the table of sign date ranges",
        "Aries starts on 21 March in the table used here; some sources use 20 or 22 March.",
      ],
      [
        "Chinese animal",
        "Animal = 12-year cycle starting with the Rat in 1900",
        "The Chinese year starts at Chinese New Year (between 21 January and 20 February), not on 1 January.",
      ],
    ],
    example: {
      title: "Example: born 5 February 1998",
      steps: [
        "5 February is between 20 January and 18 February, so the sun sign is Aquarius (Air)",
        "(1998 − 1900) ÷ 12 leaves 2: Rat, Ox, Tiger, so the animal is the Tiger (Earth)",
        "Chinese New Year 1998 was on 28 January, so 5 February is in the Tiger year",
      ],
    },
    faq: [
      [
        "Why do websites give different dates for each sign?",
        "The Sun enters each sign at a slightly different time each year, so published date ranges are averages and can differ by a day. If you were born on a boundary (a 'cusp'), check an ephemeris for your year.",
      ],
      [
        "Is this the same as the Indian (Vedic) rashi?",
        "No. Vedic astrology uses the sidereal zodiac and usually the Moon sign, which is roughly 23 to 24 days offset from the Western dates and needs your birth time and place.",
      ],
      [
        "Why is my Chinese zodiac animal marked approximate?",
        "The Chinese year begins at Chinese New Year, which moves between 21 January and 20 February. If you were born in January or early February, you may belong to the previous year's animal.",
      ],
      privacyFaq,
    ],
    related: [
      "birthday-calculator",
      "next-birthday-calculator",
      "age-calculator",
      "leap-year-calculator",
    ],
  },
  {
    slug: "retirement-age-calculator",
    title: "Retirement Age Calculator",
    description:
      "Your retirement date, the time left until it and your age today, for any retirement age.",
    keywords: [
      "retirement date",
      "retirement age",
      "superannuation date",
      "when will i retire",
      "years to retirement",
      "date of retirement",
    ],
    seoTitle: "Retirement Age Calculator - Find Your Retirement Date",
    meta: "Find your retirement date from your date of birth and retirement age (60 by default), with years, months and days left and the Indian month-end rule.",
    intro:
      "Enter your date of birth and retirement age to see the date you retire and how long is left. Choose between retiring on the birthday itself or on the last day of that month, as Indian government rules do.",
    formulas: [
      ["Retirement date", "Date of birth + retirement age in years"],
      [
        "Month-end rule",
        "Last day of the month in which the retirement age is reached",
        "Under Indian Fundamental Rule 56, someone born on the 1st retires on the last day of the previous month.",
      ],
      ["Time remaining", "Retirement date − today, in years, months and days"],
    ],
    example: {
      title:
        "Example: born 15 August 1975, retiring at 60, as of 24 December 2026",
      steps: [
        "15 August 1975 + 60 years = 15 August 2035",
        "Time remaining = 8 years, 7 months, 22 days",
        "With the month-end rule the retirement date is 31 August 2035",
      ],
    },
    faq: [
      [
        "What is the retirement age in India?",
        "There is no single age. Central government employees generally retire at 60, and many private employers also use 58 or 60. Some posts and states use different ages, so check your service rules or contract.",
      ],
      [
        "Why do government employees retire at the end of the month?",
        "Fundamental Rule 56 says a government servant retires on the afternoon of the last day of the month in which they reach the retirement age. Someone born on the 1st of a month retires on the last day of the previous month.",
      ],
      [
        "Can I use a retirement age like 58.5?",
        "Yes. Half and other fractional years are converted to whole months (58.5 years = 702 months).",
      ],
      [
        "Does this calculate my pension or EPF?",
        "No, it only finds dates. Use the EPF and gratuity calculators to estimate retirement benefits.",
      ],
    ],
    related: [
      "age-calculator",
      "epf-calculator",
      "gratuity-calculator",
      "date-addition-calculator",
    ],
  },
  {
    slug: "age-difference-calculator",
    title: "Age Difference Calculator",
    description:
      "The exact age gap between two people in years, months and days, and who is older.",
    keywords: [
      "age difference",
      "age gap",
      "age gap calculator",
      "difference between two birthdays",
      "who is older",
    ],
    seoTitle: "Age Difference Calculator - Age Gap Between Two People",
    meta: "Find the exact age difference between two people in years, months and days, plus total days and weeks, and see who is older. Add names if you like.",
    intro:
      "Enter two dates of birth to find the exact age gap between siblings, partners, friends or anyone else. The gap stays the same for life, so today's date is not needed.",
    formulas: [
      [
        "Age gap",
        "Calendar difference between the two dates of birth",
        "Counted as whole months first, then the remaining days.",
      ],
      ["Total days", "Days = later birth date − earlier birth date"],
    ],
    example: {
      title: "Example: born 15 March 1990 and 2 November 1994",
      steps: [
        "15 March 1990 + 4 years 7 months = 15 October 1994",
        "15 October to 2 November 1994 = 18 days",
        "Age difference = 4 years, 7 months, 18 days (1,693 days)",
      ],
    },
    faq: [
      [
        "Does the age difference change over time?",
        "No. The gap in days between two birth dates never changes, although it can look different in years and months on a particular day.",
      ],
      [
        "What if both people share a birth date?",
        "The difference is zero. For twins born either side of midnight, the calculator shows a one-day gap.",
      ],
      [
        "Can I compare more than two people?",
        "Compare them in pairs, or list everyone's age with the Age Calculator.",
      ],
      privacyFaq,
    ],
    related: [
      "age-calculator",
      "date-difference-calculator",
      "days-between-dates-calculator",
      "historical-age-calculator",
    ],
  },
  {
    slug: "historical-age-calculator",
    title: "Historical Age Calculator",
    description: "How old someone was, or will be, on any past or future date.",
    keywords: [
      "age on a date",
      "age at a past date",
      "how old was i",
      "age in a future year",
      "age on specific date",
    ],
    seoTitle: "Historical Age Calculator - Age on Any Past or Future Date",
    meta: "Find how old someone was on a past date or will be on a future date, in years, months and days, with the total days and the weekday of that date.",
    intro:
      "Enter a date of birth and any other date to find the exact age on that day. It is useful for history, family trees, exam age limits and planning ahead.",
    formulas: [
      [
        "Age on a date",
        "Calendar difference from the date of birth to the chosen date",
      ],
      ["Total days", "Days = chosen date − date of birth"],
    ],
    example: {
      title: "Example: Mahatma Gandhi (born 2 October 1869) on 15 August 1947",
      steps: [
        "Whole months from 2 Oct 1869 to 2 Aug 1947 = 934 months = 77 years 10 months",
        "2 August to 15 August = 13 days",
        "Age = 77 years, 10 months, 13 days",
      ],
    },
    faq: [
      [
        "How do I check an age limit, for example on 1 January of the exam year?",
        "Enter your date of birth and the cut-off date given in the notification. The years figure is your completed age on that day.",
      ],
      [
        "Does this work for dates before 1900?",
        "Yes, for any date from year 1. It uses the Gregorian calendar throughout, so dates recorded in older calendars (such as the Julian calendar) should be converted first.",
      ],
      [
        "Can I enter a date before the birth date?",
        "No. The calculator reports how many days before birth that date is instead.",
      ],
    ],
    related: [
      "age-calculator",
      "age-difference-calculator",
      "date-difference-calculator",
      "birthday-calculator",
    ],
  },
]);

const weekendFaq: [string, string] = [
  "Which weekend should I choose?",
  "Choose Saturday and Sunday for a five-day week, Sunday only for a six-day week (common in Indian factories, shops and some offices), or Friday and Saturday for countries such as the UAE before 2022 and Saudi Arabia.",
];

export const dateTimeCalculators = defineAll("date-time", [
  {
    slug: "date-addition-calculator",
    title: "Date Addition Calculator",
    description:
      "Add years, months, weeks and days to a date and get the resulting date and weekday.",
    keywords: [
      "add days to date",
      "date plus days",
      "add months to date",
      "date after n days",
      "future date calculator",
    ],
    seoTitle: "Date Addition Calculator - Add Days, Weeks, Months, Years",
    meta: "Add any number of years, months, weeks and days to a date to find the future date and its weekday. Explains how month-end dates are handled.",
    intro:
      "Pick a start date (today by default) and add any combination of years, months, weeks and days. Use it for deadlines, notice periods, warranty end dates and due dates.",
    formulas: [
      [
        "Order of operations",
        "Result = (start + years and months) + weeks × 7 + days",
      ],
      [
        "Month-end clamping",
        "If the day does not exist in the target month, the last day of that month is used",
        "31 January + 1 month = 28 February (29 in a leap year).",
      ],
    ],
    example: {
      title: "Example: 31 January 2025 + 1 month + 10 days",
      steps: [
        "31 January + 1 month → 31 February does not exist, so 28 February 2025",
        "28 February 2025 + 10 days = 10 March 2025",
        "Result: Monday, 10 March 2025",
      ],
    },
    faq: [
      [
        "Why is 31 January + 1 month = 28 February?",
        "February has no 31st, so the date is clamped to the last day of February. This is the rule most spreadsheets and programming languages use.",
      ],
      [
        "Is adding 1 month the same as adding 30 days?",
        "No. A month here is a calendar month, so 15 March + 1 month = 15 April (31 days later), while 15 February + 1 month = 15 March (28 or 29 days later).",
      ],
      [
        "Does the start date count as day 0 or day 1?",
        "Day 0. Adding 1 day to 24 December gives 25 December.",
      ],
    ],
    related: [
      "date-subtraction-calculator",
      "days-between-dates-calculator",
      "business-days-calculator",
      "date-difference-calculator",
    ],
  },
  {
    slug: "date-subtraction-calculator",
    title: "Date Subtraction Calculator",
    description:
      "Subtract years, months, weeks and days from a date to find an earlier date.",
    keywords: [
      "subtract days from date",
      "date minus days",
      "days before date",
      "past date calculator",
      "subtract months from date",
    ],
    seoTitle: "Date Subtraction Calculator - Subtract Days From a Date",
    meta: "Subtract years, months, weeks and days from any date to find the earlier date and its weekday, with month-end clamping explained step by step.",
    intro:
      "Count back from a date (today by default) by any number of years, months, weeks and days. Useful for finding start dates, cut-off dates and 'N days ago'.",
    formulas: [
      [
        "Order of operations",
        "Result = (start − years and months) − weeks × 7 − days",
      ],
      [
        "Month-end clamping",
        "31 March − 1 month = 28 February (29 in a leap year)",
      ],
    ],
    example: {
      title: "Example: 24 December 2026 − 1 year − 2 weeks",
      steps: [
        "24 December 2026 − 1 year = 24 December 2025",
        "− 14 days = 10 December 2025",
        "Result: Wednesday, 10 December 2025",
      ],
    },
    faq: [
      [
        "What is 90 days before a date?",
        "Enter the date and 90 in the days box. The result accounts for the different month lengths automatically.",
      ],
      [
        "Why is 31 March − 1 month not 3 March?",
        "Months are counted on the calendar: one month before 31 March would be 31 February, which does not exist, so the last day of February is used.",
      ],
      [
        "Can the result go before year 1?",
        "No. Dates from year 1 to 9999 are supported.",
      ],
    ],
    related: [
      "date-addition-calculator",
      "days-between-dates-calculator",
      "date-difference-calculator",
      "historical-age-calculator",
    ],
  },
  {
    slug: "days-between-dates-calculator",
    title: "Days Between Dates",
    description:
      "The number of days between two dates, with an option to include the end date.",
    keywords: [
      "days between dates",
      "number of days",
      "count days",
      "days from date to date",
      "how many days until",
      "day counter",
    ],
    seoTitle: "Days Between Dates Calculator - Count Days Between Two Dates",
    meta: "Count the days between two dates, optionally including the end date, with weeks, weekdays, weekend days and the gap in years, months and days.",
    intro:
      "Enter two dates to count the days between them. Choose whether to include the end date, which matters for things like hotel stays versus event durations.",
    formulas: [
      ["Days", "Days = end date − start date"],
      ["Including the end date", "Days = end date − start date + 1"],
    ],
    example: {
      title: "Example: 26 January 2026 to 15 August 2026",
      steps: [
        "Days left in January after the 26th = 5",
        "February to July = 28 + 31 + 30 + 31 + 30 + 31 = 181, plus 15 in August",
        "Total = 201 days (202 if the end date is counted)",
      ],
    },
    faq: [
      [
        "Should I include the end date?",
        "Include it when both the first and last days count, such as leave days or an event running from Monday to Friday (5 days). Leave it out for elapsed time, such as nights in a hotel.",
      ],
      [
        "Does the order of the dates matter?",
        "No. If the end date is earlier, the dates are swapped and the result is the same.",
      ],
      [
        "Are leap years included?",
        "Yes. The count uses real calendar dates, so 29 February is included when it falls in the range.",
      ],
    ],
    related: [
      "date-difference-calculator",
      "working-days-calculator",
      "date-addition-calculator",
      "countdown-calculator",
    ],
  },
  {
    slug: "working-days-calculator",
    title: "Working Days Calculator",
    description:
      "Count weekdays between two dates with a Saturday–Sunday or Sunday-only weekend.",
    keywords: [
      "working days",
      "weekdays between dates",
      "workdays calculator",
      "number of working days",
      "excluding weekends",
    ],
    seoTitle: "Working Days Calculator - Weekdays Between Two Dates",
    meta: "Count working days between two dates, excluding Saturdays and Sundays or only Sundays for a six-day week. Both dates are included in the count.",
    intro:
      "Enter a start and end date to count the working days between them. Choose a five-day week (Saturday and Sunday off) or a six-day week (Sunday off). To skip public holidays too, use the Business Days Calculator.",
    formulas: [
      ["Working days", "Calendar days (both ends included) − weekly off days"],
    ],
    example: {
      title: "Example: 1 to 31 December 2026",
      steps: [
        "31 calendar days, from Tuesday 1 to Thursday 31 December",
        "8 Saturdays and Sundays → 23 working days",
        "With Sunday only off: 4 Sundays → 27 working days",
      ],
    },
    faq: [
      weekendFaq,
      [
        "Are the start and end dates counted?",
        "Yes, both are counted when they are working days. 1 to 5 June 2026 (Monday to Friday) is 5 working days.",
      ],
      [
        "Does it skip public holidays?",
        "No. Holidays vary by state, company and year, so enter your own list in the Business Days Calculator.",
      ],
    ],
    related: [
      "business-days-calculator",
      "days-between-dates-calculator",
      "work-hours-calculator",
      "calendar-generator",
    ],
  },
  {
    slug: "business-days-calculator",
    title: "Business Days Calculator",
    description:
      "Count business days between dates, or add business days to a date, skipping weekends and your own holidays.",
    keywords: [
      "business days",
      "business days between dates",
      "add business days",
      "exclude holidays",
      "working days with holidays",
      "tat calculator",
    ],
    seoTitle: "Business Days Calculator - Exclude Weekends and Holidays",
    meta: "Count business days between two dates or add N business days to a date, excluding weekends and a holiday list you paste in. Supports 6-day weeks.",
    intro:
      "Paste your holiday list (dates one per line or comma-separated) to count business days between two dates, or to find the date that is N business days away, such as a delivery or turnaround deadline.",
    formulas: [
      [
        "Business days",
        "Calendar days − weekly off days − holidays falling on working days",
      ],
      [
        "Adding business days",
        "Step one day at a time from the day after the start, counting only working days",
      ],
    ],
    example: {
      title:
        "Example: December 2026, Saturday–Sunday weekend, holidays 25 and 26 December",
      steps: [
        "31 calendar days − 8 weekend days = 23 working days",
        "25 December is a Friday, so it is removed; 26 December is a Saturday, already off",
        "Business days = 22",
      ],
    },
    faq: [
      [
        "Which holiday list should I use?",
        "India has three national holidays (26 January, 15 August and 2 October); other holidays depend on your state, employer or bank. Copy the list published by your organisation for that year.",
      ],
      [
        "In what format do I enter holidays?",
        "Use YYYY-MM-DD (2026-08-15) or DD-MM-YYYY (15-08-2026, 15/08/2026). Separate dates with new lines, commas or semicolons.",
      ],
      [
        "What is 1 business day after Friday?",
        "Monday, with a Saturday–Sunday weekend. The start date itself is never counted.",
      ],
      weekendFaq,
    ],
    related: [
      "working-days-calculator",
      "date-addition-calculator",
      "days-between-dates-calculator",
      "calendar-generator",
    ],
  },
  {
    slug: "time-duration-calculator",
    title: "Time Duration Calculator",
    description:
      "Hours and minutes between two clock times, including overnight shifts, or between two dates and times.",
    keywords: [
      "time duration",
      "hours between times",
      "time difference",
      "shift hours",
      "hours worked",
      "time between two times",
    ],
    seoTitle: "Time Duration Calculator - Hours Between Two Times",
    meta: "Find the hours and minutes between two times, including overnight shifts past midnight and an optional break, or between two dates and times.",
    intro:
      "Enter a start and end time to get the duration in hours and minutes and as decimal hours. If the end is earlier than the start, the end is taken as the next day, which suits night shifts.",
    formulas: [
      ["Same day", "Duration = end − start"],
      ["Overnight", "Duration = (24:00 − start) + end"],
      ["Decimal hours", "Hours = minutes ÷ 60 (8 h 30 min = 8.5 h)"],
    ],
    example: {
      title: "Example: night shift from 22:00 to 06:30 with a 30-minute break",
      steps: [
        "End is earlier than start, so it crosses midnight",
        "(24:00 − 22:00) + 6:30 = 8 h 30 min",
        "Minus 30 min break = 8 h",
      ],
    },
    faq: [
      [
        "How do I convert minutes to decimal hours for a timesheet?",
        "Divide the minutes by 60. 7 h 45 min = 7 + 45 ÷ 60 = 7.75 hours.",
      ],
      [
        "What if the shift is longer than 24 hours?",
        "Use the 'Two dates and times' mode, which handles any length.",
      ],
      [
        "Is daylight saving considered?",
        "No. Times are treated as local clock times. India does not use daylight saving, so this only matters in countries that do.",
      ],
    ],
    related: [
      "work-hours-calculator",
      "time-addition-calculator",
      "time-subtraction-calculator",
      "overtime-calculator",
      "time-converter",
    ],
  },
  {
    slug: "time-addition-calculator",
    title: "Time Addition Calculator",
    description:
      "Add hours, minutes and seconds to a clock time, or add two durations together.",
    keywords: [
      "add time",
      "add hours to time",
      "add minutes",
      "time calculator",
      "sum of hours and minutes",
    ],
    seoTitle: "Time Addition Calculator - Add Hours, Minutes and Seconds",
    meta: "Add hours, minutes and seconds to a clock time to find the end time (with next-day handling), or add two durations such as 2 h 45 min + 1 h 30 min.",
    intro:
      "Find what time it will be after a given duration, or total up durations such as working hours, journey legs or video lengths.",
    formulas: [
      [
        "Clock time",
        "New time = (start + duration) mod 24 h",
        "Each full 24 hours moves the result one day later.",
      ],
      [
        "Durations",
        "Total seconds = Σ (hours × 3,600 + minutes × 60 + seconds)",
      ],
    ],
    example: {
      title: "Example: 22:30 + 3 h 45 min",
      steps: [
        "22:30 + 3:45 = 26:15",
        "26:15 − 24:00 = 02:15",
        "Result: 2:15 AM the next day",
      ],
    },
    faq: [
      [
        "How do I add 2 h 45 min and 1 h 30 min 20 s?",
        "Choose 'Add two durations'. 2:45:00 + 1:30:20 = 4 h 15 min 20 s.",
      ],
      [
        "Can I enter more than 59 minutes?",
        "Yes. 90 minutes is treated as 1 hour 30 minutes.",
      ],
      [
        "Does it show the time in 12-hour or 24-hour format?",
        "Both, for example 2:15 AM (02:15).",
      ],
    ],
    related: [
      "time-subtraction-calculator",
      "time-duration-calculator",
      "time-converter",
      "time-zone-converter",
    ],
  },
  {
    slug: "time-subtraction-calculator",
    title: "Time Subtraction Calculator",
    description:
      "Subtract hours, minutes and seconds from a clock time, or subtract one duration from another.",
    keywords: [
      "subtract time",
      "subtract hours from time",
      "time minus hours",
      "hours ago",
      "duration difference",
    ],
    seoTitle: "Time Subtraction Calculator - Subtract Hours and Minutes",
    meta: "Subtract hours, minutes and seconds from a clock time to find an earlier time (with previous-day handling), or find the difference between two durations.",
    intro:
      "Work out what time it was a given number of hours and minutes ago, or how much longer one duration is than another.",
    formulas: [
      [
        "Clock time",
        "New time = (start − duration) mod 24 h",
        "Going below 00:00 moves to the previous day.",
      ],
      [
        "Durations",
        "Difference = first − second (negative if the second is longer)",
      ],
    ],
    example: {
      title: "Example: 01:15 − 2 h 30 min",
      steps: [
        "1:15 − 2:30 = −1:15",
        "−1:15 + 24:00 = 22:45",
        "Result: 10:45 PM the previous day",
      ],
    },
    faq: [
      [
        "What time was it 8 hours ago?",
        "Enter the current time and 8 hours in the 'Subtract from a clock time' mode.",
      ],
      [
        "Why is my result negative?",
        "In the durations mode, a negative result means the second duration is longer than the first.",
      ],
      [
        "How do I find the time between two clock times?",
        "Use the Time Duration Calculator, which also handles shifts that cross midnight.",
      ],
    ],
    related: [
      "time-addition-calculator",
      "time-duration-calculator",
      "time-converter",
      "date-subtraction-calculator",
    ],
  },
  {
    slug: "countdown-calculator",
    title: "Countdown Calculator",
    description:
      "A live countdown in days, hours, minutes and seconds to any date and time.",
    keywords: [
      "countdown",
      "countdown timer",
      "days until",
      "time until date",
      "how long until",
      "event countdown",
    ],
    seoTitle: "Countdown Calculator - Live Countdown to Any Date and Time",
    meta: "Count down live to any date and time in days, hours, minutes and seconds, with total hours and minutes. Shows the time elapsed once the moment has passed.",
    intro:
      "Enter a date and time and an optional event name to start a live countdown that updates every second. If the moment has already passed, it shows how long ago it was.",
    formulas: [
      ["Time remaining", "Target moment − current moment"],
      ["Split", "Days = ⌊s ÷ 86,400⌋, hours = ⌊remainder ÷ 3,600⌋, and so on"],
    ],
    example: {
      title:
        "Example: from 24 December 2026, 10:30 to New Year 2027 at midnight",
      steps: [
        "From 10:30 to midnight = 13 h 30 min",
        "Then 25 to 31 December = 7 full days",
        "Remaining: 7 days 13 h 30 min 0 s",
      ],
    },
    faq: [
      [
        "Which time zone is used?",
        "Your device's time zone. To count down to an event in another country, convert its local time with the Time Zone Converter first.",
      ],
      [
        "Does the countdown keep running?",
        "Yes, it updates every second while the result is on screen. It relies on your device's clock being correct.",
      ],
      [
        "What happens after the date passes?",
        "The result switches to the time elapsed since that moment.",
      ],
    ],
    related: [
      "event-countdown",
      "wedding-countdown",
      "next-birthday-calculator",
      "days-between-dates-calculator",
      "time-zone-converter",
    ],
  },
  {
    slug: "week-number-calculator",
    title: "Week Number Calculator",
    description:
      "The ISO 8601 week number of any date, and the dates of any week number.",
    keywords: [
      "week number",
      "iso week",
      "what week is it",
      "week of the year",
      "calendar week",
      "week number to date",
    ],
    seoTitle: "Week Number Calculator - ISO Week of Any Date",
    meta: "Find the ISO 8601 week number and week-year of any date, with the Monday-to-Sunday dates of that week. Also converts a week number back to dates.",
    intro:
      "Find which ISO week a date falls in (today by default), or enter a year and week number to see its dates. ISO weeks run Monday to Sunday and are used widely in business, logistics and payroll.",
    formulas: [
      [
        "ISO week",
        "Week 1 is the week containing the year's first Thursday (equivalently, 4 January)",
      ],
      [
        "Week-year",
        "A week belongs to the year that its Thursday falls in",
        "So 1 January can be in week 52 or 53 of the previous year, and 29–31 December can be in week 1 of the next.",
      ],
    ],
    example: {
      title: "Example: Friday 1 January 2027",
      steps: [
        "Its week runs Monday 28 December 2026 to Sunday 3 January 2027",
        "The Thursday of that week is 31 December 2026, so it belongs to 2026",
        "Result: week 53 of 2026 (2026-W53-5)",
      ],
    },
    faq: [
      [
        "Why do some years have 53 weeks?",
        "A year has 53 ISO weeks when it starts on a Thursday, or is a leap year starting on a Wednesday. 2020 and 2026 are examples.",
      ],
      [
        "Is this the same as the week number in Outlook or Excel?",
        "Excel's ISOWEEKNUM and most European calendars use ISO weeks. Excel's WEEKNUM and some US calendars instead count from 1 January with weeks starting on Sunday, which can differ by one.",
      ],
      [
        "What does 2026-W53-5 mean?",
        "Year 2026, week 53, day 5 (Friday). ISO numbers the days Monday = 1 to Sunday = 7.",
      ],
    ],
    related: [
      "calendar-generator",
      "days-between-dates-calculator",
      "leap-year-calculator",
      "working-days-calculator",
    ],
  },
  {
    slug: "leap-year-calculator",
    title: "Leap Year Calculator",
    description:
      "Check whether a year is a leap year, with the rule explained and the next and previous leap years.",
    keywords: [
      "leap year",
      "is it a leap year",
      "leap year check",
      "next leap year",
      "366 days",
      "29 february",
    ],
    seoTitle: "Leap Year Calculator - Is It a Leap Year?",
    meta: "Check whether any year is a leap year using the Gregorian rule, with each step explained, plus the next and previous leap years and the weekday of 29 February.",
    intro:
      "Enter a year (the current year by default) to see whether it is a leap year and why. A table lists the next ten leap years with the weekday of each 29 February.",
    formulas: [
      [
        "Gregorian rule",
        "Leap if divisible by 4, except century years, which must be divisible by 400",
      ],
      ["Days", "Leap year = 366 days; common year = 365 days"],
    ],
    example: {
      title: "Example: 1900",
      steps: [
        "1900 ÷ 4 = 475, divisible",
        "1900 ÷ 100 = 19, a century year",
        "1900 ÷ 400 = 4.75, not divisible, so 1900 is not a leap year (2000 is)",
      ],
    },
    faq: [
      [
        "Why do we have leap years?",
        "A solar year is about 365.2422 days. Adding a day every four years gives 365.25, and skipping three century leap years every 400 years brings the average to 365.2425 days.",
      ],
      ["Is 2100 a leap year?", "No. 2100 is divisible by 100 but not by 400."],
      [
        "Does the rule apply to old dates?",
        "The Gregorian calendar was introduced in 1582 and adopted by countries at different times. For earlier years the same rule is applied backwards, which is standard for date calculations.",
      ],
    ],
    related: [
      "calendar-generator",
      "birthday-calculator",
      "days-between-dates-calculator",
      "week-number-calculator",
    ],
  },
  {
    slug: "calendar-generator",
    title: "Calendar Generator",
    description:
      "A printable monthly or yearly calendar for any year, with weeks starting on Monday or Sunday.",
    keywords: [
      "calendar",
      "month calendar",
      "yearly calendar",
      "calendar 2027",
      "printable calendar",
      "calendar for any year",
    ],
    seoTitle: "Calendar Generator - Month or Year Calendar for Any Year",
    meta: "Generate a calendar for any month or whole year from 1 to 9999, with weeks starting on Monday or Sunday. Copy or download the table as CSV.",
    intro:
      "Choose a month and year, or a whole year, to see the calendar laid out by weekday. Pick whether weeks start on Monday (ISO and most of the world) or Sunday (common in India and the US).",
    formulas: [
      [
        "First weekday",
        "Found from the number of days since a known reference date, modulo 7",
      ],
      ["Days in February", "29 in a leap year, otherwise 28"],
    ],
    example: {
      title: "Example: February 2024",
      steps: [
        "1 January 2024 was a Monday, and 31 days later 1 February is a Thursday",
        "2024 is a leap year, so February has 29 days",
        "With Monday first, the month spans 5 rows",
      ],
    },
    faq: [
      [
        "Does it show festivals or public holidays?",
        "No. Holidays vary by state and year, so the calendar shows dates and weekdays only.",
      ],
      [
        "Should the week start on Monday or Sunday?",
        "Both are used. ISO 8601 and most of Europe start on Monday; many Indian and US wall calendars start on Sunday.",
      ],
      [
        "Can I print it?",
        "Yes. Use your browser's print option, or download the table as CSV and open it in a spreadsheet.",
      ],
    ],
    related: [
      "week-number-calculator",
      "leap-year-calculator",
      "working-days-calculator",
      "birthday-calculator",
    ],
  },
  {
    slug: "time-zone-converter",
    title: "Time Zone Converter",
    description:
      "Convert a date and time between IST, UTC and major world time zones, with daylight saving handled.",
    keywords: [
      "time zone converter",
      "ist to est",
      "ist to utc",
      "world time",
      "timezone",
      "time difference",
      "meeting planner",
    ],
    seoTitle: "Time Zone Converter - IST, UTC, EST, GMT and More",
    meta: "Convert a date and time between India (IST), UTC, London, New York, Dubai, Singapore and other time zones, with UTC offsets and daylight saving handled.",
    intro:
      "Enter a date and time, choose the time zone it is in and the one to convert to. The converter shows both UTC offsets, the time difference and whether the date changes, and handles daylight-saving time automatically.",
    formulas: [
      ["To UTC", "UTC = local time − offset of the source zone"],
      ["To target", "Target time = UTC + offset of the target zone"],
    ],
    example: {
      title: "Example: 6:30 PM IST on 24 December 2026 to New York",
      steps: [
        "IST is UTC+05:30, so 18:30 IST = 13:00 UTC",
        "New York is on EST (UTC−05:00) in December",
        "13:00 − 5 h = 8:00 AM on 24 December in New York",
      ],
    },
    faq: [
      [
        "What is the time difference between India and the US East Coast?",
        "India is 10 h 30 min ahead of New York in winter (EST) and 9 h 30 min ahead in summer (EDT), because India does not change its clocks.",
      ],
      [
        "Where do the time-zone rules come from?",
        "From your browser's built-in IANA time-zone database. No data is downloaded, and the rules are as current as your browser.",
      ],
      [
        "What happens at a daylight-saving change?",
        "When clocks jump forward, times in the skipped hour do not exist and are moved forward. When clocks go back, a time can happen twice; the first occurrence is used and a note is shown.",
      ],
      [
        "Why does India have a half-hour offset?",
        "IST is set at 82.5° E, which is 5.5 hours ahead of Greenwich. Nepal (UTC+05:45) also uses a non-whole-hour offset.",
      ],
    ],
    related: [
      "time-addition-calculator",
      "countdown-calculator",
      "time-duration-calculator",
      "time-converter",
    ],
  },
]);
