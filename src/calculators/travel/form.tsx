"use client";

import { FormulaForm } from "../formula/form";
import { travelSpecs } from "./specs";

export default function TravelForm({ slug }: { slug: string }) {
  return <FormulaForm spec={travelSpecs[slug]} />;
}
