"use client";

import { FormulaForm } from "../formula/form";
import { financeMoreSpecs } from "./specs";

export default function FinanceMoreForm({ slug }: { slug: string }) {
  return <FormulaForm spec={financeMoreSpecs[slug]} />;
}
