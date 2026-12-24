"use client";

import { FormulaForm } from "../formula/form";
import { basicMathSpecs } from "./specs";

export default function BasicMathForm({ slug }: { slug: string }) {
  return <FormulaForm spec={basicMathSpecs[slug]} />;
}
