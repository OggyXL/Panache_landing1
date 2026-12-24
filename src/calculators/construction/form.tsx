"use client";

import { FormulaForm } from "../formula/form";
import { constructionSpecs } from "./specs";

export default function ConstructionForm({ slug }: { slug: string }) {
  return <FormulaForm spec={constructionSpecs[slug]} />;
}
