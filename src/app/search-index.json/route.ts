import { buildSearchIndex } from "@/calculators/search-index";

// Prerendered at build time: a static JSON file the search box loads on demand.
export function GET() {
  return Response.json(buildSearchIndex());
}
