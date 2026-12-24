"use client";

import { FormulaForm } from "../formula/form";
import { statisticsSpecs } from "./specs";

export default function ZScoreForm() {
  return <FormulaForm spec={statisticsSpecs["z-score-calculator"]} />;
}
