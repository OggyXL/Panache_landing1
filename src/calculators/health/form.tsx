"use client";

import { FormulaForm } from "../formula/form";
import { healthSpecs } from "./specs";

export default function HealthForm({ slug }: { slug: string }) {
  return <FormulaForm spec={healthSpecs[slug]} />;
}
