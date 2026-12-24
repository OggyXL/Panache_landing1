import { defineAll } from "../define";

const roadFaq: [string, string] = [
  "Is this the driving distance?",
  "No. This is the straight-line (great-circle) distance over the Earth's surface. Road distances depend on the route and are usually 20–40% longer. Driving and walking distance need a routing service, which Qalviro doesn't use because your inputs never leave your device.",
];
const fuelFaq: [string, string] = [
  "Where do I find my vehicle's real mileage?",
  "Use the tank-to-tank method in the mileage calculator. Company-claimed (ARAI) figures are measured in test conditions and are usually higher than real-world mileage.",
];

export const travelCalculators = defineAll("travel", [
  {
    slug: "distance-calculator",
    title: "Distance Calculator",
    description:
      "Distance, bearing and midpoint between two latitude/longitude points.",
    keywords: [
      "distance",
      "latitude longitude",
      "coordinates",
      "great circle",
      "haversine",
      "gps",
    ],
    seoTitle: "Distance Calculator - Distance Between Two Coordinates",
    meta: "Calculate the great-circle distance between two latitude and longitude points in km, miles and nautical miles, with the bearing and midpoint.",
    intro:
      "Enter the latitude and longitude of two places to get the shortest distance between them over the Earth's surface, the direction to travel and the halfway point.",
    formulas: [
      [
        "Haversine",
        "a = sin²(Δφ/2) + cos φ₁ cos φ₂ sin²(Δλ/2);  d = 2R atan2(√a, √(1 − a))",
        "φ = latitude, λ = longitude in radians, R = 6,371 km (mean Earth radius).",
      ],
    ],
    example: {
      title: "Example: Delhi (28.6139, 77.2090) to Mumbai (19.0760, 72.8777)",
      steps: [
        "Δφ = −9.538°, Δλ = −4.331°",
        "d ≈ 1,148 km (713 mi)",
        "Initial bearing ≈ 203° (SSW)",
      ],
    },
    faq: [
      [
        "How do I find a place's coordinates?",
        "In most map apps, long-press a location to see its latitude and longitude in decimal degrees, e.g. 28.6139, 77.2090.",
      ],
      roadFaq,
      [
        "How accurate is the Haversine formula?",
        "It treats the Earth as a sphere, so it can differ from the true ellipsoidal distance by up to about 0.5% — a few km over 1,000 km.",
      ],
    ],
    related: [
      "straight-line-distance-calculator",
      "coordinate-distance-calculator",
      "travel-time-calculator",
      "speed-calculator",
    ],
  },
  {
    slug: "straight-line-distance-calculator",
    title: "Straight Line Distance Calculator",
    description:
      "As-the-crow-flies distance between two places, with travel-time estimates.",
    keywords: [
      "straight line distance",
      "as the crow flies",
      "aerial distance",
      "air distance",
      "haversine",
    ],
    seoTitle: "Straight Line Distance Calculator - As the Crow Flies",
    meta: "Find the straight-line (as the crow flies) distance between two coordinates and see how long it would take to walk, cycle, drive or fly that distance.",
    intro:
      "The straight-line distance is the shortest path between two points on the globe, ignoring roads and terrain. It is useful for comparing locations, delivery radii and flight distances.",
    formulas: [
      [
        "Great-circle distance",
        "d = 2R × asin(√(sin²(Δφ/2) + cos φ₁ cos φ₂ sin²(Δλ/2)))",
      ],
      ["Time", "time = distance ÷ speed"],
    ],
    example: {
      title:
        "Example: Bengaluru (12.9716, 77.5946) to Chennai (13.0827, 80.2707)",
      steps: [
        "Straight-line distance ≈ 290 km",
        "At 60 km/h that is about 4 h 50 min",
        "The road route is roughly 345 km",
      ],
    },
    faq: [
      roadFaq,
      [
        "Why do flights cover more than this distance?",
        "Aircraft follow air routes and climb and descend, so the flown distance is a little longer than the great-circle line.",
      ],
    ],
    related: [
      "distance-calculator",
      "travel-time-calculator",
      "coordinate-distance-calculator",
    ],
  },
  {
    slug: "speed-calculator",
    title: "Speed Calculator",
    description: "Solve for speed, distance or time.",
    keywords: [
      "speed",
      "velocity",
      "distance time",
      "km/h",
      "mph",
      "average speed",
    ],
    seoTitle: "Speed Calculator - Speed, Distance and Time",
    meta: "Calculate speed from distance and time, or find the distance or time from the other two. Results in km/h, mph and m/s with the formula shown.",
    intro:
      "Speed, distance and time are linked by one simple formula. Enter any two to find the third.",
    formulas: [
      ["Speed", "speed = distance ÷ time"],
      ["Distance", "distance = speed × time"],
      ["Time", "time = distance ÷ speed"],
    ],
    example: {
      title: "Example: 150 km in 2 h 30 min",
      steps: [
        "Time = 2.5 h",
        "Speed = 150 ÷ 2.5 = 60 km/h",
        "= 37.28 mph = 16.67 m/s",
      ],
    },
    faq: [
      [
        "How do I convert km/h to m/s?",
        "Divide by 3.6. To convert m/s to km/h, multiply by 3.6.",
      ],
      [
        "Is average speed the average of the speeds?",
        "No. Average speed is total distance ÷ total time. Driving 60 km at 30 km/h and 60 km at 60 km/h averages 40 km/h, not 45.",
      ],
    ],
    related: [
      "travel-time-calculator",
      "pace-calculator",
      "speed-converter",
      "running-distance-calculator",
    ],
  },
  {
    slug: "travel-time-calculator",
    title: "Travel Time Calculator",
    description:
      "Journey duration and arrival time from distance, speed and breaks.",
    keywords: [
      "travel time",
      "journey time",
      "eta",
      "arrival time",
      "trip duration",
    ],
    seoTitle: "Travel Time Calculator - Journey Duration and Arrival Time",
    meta: "Estimate how long a journey will take from the distance, your average speed and break time, and find your arrival time from the departure time.",
    intro:
      "Plan a road trip by combining driving time with stops for food, fuel and rest.",
    formulas: [
      ["Moving time", "time = distance ÷ average speed"],
      ["Total", "total = moving time + breaks"],
    ],
    example: {
      title:
        "Example: 450 km at 60 km/h with 45 min of breaks, leaving at 6:30",
      steps: ["Moving: 7 h 30 min", "Total: 8 h 15 min", "Arrival ≈ 14:45"],
    },
    faq: [
      [
        "What average speed should I use?",
        "Highway averages in India are often 50–70 km/h including slow stretches and towns. Use a lower figure for hilly or congested routes.",
      ],
      [
        "How do I enter the departure time?",
        "Use 24-hour time with a dot, e.g. 6.30 for 6:30 am or 18.45 for 6:45 pm.",
      ],
    ],
    related: [
      "speed-calculator",
      "trip-cost-calculator",
      "fuel-cost-calculator",
      "distance-calculator",
    ],
  },
  {
    slug: "fuel-cost-calculator",
    title: "Fuel Cost Calculator",
    description: "Fuel needed and cost for a journey.",
    keywords: [
      "fuel cost",
      "petrol cost",
      "diesel cost",
      "trip fuel",
      "petrol calculator",
    ],
    seoTitle: "Fuel Cost Calculator - Petrol and Diesel Cost for a Trip",
    meta: "Work out how much petrol or diesel a trip needs and what it will cost, from the distance, your vehicle's mileage in km/L and the fuel price.",
    intro:
      "Estimate fuel spend before you travel. Enter the distance, your vehicle's real-world mileage and the current price per litre.",
    formulas: [
      ["Fuel needed", "litres = distance ÷ mileage (km/L)"],
      ["Cost", "cost = litres × price per litre"],
    ],
    example: {
      title: "Example: 350 km each way, 15 km/L, ₹103/L",
      steps: [
        "Round trip = 700 km",
        "Fuel = 700 ÷ 15 ≈ 46.7 L",
        "Cost ≈ ₹4,807",
      ],
    },
    faq: [
      fuelFaq,
      [
        "Does air conditioning affect mileage?",
        "Yes. AC, heavy loads, high speeds and traffic can all reduce mileage by 10–20% or more.",
      ],
    ],
    related: [
      "trip-cost-calculator",
      "mileage-calculator",
      "fuel-consumption-calculator",
      "fuel-economy-converter",
    ],
  },
  {
    slug: "fuel-consumption-calculator",
    title: "Fuel Consumption Calculator",
    description: "Fuel efficiency in km/L, L/100 km and MPG.",
    keywords: [
      "fuel consumption",
      "fuel efficiency",
      "l/100km",
      "km per litre",
      "mpg",
    ],
    seoTitle: "Fuel Consumption Calculator - km/L, L/100 km and MPG",
    meta: "Calculate your vehicle's fuel consumption from distance and fuel used, shown in km per litre, litres per 100 km and US and UK miles per gallon.",
    intro:
      "Different countries express fuel efficiency differently. Enter the distance and fuel used to see all the common measures.",
    formulas: [
      ["km/L", "distance ÷ litres"],
      ["L/100 km", "litres ÷ distance × 100"],
      ["MPG (US)", "km/L × 2.352"],
    ],
    example: {
      title: "Example: 450 km on 30 L",
      steps: ["15 km/L", "6.67 L/100 km", "35.3 mpg (US), 42.4 mpg (UK)"],
    },
    faq: [
      [
        "Why is lower better for L/100 km?",
        "It measures fuel used per distance, so a smaller number means a more efficient vehicle — the opposite of km/L.",
      ],
      fuelFaq,
    ],
    related: [
      "mileage-calculator",
      "fuel-cost-calculator",
      "fuel-economy-converter",
    ],
  },
  {
    slug: "mileage-calculator",
    title: "Mileage Calculator",
    description: "Real-world vehicle mileage with the tank-to-tank method.",
    keywords: [
      "mileage",
      "vehicle mileage",
      "bike mileage",
      "car mileage",
      "km per litre",
      "odometer",
    ],
    seoTitle: "Mileage Calculator - Car and Bike Mileage (km/L)",
    meta: "Find your car or bike's real mileage using odometer readings and the fuel needed to refill the tank, plus your running cost per kilometre.",
    intro:
      "The tank-to-tank method gives the most reliable real-world mileage: fill up completely, note the odometer, drive, then fill up again.",
    formulas: [
      [
        "Mileage",
        "km/L = (odometer now − odometer at last fill) ÷ litres to refill",
      ],
      ["Running cost", "₹ per km = fuel price ÷ km/L"],
    ],
    example: {
      title: "Example: 12,500 km to 12,950 km, 30 L to refill, ₹103/L",
      steps: [
        "Distance = 450 km",
        "Mileage = 450 ÷ 30 = 15 km/L",
        "Running cost ≈ ₹6.87 per km",
      ],
    },
    faq: [
      [
        "How do I do the tank-to-tank method?",
        "Fill the tank until the nozzle clicks off and reset the trip meter. Drive normally, then fill to full again at the same pump if possible. The litres added is the fuel used.",
      ],
      fuelFaq,
    ],
    related: [
      "fuel-consumption-calculator",
      "fuel-cost-calculator",
      "trip-cost-calculator",
    ],
  },
  {
    slug: "trip-cost-calculator",
    title: "Trip Cost Calculator",
    description:
      "Total and per-person cost of a road trip including fuel and tolls.",
    keywords: [
      "trip cost",
      "road trip",
      "travel budget",
      "cost per person",
      "tolls",
    ],
    seoTitle: "Trip Cost Calculator - Road Trip Budget and Split",
    meta: "Plan a road trip budget: fuel, tolls and other costs for one-way or return journeys, with the total cost, cost per km and how much each person pays.",
    intro:
      "Add up fuel, tolls and extras like food and parking, then split the total between travellers.",
    formulas: [
      ["Fuel", "distance ÷ mileage × price per litre"],
      ["Total", "fuel + tolls + other costs"],
      ["Per person", "total ÷ number of people"],
    ],
    example: {
      title:
        "Example: 300 km each way, 15 km/L, ₹103/L, ₹250 tolls each way, ₹1,500 other, 4 people",
      steps: [
        "Fuel: 600 km ÷ 15 × 103 = ₹4,120",
        "Tolls: ₹500",
        "Total: ₹6,120, or ₹1,530 each",
      ],
    },
    faq: [
      [
        "Where do I find toll charges?",
        "NHAI and route-planning apps list toll plazas and FASTag charges. Return-journey discounts may apply within 24 hours.",
      ],
      fuelFaq,
    ],
    related: [
      "fuel-cost-calculator",
      "travel-time-calculator",
      "mileage-calculator",
    ],
  },
  {
    slug: "pace-calculator",
    title: "Pace Calculator",
    description:
      "Running pace, finish time or distance, with race predictions.",
    keywords: [
      "pace",
      "running pace",
      "min per km",
      "marathon pace",
      "5k",
      "race time",
    ],
    seoTitle: "Pace Calculator - Running Pace, Finish Time and Splits",
    meta: "Calculate your running or walking pace per km or mile, your finish time for a target pace, or the distance covered — with 5K to marathon predictions.",
    intro:
      "Pace is the time it takes to cover one kilometre or mile. Use it to plan races, set training targets or check how far you went.",
    formulas: [
      ["Pace", "pace = time ÷ distance"],
      ["Finish time", "time = pace × distance"],
      ["Riegel prediction", "T₂ = T₁ × (D₂ ÷ D₁)^1.06"],
    ],
    example: {
      title: "Example: 10 km in 52 min 30 s",
      steps: [
        "Pace = 52.5 ÷ 10 = 5:15 per km",
        "Speed = 11.43 km/h",
        "Predicted half marathon ≈ 1:56",
      ],
    },
    faq: [
      [
        "How do I convert pace to speed?",
        "Speed (km/h) = 60 ÷ pace in minutes per km. A 5:00/km pace is 12 km/h.",
      ],
      [
        "How accurate are race predictions?",
        "Riegel's formula works best between 5K and half marathon for trained runners. Marathon predictions are often optimistic.",
      ],
    ],
    related: [
      "running-distance-calculator",
      "speed-calculator",
      "heart-rate-calculator",
    ],
  },
  {
    slug: "running-distance-calculator",
    title: "Running Distance Calculator",
    description: "Distance covered from speed or pace and time.",
    keywords: [
      "running distance",
      "how far did i run",
      "distance from pace",
      "treadmill distance",
    ],
    seoTitle: "Running Distance Calculator - Distance From Pace and Time",
    meta: "Find how far you ran or walked from your average speed or pace and the time spent, in kilometres and miles — handy for treadmill sessions.",
    intro:
      "If you know your speed or pace and how long you ran, you can work out the distance.",
    formulas: [
      ["From speed", "distance = speed × time"],
      ["From pace", "distance = time ÷ pace"],
    ],
    example: {
      title: "Example: 45 minutes at 10 km/h",
      steps: [
        "Time = 0.75 h",
        "Distance = 10 × 0.75 = 7.5 km (4.66 mi)",
        "Pace = 6:00 per km",
      ],
    },
    faq: [
      [
        "Why does my watch show a different distance?",
        "GPS can drift in cities and under trees, and treadmills may not be calibrated. Small differences are normal.",
      ],
    ],
    related: ["pace-calculator", "speed-calculator", "calorie-calculator"],
  },
]);
