import type { CalculatorDefinition } from "../types";
import { GST_RATES_EFFECTIVE } from "./logic";

export const gstCalculator: CalculatorDefinition = {
  slug: "gst-calculator",
  category: "finance",
  title: "GST Calculator",
  description:
    "Add or remove GST and split it into CGST, SGST or IGST at current rates.",
  keywords: [
    "gst",
    "tax",
    "cgst",
    "sgst",
    "igst",
    "inclusive",
    "exclusive",
    "goods and services tax",
    "invoice",
  ],
  status: "available",
  seo: {
    title: "GST Calculator - Add or Remove GST, CGST SGST IGST",
    metaDescription:
      "Free GST calculator with current 5%, 18% and 40% slabs. Add GST to a price or extract it from an inclusive amount, with CGST, SGST and IGST split.",
  },
  content: {
    intro: `Calculate GST-exclusive and GST-inclusive prices for any rate. Since ${GST_RATES_EFFECTIVE} India's main GST slabs are 5% and 18%, with 40% for luxury and sin goods; the old 12% and 28% slabs no longer apply. Special rates of 0.25% and 3% remain for some goods.`,
    formulas: [
      {
        label: "Add GST",
        expression: "GST = amount × rate ÷ 100;  Total = amount + GST",
      },
      {
        label: "Remove GST (inclusive price)",
        expression: "Net = total × 100 ÷ (100 + rate);  GST = total − net",
      },
      {
        label: "Split",
        expression:
          "Within a state: CGST = SGST = GST ÷ 2;  Between states: IGST = GST",
      },
    ],
    example: {
      title: "Example: ₹1,000 plus 18% GST within a state",
      steps: [
        "GST = 1,000 × 18 ÷ 100 = ₹180",
        "CGST 9% = ₹90 and SGST 9% = ₹90",
        "Total = ₹1,180",
      ],
    },
    faq: [
      {
        question: "Which GST rate applies to my product?",
        answer:
          "It depends on the HSN or SAC code. Most goods and services are now taxed at 5% or 18%. Check the official GST rate schedule for your item before issuing an invoice.",
      },
      {
        question: "When do I charge IGST instead of CGST and SGST?",
        answer:
          "Charge CGST and SGST (or UTGST) when the supplier and the place of supply are in the same state or union territory, and IGST when they are in different states or for imports.",
      },
      {
        question: "How do I remove GST from an inclusive price?",
        answer:
          "Divide by (1 + rate ÷ 100). For ₹1,180 at 18%: 1,180 ÷ 1.18 = ₹1,000 net, so the GST is ₹180.",
      },
      {
        question: "What happened to the 12% and 28% rates?",
        answer: `They were removed from ${GST_RATES_EFFECTIVE}. Most items moved to 5% or 18%, and a few luxury and sin goods moved to 40%.`,
      },
    ],
  },
  related: [
    "discount-calculator",
    "percentage-calculator",
    "profit-and-loss-calculator",
    "profit-margin-calculator",
    "income-tax-calculator",
  ],
};
