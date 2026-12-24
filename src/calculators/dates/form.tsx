"use client";

import { FormulaForm } from "../formula/form";
import { datesSpecs } from "./specs";

export default function DatesForm({ slug }: { slug: string }) {
  return <FormulaForm spec={datesSpecs[slug]} />;
}
