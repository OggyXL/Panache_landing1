"use client";

import dynamic from "next/dynamic";
import type { ComponentProps, ComponentType } from "react";

/**
 * Every calculator form, each loaded as its own chunk.
 *
 * All calculators share one route ([category]/[calculator]), and Next.js
 * only code-splits `next/dynamic` imports made from Client Components. So
 * the server picks a form by key (forms.tsx) and this client module loads
 * just that one. The form is still prerendered into the page's HTML.
 */
const forms = {
  standard: dynamic(() => import("./standard/form")),
  scientific: dynamic(() => import("./scientific/form")),
  percentage: dynamic(() => import("./percentage/form")),
  age: dynamic(() => import("./age/form")),
  dateDifference: dynamic(() => import("./date-difference/form")),
  loan: dynamic(() => import("./loan/form")),
  interest: dynamic(() => import("./interest/form")),
  investment: dynamic(() => import("./investment/form")),
  deposit: dynamic(() => import("./deposits/form")),
  gst: dynamic(() => import("./gst/form")),
  incomeTax: dynamic(() => import("./income-tax/form")),
  hra: dynamic(() => import("./income-tax/hra-form")),
  inHandSalary: dynamic(() => import("./salary/in-hand-form")),
  pay: dynamic(() => import("./salary/pay-form")),
  converter: dynamic(() => import("./unit-converters/form")),
  statistics: dynamic(() => import("./statistics/form")),
  zScore: dynamic(() => import("./statistics/z-form")),
  rows: dynamic(() => import("./education/rows-form")),
  geometry: dynamic(() => import("./geometry/form")),
  health: dynamic(() => import("./health/form")),
  travel: dynamic(() => import("./travel/form")),
  education: dynamic(() => import("./education/form")),
  construction: dynamic(() => import("./construction/form")),
  dates: dynamic(() => import("./dates/form")),
  basicMath: dynamic(() => import("./basic-math/form")),
  percentages: dynamic(() => import("./percentages/form")),
  financeMore: dynamic(() => import("./finance-more/form")),
  business: dynamic(() => import("./business/form")),
  digital: dynamic(() => import("./digital/form")),
  everyday: dynamic(() => import("./everyday/form")),
  advancedMath: dynamic(() => import("./advanced-math/form")),
};

export type FormKey = keyof typeof forms;

/** A form and its (serializable) props, chosen on the server. */
export type FormRef = {
  [K in FormKey]: { form: K; props: ComponentProps<(typeof forms)[K]> };
}[FormKey];

export function CalculatorFormLoader({ formRef }: { formRef: FormRef }) {
  const Form = forms[formRef.form] as ComponentType<typeof formRef.props>;
  return <Form {...formRef.props} />;
}
