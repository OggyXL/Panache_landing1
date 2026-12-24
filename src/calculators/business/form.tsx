"use client";

import { FormulaForm } from "../formula/form";
import { businessSpecs } from "./specs";

export default function BusinessForm({ slug }: { slug: string }) {
  return <FormulaForm spec={businessSpecs[slug]} />;
}
