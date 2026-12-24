"use client";

import { FormulaForm } from "../formula/form";
import { everydaySpecs } from "./specs";

export default function EverydayForm({ slug }: { slug: string }) {
  return <FormulaForm spec={everydaySpecs[slug]} />;
}
