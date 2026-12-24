/** Distance, speed, fuel and pace. */

export const EARTH_RADIUS_KM = 6371.0088; // IUGG mean radius
export const KM_PER_MILE = 1.609344;
export const KM_PER_NM = 1.852;

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

export function validateCoordinate(lat: number, lon: number) {
  if (lat < -90 || lat > 90)
    throw new Error("Latitude must be between −90 and 90");
  if (lon < -180 || lon > 180)
    throw new Error("Longitude must be between −180 and 180");
}

/** Great-circle distance (Haversine), initial bearing and midpoint. */
export function haversine(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
) {
  validateCoordinate(lat1, lon1);
  validateCoordinate(lat2, lon2);
  const φ1 = rad(lat1);
  const φ2 = rad(lat2);
  const Δφ = φ2 - φ1;
  const Δλ = rad(lon2 - lon1);
  const a =
    Math.sin(Δφ / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const km = EARTH_RADIUS_KM * c;

  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x =
    Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  const bearing = (deg(Math.atan2(y, x)) + 360) % 360;

  const Bx = Math.cos(φ2) * Math.cos(Δλ);
  const By = Math.cos(φ2) * Math.sin(Δλ);
  const midLat = deg(
    Math.atan2(
      Math.sin(φ1) + Math.sin(φ2),
      Math.sqrt((Math.cos(φ1) + Bx) ** 2 + By ** 2),
    ),
  );
  const midLon =
    ((deg(rad(lon1) + Math.atan2(By, Math.cos(φ1) + Bx)) + 540) % 360) - 180;

  return {
    km,
    miles: km / KM_PER_MILE,
    nauticalMiles: km / KM_PER_NM,
    bearing,
    midpoint: [midLat, midLon] as const,
  };
}

const COMPASS = [
  "N",
  "NNE",
  "NE",
  "ENE",
  "E",
  "ESE",
  "SE",
  "SSE",
  "S",
  "SSW",
  "SW",
  "WSW",
  "W",
  "WNW",
  "NW",
  "NNW",
];
export const compassPoint = (bearing: number) =>
  COMPASS[Math.round(bearing / 22.5) % 16];

/** Hours from hours/minutes/seconds parts. */
export const toHours = (h = 0, m = 0, s = 0) => h + m / 60 + s / 3600;

export function speed(distance: number, hours: number) {
  if (!(hours > 0)) throw new Error("Time must be greater than 0");
  return distance / hours;
}

export function fuelUsed(distanceKm: number, kmPerLitre: number) {
  if (!(kmPerLitre > 0)) throw new Error("Mileage must be greater than 0");
  return distanceKm / kmPerLitre;
}

export function efficiency(distanceKm: number, litres: number) {
  if (!(litres > 0)) throw new Error("Fuel used must be greater than 0");
  const kmPerLitre = distanceKm / litres;
  return {
    kmPerLitre,
    litresPer100km: (litres / distanceKm) * 100,
    mpgUS: kmPerLitre * 2.352145833,
    mpgUK: kmPerLitre * 2.824809363,
  };
}

export function tripCost(opts: {
  distanceKm: number;
  kmPerLitre: number;
  pricePerLitre: number;
  tolls: number;
  other: number;
  people: number;
  roundTrip: boolean;
}) {
  const distance = opts.distanceKm * (opts.roundTrip ? 2 : 1);
  const litres = fuelUsed(distance, opts.kmPerLitre);
  const fuel = litres * opts.pricePerLitre;
  const tolls = opts.tolls * (opts.roundTrip ? 2 : 1);
  const total = fuel + tolls + opts.other;
  return {
    distance,
    litres,
    fuel,
    tolls,
    total,
    perPerson: total / opts.people,
    perKm: total / distance,
  };
}

/** Pace in minutes per unit distance. */
export const pace = (hours: number, distance: number) =>
  (hours * 60) / distance;

/** Riegel's race-time prediction: T2 = T1 × (D2 / D1)^1.06 */
export const riegel = (hours: number, fromKm: number, toKm: number) =>
  hours * (toKm / fromKm) ** 1.06;

export const RACES = [
  { label: "1 km", km: 1 },
  { label: "1 mile", km: KM_PER_MILE },
  { label: "5K", km: 5 },
  { label: "10K", km: 10 },
  { label: "Half marathon", km: 21.0975 },
  { label: "Marathon", km: 42.195 },
];
