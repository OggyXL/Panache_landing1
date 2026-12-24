"use client";

import { FormulaForm } from "../formula/form";
import { educationSpecs } from "./specs";

export default function EducationForm({ slug }: { slug: string }) {
  return <FormulaForm spec={educationSpecs[slug]} />;
}
