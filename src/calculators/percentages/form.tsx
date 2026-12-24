"use client";

import { FormulaForm } from "../formula/form";
import { percentagesSpecs } from "./specs";

export default function PercentagesForm({ slug }: { slug: string }) {
  return <FormulaForm spec={percentagesSpecs[slug]} />;
}
