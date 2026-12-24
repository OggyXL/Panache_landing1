"use client";

import { FormulaForm } from "../formula/form";
import { digitalSpecs } from "./specs";

export default function DigitalForm({ slug }: { slug: string }) {
  return <FormulaForm spec={digitalSpecs[slug]} />;
}
