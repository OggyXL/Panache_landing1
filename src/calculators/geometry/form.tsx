"use client";

import { FormulaForm } from "../formula/form";
import { geometrySpecs } from "./specs";

export default function GeometryForm({ slug }: { slug: string }) {
  return <FormulaForm spec={geometrySpecs[slug]} />;
}
