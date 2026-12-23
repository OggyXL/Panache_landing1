import dynamic from "next/dynamic";
import type { ComponentType } from "react";

/**
 * Interactive form for each implemented calculator, keyed by slug.
 * Each form is code-split so a page only loads its own calculator.
 */
export const calculatorForms: Record<string, ComponentType> = {
  "age-calculator": dynamic(() => import("./age/form")),
  "percentage-calculator": dynamic(() => import("./percentage/form")),
};
