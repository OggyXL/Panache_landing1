"use client";

import { FormulaForm } from "../formula/form";
import { advancedMathSpecs } from "./specs";

export default function AdvancedMathForm({ slug }: { slug: string }) {
  return <FormulaForm spec={advancedMathSpecs[slug]} />;
}
