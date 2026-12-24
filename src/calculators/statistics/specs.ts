import { num } from "../formula/format";
import { single, type FormulaSpec } from "../formula/types";
import { zScore } from "./logic";

export const statisticsSpecs: Record<string, FormulaSpec> = {
  "z-score-calculator": single(
    "Z-Score Calculator",
    [
      { id: "x", label: "Value (x)", placeholder: "85" },
      { id: "mu", label: "Mean (μ)", placeholder: "70" },
      {
        id: "sigma",
        label: "Standard deviation (σ)",
        placeholder: "10",
        min: 0,
        exclusiveMin: true,
      },
    ],
    ({ x, mu, sigma }) => {
      const r = zScore(x, mu, sigma);
      const pct = (p: number) => `${num(p * 100, 4)}%`;
      return {
        rows: [
          { label: "Z-score", value: num(r.z, 4), primary: true },
          { label: "P(Z < z), area to the left", value: pct(r.below) },
          { label: "P(Z > z), area to the right", value: pct(r.above) },
          { label: "P(−|z| < Z < |z|), area between", value: pct(r.between) },
        ],
        steps: [
          `z = (x − μ) ÷ σ = (${num(x)} − ${num(mu)}) ÷ ${num(sigma)} = ${num(r.z, 4)}`,
          "Probabilities use the standard normal distribution",
        ],
      };
    },
    { x: "85", mu: "70", sigma: "10" },
  ),
};
