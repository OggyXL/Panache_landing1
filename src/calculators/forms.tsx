import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import { loanPresets } from "./loan/definition";
import { converterQuantities } from "./unit-converters/definitions";
import type { QuantityId } from "./unit-converters/units";

/**
 * Interactive form for each implemented calculator, keyed by slug.
 * Each form is code-split so a page only loads its own calculator.
 */
const UnitConverter = dynamic(() => import("./unit-converters/form"));

function converterForm(quantityId: QuantityId): ComponentType {
  function Converter() {
    return <UnitConverter quantityId={quantityId} />;
  }
  Converter.displayName = `UnitConverter(${quantityId})`;
  return Converter;
}

/** A form component with fixed props, for calculators sharing one form. */
function withProps<P extends object>(
  Component: ComponentType<P>,
  props: NoInfer<P>,
  name: string,
): ComponentType {
  function Preset() {
    return <Component {...props} />;
  }
  Preset.displayName = name;
  return Preset;
}

const LoanForm = dynamic(() => import("./loan/form"));
const InterestForm = dynamic(() => import("./interest/form"));
const InvestmentForm = dynamic(() => import("./investment/form"));
const DepositForm = dynamic(() => import("./deposits/form"));
const IncomeTaxForm = dynamic(() => import("./income-tax/form"));

export const calculatorForms: Record<string, ComponentType> = {
  "standard-calculator": dynamic(() => import("./standard/form")),
  "scientific-calculator": dynamic(() => import("./scientific/form")),
  "percentage-calculator": dynamic(() => import("./percentage/form")),
  "age-calculator": dynamic(() => import("./age/form")),
  "date-difference-calculator": dynamic(() => import("./date-difference/form")),
  ...Object.fromEntries(
    Object.entries(loanPresets).map(([slug, preset]) => [
      slug,
      withProps(LoanForm, { preset }, `LoanForm(${slug})`),
    ]),
  ),
  "interest-calculator": withProps(InterestForm, {}, "InterestForm"),
  "compound-interest-calculator": withProps(
    InterestForm,
    { mode: "compound" },
    "InterestForm(compound)",
  ),
  "simple-interest-calculator": withProps(
    InterestForm,
    { mode: "simple" },
    "InterestForm(simple)",
  ),
  "sip-calculator": withProps(InvestmentForm, { kind: "sip" }, "SipForm"),
  "lumpsum-calculator": withProps(
    InvestmentForm,
    { kind: "lumpsum" },
    "LumpsumForm",
  ),
  "fd-calculator": withProps(DepositForm, { kind: "fd" }, "FdForm"),
  "rd-calculator": withProps(DepositForm, { kind: "rd" }, "RdForm"),
  "gst-calculator": dynamic(() => import("./gst/form")),
  "income-tax-calculator": withProps(
    IncomeTaxForm,
    { view: "tax" },
    "IncomeTaxForm",
  ),
  "old-vs-new-tax-regime-calculator": withProps(
    IncomeTaxForm,
    { view: "compare" },
    "RegimeComparisonForm",
  ),
  "hra-calculator": dynamic(() => import("./income-tax/hra-form")),
  "in-hand-salary-calculator": dynamic(() => import("./salary/in-hand-form")),
  "salary-calculator": dynamic(() => import("./salary/pay-form")),
  ...Object.fromEntries(
    Object.entries(converterQuantities).map(([slug, quantity]) => [
      slug,
      converterForm(quantity),
    ]),
  ),
};
